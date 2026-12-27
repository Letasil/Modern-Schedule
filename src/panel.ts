import { sortedPlans } from "./plans";
import { LitElement, html, nothing } from "lit";
import type { Hass, HeatingTarget } from "./native";
import { area } from "./area";
import "./editor";
import { Help, helpText, type HelpKey } from "./help";
import { adjustTemperature, formatTemperature, readTemperature } from "./temperature";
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
const englishDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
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
    name: "Name",
    missingName: "Gib einen Namen ein.",
    week: "Woche",
    temperatureProfile: "Temperaturprofil",
    temperature: "Temperatur",
    fromRoom: "Je Raum",
    notAvailable: "nicht verfügbar",
    addPreset: "Profil anlegen",
    vacation: "Urlaub",
    holiday: "Feiertag",
    holidaySensor: "Feiertagssensor",
    holidaySchedule: "Feiertags-Zeitplan",
    holidayNormal: "Normalen Zeitplan verwenden",
    holidayInactive: "Wähle einen Feiertagssensor, um die Feiertagsregel einzurichten.",
    holidaySensorMissing: "Der Feiertagssensor ist nicht verfügbar. Die Feiertagsregel ist ausgesetzt.",
    holidayScheduleMissing: "Der Feiertags-Zeitplan ist nicht verfügbar. Es gilt der normale Zeitplan.",
    next: "Nächster Wechsel",
    none: "Keine",
    missing: "Nicht verfügbar",
    unassigned: "Kein Zeitplan zugeordnet",
    ecoLegend: "Ohne Block gilt die zugeordnete Eco-Temperatur",
    help: "Hilfe",
    group: "Heizgruppe",
    wholeGroup: "Der Zeitplan gilt für die gesamte Heizgruppe.",
    legacy: "Bestehende Zuordnungen",
    unlinkLegacy: "Frühere Einzelzuordnungen lösen",
    savedTargets: "Ausgeblendete Zuordnungen",
    savedTargetsInfo: "Diese bestehenden Zuordnungen gehören zum gewählten Zeitplan.",
    noHeatingTargets: "Keine Heizgruppen oder physikalischen Thermostate verfügbar.",
    settings: "Einstellungen",
    comfort: "Komfort",
    temperatureProfiles: "Temperaturprofile",
    devicesWithoutRoom: "Geräte ohne Raum",
    chooseRoom: "Raum wählen",
    haArea: "Home-Assistant-Bereich",
    deviceArea: "Ändert den Bereich für das Gerät und alle Entitäten ohne eigenen Bereich in Home Assistant.",
    entityArea: "Ändert die Bereichszuordnung dieser Entität in Home Assistant.",
    controllingThermostat: "Steuernder Thermostat",
    transferPlan: (from: string, to: string) => `Speichern überträgt den Plan von ${from} auf ${to}.`,
    addThermostat: "Weiteren Thermostat einrichten",
    createHelper: "Neuen Helfer erstellen",
    profile: "Profil",
    selectProfile: "Profil auswählen",
    automationCategory: "Kategorie der Automation",
    applyPlan: (device: string) => `Speichern aktiviert den Plan für ${device}.`,
    unlink: "Zuordnung lösen",
    from: "Von",
    to: "Bis",
    copyDays: "Tage kopieren",
    copyFrom: "Kopieren von",
    allDays: "Alle",
    weekend: "Wochenende",
    replaceDays: "Die gewählten Tage werden ersetzt.",
    confirmDelete: (plan: string) => `„${plan}“ aus Home Assistant löschen? Dies entfernt alle Zeitblöcke.`,
    createPlan: "Bitte einen Zeitplan anlegen.",
    copySuffix: "Kopie",
    noAssignment: "Keine Zuordnung",
    assignmentChanged: "Zuordnung geändert. Bitte neu laden.",
    scheduleChanged: "Zeitplan wurde geändert. Bitte neu laden.",
    unlinkBeforeDeleting: "Zuerst die Gerätezuordnungen lösen.",
    selectDays: "Zieltage auswählen",
    profileInUse: "Profil noch in Verwendung",
    resetDefault: (current: string, replacement: string) =>
      `„${current}“ ist als Standard hinterlegt. Nach dem Löschen gilt stattdessen „${replacement}“. Profil löschen?`,
    protectedProfile: "Dieses Basisprofil wird als Standard benötigt. Du kannst es umbenennen oder die Temperatur ändern.",
    invalidProfileName: "Profilname fehlt oder ist bereits vorhanden.",
    alreadyAssignedArea: "Das Gerät hat bereits einen Bereich.",
    deviceChanged: "Gerät geändert. Bitte neu öffnen.",
    targetChanged: "Gerätezuordnung geändert. Bitte neu laden.",
    selectTemperatureProfile: "Temperaturprofil auswählen",
    temperatureOutOfRange: "Temperatur außerhalb der Gerätegrenzen",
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
    name: "Name",
    missingName: "Enter a name.",
    week: "Week",
    temperatureProfile: "Temperature profile",
    temperature: "Temperature",
    fromRoom: "Per room",
    notAvailable: "unavailable",
    addPreset: "Add profile",
    vacation: "Vacation",
    holiday: "Holiday",
    holidaySensor: "Holiday sensor",
    holidaySchedule: "Holiday schedule",
    holidayNormal: "Use the regular schedule",
    holidayInactive: "Choose a sensor to set up the holiday rule.",
    holidaySensorMissing: "The holiday sensor is unavailable. The holiday rule is suspended.",
    holidayScheduleMissing: "The holiday schedule is unavailable. The regular schedule applies.",
    next: "Next change",
    none: "None",
    missing: "Unavailable",
    unassigned: "No assigned schedule",
    ecoLegend: "Outside time blocks, the assigned Eco setpoint applies",
    help: "Help",
    group: "Heating group",
    wholeGroup: "The schedule applies to the whole heating group.",
    legacy: "Existing assignments",
    unlinkLegacy: "Unlink previous individual assignments",
    savedTargets: "Hidden assignments",
    savedTargetsInfo: "These existing assignments belong to the selected schedule.",
    noHeatingTargets: "No heating groups or physical thermostats are available.",
    settings: "Settings",
    comfort: "Comfort",
    temperatureProfiles: "Temperature profiles",
    devicesWithoutRoom: "Devices without a room",
    chooseRoom: "Select a room",
    haArea: "Home Assistant area",
    deviceArea: "Changes the area of the device and all its entities without a separate area in Home Assistant.",
    entityArea: "Changes the area of this entity in Home Assistant.",
    controllingThermostat: "Controlling thermostat",
    transferPlan: (from: string, to: string) => `Saving transfers the schedule from ${from} to ${to}.`,
    addThermostat: "Set up another thermostat",
    createHelper: "Create a new helper",
    profile: "Profile",
    selectProfile: "Select a profile",
    automationCategory: "Automation category",
    applyPlan: (device: string) => `Saving activates the schedule for ${device}.`,
    unlink: "Unlink assignment",
    from: "From",
    to: "To",
    copyDays: "Copy days",
    copyFrom: "Copy from",
    allDays: "All",
    weekend: "Weekend",
    replaceDays: "This replaces the selected days.",
    confirmDelete: (plan: string) => `Delete “${plan}” from Home Assistant? This removes all its time blocks.`,
    createPlan: "Create a schedule to get started.",
    copySuffix: "Copy",
    noAssignment: "No assignment",
    assignmentChanged: "The assignment has changed. Reload and try again.",
    scheduleChanged: "The schedule has changed. Reload and try again.",
    unlinkBeforeDeleting: "Unlink the device assignments first.",
    selectDays: "Select the days to copy to",
    profileInUse: "The profile is still in use",
    resetDefault: (current: string, replacement: string) =>
      `“${current}” is a default. Deleting it will switch the default to “${replacement}”. Delete this profile?`,
    protectedProfile: "This base profile is required as a default. You can rename it or change its temperature.",
    invalidProfileName: "Enter a unique profile name.",
    alreadyAssignedArea: "The device already has an area.",
    deviceChanged: "The device has changed. Reopen this dialog.",
    targetChanged: "The device assignment has changed. Reload and try again.",
    selectTemperatureProfile: "Select a temperature profile",
    temperatureOutOfRange: "Temperature outside device limits",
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
  books: Data = {};
  defaults: Data = {};
  selected = "";
  // A manual editor choice never changes the schedule controlling the thermostat.
  private editingPlans = new Map<string, string>();
  private revision = 0;

  roomKey(id: string) {
    return area(this.hass, id) || id;
  }
  get currentRoom() {
    // Opening a different helper must not switch the user's room.
    if (this.selected) return this.selected;
    const linked = this.planProfiles(this.active).map(([id]) => id);
    const id = this.ids.find(id => linked.includes(id)) ?? linked[0] ?? this.ids[0];
    return id ? this.roomKey(id) : "";
  }
  ecoLabel() {
    const room = this.currentRoom;
    const presets = this.books[room];
    const targets = this.effectiveProfiles().filter(([id]) => this.roomKey(id) === room);
    const linked = targets.filter(([, p]) => p.helper === this.active || p.holiday_helper === this.active);
    const ids = (linked.length ? linked : targets).map(([id]) => id);
    const label = (id: string) => {
      const value = presets?.[this.defaults[id]?.eco ?? "eco"]?.temperature;
      return Number.isFinite(value) ? this.format(value) + " " + this.unit : "—";
    };
    if (!ids.length) return label("");
    const values = ids.map(label);
    return new Set(values).size === 1 ? values[0]
      : ids.map((id, i) => this.name(id) + " · " + values[i]).join(" / ");
  }
  roomName(room: string) {
    return this.hass.areas?.[room]?.name || this.name(room);
  }
  defaultKey(room: string, plan: string) {
    const target = this.planProfiles(plan).find(([id]) => this.roomKey(id) === room);
    return target && this.defaults[target[0]]?.comfort || "comfort";
  }
  reference(data: Data, room: string, fallback: string) {
    return data["ms_room_" + room] ?? (data.ms_temperature != null
      ? "legacy:" + Number(data.ms_temperature) : data.ms_profile || fallback);
  }
  get presets(): Data {
    return this.books[this.currentRoom] ?? {};
  }
  entities: Data = {};
  categories: Data[] = [];
  targets?: Record<string, HeatingTarget>;
  loaded = false;
  private unsubscribe?: () => void;
  private unsubscribeTargets?: () => void;
  private help?: Help;
  private generation = 0;
  private timer?: number;
  private finishDrag?: () => void;
  private dragTimer?: number;
  constructor() {
    super();
    this.active = "";
    this.mode = "dashboard";
    this.error = "";
    this.busy = false;
    this.draft = null;
  }
  setConfig(config: Data) {
    this.selected = "";
    this.mode = config.mode === "week" ? "week" : "dashboard";
    this.active = config.schedule || "";
  }
  static getStubConfig() {
    return { type: "custom:modern-schedule", mode: "dashboard" };
  }
  static getConfigElement() {
    return document.createElement("modern-schedule-editor");
  }
  getCardSize() {
    return 10;
  }
  get t() {
    return labels[this.language];
  }
  get language() {
    return this.hass.language?.startsWith("en") ? "en" : "de";
  }
  get unit() {
    return this.hass.config.unit_system.temperature;
  }
  get plan() {
    return this.plans.find((p) => p.id === this.active);
  }
  get ids() {
    return Object.keys(this.targets ?? {});
  }
  name(id: string) {
    return this.hass.states[id]?.attributes.friendly_name || this.hass.entities?.[id]?.name || id;
  }
  room(id: string) {
    return this.hass.areas?.[area(this.hass, id) || ""]?.name || this.name(id);
  }
  tip(key: HelpKey) {
    return helpText(this.hass.language || "de", key);
  }
  button(key: HelpKey, label: string, action: () => unknown, accessible = label) {
    return html`<button type="button" data-help=${this.tip(key)} aria-description=${this.tip(key)}
      aria-label=${accessible} ?data-help-close=${key === "cancel"} @click=${action}>${label}</button>`;
  }
  helpButton(section: string) {
    return html`<button type="button" data-help-toggle data-help=${this.tip("help")}
      aria-description=${this.tip("help")} aria-expanded=${!!this.help?.enabled} aria-controls=${section}
      @click=${(e: Event) => { this.help?.toggle(this.renderRoot as ShadowRoot, e.currentTarget as HTMLElement); this.requestUpdate(); }}>${this.t.help}</button>`;
  }
  helpContent(section: string, kind?: string) {
    const helpKeys: Record<string, HelpKey> = {
      area: "area", assign: "assign", block: "profile", copy: "copy", days: "days", legacy: "unlinkLegacy", new: "new",
      preset: this.draft?.key ? "editPreset" : "addPreset", remove: "removePlan", rename: "rename", savedTargets: "savedTargets",
    };
    const key = kind ? helpKeys[kind] : this.mode === "week" ? "week" : this.mode === "profiles" ? "profiles" : "rooms";
    return html`<section class="help-content" id=${section} aria-label=${this.t.help}
      ?hidden=${!this.help?.enabled || Boolean(kind) !== Boolean(this.draft)}>
      <p>${this.tip(key || "help")}</p>
      <p>${this.tip("helpControls")}</p>
    </section>`;
  }
  tooltip() {
    return html`<div class="tooltip" popover="manual" role="tooltip" hidden></div>`;
  }
  controls(id: string) {
    return this.targets?.[id]?.controls ?? [id];
  }
  legacy(id: string) {
    return (this.targets?.[id]?.members ?? []).filter((member) => this.rooms[member]);
  }
  savedTargets() {
    if (!this.plan) return [];
    const represented = new Set(this.ids.flatMap((id) => [id, ...this.legacy(id)]));
    return Object.keys(this.rooms).filter((id) => !represented.has(id) && this.rooms[id].helper === this.active);
  }
  effectiveProfiles() {
    const covered = new Set(this.ids.flatMap((id) => this.rooms[id] ? this.legacy(id) : []));
    return Object.entries(this.rooms).filter(([id]) => !covered.has(id));
  }
  planProfiles(planId: string) {
    return this.effectiveProfiles().filter(([, p]) => p.helper === planId || p.holiday_helper === planId);
  }
  format(value: number) {
    return formatTemperature(value, this.hass.language || "de");
  }
  reading(id: string, key: string) {
    const values = this.controls(id).map((eid) => this.hass.states[eid]?.attributes[key])
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
    if (!values.length) return "—";
    const low = Math.min(...values), high = Math.max(...values);
    return this.format(low) + (low === high ? "" : "–" + this.format(high)) + " " + this.unit;
  }
  ws(type: string, data: Data = {}) {
    return this.hass.callWS({ type, ...data });
  }
  connectedCallback() {
    super.connectedCallback();
    this.help ??= new Help(this.renderRoot as ShadowRoot);
    if (this.hass) this.start();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.generation++;
    this.unsubscribe?.();
    this.unsubscribeTargets?.();

    this.help?.hide();
    clearInterval(this.timer);
    clearTimeout(this.dragTimer);
    this.finishDrag = undefined;
    this.loaded = false;
  }
  updated() {
    const picker = this.renderRoot.querySelector<HTMLSelectElement>("select.plans");
    if (picker && picker.value !== this.active) picker.value = this.active;
    const dialog = this.renderRoot.querySelector("dialog");
    if (!this.draft && dialog?.open) {
      this.help?.hide();
      if (this.help) this.help.enabled = false;
      dialog.close();
      this.requestUpdate();
    }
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
    this.hass.connection
      ?.subscribeMessage<Record<string, HeatingTarget>>((targets) => {
        if (generation === this.generation) {
          this.targets = targets;
          this.requestUpdate();
        }
      }, { type: "modern_schedule/subscribe_targets" })
      .then((unsubscribe) => {
        if (generation === this.generation) this.unsubscribeTargets = unsubscribe;
        else unsubscribe();
      })
      .catch(() => { /* An older backend still returns the normal schedule data. */ });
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
      const draft = this.draft;
      await fn();
      if (this.draft === draft) {
        this.renderRoot.querySelector("dialog")?.close();
        this.draft = null;
      }
      if (draft?.kind !== "preset") await this.refresh();
    } catch (e) {
      if (this.draft?.kind === "preset") {
        delete this.draft.remove;
        delete this.draft.confirmReset;
      }
      this.fail(e);
    } finally {
      this.busy = false;
    }
  }
  async refresh() {
    const revision = ++this.revision;
    const [plans, rooms, settings, categories] = await Promise.all([
      this.ws("schedule/list"),
      this.ws("modern_schedule/profiles"),
      this.ws("modern_schedule/settings"),
      this.ws("config/category_registry/list", { scope: "automation" }),
    ]);
    if (revision !== this.revision) return;
    this.plans = sortedPlans(plans, this.language);
    this.rooms = rooms;
    this.entities = settings.entities;
    this.targets = settings.targets;
    this.books = settings.room_presets;
    this.defaults = settings.defaults;
    this.categories = categories;
    if (!this.plan) this.active = this.plans[0]?.id || "";
    this.requestUpdate();
  }
  show(kind: string, values: Data = {}) {
    this.help?.hide();
    if (this.help) this.help.enabled = false;
    this.error = "";
    if (kind === "preset") values = { ...values, room: this.currentRoom, previous: this.presets };
    this.draft = { kind, ...structuredClone(values) };
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
    });
  }
  field(key: string, label: string, type = "text", placeholder = "") {
    const d = this.draft!;
    if (type === "number") return this.temperatureField(key, label);
    const hint = this.tip("name");
    return html`<label
      >${label}<input
        type=${type}
        required
        placeholder=${placeholder || nothing}
        data-help=${hint}
        aria-description=${hint}
        .value=${String(d[key] ?? "")}
        @input=${(e: any) => {
          d[key] = e.target.value;
        }}
    /></label>`;
  }
  limits(ids: string[]) {
    const controlIds = [...new Set(ids.flatMap((id) => this.controls(id)))];
    const attributes = controlIds.map((id) => this.hass.states[id]?.attributes).filter(Boolean);
    const lows = attributes.map((attrs) => attrs!.min_temp).filter(Number.isFinite);
    const highs = attributes.map((attrs) => attrs!.max_temp).filter(Number.isFinite);
    return [lows.length ? Math.max(...lows) : -Infinity, highs.length ? Math.min(...highs) : Infinity];
  }
  temperatureField(key: string, label: string) {
    const draft = this.draft!;
    const ids = this.ids.filter(id => this.roomKey(id) === draft.room);
    const [lower, upper] = this.limits(ids);
    let value;
    try { value = readTemperature(draft[key]); }
    catch { value = this.unit === "°F" ? 70 : 21; }
    const min = Number.isFinite(lower) ? lower : Math.min(value, this.unit === "°F" ? 40 : 5);
    const max = Number.isFinite(upper) ? upper : Math.max(value, this.unit === "°F" ? 100 : 35);
    const hint = this.tip("temperature");
    const change = (next: number | string) => {
      draft[key] = next;
      this.requestUpdate();
    };
    return html`<div class="temperature">
      <label>${label}
        <input type="text" inputmode="decimal" required data-help=${hint} aria-description=${hint}
          .value=${typeof draft[key] === "number" ? this.format(draft[key]) : String(draft[key] ?? "")}
          @input=${(event: Event) => change((event.target as HTMLInputElement).value)} />
      </label>
      <div class="temperature-controls">
        ${this.button("minus", "−", () => change(adjustTemperature(value, -1, min, max)), this.tip("minus"))}
        ${this.button("plus", "+", () => change(adjustTemperature(value, 1, min, max)), this.tip("plus"))}
      </div>
    </div>`;
  }
  select(key: string, label: string, items: [string, string][], blank = "", missingLabel = "") {
    const d = this.draft!;
    return html`<label
      >${label}<select
        aria-label=${label}
        data-help=${this.tip(key as HelpKey)} aria-description=${this.tip(key as HelpKey)}
        .value=${String(d[key] ?? "")}
        @change=${(e: any) => {
          d[key] = e.target.value;
          this.requestUpdate();
        }}
      >
        ${blank ? opt("", blank, d[key]) : nothing}${items.map(([v, t]) => opt(v, t, String(d[key] ?? "")))}
        ${missingLabel && d[key] && !items.some(([id]) => id === d[key])
          ? html`<option value=${d[key]} selected disabled>${missingLabel}</option>` : nothing}
      </select></label
    >`;
  }
  profileView() {
    const t = this.t;
    const entries = Object.entries(this.presets);
    return html`<div class="actions">
        ${this.button("addPreset", this.t.addPreset, () => this.show("preset", { name: "", temperature: this.unit === "°F" ? 70 : 21 }))}
      </div>
      <h2>${t.temperatureProfiles} · ${this.roomName(this.selected)}</h2>
      <div class="rooms">
        ${entries.map(([key, v]) => html`<button data-help=${this.tip("editPreset")} aria-description=${this.tip("editPreset")} @click=${() => this.show("preset", { key, ...v })}>${v.name} · ${this.format(v.temperature)} ${this.unit}</button>`)}
      </div>`;
  }
  validHolidaySchedule(id: string) {
    const state = this.hass.states[this.entities[id]];
    return state?.attributes.editable && ["on", "off"].includes(state.state) && this.plans.some((plan) => plan.id === id);
  }
  holidaySchedules(): [string, string][] {
    return this.plans.filter((plan) => this.validHolidaySchedule(plan.id)).map((plan) => {
      const rooms = new Set(this.planProfiles(plan.id)
        .map(([id]) => this.hass.areas?.[area(this.hass, id) || ""]?.name).filter(Boolean));
      return [plan.id, [plan.name, ...rooms].join(" · ")];
    });
  }
  holidayWarnings(profile: Data) {
    if (!profile.holiday) return [];
    const sensor = this.hass.states[profile.holiday];
    const warnings = [];
    if (!sensor || !["on", "off"].includes(sensor.state)) warnings.push(this.t.holidaySensorMissing);
    if (profile.holiday_helper && !this.validHolidaySchedule(profile.holiday_helper)) warnings.push(this.t.holidayScheduleMissing);
    return warnings;
  }
  scheduleContext(room: string) {
    const profile = this.rooms[room];
    const vacation = this.hass.states[profile?.vacation]?.state === "on";
    const holiday = !vacation && this.hass.states[profile?.holiday]?.state === "on";
    const alternate = Boolean(holiday && profile?.holiday_helper && this.validHolidaySchedule(profile.holiday_helper));
    const id = alternate ? profile?.holiday_helper : profile?.helper;
    return { id, vacation, holiday, alternate, state: this.hass.states[this.entities[id]] };
  }
  weekdayLabel(day: string) {
    return (this.language === "en" ? englishDays : names)[days.indexOf(day)];
  }
  status(id: string, context: ReturnType<Schedule["scheduleContext"]>) {
    const p = this.rooms[id], s = context.state, attr = s?.attributes || {};
    if (!p) return this.legacy(id).length ? this.t.legacy : this.t.unassigned;
    if (!context.vacation && (!s || !["on", "off"].includes(s.state))) return this.t.missing;
    const room = this.roomKey(id), base = this.defaults[id];
    const key = context.vacation ? p.vacation_profile : s.state === "off"
      ? base?.eco || "eco" : this.reference(attr, room, base?.comfort || "comfort");
    return this.books[room]?.[key]?.name || this.t.missing;
  }
  rememberPlan(room: string, plan: string) {
    for (const [id] of this.planProfiles(plan)) {
      if (this.roomKey(id) !== room) continue;
      const key = this.selectionKey(id);
      this.editingPlans.set(key, plan);
      try {
        sessionStorage.setItem(key, plan);
      } catch { /* The in-memory choice still works. */ }
    }
  }
  selectionKey(id: string) {
    const { id: effective, vacation } = this.scheduleContext(id);
    return "modern-schedule:plan:" + JSON.stringify([this.roomKey(id), id, effective, vacation]);
  }
  editingPlan(id: string, fallback: string) {
    const key = this.selectionKey(id);
    let chosen = this.editingPlans.get(key);
    try {
      chosen ??= sessionStorage.getItem(key) ?? undefined;
    } catch { /* Storage may be disabled in embedded dashboards. */ }
    const profile = this.rooms[id];
    return chosen && (chosen === profile?.helper || chosen === profile?.holiday_helper)
      && this.plans.some(plan => plan.id === chosen) ? chosen : fallback;
  }
  settingsButton(id: string, name = this.name(id)) {
    return this.button(this.targets?.[id]?.group ? "group" : "assign", "⚙", () => this.assign(id), `${this.t.settings} · ${name}`);
  }
  dashboard() {
    const groups = new Map<string, string[]>();
    for (const id of this.ids) {
      const key = area(this.hass,id) || "";
      const group = groups.get(key) || [];
      group.push(id);
      groups.set(key, group);
    }
    if (!groups.size && this.targets) return html`<p>${this.t.noHeatingTargets}</p>`;
    return html`<div class="rooms">
      ${[...groups.entries()].filter(([key]) => key).map(([, ids]) => {
        const assigned = ids.filter((id) => this.rooms[id] || this.legacy(id).length);
        const shown = assigned.length ? assigned : ids.slice(0, 1);
        return html`<article>
            <div class="room-heading"><h3>${this.room(ids[0])}</h3>
            ${shown.length === 1 ? this.settingsButton(shown[0], this.room(ids[0])) : nothing}</div>
            ${shown.map((id) => {
              const p = this.rooms[id],
                group = this.targets?.[id]?.group,
                legacy = p ? [] : this.legacy(id),
                oldPlans = [...new Set(legacy.map((member) => this.scheduleContext(member).id))],
                context = this.scheduleContext(id),
                plan = this.plans.find((x) => x.id === (context.id || (oldPlans.length === 1 ? oldPlans[0] : undefined))),
                next = this.hass.states[this.entities[plan?.id || ""]]?.attributes.next_event;
              const warnings = p ? this.holidayWarnings(p) : [];
              const missing = [
                ...this.controls(id),
                p?.vacation,
              ].filter(
                (e) =>
                  e &&
                  (!this.hass.states[e] ||
                    ["unknown", "unavailable"].includes(
                      this.hass.states[e].state,
                    )),
              );
              return html`<div class="device">
                <div class="device-heading">
                <button
                  class="summary"
                  type="button"
                  data-help=${this.tip("summary")} aria-description=${this.tip("summary")}
                  @click=${() => {
                    if (plan) {
                      this.selected = this.roomKey(id);
                      this.active = this.editingPlan(id, plan.id);
                      this.mode = "week";
                    } else this.assign(id);
                  }}
                >
                  <small
                    >${group ? this.t.group + " · " : ""}${this.name(id)}${context.vacation ? " · " + this.t.vacation : plan ? " · " + (context.alternate ? this.t.holiday + " · " : "") + plan.name : ""}</small
                  ><strong
                    >${this.reading(id, "current_temperature")}</strong
                  >
                  ${missing.length ? html`<small>${this.t.missing} · ${missing.map(id => this.name(id)).join(", ")}</small>` : nothing}<span
                    >${this.status(id, context)}${legacy.length ? " · " + legacy.length : ""} ·
                    ${this.reading(id, "temperature")}</span
                  >
                  ${context.vacation ? nothing : html`<small
                    >${this.t.next} ·
                    ${next ? new Date(next).toLocaleString(this.hass.language, { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: (this.hass.config as any).time_zone }) : "—"}</small
                  >`}
                </button>
                ${shown.length > 1 ? this.settingsButton(id) : nothing}
                </div>
                ${warnings.map((warning) => html`<p class="schedule-warning" role="status">${warning}</p>`)}
              </div>`;
            })}
          </article>`;
      })}
    </div>
    ${groups.has("")?html`<details><summary>${this.t.devicesWithoutRoom} (${groups.get("")!.length})</summary>
      ${groups.get("")!.map(id=>html`<p>${this.name(id)} ${this.settingsButton(id)}
      ${this.button("area",this.t.chooseRoom,()=>this.show("area",{id,key:"",device:this.hass.entities?.[id]?.device_id}))}</p>`)}</details>`:nothing}`;
  }
  choices(id:string){
    const key=area(this.hass,id);
    return key&&this.ids.includes(id)?this.ids.filter(k=>area(this.hass,k)===key&&(k===id||!this.rooms[k])):[id];
  }
  assign(id: string) {
    const legacy = this.legacy(id).map((member) => this.rooms[member]);
    const shared = legacy.length && legacy.every((p) => same(p, legacy[0])) ? legacy[0] : {};
    const p = this.rooms[id] ?? shared;
    this.show("assign", {
      id,oldId:id,
      helper: this.active,
      category: "Modern-Schedule",
      ...p,
    });
  }
  async replaceThermostat(d: Data, profile: Data) {
    if (d.oldId === d.id || !d.oldId) return this.configure(d.id, profile);
    const previous = this.rooms[d.oldId];
    if (!previous && !this.rooms[d.id])return this.configure(d.id,profile);
    if (!previous || this.rooms[d.id])
      throw Error(this.t.assignmentChanged);
    await this.configure(d.oldId, null);
    try {
      await this.configure(d.id, profile);
    } catch (error) {
      await this.configure(d.oldId, previous);
      throw error;
    }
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
        this.entities[p?.holiday_helper || ""],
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
      throw Error(this.t.scheduleChanged);
    return current;
  }
  // Clean legacy metadata only on explicit writes. Keep other integrations' data.
  schedulePayload(plan: Data) {
    const payload = structuredClone(plan);
    for (const day of days) {
      for (const block of payload[day] ?? []) {
        if (block.data) delete block.data.ms_priority;
      }
    }
    return payload;
  }
  async updatePlan(plan: Data, patch: Data) {
    const { id, ...current } = await this.fresh(plan);
    await this.ws("schedule/update", this.schedulePayload({ ...current, ...patch, schedule_id: id }));
  }
  defaultRole(d: Data) {
    return ["comfort", "eco"].find(role => d.key?.startsWith("default:" + role + ":") &&
      Object.entries(this.defaults).some(([id, roles]) =>
        this.roomKey(id) === d.room && roles[role] === d.key));
  }
  async save() {
    const t = this.t;
    const d = this.draft!,
      plan = d.plan;
    if (["new", "copy", "rename"].includes(d.kind)) {
      const name = d.name.trim();
      if (!name) throw Error(t.missingName);
      if (d.kind === "rename") return this.updatePlan(plan, { name });
      const { id, ...source } =
        d.kind === "copy" ? await this.fresh(plan) : empty();
      this.selected = this.currentRoom;
      this.active = (await this.ws("schedule/create", this.schedulePayload({ ...source, name }))).id;
      this.mode = "week";
      return;
    }
    if (d.kind === "remove") {
      await this.fresh(plan);
      if (
        Object.values(await this.ws("modern_schedule/profiles")).some(
          (p: any) => p.helper === plan.id || p.holiday_helper === plan.id,
        )
      )
        throw Error(t.unlinkBeforeDeleting);
      await this.ws("schedule/delete", { schedule_id: plan.id });
      return;
    }
    if (d.kind === "days") {
      if (!d.targets.length) throw Error(t.selectDays);
      return this.updatePlan(
        plan,
        Object.fromEntries(
          d.targets.map((day: string) => [day, plan[d.source] || []]),
        ),
      );
    }
    if (d.kind === "preset") {
      const next: Data = { ...d.previous };
      if (d.room !== this.currentRoom) throw Error(t.targetChanged);
      if (d.remove) {
        if (["comfort", "eco"].includes(d.key)) throw Error(t.protectedProfile);
        const assigned = Object.entries(this.rooms).filter(([id]) => this.roomKey(id) === d.room);
        const vacation = assigned.find(([, p]) => p.vacation_profile === d.key);
        if (vacation) throw Error([t.profileInUse, t.vacation, this.name(vacation[0])].join(" · "));
        for (const schedule of await this.ws("schedule/list")) {
          const linked = assigned.some(([, p]) => p.helper === schedule.id || p.holiday_helper === schedule.id);
          for (const day of days) {
            // Unlabelled blocks inherit the replacement default after confirmation.
            const block = schedule[day]?.find((b: Data) =>
              b.data?.["ms_room_" + d.room] === d.key ||
              (linked && this.reference(b.data || {}, d.room, "comfort") === d.key));
            if (block) throw Error([t.profileInUse, schedule.name, this.weekdayLabel(day),
              block.from.slice(0, 5) + "–" + block.to.slice(0, 5)].join(" · "));
          }
        }
        if (this.defaultRole(d) && !d.confirmReset) {
          throw Error(t.targetChanged);
        }
        delete next[d.key];
      } else {
        const name = d.name.trim();
        if (
          !name ||
          Object.entries(next).some(([k, p]) => k !== d.key && p.name === name)
        )
          throw Error(t.invalidProfileName);
        const key = d.key || Array.from(crypto.getRandomValues(new Uint32Array(4)),
          (word) => word.toString(16).padStart(8, "0")).join("");
        const [low, high] = this.limits(this.ids.filter(id => this.roomKey(id) === d.room));
        const value = readTemperature(d.temperature);
        if (value !== next[key]?.temperature && (value < low || value > high)) throw Error(t.temperatureOutOfRange);
        next[key] = {
          ...next[key],
          name,
          temperature: value,
        };
      }
      const saved = await this.ws("modern_schedule/settings", {
        room: d.room, presets: next, previous: d.previous,
        ...(d.remove && d.confirmReset ? { reset_default: d.key } : {}),
      });
      this.revision++;
      this.books = saved.room_presets;
      this.defaults = saved.defaults;
      this.mode = "profiles";
      return;
    }
    if (d.kind === "area") {
      if (!d.key || !this.hass.areas[d.key])
        throw Error(t.chooseRoom);
      if (area(this.hass, d.id))
        throw Error(t.alreadyAssignedArea);
      const device=this.hass.entities?.[d.id]?.device_id;
      if(device!==d.device)throw Error(t.deviceChanged);
      if(device)await this.ws("config/device_registry/update",{device_id:device,area_id:d.key});
      else await this.ws("config/entity_registry/update",{entity_id:d.id,area_id:d.key});
      return;
    }
    if (d.kind === "assign") {
      if(d.id!==d.oldId&&!this.choices(d.oldId).includes(d.id))throw Error(t.targetChanged);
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
        category: d.category.trim() || "Modern-Schedule",
      };
      if (d.holiday) {
        p.holiday = d.holiday;
        if (d.holiday_helper) p.holiday_helper = d.holiday_helper;
      }
      if (d.vacation) {
        if (!this.books[this.roomKey(d.id)]?.[d.vacation_profile]) throw Error(t.selectTemperatureProfile);
        p.vacation = d.vacation;
        p.vacation_profile = d.vacation_profile;
      }
      await this.replaceThermostat(d,p);
      this.active = p.helper;
      return;
    }
    if (d.kind === "legacy") {
      for (const id of this.legacy(d.id)) await this.configure(id, null);
      return;
    }
    if (d.kind === "block") {
      const blocks = plan[d.day] || [],
        data = { ...blocks[d.index]?.data };
      if (d.remove) return this.updatePlan(plan, { [d.day]: changeDay(blocks, d.index, null) });
      if (d.room) {
        const saved = await this.ws("modern_schedule/settings");
        if (!saved.room_presets[d.room]?.[d.profile]) throw Error(t.selectTemperatureProfile);
        data["ms_room_" + d.room] = d.profile;
      }
      const b = { from: d.from, to: d.to, data };
      await this.updatePlan(plan, {
        [d.day]: changeDay(blocks, d.index, b),
      });
    }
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
      room: this.currentRoom,
      profile: this.reference(data, this.currentRoom, this.defaultKey(this.currentRoom, plan.id)),
    });
  }
  dialogBody(d: Data) {
    const t = this.t;
    const items: Data = this.books[d.kind === "assign" ? this.roomKey(d.id) : d.room] || {};
    const presets = Object.entries(items).map(
      ([k, p]) =>
        [k, p.name + " · " + this.format(p.temperature) + " " + this.unit] as [
          string,
          string,
        ],
    );
    const sensors = (re: RegExp) =>
      Object.keys(this.hass.states)
        .filter((k) => re.test(k))
        .map((k) => [k, this.name(k)] as [string, string]);
    const dayOptions = days.map((day) => [day, this.weekdayLabel(day)] as [string, string]);
    switch (d.kind) {
      case "area":
        return html`<p>${this.name(d.id)}</p>
          ${this.select(
            "key",
            t.haArea,
            Object.entries(this.hass.areas || {}).map(([k, a]) => [k, a.name]),
            t.chooseRoom,
          )}
          <p>
            ${d.device ? t.deviceArea : t.entityArea}
          </p>`;
      case "assign":
        return html`${this.select("id",t.controllingThermostat,this.choices(d.oldId).map(k=>[k,this.name(k)]))}
        ${d.oldId!==d.id&&this.rooms[d.oldId]?html`<p>${t.transferPlan(this.name(d.oldId), this.name(d.id))}</p>`:nothing}
        ${this.rooms[d.id]&&this.choices(d.id).length>1?this.button("more",t.addThermostat,()=>this.assign(this.choices(d.id).find(k=>k!==d.id)!)):nothing}
         ${this.select(
            "helper",
            t.plan,
            this.plans.map((s) => [s.id, s.name]),
            t.createHelper,
          )}
          ${this.button("profiles", t.profiles, () => {
            this.selected = this.roomKey(d.id);
            this.active = d.helper || this.active;
            this.mode = "profiles";
            this.draft = null;
          })}
          <fieldset class="holiday-settings">
            <legend>${t.holiday}</legend>
            ${this.select("holiday", t.holidaySensor, sensors(/^binary_sensor\./), t.none, `${d.holiday} · ${t.missing}`)}
            ${d.holiday ? html`
              ${this.select("holiday_helper", t.holidaySchedule, this.holidaySchedules(), t.holidayNormal, t.missing)}
              ${this.holidayWarnings(d).map((warning) => html`<p class="schedule-warning" role="status">${warning}</p>`)}
            ` : html`<p>${t.holidayInactive}</p>`}
          </fieldset>
          ${d.vacation || sensors(/^(input_boolean|binary_sensor)\./).length ? html`
            ${this.select("vacation", t.vacation, sensors(/^(input_boolean|binary_sensor)\./), t.none, `${d.vacation} · ${t.missing}`)}
            ${d.vacation ? this.select("vacation_profile", t.profile, presets, t.selectProfile) : nothing}` : nothing}
          <label
            >${t.automationCategory}<input
              list="categories"
              data-help=${this.tip("category")} aria-description=${this.tip("category")}
              .value=${d.category}
              @input=${(e: any) => (d.category = e.target.value)}
          /></label>
          <datalist id="categories">
            ${this.categories.map((c) => html`<option value=${c.name}></option>`)}
          </datalist>
          <p>${this.targets?.[d.id]?.group ? t.wholeGroup : t.applyPlan(this.name(d.id))}</p>
          ${
            this.rooms[d.id]
              ? this.button("unlink", t.unlink, () => {
                  d.unlink = true;
                  this.run(() => this.save());
                })
              : nothing
          }
          ${this.legacy(d.id).length ? this.button("unlinkLegacy", t.unlinkLegacy, () => this.show("legacy", {id: d.id})) : nothing}`;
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
        if (d.profile && !presets.some(([value]) => value === d.profile)) {
          presets.push([d.profile, `(${t.notAvailable})`]);
        }
        return html`<div class="pair">
            ${this.select("from", t.from, times("from"))}${this.select("to", t.to, times("to"))}
          </div>
          ${d.room ? this.select("profile", t.temperatureProfile, presets) : t.noAssignment}
          ${
            d.index >= 0
              ? this.button("removeBlock", t.remove, () => {
                  d.remove = true;
                  this.run(() => this.save());
                })
              : nothing
          }`;
      }
      case "days":
        return html`${this.select("source", t.copyFrom, dayOptions)}
          <div class="actions">
            ${this.button("all", t.allDays, () => {
              d.targets = days.filter((k) => k !== d.source);
              this.requestUpdate();
            })}${this.button("weekend", t.weekend, () => {
              d.targets = days.slice(5);
              this.requestUpdate();
            })}
          </div>
          ${dayOptions.map(([k, name]) => html`<label class="check"><input type="checkbox" data-help=${this.tip("day")} aria-description=${this.tip("day")} .checked=${d.targets.includes(k)} @change=${(e: any) => (d.targets = e.target.checked ? [...d.targets, k] : d.targets.filter((x: string) => x !== k))} />${name}</label>`)}
          <p>${t.replaceDays}</p>`;
      case "preset": {
        const role = this.defaultRole(d);
        if (d.confirmReset && role) {
          const label = (p: Data) => p.name + " · " + this.format(p.temperature) + " " + this.unit;
          return html`<p>${t.resetDefault(label(d.previous[d.key]), label(d.previous[role]))}</p>`;
        }
        return html`${this.field("name", t.name)}${this.field("temperature", t.temperature + " · " + this.unit, "number")}${
          d.key
            ? this.button("removePreset", t.remove, () => {
                if (role) {
                  d.confirmReset = true;
                  this.error = "";
                  this.requestUpdate();
                  return;
                }
                d.remove = true;
                this.run(() => this.save());
              })
            : nothing
        }`;
      }
      case "remove":
        return html`<p>${t.confirmDelete(d.plan.name)}</p>`;
      case "legacy":
        return html`<p>${this.tip("unlinkLegacy")}</p>`;
      case "savedTargets":
        return html`<p>${t.savedTargetsInfo}</p><div class="actions">
          ${this.savedTargets().map((id) => this.button("assign", this.name(id), () => this.assign(id)))}
        </div>`;
      default:
        return this.field("name", t.name);
    }
  }
  trackMinute(track: HTMLElement, x: number) {
    const box = track.getBoundingClientRect();
    return Math.max(0, Math.min(1440, Math.round(((x - box.left) / box.width) * 96) * 15));
  }
  trackClick(e: MouseEvent, day: string) {
    if (this.help?.enabled) return;
    if (this.finishDrag) {
      this.finishDrag();
      return;
    }
    const track = e.currentTarget as HTMLElement;
    const block = (e.target as HTMLElement).closest<HTMLElement>(".block");
    const start = this.trackMinute(track, e.clientX);
    this.edit(day, block ? Number(block.dataset.index) : -1,
      block ? undefined : dragRange("new", 0, 0, start, start));
  }
  drag(e: PointerEvent, day: string) {
    if (e.button !== 0 || this.help?.enabled) return;
    const track = e.currentTarget as HTMLElement,
      block = (e.target as HTMLElement).closest<HTMLElement>(".block"),
      index = block ? Number(block.dataset.index) : -1;
    const old = this.plan?.[day]?.[index],
      at = (x: number) => this.trackMinute(track, x);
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
    track.onpointermove = (ev) => {
      if (!range && Math.abs(ev.clientX - e.clientX) < 4) return;
      if (!range) track.setPointerCapture(e.pointerId);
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
      if (!range) return;
      // Let the gesture's click finish before showing a modal under the pointer.
      // Some touch browsers omit the click after a drag.
      this.finishDrag = () => {
        clearTimeout(this.dragTimer);
        this.finishDrag = undefined;
        this.edit(day, index, range);
      };
      this.dragTimer = window.setTimeout(this.finishDrag, 350);
    };
  }
  week() {
    const p = this.plan;
    const t = this.t;
    if (!p) return html`<p>${t.createPlan}</p>`;
    return html`<section class="week">
      <div class="title">
        <h2>${this.t.week} · ${p.name}</h2>
        ${this.button("days", t.copyDays, () => this.show("days", { source: days[0], targets: [], plan: p }))}
      </div>
      <div class="axis">
        ${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((n) => html`<span>${n}</span>`)}
      </div>
      ${days.map(
        (day) =>
          html`<div class="row">
            <span>${this.weekdayLabel(day).slice(0, 2)}</span>
            <div
              class="track"
              @pointerdown=${(e: PointerEvent) => this.drag(e, day)}
              @click=${(e: MouseEvent) => this.trackClick(e, day)}
            >
              ${(p[day] || []).map((b: Data, j: number) => {
                const a = minutes(b.from),
                  z = minutes(b.to),
                  d = b.data || {},
                  item = this.presets[this.reference(d, this.currentRoom, this.defaultKey(this.currentRoom, p.id))],
                  text = item ? item.name + " · " + this.format(item.temperature) + " " + this.unit : t.fromRoom;
                return html`<button
                  class="block"
                  type="button"
                  data-index=${j}
                  style=${"left:" + a / 14.4 + "%;width:" + (z - a) / 14.4 + "%"}
                  aria-label=${clock(a) + "–" + clock(z) + " · " + text}
                  data-help=${clock(a) + "–" + clock(z) + " · " + text + ". " + this.tip("block")}
                  aria-description=${this.tip("block")}
                >
                  ${text}
                </button>`;
              })}
            </div>
            ${this.button("addBlock", "+", () => this.edit(day, -1), this.weekdayLabel(day) + " · " + this.tip("addBlock"))}
          </div>`,
      )}
      <p class="legend">${this.t.ecoLegend} <strong>(${this.ecoLabel()})</strong>.</p>
    </section>`;
  }
  render() {
    if (!this.hass) return nothing;
    const t = this.t,
      p = this.plan,
      d = this.draft;
    const room = this.mode === "dashboard" ? "" : this.currentRoom;
    const assigned = this.ids.filter(
      (id) => p && ([id, ...(!this.rooms[id] ? this.legacy(id) : [])].some((target) =>
        this.rooms[target]?.helper === p.id || this.rooms[target]?.holiday_helper === p.id)),
    );
    const title = d
      ? (
          {
            area: t.chooseRoom,
            assign: this.room(d.id || ""),
            block: this.weekdayLabel(d.day) + (d.room ? " · " + this.roomName(d.room) : ""),
            days: t.copyDays,
            preset: t.temperatureProfile + " · " + this.roomName(d.room),
            new: t.new,
            copy: t.copy,
            rename: t.rename,
            remove: t.remove,
            legacy: t.unlinkLegacy,
            savedTargets: t.savedTargets,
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
            <span>Modern-Schedule${room ? " · " + this.roomName(room) : ""}</span
            ><div class="header-actions">${this.helpButton("card-help")}
              ${this.localName === "modern-schedule-panel" ? this.button("menu", "☰", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })), this.tip("menu")) : nothing}</div>
          </header>
          ${this.helpContent("card-help")}
          <fieldset class="shell" ?disabled=${this.busy}>
            ${room ? html`<label
              >${t.plan}<select
                class="plans" aria-label=${t.plan}
                data-help=${this.tip("plan")} aria-description=${this.tip("plan")}
                @change=${(e: any) => {
                  this.selected = room;
                  this.active = e.target.value;
                  this.rememberPlan(room, this.active);
                  this.mode = "week";
                }}
              >
                ${this.plans.map((x) => opt(x.id, x.name, this.active))}
              </select></label
            >
            <div class="actions">
              ${this.button("new", t.new, () => this.show("new", { name: "" }))}${p ? html`${this.button("copy", t.copy, () => this.show("copy", { plan: p, name: p.name + " · " + t.copySuffix }))}${this.button("rename", t.rename, () => this.show("rename", { plan: p, name: p.name }))}${this.button("removePlan", t.remove, () => this.show("remove", { plan: p }))}` : nothing}${this.button("refresh", "↻", () => this.run(async () => {}), this.tip("refresh"))}
            </div>
            <p class="assigned">
              ${assigned.map((id) => [...new Set([this.room(id), this.name(id)])].join(" · ")).join("  /  ") || t.noAssignment}
            </p>
            ${this.savedTargets().length ? this.button("savedTargets", t.savedTargets, () => this.show("savedTargets")) : nothing}
            ` : nothing}
            ${this.mode === "dashboard" ? nothing : html`<nav>
              ${[
                ["dashboard", t.rooms, "rooms"],
                ["week", t.week, "week"],
                ...(room ? [["profiles", t.profiles, "profiles"]] : []),
              ].map(
                ([key, text, hint]) =>
                  html`<button
                    type="button"
                    aria-pressed=${this.mode === key}
                    data-help=${this.tip(hint as HelpKey)} aria-description=${this.tip(hint as HelpKey)}
                    class=${this.mode === key ? "primary" : ""}
                    @click=${() => { if (key !== "dashboard") this.selected = this.currentRoom; this.mode = key; }}
                  >
                    ${text}
                  </button>`,
              )}
            </nav>`}
            ${
              this.mode === "dashboard"
                ? this.dashboard()
                : this.mode === "week"
                  ? this.week()
                  : this.profileView()
            }
            ${!d && this.error ? html`<p role="alert">${this.error}</p>` : nothing}
          </fieldset>
          ${this.tooltip()}
          <dialog
            @cancel=${(e: Event) => { if (this.busy) e.preventDefault(); else this.draft = null; }}
            @close=${(e: Event) => { if (!(e.target as HTMLDialogElement).open) this.draft = null; }}
          >
            ${
              d
                ? html`<form ?inert=${this.busy}
                    @submit=${(e: Event) => {
                      e.preventDefault();
                      if (d.confirmReset) d.remove = true;
                      this.run(() => this.save());
                    }}
                  >
                    <div class="title">
                      <h2>${title}</h2>
                      <div class="header-actions">${this.helpButton("dialog-help")}${this.button("cancel", "×", () => (this.draft = null), this.tip("cancel"))}</div>
                    </div>
                    ${this.helpContent("dialog-help", d.kind)}
                    ${this.dialogBody(d)}
                    <p role="alert">${this.error}</p>
                    ${d.kind === "savedTargets" ? nothing : html`<footer>
                      <button class="primary" ?disabled=${this.busy}
                        data-help=${this.tip(d.confirmReset ? "removePreset" : d.kind === "remove" ? "removePlan" : d.kind === "legacy" ? "unlinkLegacy" : "save")}
                        aria-description=${this.tip(d.confirmReset ? "removePreset" : d.kind === "remove" ? "removePlan" : d.kind === "legacy" ? "unlinkLegacy" : "save")}>
                        ${d.kind === "remove" || d.confirmReset ? t.remove : t.save}
                      </button>
                    </footer>`}
                    ${this.tooltip()}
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
