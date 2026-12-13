import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./native";
import { area } from "./area";
import {
  days,
  names,
  minutes,
  clock,
  changeDay,
  dragRange,
} from "../custom_components/modern_schedule/frontend/week.js";
declare const __VERSION__: string;
type Data = Record<string, any>;
const button = (label: string, action: () => unknown) =>
  html`<button type="button" @click=${action}>${label}</button>`;
const labels = {
  de: {
    plan: "Zeitplan",
    rooms: "Räume",
    profiles: "Profile",
    new: "Neu",
    copy: "Kopieren",
    rename: "Umbenennen",
    remove: "Löschen",
    save: "Speichern",
    assign: "Zuordnen",
    priority: "Priorität",
    week: "Woche",
    own: "Eigene Temperatur",
    inherit: "Wie im Raum",
    vacation: "Urlaub",
    holiday: "Feiertag",
    next: "Nächster Wechsel",
    none: "Keine",
    missing: "Nicht verfügbar",
  },
  en: {
    plan: "Schedule",
    rooms: "Rooms",
    profiles: "Profiles",
    new: "New",
    copy: "Copy",
    rename: "Rename",
    remove: "Delete",
    save: "Save",
    assign: "Assign",
    priority: "Priority",
    week: "Week",
    own: "Custom temperature",
    inherit: "Room default",
    vacation: "Vacation",
    holiday: "Holiday",
    next: "Next change",
    none: "None",
    missing: "Unavailable",
  },
};
const empty = () => Object.fromEntries(days.map((day) => [day, []]));
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
const opt = (v: string, t: string, chosen: string) =>
  html`<option value=${v} ?selected=${v === chosen}>${t}</option>`;
class Schedule extends LitElement {
  static properties = {
    hass: { attribute: false },
    active: { state: true },
    mode: { state: true },
    error: { state: true },
    busy: { state: true },
    draft: { state: true },
  };
  declare hass: Hass;
  declare active: string;
  declare mode: string;
  declare error: string;
  declare busy: boolean;
  declare draft: Data | null;
  plans: Data[] = [];
  rooms: Data = {};
  presets: Data = {};
  entities: Data = {};
  categories: Data[] = [];
  loaded = false;
  private unsubscribe?: () => void;
  private generation = 0;
  private timer?: number;
  constructor() {
    super();
    this.active = "";
    this.mode = "dashboard";
    this.error = "";
    this.busy = false;
    this.draft = null;
  }
  setConfig(config: Data) {
    this.mode = config.mode === "week" ? "week" : "dashboard";
    this.active = config.schedule || "";
  }
  static getStubConfig() {
    return { type: "custom:modern-schedule", mode: "dashboard" };
  }
  getCardSize() {
    return 10;
  }
  get t() {
    return this.hass.language?.startsWith("en") ? labels.en : labels.de;
  }
  get unit() {
    return this.hass.config.unit_system.temperature;
  }
  get plan() {
    return this.plans.find((p) => p.id === this.active);
  }
  get ids() {
    return [
      ...new Set([
        ...Object.keys(this.rooms),
        ...Object.keys(this.hass.states).filter(
          (k) =>
            k.startsWith("climate.") &&
            this.hass.states[k].attributes.supported_features & 1 &&
            this.hass.states[k].attributes.hvac_modes?.some((m: string) =>
              ["heat", "heat_cool"].includes(m),
            ),
        ),
      ]),
    ];
  }
  name(id: string) {
    return this.hass.states[id]?.attributes.friendly_name || id;
  }
  room(id: string) {
    return this.hass.areas?.[area(this.hass, id) || ""]?.name || this.name(id);
  }
  ws(type: string, data: Data = {}) {
    return this.hass.callWS({ type, ...data });
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hass) this.start();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.generation++;
    this.unsubscribe?.();
    clearInterval(this.timer);
    this.loaded = false;
  }
  updated() {
    if (!this.draft) this.renderRoot.querySelector("dialog")?.close();
    if (this.hass && !this.loaded && this.isConnected) this.start();
  }
  start() {
    if (this.loaded) return;
    this.loaded = true;
    const generation = ++this.generation;
    this.refresh().catch((e) => this.fail(e));
    const refresh = () => {
      if (!this.busy && !this.draft && this.isConnected)
        this.refresh().catch((e) => this.fail(e));
    };
    this.hass.connection
      ?.subscribeMessage(refresh, { type: "schedule/subscribe" })
      .then((fn) => {
        if (generation === this.generation) this.unsubscribe = fn;
        else fn();
      })
      .catch(() => {
        if (generation === this.generation)
          this.timer = window.setInterval(refresh, 30000);
      });
  }
  fail(e: any) {
    this.error = e?.message || String(e);
    this.requestUpdate();
  }
  async run(fn: () => Promise<unknown>) {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    try {
      await fn();
      this.draft = null;
      await this.refresh();
    } catch (e) {
      this.fail(e);
    } finally {
      this.busy = false;
    }
  }
  async refresh() {
    const [plans, rooms, settings, categories] = await Promise.all([
      this.ws("schedule/list"),
      this.ws("modern_schedule/profiles"),
      this.ws("modern_schedule/settings"),
      this.ws("config/category_registry/list", { scope: "automation" }),
    ]);
    this.plans = plans;
    this.rooms = rooms;
    this.entities = settings.entities;
    this.presets = settings.presets;
    this.categories = categories;
    if (!this.plan) this.active = plans[0]?.id || "";
    this.requestUpdate();
  }
  show(kind: string, values: Data = {}) {
    this.error = "";
    this.draft = { kind, ...structuredClone(values) };
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
    });
  }
  field(key: string, label: string, type = "text", required = true) {
    const d = this.draft!;
    return html`<label
      >${label}<input
        type=${type}
        ?required=${required}
        step="any"
        .value=${String(d[key] ?? "")}
        @input=${(e: any) => {
          d[key] = e.target.value;
        }}
    /></label>`;
  }
  select(key: string, label: string, items: [string, string][], blank = "") {
    const d = this.draft!;
    return html`<label
      >${label}<select
        .value=${String(d[key] ?? "")}
        @change=${(e: any) => {
          d[key] = e.target.value;
          if (key === "priority_entity") {
            d.priority = "";
            d.vacation_priority = "";
          }
          this.requestUpdate();
        }}
      >
        ${blank ? opt("", blank, d[key]) : nothing}${items.map(([v, t]) => opt(v, t, String(d[key] ?? "")))}
      </select></label
    >`;
  }
  priority(id: string) {
    return (this.hass.states[id]?.attributes.options || []).map(
      (v: string) => [v, v] as [string, string],
    );
  }
  status(id: string) {
    const p = this.rooms[id],
      s = this.hass.states[this.entities[p?.helper || ""]],
      attr = s?.attributes || {};
    if (!p || !s || !["on", "off"].includes(s.state)) return this.t.missing;
    for (const key of ["vacation", "holiday"])
      if (this.hass.states[p[key]]?.state === "on")
        return this.presets[p[key + "_profile"]]?.name || this.t.missing;
    return s.state === "off"
      ? "Eco"
      : (this.presets[attr.ms_profile]?.name ??
          (attr.ms_temperature != null
            ? attr.ms_temperature + " " + this.unit
            : "Komfort"));
  }
  dashboard() {
    const groups = new Map<string, string[]>();
    for (const id of this.ids) {
      const key = area(this.hass, id) || id;
      const group = groups.get(key) || [];
      group.push(id);
      groups.set(key, group);
    }
    return html`<div class="rooms">
      ${[...groups.values()].map(
        (ids) =>
          html`<article>
            <h3>${this.room(ids[0])}</h3>
            ${ids.map((id) => {
              const p = this.rooms[id],
                state = this.hass.states[id],
                plan = this.plans.find((x) => x.id === p?.helper),
                next =
                  this.hass.states[this.entities[p?.helper || ""]]?.attributes
                    .next_event;
              const options = this.priority(p?.priority_entity);
              const missing = [
                id,
                p?.holiday,
                p?.vacation,
                p?.priority_entity,
              ].filter(
                (e) =>
                  e &&
                  (!this.hass.states[e] ||
                    ["unknown", "unavailable"].includes(
                      this.hass.states[e].state,
                    )),
              );
              return html`<div class="device">
                <button
                  class="summary"
                  @click=${() => {
                    if (plan) {
                      this.active = plan.id;
                      this.mode = "week";
                    } else this.assign(id);
                  }}
                >
                  <small
                    >${this.name(id)} · ${plan?.name || this.t.assign}</small
                  ><strong
                    >${state?.attributes.current_temperature != null ? state.attributes.current_temperature + " " + this.unit : "—"}</strong
                  >
                  ${missing.length ? html`<small>${this.t.missing} · ${missing.join(", ")}</small>` : nothing}<span
                    >${this.status(id)} ·
                    ${state?.attributes.temperature ?? "—"} ${this.unit}</span
                  >
                  <small
                    >${this.t.next} ·
                    ${next ? new Date(next).toLocaleString(this.hass.language, { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: (this.hass.config as any).time_zone }) : "—"}</small
                  >
                </button>
                ${
                  options.length
                    ? html`<label
                        >${this.t.priority}<select
                          @change=${(e: any) => this.run(() => this.configure(id, { ...p, priority: e.target.value }))}
                        >
                          ${options.map(([v]: string[]) => opt(v, v, p.priority))}
                        </select></label
                      >`
                    : nothing
                }
                ${button(this.t.assign, () => this.assign(id))}
              </div>`;
            })}
          </article>`,
      )}
    </div>`;
  }
  assign(id: string) {
    const p = this.rooms[id],
      a = this.hass.states[id]?.attributes;
    this.show("assign", {
      id,
      helper: this.active,
      comfort: a?.temperature ?? (this.unit === "°F" ? 70 : 21),
      eco: this.unit === "°F" ? 64 : 18,
      category: "Modern-Schedule",
      ...p,
    });
  }
  async configure(id: string, p: Data | null) {
    const previous = this.rooms[id] || null;
    const { automate } = await import("./native");
    await this.ws("modern_schedule/configure", {
      climate: id,
      profile: p,
      previous,
    });
    try {
      await automate(
        this.hass,
        id,
        p,
        this.entities[p?.helper || ""],
        this.room(id),
      );
    } catch (error) {
      await this.ws("modern_schedule/configure", {
        climate: id,
        profile: previous,
        previous: p,
      });
      throw error;
    }
    if (p) this.rooms[id] = p;
    else delete this.rooms[id];
  }
  async fresh(plan: Data) {
    const current = (await this.ws("schedule/list")).find(
      (s: Data) => s.id === plan.id,
    );
    if (!current || !same(current, plan))
      throw Error("Zeitplan wurde geändert. Bitte neu laden.");
    return current;
  }
  async updatePlan(plan: Data, patch: Data) {
    const { id, ...current } = await this.fresh(plan);
    await this.ws("schedule/update", { ...current, ...patch, schedule_id: id });
  }
  async save() {
    const d = this.draft!,
      plan = d.plan;
    if (["new", "copy", "rename"].includes(d.kind)) {
      const name = d.name.trim();
      if (!name) throw Error("Name fehlt");
      if (d.kind === "rename") return this.updatePlan(plan, { name });
      const { id, ...source } =
        d.kind === "copy" ? await this.fresh(plan) : empty();
      this.active = (await this.ws("schedule/create", { ...source, name })).id;
      this.mode = "week";
      return;
    }
    if (d.kind === "remove") {
      await this.fresh(plan);
      if (
        Object.values(await this.ws("modern_schedule/profiles")).some(
          (p: any) => p.helper === plan.id,
        )
      )
        throw Error("Zuerst die Gerätezuordnungen lösen.");
      await this.ws("schedule/delete", { schedule_id: plan.id });
      return;
    }
    if (d.kind === "days") {
      if (!d.targets.length) throw Error("Zieltage auswählen");
      return this.updatePlan(
        plan,
        Object.fromEntries(
          d.targets.map((day: string) => [day, plan[d.source] || []]),
        ),
      );
    }
    if (d.kind === "preset") {
      const next = { ...this.presets };
      if (d.remove) {
        if (
          (await this.ws("schedule/list")).some((s: Data) =>
            days.some((day) =>
              s[day]?.some((b: Data) => b.data?.ms_profile === d.key),
            ),
          )
        )
          throw Error("Profil noch in Verwendung");
        delete next[d.key];
      } else
        next[d.key || crypto.randomUUID()] = {
          name: d.name.trim(),
          temperature: +d.temperature,
        };
      await this.ws("modern_schedule/settings", {
        presets: next,
        previous: this.presets,
      });
      this.mode = "profiles";
      return;
    }
    if (d.kind === "priority") {
      const value = d.value.trim();
      if (!value) throw Error("Option fehlt");
      if (!d.eid) {
        await this.ws("input_select/create", {
          name: d.name.trim(),
          options: [value],
        });
        return;
      }
      const registry = await this.ws("config/entity_registry/get", {
        entity_id: d.eid,
      });
      const item = (await this.ws("input_select/list")).find(
        (x: Data) => x.id === registry.unique_id,
      );
      if (!item) throw Error("Dieser Helfer wird in YAML verwaltet.");
      const { id, ...data } = item;
      await this.ws("input_select/update", {
        ...data,
        input_select_id: id,
        options: [...new Set([...item.options, value])],
      });
      return;
    }
    if (d.kind === "assign") {
      if (d.unlink) return this.configure(d.id, null);
      if (!d.helper) {
        const name = "Modern-Schedule " + d.id;
        d.helper = (
          (await this.ws("schedule/list")).find((h: Data) => h.name === name) ||
          (await this.ws("schedule/create", { name }))
        ).id;
        await this.refresh();
      }
      const p: Data = {
        helper: d.helper,
        comfort: +d.comfort,
        eco: +d.eco,
        category: d.category.trim() || "Modern-Schedule",
      };
      if (this.priority(d.priority_entity).length) {
        p.priority_entity = d.priority_entity;
        p.priority = d.priority || this.priority(d.priority_entity)[0][0];
      }
      for (const k of ["holiday", "vacation"])
        if (d[k] && this.hass.states[d[k]]) {
          if (!this.presets[d[k + "_profile"]])
            throw Error("Temperaturprofil auswählen");
          p[k] = d[k];
          p[k + "_profile"] = d[k + "_profile"];
        }
      if (p.vacation && p.priority_entity && d.vacation_priority)
        p.vacation_priority = d.vacation_priority;
      await this.configure(d.id, p);
      this.active = p.helper;
      return;
    }
    if (d.kind === "block") {
      const blocks = plan[d.day] || [],
        data = { ...blocks[d.index]?.data };
      delete data.ms_temperature;
      delete data.ms_profile;
      if (d.profile === "own") {
        const value = Number(d.temperature);
        for (const id of this.ids.filter(
          (id) => this.rooms[id]?.helper === plan.id,
        )) {
          const a = this.hass.states[id]?.attributes;
          if (a && (value < a.min_temp || value > a.max_temp))
            throw Error("Temperatur außerhalb der Gerätegrenzen: " + id);
        }
        data.ms_temperature = value;
      } else if (d.profile) data.ms_profile = d.profile;
      if (this.sharedPriorities().length) {
        if (d.priority) data.ms_priority = d.priority;
        else delete data.ms_priority;
      }
      const b = { from: d.from, to: d.to, data };
      await this.updatePlan(plan, {
        [d.day]: changeDay(blocks, d.index, d.remove ? null : b),
      });
    }
  }
  sharedPriorities() {
    const opts = Object.values(this.rooms)
      .filter((p) => p.helper === this.active)
      .map((p) => this.priority(p.priority_entity))
      .filter((v) => v.length);
    return (
      opts[0]?.filter(([v]: string[]) =>
        opts.every((list) => list.some(([x]: string[]) => x === v)),
      ) || []
    );
  }
  edit(day: string, index: number, range?: number[]) {
    const plan = this.plan!,
      b = plan[day]?.[index],
      data = b?.data || {};
    this.show("block", {
      plan,
      day,
      index,
      from: range ? clock(range[0]) + ":00" : b?.from || "08:00:00",
      to: range ? clock(range[1]) + ":00" : b?.to || "09:00:00",
      profile: data.ms_profile || (data.ms_temperature != null ? "own" : ""),
      temperature: data.ms_temperature ?? (this.unit === "°F" ? 70 : 21),
      priority: data.ms_priority || "",
    });
  }
  dialogBody(d: Data) {
    const t = this.t;
    const presets = Object.entries(this.presets).map(
      ([k, p]) =>
        [k, p.name + " · " + p.temperature + " " + this.unit] as [
          string,
          string,
        ],
    );
    const sensors = (re: RegExp) =>
      Object.keys(this.hass.states)
        .filter((k) => re.test(k))
        .map((k) => [k, this.name(k) + " · " + k] as [string, string]);
    const dayOptions = days.map((k, i) => [k, names[i]] as [string, string]);
    switch (d.kind) {
      case "assign":
        return html` ${this.select(
            "helper",
            t.plan,
            this.plans.map((s) => [s.id, s.name]),
            "Neuen Helfer erstellen",
          )}
          <div class="pair">
            ${this.field("comfort", "Komfort · " + this.unit, "number")}${this.field("eco", "Eco · " + this.unit, "number")}
          </div>
          ${sensors(/^input_select\./).length ? this.select("priority_entity", "Input Select", sensors(/^input_select\./), t.none) : nothing}
          ${this.priority(d.priority_entity).length ? this.select("priority", t.priority, this.priority(d.priority_entity), "Erste Option") : nothing}
          ${["holiday", "vacation"].map((k) => {
            const list = sensors(
              k === "holiday"
                ? /^binary_sensor\./
                : /^(input_boolean|binary_sensor)\./,
            );
            return list.length
              ? html`${this.select(k, k === "holiday" ? t.holiday : t.vacation, list, t.none)}
                ${d[k] ? this.select(k + "_profile", "Profil", presets, "Profil auswählen") : nothing}`
              : nothing;
          })}
          ${d.vacation && this.priority(d.priority_entity).length ? this.select("vacation_priority", t.vacation + " · " + t.priority, this.priority(d.priority_entity), t.inherit) : nothing}
          <label
            >Kategorie der Automation<input
              list="categories"
              .value=${d.category}
              @input=${(e: any) => (d.category = e.target.value)}
          /></label>
          <datalist id="categories">
            ${this.categories.map((c) => html`<option value=${c.name}></option>`)}
          </datalist>
          <p>Speichern aktiviert den Plan für ${d.id}.</p>
          ${
            this.rooms[d.id]
              ? button("Zuordnung lösen", () => {
                  d.unlink = true;
                  this.run(() => this.save());
                })
              : nothing
          }`;
      case "block": {
        const times = (key: string) => {
          const values = Array.from(
            { length: 97 },
            (_, i) => clock(i * 15) + ":00",
          );
          if (!values.includes(d[key])) values.push(d[key]);
          return values
            .sort()
            .filter((v) =>
              key === "from" ? v !== "24:00:00" : v !== "00:00:00",
            )
            .map((v) => [v, v.slice(0, 5)] as [string, string]);
        };
        const priorities = this.sharedPriorities();
        return html`<div class="pair">
            ${this.select("from", "Von", times("from"))}${this.select("to", "Bis", times("to"))}
          </div>
          ${this.select("profile", "Temperaturprofil", [["own", t.own], ...presets], "Komfort · Raum")}
          ${d.profile === "own" ? this.field("temperature", t.own + " · " + this.unit, "number") : nothing}
          ${priorities.length ? this.select("priority", t.priority, priorities, t.inherit) : nothing}
          ${
            d.index >= 0
              ? button(t.remove, () => {
                  d.remove = true;
                  this.run(() => this.save());
                })
              : nothing
          }`;
      }
      case "days":
        return html`${this.select("source", "Kopieren von", dayOptions)}
          <div class="actions">
            ${button("Alle", () => {
              d.targets = days.filter((k) => k !== d.source);
              this.requestUpdate();
            })}${button("Wochenende", () => {
              d.targets = days.slice(5);
              this.requestUpdate();
            })}
          </div>
          ${days.map((k, i) => html`<label class="check"><input type="checkbox" .checked=${d.targets.includes(k)} @change=${(e: any) => (d.targets = e.target.checked ? [...d.targets, k] : d.targets.filter((x: string) => x !== k))} />${names[i]}</label>`)}
          <p>Die gewählten Tage werden ersetzt.</p>`;
      case "priority":
        return html`${this.select("eid", "Input Select", sensors(/^input_select\./), "Neuen Helfer erstellen")}${!d.eid ? this.field("name", "Name") : nothing}${this.field("value", "Neue Option")}`;
      case "preset":
        return html`${this.field("name", "Name")}${this.field("temperature", "Temperatur · " + this.unit, "number")}${
          d.key
            ? button(t.remove, () => {
                d.remove = true;
                this.run(() => this.save());
              })
            : nothing
        }`;
      case "remove":
        return html`<p>
          „${d.plan.name}“ aus Home Assistant löschen? Dies entfernt alle
          Zeitblöcke.
        </p>`;
      default:
        return this.field("name", "Name");
    }
  }
  drag(e: PointerEvent, day: string) {
    if (e.button !== 0) return;
    const track = e.currentTarget as HTMLElement,
      block = (e.target as HTMLElement).closest<HTMLElement>(".block"),
      index = block ? Number(block.dataset.index) : -1;
    const old = this.plan?.[day]?.[index],
      box = track.getBoundingClientRect(),
      at = (x: number) =>
        Math.max(
          0,
          Math.min(1440, Math.round(((x - box.left) / box.width) * 96) * 15),
        );
    const origin = at(e.clientX),
      start = old ? minutes(old.from) : origin,
      end = old ? minutes(old.to) : origin;
    let mode = "new",
      range: number[] | undefined;
    if (block) {
      const r = block.getBoundingClientRect(),
        edge = Math.min(10, r.width / 4);
      mode =
        e.clientX - r.left < edge
          ? "start"
          : r.right - e.clientX < edge
            ? "end"
            : "move";
    }
    const ghost = document.createElement("span");
    ghost.className = "ghost";
    track.setPointerCapture(e.pointerId);
    track.onpointermove = (ev) => {
      if (!range && Math.abs(ev.clientX - e.clientX) < 4) return;
      range = dragRange(mode, start, end, origin, at(ev.clientX));
      track.append(ghost);
      ghost.style.left = range[0] / 14.4 + "%";
      ghost.style.width = (range[1] - range[0]) / 14.4 + "%";
    };
    const clean = () => {
      ghost.remove();
      track.onpointermove = track.onpointerup = track.onpointercancel = null;
    };
    track.onpointercancel = clean;
    track.onpointerup = () => {
      clean();
      this.edit(
        day,
        index,
        range || (!old ? dragRange("new", 0, 0, origin, origin) : undefined),
      );
    };
  }
  week() {
    const p = this.plan;
    if (!p) return html`<p>Bitte einen Zeitplan anlegen.</p>`;
    return html`<section class="week">
      <div class="title">
        <h2>${this.t.week} · ${p.name}</h2>
        ${button("Tage kopieren", () => this.show("days", { source: days[0], targets: [], plan: p }))}
      </div>
      <div class="axis">
        ${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((n) => html`<span>${n}</span>`)}
      </div>
      ${days.map(
        (day, i) =>
          html`<div class="row">
            <span>${names[i].slice(0, 2)}</span>
            <div
              class="track"
              @pointerdown=${(e: PointerEvent) => this.drag(e, day)}
            >
              ${(p[day] || []).map((b: Data, j: number) => {
                const a = minutes(b.from),
                  z = minutes(b.to),
                  d = b.data || {},
                  label =
                    (this.presets[d.ms_profile]?.name ??
                      (d.ms_temperature != null
                        ? d.ms_temperature + " " + this.unit
                        : "Komfort")) +
                    (d.ms_priority && this.sharedPriorities().length
                      ? " · " + d.ms_priority
                      : "");
                return html`<button
                  class="block"
                  data-index=${j}
                  style=${"left:" + a / 14.4 + "%;width:" + (z - a) / 14.4 + "%"}
                  title=${clock(a) + "–" + clock(z) + " · " + label}
                  @click=${(e: MouseEvent) => {
                    if (!e.detail) this.edit(day, j);
                  }}
                >
                  ${label}
                </button>`;
              })}
            </div>
            ${button("+", () => this.edit(day, -1))}
          </div>`,
      )}
      <p class="legend">Ohne Block gilt die Eco-Temperatur des Raums.</p>
    </section>`;
  }
  render() {
    if (!this.hass) return nothing;
    const t = this.t,
      p = this.plan,
      d = this.draft;
    const assigned = this.ids.filter(
      (id) => p && this.rooms[id]?.helper === p.id,
    );
    const title = d
      ? (
          {
            assign: this.room(d.id || ""),
            block: names[days.indexOf(d.day)],
            days: "Tage kopieren",
            preset: "Temperaturprofil",
            priority: "Option anlegen",
            new: t.new,
            copy: t.copy,
            rename: t.rename,
            remove: t.remove,
          } as Data
        )[d.kind]
      : "";
    return html`<link
        rel="stylesheet"
        href=${new URL("./style.css?v=" + __VERSION__, import.meta.url).href}
      />
      <ha-card
        ><main>
          <header>
            <span>Modern-Schedule</span
            >${this.localName === "modern-schedule-panel" ? button("☰", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }))) : nothing}
          </header>
          <fieldset class="shell" ?disabled=${this.busy}>
            <label
              >${t.plan}<select
                class="plans"
                @change=${(e: any) => {
                  this.active = e.target.value;
                  this.mode = "week";
                }}
              >
                ${this.plans.map((x) => opt(x.id, x.name, this.active))}
              </select></label
            >
            <div class="actions">
              ${button(t.new, () => this.show("new", { name: "" }))}${p ? html`${button(t.copy, () => this.show("copy", { plan: p, name: p.name + " · Kopie" }))}${button(t.rename, () => this.show("rename", { plan: p, name: p.name }))}${button(t.remove, () => this.show("remove", { plan: p }))}` : nothing}${button("↻", () => this.run(async () => {}))}
            </div>
            <p class="assigned">
              ${assigned.map((id) => this.room(id) + " · " + id).join("  /  ") || "Keine Zuordnung"}
            </p>
            <nav>
              ${[
                ["dashboard", t.rooms],
                ["week", t.week],
                ["profiles", t.profiles],
              ].map(
                ([key, text]) =>
                  html`<button
                    ?aria-pressed=${this.mode === key}
                    class=${this.mode === key ? "primary" : ""}
                    @click=${() => (this.mode = key)}
                  >
                    ${text}
                  </button>`,
              )}
            </nav>
            ${
              this.mode === "dashboard"
                ? this.dashboard()
                : this.mode === "week"
                  ? this.week()
                  : html`<div class="actions">
                        ${button("Profil anlegen", () => this.show("preset", { name: "", temperature: 21 }))}${button("Input Select +", () => this.show("priority", { name: "Heizpriorität", eid: "", value: "" }))}
                      </div>
                      <div class="rooms">
                        ${Object.entries(this.presets).map(([key, v]) => html`<button @click=${() => this.show("preset", { key, ...v })}>${v.name} · ${v.temperature} ${this.unit}</button>`)}
                      </div>`
            }
            ${!d && this.error ? html`<p role="alert">${this.error}</p>` : nothing}
          </fieldset>
          <dialog
            @cancel=${() => (this.draft = null)}
            @close=${() => (this.draft = null)}
          >
            ${
              d
                ? html`<form
                    @submit=${(e: Event) => {
                      e.preventDefault();
                      this.run(() => this.save());
                    }}
                  >
                    <div class="title">
                      <h2>${title}</h2>
                      ${button("×", () => (this.draft = null))}
                    </div>
                    ${this.dialogBody(d)}
                    <p role="alert">${this.error}</p>
                    <footer>
                      <button class="primary" ?disabled=${this.busy}>
                        ${d.kind === "remove" ? t.remove : t.save}
                      </button>
                    </footer>
                  </form>`
                : nothing
            }
          </dialog>
        </main></ha-card
      >`;
  }
}
if (!customElements.get("modern-schedule"))
  customElements.define("modern-schedule", Schedule);
if (!customElements.get("modern-schedule-panel"))
  customElements.define("modern-schedule-panel", class extends Schedule {});
const cards = ((window as any).customCards ??= []);
if (!cards.some((x: Data) => x.type === "modern-schedule"))
  cards.push({
    type: "modern-schedule",
    name: "Modern-Schedule",
    description: "Heizung · Wochenpläne und Raumprofile",
    preview: true,
  });
