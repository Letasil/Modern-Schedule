"""Resolve heating targets from Home Assistant's device inventory and group links."""

from collections import defaultdict

HARDWARE_PLATFORMS = {
    "aqara", "deconz", "esphome", "homematic", "homematicip_cloud",
    "homematicip_local", "knx", "matter", "shelly", "tado", "tado_ce",
    "zha", "zwave_js",
}
VIRTUAL_PLATFORMS = {
    "better_thermostat", "climate_group", "climate_template", "dual_smart_thermostat", "generic_thermostat", "group",
    "modern_thermostat", "roommind", "roomsense", "script", "smart_thermostat",
    "template", "universal_thermostat", "versatile_thermostat", "virtual", "virtual_thermostat",
}
GROUP_PLATFORMS = {"climate_group", "group"}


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
    attrs = state.attributes if state else {}
    unavailable = state is None or state.state in ("unknown", "unavailable")
    return is_heating(state), unavailable, member_ids(state), attrs.get("is_group"), attrs.get("entity_type")


def resolve_targets(states, profiles, *, verified=None):
    """Prefer explicit group roots, then exposed thermostat controllers."""
    states = {state.entity_id: state for state in states}
    climate = {entity for entity, state in states.items() if is_heating(state)}
    links = {
        entity: members
        for entity, state in states.items()
        if (entity in climate or state.domain == "group") and (members := member_ids(state))
    }
    if verified is not None:
        hardware, links, standalone = verified

    def descendants(entity, path=()):
        if entity in path:
            raise ValueError("Circular heating group")
        result = set()
        for member in links.get(entity, ()):
            if verified is not None and member not in hardware and member not in links:
                raise ValueError("Group member has no verified heating device")
            if member.startswith("group.") and member not in links:
                raise ValueError("Group does not exclusively contain heating targets")
            state = states.get(member)
            if verified is None and member.startswith("climate.") and state and member not in climate and state.state not in ("unknown", "unavailable"):
                raise ValueError("Group contains a non-heating climate entity")
            result.add(member)
            result.update(descendants(member, (*path, entity)))
        return result

    all_members = {}
    for entity in links:
        try:
            members = descendants(entity)
            if verified is None or ({entity} | members).intersection(hardware):
                all_members[entity] = members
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
            "group": verified is not None or entity.startswith("group.") or len([member for member in members if member.startswith("climate.")]) > 1,
        }
        owners.update(dict.fromkeys(footprint, entity))

    for entity in sorted(standalone if verified is not None else climate | set(profiles)):
        if entity not in owners:
            targets[entity] = {
                "members": [],
                "controls": [entity] if entity.startswith("climate.") else [],
                "group": entity.startswith("group."),
            }
    return targets, owners


def _domains(entry, config_entries):
    if entry is None:
        return set()
    config = config_entries.get(entry.config_entry_id)
    return {entry.platform, config.domain} if config else {entry.platform}


def _physical_device(entry, device, domains):
    if not device or device.entry_type == "service" or domains & VIRTUAL_PLATFORMS:
        return False
    if device.disabled_by or entry.disabled_by or entry.entity_category:
        return False
    if entry.config_entry_id and entry.config_entry_id not in device.config_entries:
        return False
    if not (device.identifiers or device.connections):
        return False
    if domains & HARDWARE_PLATFORMS:
        return True
    if any(connection in {"mac", "zigbee", "bluetooth"} for connection, _ in device.connections):
        return True
    return bool(device.manufacturer and device.model and entry.config_entry_id
                and any(domain in domains for domain, _ in device.identifiers))


def _group_entity(state, entry, domains):
    if entry and (entry.disabled_by or entry.hidden_by or entry.entity_category):
        return False
    if state.domain == "group":
        return True
    if not is_heating(state):
        return False
    if domains & GROUP_PLATFORMS:
        return True
    explicit = state.attributes.get("is_group") is True or state.attributes.get("entity_type") == "group"
    if domains & {"roommind", "roomsense"}:
        # A RoomMind group needs its own group metadata and verified member devices.
        return explicit and not entry.unique_id.endswith("_override")
    if domains & VIRTUAL_PLATFORMS:
        return False
    # Climate integrations can use the native group member attribute without a registry entry.
    return explicit or isinstance(state.attributes.get("entity_id"), (list, tuple)) and len(member_ids(state)) > 1


def visible_targets(states, profiles, entries, devices, config_entries):
    """Return registry-backed hardware and groups, in display order."""
    inventory = {state.entity_id: state for state in states}
    slots = defaultdict(list)
    native_groups = set()
    for entity, entry in entries.items():
        if not entity.startswith("climate.") or entry is None:
            continue
        state = inventory.get(entity)
        if state and state.state not in ("unknown", "unavailable") and not is_heating(state):
            continue
        device = devices.get(entry.device_id)
        domains = _domains(entry, config_entries)
        if not _physical_device(entry, device, domains):
            continue
        # HomematicIP Cloud publishes a group device with its own setpoint and no member list.
        if entry.platform == "homematicip_cloud" and device.model == "HmIP-Heating-Group":
            if not entry.hidden_by and is_heating(state):
                native_groups.add(entity)
        elif not member_ids(state):
            slots[device.id, entry.area_id or device.area_id].append(entity)

    physical, standalone, aliases, by_primary = set(), set(), {}, {}
    for entities in slots.values():
        primary = min(entities, key=lambda entity: (
            bool(entries[entity].hidden_by), not is_heating(inventory.get(entity)),
            entity not in profiles, entity,
        ))
        physical.add(primary)
        if not entries[primary].hidden_by and is_heating(inventory.get(primary)):
            standalone.add(primary)
        by_primary[primary] = set(entities) - {primary}
        aliases.update(dict.fromkeys(entities, primary))

    links = dict.fromkeys(native_groups, ())
    for state in inventory.values():
        entry = entries.get(state.entity_id)
        if (members := member_ids(state)) and (state.entity_id in native_groups or
                _group_entity(state, entry, _domains(entry, config_entries))):
            links[state.entity_id] = tuple(dict.fromkeys(aliases.get(member, member) for member in members))

    targets, owners = resolve_targets(inventory.values(), profiles, verified=(physical | native_groups, links, standalone))
    for entity, target in targets.items():
        members = set(target["members"])
        for member in (*members, entity):
            members.update(by_primary.get(member, ()))
        target["members"] = sorted(members)
        owners.update(dict.fromkeys(members, entity))
    return targets, owners
