"""Resolve heating targets from explicit Home Assistant entity relationships."""


def member_ids(state):
    if state is None:
        return ()
    attrs = state.attributes
    sources = (
        attrs.get("entity_id"),
        attrs.get("climate_entities"),
        attrs.get("climate_ids"),
        attrs.get("real_trv"),
        attrs.get("underlying_entities"),
        (attrs.get("vtherm_over_climate") or {}).get("underlying_entities")
        if isinstance(attrs.get("vtherm_over_climate"), dict) else None,
    )
    for source in sources:
        if isinstance(source, str):
            source = (source,)
        if isinstance(source, (list, tuple)) and source and all(
            isinstance(entity, str) and entity.startswith(("climate.", "group."))
            for entity in source
        ):
            return tuple(dict.fromkeys(source))
    return ()


def is_heating(state):
    return bool(
        state and state.domain == "climate"
        and (state.attributes.get("supported_features") or 0) & 1
        and any(mode in ("heat", "heat_cool") for mode in state.attributes.get("hvac_modes") or ())
    )


def signature(state):
    return is_heating(state), member_ids(state)


def resolve_targets(states, profiles):
    """Prefer explicit group roots, then exposed thermostat controllers."""
    states = {state.entity_id: state for state in states}
    climate = {entity for entity, state in states.items() if is_heating(state)}
    links = {
        entity: members
        for entity, state in states.items()
        if (entity in climate or state.domain == "group") and (members := member_ids(state))
    }

    def descendants(entity, path=()):
        if entity in path:
            raise ValueError("Circular heating group")
        result = set()
        for member in links.get(entity, ()):
            if member.startswith("group.") and member not in links:
                raise ValueError("Group does not exclusively contain heating targets")
            state = states.get(member)
            if member.startswith("climate.") and state and member not in climate and state.state not in ("unknown", "unavailable"):
                raise ValueError("Group contains a non-heating climate entity")
            result.add(member)
            result.update(descendants(member, (*path, entity)))
        return result

    all_members = {}
    for entity in links:
        try:
            all_members[entity] = descendants(entity)
        except ValueError:
            continue

    def controls(entity):
        if entity.startswith("climate."):
            return {entity}
        result = set()
        for member in links[entity]:
            result.update(controls(member))
        children = set().union(*(all_members.get(member, set()) for member in result))
        return result - children

    targets, owners = {}, {}
    candidates = sorted(all_members, key=lambda entity: (
        -len(all_members[entity]), entity not in profiles, not entity.startswith("climate."), entity,
    ))
    for entity in candidates:
        members = all_members[entity]
        footprint = members | {entity}
        if entity in owners:
            continue
        covered = sorted(footprint.intersection(owners))
        if covered:
            owners[entity] = owners[covered[0]]
            continue
        if not (actuators := controls(entity)):
            continue
        targets[entity] = {
            "members": sorted(members),
            "controls": sorted(actuators),
            "group": entity.startswith("group.") or len([member for member in members if member.startswith("climate.")]) > 1,
        }
        owners.update(dict.fromkeys(footprint, entity))

    for entity in sorted(climate | set(profiles)):
        if entity not in owners:
            targets[entity] = {
                "members": [],
                "controls": [entity] if entity.startswith("climate.") else [],
                "group": entity.startswith("group."),
            }
    return targets, owners
