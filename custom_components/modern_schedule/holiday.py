"""Evaluate a native schedule's selected weekday on the current local date."""

from datetime import UTC, datetime, time, timedelta
from typing import NamedTuple

from homeassistant.components.schedule import WEEKDAY_TO_CONF
from homeassistant.helpers.entity_component import DATA_INSTANCES
from homeassistant.util.dt import now

WEEKDAYS = tuple(WEEKDAY_TO_CONF.values())


class HolidayDay(NamedTuple):
    entity_id: str
    weekday: str
    block: tuple[time, time] | None
    data: dict
    next_event: datetime

    def same_block(self, previous):
        return previous is not None and (
            self.entity_id, self.weekday, self.block, self.data
        ) == (previous.entity_id, previous.weekday, previous.block, previous.data)

    def status(self):
        return {"entity_id": self.entity_id, "weekday": self.weekday, "state": "on" if self.block else "off",
                "attributes": {**self.data, "next_event": self.next_event}}


def _next_event(current, edges):
    timezone = current.tzinfo
    utc = current.astimezone(UTC)
    midnight = datetime.combine(current.date() + timedelta(days=1), time.min, timezone).astimezone(UTC)
    upcoming = [midnight]
    for edge in edges:
        for fold in (0, 1):
            wall_time = datetime.combine(current.date(), edge.replace(fold=fold), timezone)
            projected = wall_time.astimezone(UTC)
            if utc < projected < midnight and projected.astimezone(timezone) == wall_time:
                upcoming.append(projected)
    # A clock change can cross a block edge even when that wall time is skipped.
    offset = current.utcoffset()
    if midnight.astimezone(timezone).utcoffset() != offset:
        start, end = int(utc.timestamp()), int(midnight.timestamp())
        while end - start > 1:
            middle = (start + end) // 2
            if datetime.fromtimestamp(middle, timezone).utcoffset() == offset:
                start = middle
            else:
                end = middle
        upcoming.append(datetime.fromtimestamp(end, UTC))
    return min(upcoming)


def project_day(hass, entity_id, weekday):
    component = hass.data.get(DATA_INSTANCES, {}).get("schedule")
    entity = component.get_entity(entity_id) if component else None
    if not entity:
        return None
    if hasattr(entity, "get_schedule"):
        schedule = entity.get_schedule()
    else:
        # Core 2025.1 exposes the live, validated configuration on the entity.
        schedule = getattr(entity, "_config", {})
    if weekday not in schedule:
        return None

    current = now()
    local = current.time()
    block, data, edges = None, {}, set()
    for period in schedule[weekday]:
        start, end = period["from"], period["to"]
        edges.add(start)
        if end != time.max:
            edges.add(end)
        if start <= local and (local < end or end == time.max):
            block = (start, end)
            data = {key: value for key, value in period.get("data", {}).items()
                    if key in ("ms_profile", "ms_temperature")}
    return HolidayDay(entity_id, weekday, block, data, _next_event(current, edges))
