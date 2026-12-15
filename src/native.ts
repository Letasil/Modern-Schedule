import { area } from "./area";
export type State = { state: string; attributes: Record<string, any> };
export type HeatingTarget = { members: string[]; controls: string[]; group: boolean };
export type Hass = {
  states: Record<string, State>;
  areas: Record<string, { name: string }>;
  devices: Record<string, { area_id?: string }>;
  entities: Record<string, { device_id?: string; area_id?: string }>;
  language: string;
  config: { unit_system: { temperature: string } };
  callWS<T = any>(data: Record<string, unknown>): Promise<T>;
  callApi(method: string, path: string, body?: unknown): Promise<any>;
  connection?: {
    subscribeMessage: <T>(
      callback: (data: T) => void,
      msg: object,
    ) => Promise<() => void>;
  };
};
export async function automate(
  h: Hass,
  id: string,
  profile: any,
  helper: string,
  room: string,
  holidayHelper?: string,
) {
  const key = id.startsWith("group.")
      ? "modern_schedule_group." + id.slice(6)
      : "modern_schedule_" + id.slice(8),
    path = "config/automation/config/" + key;
  let prior;
  try {
    prior = await h.callApi("GET", path);
  } catch (e: any) {
    if ((e.status_code ?? e.status) !== 404) throw e;
  }
  if (
    prior &&
    (prior.variables?.ms_owner !== id || prior.variables?.ms_schema !== 1)
  )
    throw Error("Fremde Automation mit derselben ID");
  const action = { action: "modern_schedule.apply_room", data: { climate: id } };
  const sourceAction = { ...action, data: { climate: id, source: "{{ trigger.entity_id if trigger is defined and trigger.entity_id is defined else '' }}" } };
  const sameActions = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (
    prior &&
    ((!sameActions(prior.actions, [action]) && !sameActions(prior.actions, [sourceAction])) ||
      prior.conditions?.length ||
      prior.mode !== "restart" ||
      prior.triggers?.length !== 2 ||
      prior.triggers[0].trigger !== "state" ||
      prior.triggers[1].trigger !== "homeassistant")
  )
    throw Error("Manuell geänderte Automation prüfen");
  if (!profile) {
    if (prior) await h.callApi("DELETE", path);
    return;
  }
  if (!helper) throw Error("Zeitplanhelfer fehlt");
  const sensors = [...new Set([helper, profile.holiday, profile.vacation, holidayHelper].filter(Boolean))];
  const config = {
    alias: "Modern-Schedule · " + room + " · " + id,
    mode: "restart",
    variables: { ms_owner: id, ms_schema: 1 },
    triggers: [
      { trigger: "state", entity_id: sensors },
      { trigger: "homeassistant", event: "start" },
    ],
    conditions: [],
    actions: [profile.holiday_helper || profile.holiday_weekday ? sourceAction : action],
  };
  const scope = "automation",
    name = profile.category || "Modern-Schedule";
  const categories = await h.callWS({
    type: "config/category_registry/list",
    scope,
  });
  const category =
    categories.find((x: any) => x.name === name) ||
    (await h.callWS({ type: "config/category_registry/create", scope, name }));
  if (
    !prior ||
    JSON.stringify(prior.triggers) !== JSON.stringify(config.triggers) ||
    !sameActions(prior.actions, config.actions) ||
    prior.alias !== config.alias
  )
    await h.callApi("POST", path, config);
  for (let i = 0; i < 20; i++) {
    const list = await h.callWS({ type: "config/entity_registry/list" });
    const entry = list.find(
      (x: any) => x.platform === "automation" && x.unique_id === key,
    );
    if (entry) {
      await h.callWS({
        type: "config/entity_registry/update",
        entity_id: entry.entity_id,
        area_id: area(h, id),
        categories: { automation: category.category_id },
      });
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw Error(
    "Automation gespeichert. Zuordnung nach dem Laden erneut speichern.",
  );
}
