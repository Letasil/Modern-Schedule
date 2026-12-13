import type { Hass } from "./native";
export function area(h: Hass, id: string) {
  const e = h.entities?.[id];
  return e?.area_id || h.devices?.[e?.device_id || ""]?.area_id || null;
}
