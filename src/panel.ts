import { LitElement, html, nothing } from "lit";
import type { Hass, HeatingTarget, State } from "./native";
import { area } from "./area";
import "./editor";
import { Help, helpText, priorityExample, priorityHelp, profileExample, profileHelp, type HelpKey } from "./help";
import { adjustTemperature, formatTemperature, readTemperature, temperatureStep } from "./temperature";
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
type HolidayDay = State & { entity_id: string; weekday: string };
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
    assign: "Zuordnen",
    priority: "Priorität",
    prioritySource: "Prioritätenliste",
    choosePriority: "Priorität auswählen",
    addPriority: "Priorität anlegen",
    newOption: "Neue Option",
    firstOption: "Erste Option der Liste",
    name: "Name",
    managedInYaml: "Diese Prioritätenliste wird in der Home-Assistant-Konfiguration verwaltet. Öffne die Hilfe für ein Beispiel.",
    duplicateOption: "Diese Priorität ist bereits in der Liste vorhanden.",
    missingOption: "Gib eine Priorität ein.",
    missingName: "Gib einen Namen ein.",
    week: "Woche",
    temperatureProfile: "Temperaturprofil",
    temperature: "Temperatur",
    customTemperature: "Temperatur überschreiben",
    roomComfort: "Komfort je Raum",
    fromRoom: "Je Raum",
    noPriority: "Für eine eigene Priorität lege unter Profile eine Prioritätenliste an oder prüfe die Zuordnungen dieses Zeitplans.",
    notAvailable: "nicht verfügbar",
    addPreset: "Profil anlegen",
    inherit: "Wie im Raum",
    vacationInherit: "Wie im Zeitplan",
    vacation: "Urlaub",
    holiday: "Feiertag",
    holidaySensor: "Feiertagssensor",
    holidaySchedule: "Feiertags-Zeitplan",
    holidayWeekday: "Wochentag am Feiertag",
    holidayCalendarDay: "Aktueller Wochentag",
    holidayProfile: "Feiertagsprofil",
    holidayPriority: "Feiertagspriorität",
    holidayNormal: "Normalen Zeitplan verwenden",
    holidayBlockValues: "Werte des gewählten Zeitplans",
    holidayInactive: "Wähle einen Feiertagssensor, um die Feiertagsregel einzurichten.",
    holidaySensorMissing: "Der Feiertagssensor ist nicht verfügbar. Die Feiertagsregel ist ausgesetzt.",
    holidayScheduleMissing: "Der Feiertags-Zeitplan ist nicht verfügbar. Es gilt der normale Zeitplan.",
    holidayInverted: "Feiertagssignal umkehren",
    next: "Nächster Wechsel",
    none: "Keine",
    missing: "Nicht verfügbar",
    unassigned: "Kein Zeitplan zugeordnet",
    ecoLegend: "Ohne Block gilt die zugeordnete Eco-Temperatur.",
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
    linkProfiles: "Profile verknüpfen",
    profileHelper: "Profilhelfer",
    chooseProfileHelper: "Profilhelfer auswählen",
    noProfileHelpers: "Keine Profilhelfer gefunden.",
    unavailableLink: (profile: string, helper: string) => `Zuordnung prüfen · ${profile} fehlt in ${helper} oder der Helfer ist nicht verfügbar.`,
    helperInUse: "Dieser Helfer steuert bereits eine Raumpriorität. Wähle einen anderen Helfer.",
    noOptions: "Keine verfügbaren Optionen. Prüfe den Helfer in Home Assistant.",
    duplicateOptions: "Doppelte Optionen im Helfer.",
    optionMissing: "Option fehlt",
    switchHelper: (helper: string) => `Wechsel von ${helper}`,
    missingOptions: (options: string) => `Fehlende Optionen · ${options}. Groß- und Kleinschreibung beachten.`,
    allProfilesMatch: "Alle Profilnamen stimmen überein.",
    extraOptions: "Optionen ohne Profil",
    clearLinks: "Auswahl aufheben",
    saveLinks: "Zuordnung speichern",
    selectProfiles: "Wähle einen vorhandenen Helfer und markiere die passenden Profile.",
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
    invalidProfileName: "Profilname fehlt oder ist bereits vorhanden.",
    newOptionMissing: "Neue Option fehlt. Ergänze sie zuerst oder löse die Zuordnung.",
    alreadyAssignedArea: "Das Gerät hat bereits einen Bereich.",
    deviceChanged: "Gerät geändert. Bitte neu öffnen.",
    targetChanged: "Gerätezuordnung geändert. Bitte neu laden.",
    helperLinkedToProfiles: "Dieser Helfer ist bereits mit Temperaturprofilen verknüpft.",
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
    assign: "Assign",
    priority: "Priority",
    prioritySource: "Priority list",
    choosePriority: "Select priority",
    addPriority: "Add priority",
    newOption: "New option",
    firstOption: "First option in the list",
    name: "Name",
    managedInYaml: "This priority list is managed in the Home Assistant configuration. Open Help for an example.",
    duplicateOption: "This priority is already in the list.",
    missingOption: "Enter a priority.",
    missingName: "Enter a name.",
    week: "Week",
    temperatureProfile: "Temperature profile",
    temperature: "Temperature",
    customTemperature: "Override temperature",
    roomComfort: "Room comfort temperature",
    fromRoom: "Per room",
    noPriority: "To set a priority, add a priority list under Profiles or check the assignments for this schedule.",
    notAvailable: "unavailable",
    addPreset: "Add profile",
    inherit: "Room default",
    vacationInherit: "Use scheduled priority",
    vacation: "Vacation",
    holiday: "Holiday",
    holidaySensor: "Holiday sensor",
    holidaySchedule: "Holiday schedule",
    holidayWeekday: "Weekday to use on holidays",
    holidayCalendarDay: "Current weekday",
    holidayProfile: "Holiday temperature profile",
    holidayPriority: "Holiday priority",
    holidayNormal: "Use the regular schedule",
    holidayBlockValues: "Use the selected schedule’s values",
    holidayInactive: "Choose a sensor to set up the holiday rule.",
    holidaySensorMissing: "The holiday sensor is unavailable. The holiday rule is suspended.",
    holidayScheduleMissing: "The holiday schedule is unavailable. The regular schedule applies.",
    holidayInverted: "Invert holiday signal",
    next: "Next change",
    none: "None",
    missing: "Unavailable",
    unassigned: "No assigned schedule",
    ecoLegend: "Outside time blocks, the assigned Eco setpoint applies.",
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
    linkProfiles: "Link profiles",
    profileHelper: "Profile helper",
    chooseProfileHelper: "Select a profile helper",
    noProfileHelpers: "No profile helpers found.",
    unavailableLink: (profile: string, helper: string) => `Check assignment · ${profile} is missing from ${helper} or the helper is unavailable.`,
    helperInUse: "This helper already controls a room priority. Select another helper.",
    noOptions: "No options are available. Check the helper in Home Assistant.",
    duplicateOptions: "The helper contains duplicate options.",
    optionMissing: "Option missing",
    switchHelper: (helper: string) => `Switch from ${helper}`,
    missingOptions: (options: string) => `Missing options · ${options}. Capitalization must match.`,
    allProfilesMatch: "All profile names match.",
    extraOptions: "Options without a profile",
    clearLinks: "Clear selection",
    saveLinks: "Save assignment",
    selectProfiles: "Select an existing helper and check the matching profiles.",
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
    invalidProfileName: "Enter a unique profile name.",
    newOptionMissing: "The new option is missing. Add it first or unlink the assignment.",
    alreadyAssignedArea: "The device already has an area.",
    deviceChanged: "The device has changed. Reopen this dialog.",
    targetChanged: "The device assignment has changed. Reload and try again.",
    helperLinkedToProfiles: "This helper is already linked to temperature profiles.",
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
    selector: { state: true },
    pending: { state: true },
    draft: { state: true },
  };
  declare hass: Hass;
  declare active: string;
  declare mode: string;
  declare error: string;
  declare busy: boolean;
  declare selector: string;
  declare pending: string[];
  declare draft: Data | null;
  plans: Data[] = [];
  rooms: Data = {};
  presets: Data = {};
  entities: Data = {};
  categories: Data[] = [];
  targets?: Record<string, HeatingTarget>;
  holidayDays: Record<string, HolidayDay> = {};
  loaded = false;
  private unsubscribe?: () => void;
  private unsubscribeTargets?: () => void;
  private unsubscribeHolidayDays?: () => void;
  private holidayRevision = 0;
  private help?: Help;
  private generation = 0;
  private timer?: number;
  private finishDrag?: () => void;
  private dragTimer?: number;
  constructor() {
    super();
    this.active = "";
    this.mode = "dashboard";
    this.selector = "";
    this.pending = [];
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
    return this.hass.states[id]?.attributes.friendly_name || id;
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
      <p>${this.tip(kind === "priority" ? "addPriority" : key || "help")}</p>
      ${kind === "priority" ? html`<pre>${priorityExample}</pre><ul>${priorityHelp[this.language].map((line) => html`<li>${line}</li>`)}</ul>` : nothing}
      ${!kind && this.mode === "profiles" ? html`<pre>${profileExample}</pre><ul>${profileHelp[this.language].map((line) => html`<li>${line}</li>`)}</ul>` : nothing}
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
    this.unsubscribeHolidayDays?.();
    this.help?.hide();
    clearInterval(this.timer);
    clearTimeout(this.dragTimer);
    this.finishDrag = undefined;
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
    this.hass.connection
      ?.subscribeMessage<Record<string, HolidayDay>>((days) => {
        if (generation === this.generation) {
          this.holidayRevision++;
          this.holidayDays = days;
          this.requestUpdate();
        }
      }, { type: "modern_schedule/subscribe_holiday_days" })
      .then((unsubscribe) => {
        if (generation === this.generation) this.unsubscribeHolidayDays = unsubscribe;
        else unsubscribe();
      })
      .catch(() => { /* Older versions still expose their regular schedule state. */ });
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
    const holidayRevision = this.holidayRevision;
    const [plans, rooms, settings, categories] = await Promise.all([
      this.ws("schedule/list"),
      this.ws("modern_schedule/profiles"),
      this.ws("modern_schedule/settings"),
      this.ws("config/category_registry/list", { scope: "automation" }),
    ]);
    this.plans = plans;
    this.rooms = rooms;
    this.entities = settings.entities;
    this.targets = settings.targets;
    this.presets = settings.presets;
    if (this.holidayRevision === holidayRevision) this.holidayDays = settings.holiday_days ?? {};
    this.pick(this.selector);
    this.categories = categories;
    if (!this.plan) this.active = plans[0]?.id || "";
    this.requestUpdate();
  }
  show(kind: string, values: Data = {}) {
    this.help?.hide();
    if (this.help) this.help.enabled = false;
    this.error = "";
    this.draft = { kind, ...structuredClone(values) };
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
    });
  }
  field(key: string, label: string, type = "text", placeholder = "") {
    const d = this.draft!;
    if (type === "number") return this.temperatureField(key, label);
    const hint = this.tip(key === "value" ? "value" : "name");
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
    const ids = draft.kind === "assign" ? [draft.id]
      : draft.kind === "block" ? this.planProfiles(draft.plan.id).map(([id]) => id)
      : [];
    const [lower, upper] = this.limits(ids);
    let value;
    try { value = readTemperature(draft[key]); }
    catch { value = this.unit === "°F" ? 70 : 21; }
    const min = Number.isFinite(lower) ? lower : Math.min(value, this.unit === "°F" ? 40 : 5);
    const max = Number.isFinite(upper) ? upper : Math.max(value, this.unit === "°F" ? 100 : 35);
    const hint = this.tip(key === "eco" || key === "comfort" ? key : "temperature");
    const change = (next: number | string) => {
      draft[key] = next;
      this.requestUpdate();
    };
    const sliderName = label + " · " + (this.hass.language?.startsWith("en") ? "Slider" : "Regler");
    return html`<div class="temperature">
      <label>${label}
        <input type="text" inputmode="decimal" required data-help=${hint} aria-description=${hint}
          .value=${typeof draft[key] === "number" ? this.format(draft[key]) : String(draft[key] ?? "")}
          @input=${(event: Event) => change((event.target as HTMLInputElement).value)} />
      </label>
      <div class="temperature-controls">
        ${this.button("minus", "−", () => change(adjustTemperature(value, -1, min, max)), this.tip("minus"))}
        <input type="range" min=${min} max=${max} step=${temperatureStep} .value=${String(value)}
          aria-label=${sliderName} aria-valuetext=${this.format(value) + " " + this.unit}
          data-help=${this.tip("slider")} aria-description=${this.tip("slider")}
          @input=${(event: Event) => change((event.target as HTMLInputElement).valueAsNumber)} />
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
          if (key === "priority_entity") {
            d.priority = "";
            d.vacation_priority = "";
            d.holiday_priority = "";
          }
          this.requestUpdate();
        }}
      >
        ${blank ? opt("", blank, d[key]) : nothing}${items.map(([v, t]) => opt(v, t, String(d[key] ?? "")))}
        ${missingLabel && d[key] && !items.some(([id]) => id === d[key])
          ? html`<option value=${d[key]} selected disabled>${missingLabel}</option>` : nothing}
      </select></label
    >`;
  }
  pick(id: string) {
    this.selector = id;
    this.pending = Object.keys(this.presets).filter(
      (k) => id && this.presets[k].selector === id,
    );
  }
  get selects() {
    return Object.keys(this.hass.states)
      .filter((k) => k.startsWith("input_select."))
      .sort();
  }
  helperName(id: string) {
    return this.hass.states[id]?.attributes.friendly_name || id.split(".")[1].replaceAll("_", " ");
  }
  options(id: string): string[] {
    const state = this.hass.states[id],
      opts = state?.attributes.options;
    return state &&
      !["unknown", "unavailable"].includes(state.state) &&
      Array.isArray(opts)
      ? opts.filter((x) => typeof x === "string")
      : [];
  }
  async link() {
    const next = structuredClone(this.presets);
    for (const [key, p] of Object.entries(next)) {
      if (this.pending.includes(key)) {
        if (
          !this.options(this.selector).includes(p.name) &&
          p.selector !== this.selector
        )
          throw Error(`${this.t.optionMissing} · ${p.name}`);
        p.selector = this.selector;
      } else if (p.selector === this.selector) delete p.selector;
    }
    await this.ws("modern_schedule/settings", {
      presets: next,
      previous: this.presets,
    });
  }
  profileView() {
    const t = this.t;
    const id = this.selector,
      opts = this.options(id),
      entries = Object.entries(this.presets);
    const ids = [
      ...new Set([
        ...this.selects,
        ...entries.map(([, p]) => p.selector).filter(Boolean),
      ]),
    ];
    const missing = entries
      .filter(([, p]) => !opts.includes(p.name))
      .map(([, p]) => p.name);
    const extra = opts.filter((v) => !entries.some(([, p]) => p.name === v));
    const taken = Object.values(this.rooms).some(
      (p) => p.priority_entity === id,
    );
    const invalid = entries.filter(
      ([, p]) => p.selector && !this.options(p.selector).includes(p.name),
    );
    return html`<div class="actions">
        ${this.button("addPreset", this.t.addPreset, () => this.show("preset", { name: "", temperature: this.unit === "°F" ? 70 : 21 }))}
        ${this.button("addPriority", this.t.addPriority, () => this.show("priority", { name: "", eid: this.hass.states[id] ? id : "", value: "" }))}
      </div>
      <section class="week links">
        <div class="title">
          <h2>${t.linkProfiles}</h2>
        </div>
        <label
          >${t.profileHelper}<select
            class="selector" aria-label=${t.profileHelper} data-help=${this.tip("selector")} aria-description=${this.tip("selector")}
            @change=${(e: any) => this.pick(e.target.value)}
          >
            ${opt("", t.chooseProfileHelper, id)}${ids.map((k) => opt(k, this.helperName(k) + (this.hass.states[k] ? "" : " · " + t.missing), id))}
          </select></label
        >
        ${!ids.length ? html`<p>${t.noProfileHelpers}</p>` : nothing}
        ${invalid.map(([, p]) => html`<p role="alert">${t.unavailableLink(p.name, this.helperName(p.selector))}</p>`)}
        ${
          id
            ? html`
                ${taken ? html`<p role="alert">${t.helperInUse}</p>` : nothing}
                ${!opts.length ? html`<p role="alert">${t.noOptions}</p>` : nothing}
                ${new Set(opts).size !== opts.length ? html`<p role="alert">${t.duplicateOptions}</p>` : nothing}
                <div class="choices">
                  ${entries.map(([key, p]) => {
                    const match = opts.includes(p.name),
                      selected = this.pending.includes(key);
                    return html`<label class="check"
                      ><input
                        type="checkbox"
                        value=${key}
                        data-help=${this.tip("link")} aria-description=${this.tip("link")} .checked=${selected}
                        ?disabled=${!selected && (taken || !match)}
                        @change=${(e: any) => (this.pending = e.target.checked ? [...this.pending, key] : this.pending.filter((k) => k !== key))}
                      />
                      <span
                        >${p.name}<small
                          >${!match ? t.optionMissing : p.selector && p.selector !== id ? t.switchHelper(this.helperName(p.selector)) : this.format(p.temperature) + " " + this.unit}</small
                        ></span
                      ></label
                    >`;
                  })}
                </div>
                <div role="status">
                  ${missing.length ? html`<p>${t.missingOptions(missing.join(", "))}</p>` : html`<p>${t.allProfilesMatch}</p>`}
                  ${extra.length ? html`<p>${t.extraOptions} · ${extra.join(", ")}</p>` : nothing}
                </div>
                <div class="actions">
                  ${this.button("clearLinks", t.clearLinks, () => (this.pending = []))}
                  <button
                    class="primary"
                    data-help=${this.tip("saveLinks")} aria-description=${this.tip("saveLinks")} @click=${() => this.run(() => this.link())}
                  >
                    ${t.saveLinks}
                  </button>
                </div>
              `
            : html`<p>${t.selectProfiles}</p>`
        }
      </section>
      <h2>${t.temperatureProfiles}</h2>
      <div class="rooms">
        ${entries.map(([key, v]) => html`<button data-help=${this.tip("editPreset")} aria-description=${this.tip("editPreset")} @click=${() => this.show("preset", { key, ...v })}>${v.name} · ${this.format(v.temperature)} ${this.unit}${v.selector ? html`<small class="device-id">${this.helperName(v.selector)}</small>` : nothing}</button>`)}
      </div>`;
  }
  priority(id: string): [string, string][] {
    return this.options(id).map((v: string) => [v, v] as [string, string]);
  }
  prioritySources(): [string, string][] {
    return this.selects.filter((id) => this.priority(id).length).map((id) => [id, this.helperName(id)]);
  }
  roomPrioritySources() {
    const linked = new Set(Object.values(this.presets).map((profile) => profile.selector));
    return this.prioritySources().filter(([id]) => !linked.has(id));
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
    const holiday = !vacation && this.hass.states[profile?.holiday]?.state === (profile?.holiday_inverted ? "off" : "on");
    const alternate = Boolean(holiday && profile?.holiday_helper && this.validHolidaySchedule(profile.holiday_helper));
    const id = alternate ? profile?.holiday_helper : profile?.helper;
    const savedDay = this.holidayDays[room];
    const day = holiday && (alternate || !profile?.holiday_helper) && savedDay?.entity_id === this.entities[id]
      && savedDay?.weekday === profile?.holiday_weekday
      ? savedDay : undefined;
    return { id, vacation, holiday, alternate, day, state: day ?? this.hass.states[this.entities[id]] };
  }
  weekdayLabel(day: string) {
    return (this.language === "en" ? englishDays : names)[days.indexOf(day)];
  }
  status(id: string, context: ReturnType<Schedule["scheduleContext"]>) {
    const p = this.rooms[id], s = context.state, attr = s?.attributes || {};
    if (!p) return this.legacy(id).length ? this.t.legacy : this.t.unassigned;
    if (!s || !["on", "off"].includes(s.state)) return this.t.missing;
    if (context.vacation) return this.presets[p.vacation_profile]?.name || this.t.missing;
    if (context.holiday && (!(p.holiday_helper || context.day) || ((context.alternate || context.day) && s.state === "on")) && this.presets[p.holiday_profile])
      return this.presets[p.holiday_profile].name;
    return s.state === "off"
      ? "Eco"
      : (this.presets[attr.ms_profile]?.name ??
          (attr.ms_temperature != null
            ? this.format(attr.ms_temperature) + " " + this.unit
            : this.t.comfort));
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
      ${[...groups.entries()].filter(([key])=>key).map(([,ids])=>ids).map(
        (ids) =>
          html`<article>
            <h3>${this.room(ids[0])}</h3>
            ${this.button("target","⚙",()=>this.assign(ids.find(id=>this.rooms[id])||ids[0]),this.t.settings + " · " + this.room(ids[0]))}
            ${(ids.some(id=>this.rooms[id]||this.legacy(id).length)?ids.filter(id=>this.rooms[id]||this.legacy(id).length):ids.slice(0,1)).map((id) => {
              const p = this.rooms[id],
                group = this.targets?.[id]?.group,
                legacy = p ? [] : this.legacy(id),
                oldPlans = [...new Set(legacy.map((member) => this.scheduleContext(member).id))],
                context = this.scheduleContext(id),
                plan = this.plans.find((x) => x.id === (context.id || (oldPlans.length === 1 ? oldPlans[0] : undefined))),
                next = (context.day ?? this.hass.states[this.entities[plan?.id || ""]])?.attributes.next_event;
              const options = this.priority(p?.priority_entity);
              const warnings = p ? this.holidayWarnings(p) : [];
              const missing = [
                ...this.controls(id),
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
                  type="button"
                  data-help=${this.tip("summary")} aria-description=${this.tip("summary")}
                  @click=${() => {
                    if (plan) {
                      this.active = plan.id;
                      this.mode = "week";
                    } else this.assign(id);
                  }}
                >
                  <small
                    >${group ? this.t.group + " · " : ""}${this.name(id)} · ${context.alternate || context.day ? this.t.holiday + " · " : ""}${plan?.name || this.t.assign}${context.day ? " · " + this.weekdayLabel(context.day.weekday) : ""}</small
                  ><strong
                    >${this.reading(id, "current_temperature")}</strong
                  >
                  ${missing.length ? html`<small>${this.t.missing} · ${missing.join(", ")}</small>` : nothing}<span
                    >${this.status(id, context)}${legacy.length ? " · " + legacy.length : ""} ·
                    ${this.reading(id, "temperature")}</span
                  >
                  <small
                    >${this.t.next} ·
                    ${next ? new Date(next).toLocaleString(this.hass.language, { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: (this.hass.config as any).time_zone }) : "—"}</small
                  >
                </button>
                ${warnings.map((warning) => html`<p class="schedule-warning" role="status">${warning}</p>`)}
                ${
                  options.length
                    ? html`<label
                        >${this.t.priority}<select
                          aria-label=${this.t.priority}
                          data-help=${this.tip("priority")} aria-description=${this.tip("priority")}
                          @change=${(e: any) => this.run(() => this.configure(id, { ...p, priority: e.target.value }))}
                        >
                          ${options.map(([v]: string[]) => opt(v, v, p.priority))}
                        </select></label
                      >`
                    : nothing
                }
                ${this.button(group ? "group" : "assign", this.t.assign, () => this.assign(id))}
              </div>`;
            })}
          </article>`,
      )}
    </div>
    ${groups.has("")?html`<details><summary>${this.t.devicesWithoutRoom} (${groups.get("")!.length})</summary>
      ${groups.get("")!.map(id=>html`<p>${this.name(id)} · ${id} ${this.button("assign",this.t.assign,()=>this.assign(id))}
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
    const [min, max] = this.limits([id]);
    const defaultTemperature = (value: number) => Math.min(max, Math.max(min, value));
    const temperature = this.hass.states[this.controls(id)[0]]?.attributes.temperature;
    this.show("assign", {
      id,oldId:id,
      helper: this.active,
      comfort: defaultTemperature(temperature ?? (this.unit === "°F" ? 70 : 21)),
      eco: defaultTemperature(this.unit === "°F" ? 64 : 18),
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
  async updatePlan(plan: Data, patch: Data) {
    const { id, ...current } = await this.fresh(plan);
    await this.ws("schedule/update", { ...current, ...patch, schedule_id: id });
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
      this.active = (await this.ws("schedule/create", { ...source, name })).id;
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
      const next = { ...this.presets };
      if (d.remove) {
        if (
          (await this.ws("schedule/list")).some((s: Data) =>
            days.some((day) =>
              s[day]?.some((b: Data) => b.data?.ms_profile === d.key),
            ),
          )
        )
          throw Error(t.profileInUse);
        delete next[d.key];
      } else {
        const name = d.name.trim();
        if (
          !name ||
          Object.entries(next).some(([k, p]) => k !== d.key && p.name === name)
        )
          throw Error(t.invalidProfileName);
        if (
          d.selector &&
          name !== next[d.key]?.name &&
          !this.options(d.selector).includes(name)
        )
          throw Error(t.newOptionMissing);
        const key = d.key || Array.from(crypto.getRandomValues(new Uint32Array(4)),
          (word) => word.toString(16).padStart(8, "0")).join("");
        next[key] = {
          ...next[key],
          name,
          temperature: readTemperature(d.temperature),
        };
      }
      await this.ws("modern_schedule/settings", {
        presets: next,
        previous: this.presets,
      });
      this.mode = "profiles";
      return;
    }
    if (d.kind === "priority") {
      const value = d.value.trim();
      if (!value) throw Error(this.t.missingOption);
      if (!d.eid) {
        const name = d.name.trim();
        if (!name) throw Error(this.t.missingName);
        await this.ws("input_select/create", {
          name,
          options: [value],
        });
        return;
      }
      const registry = await this.ws("config/entity_registry/get", {
        entity_id: d.eid,
      }).catch(() => null);
      if (!registry) throw Error(this.t.managedInYaml);
      const item = (await this.ws("input_select/list")).find(
        (x: Data) => x.id === registry.unique_id,
      );
      if (!item) throw Error(this.t.managedInYaml);
      if (item.options.includes(value)) throw Error(this.t.duplicateOption);
      const { id, ...data } = item;
      await this.ws("input_select/update", {
        ...data,
        input_select_id: id,
        options: [...item.options, value],
      });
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
        comfort: readTemperature(d.comfort),
        eco: readTemperature(d.eco),
        category: d.category.trim() || "Modern-Schedule",
      };
      if (this.priority(d.priority_entity).length) {
        if(Object.values(this.presets).some(x=>x.selector===d.priority_entity))throw Error(t.helperLinkedToProfiles);
        p.priority_entity = d.priority_entity;
        p.priority = d.priority || this.priority(d.priority_entity)[0][0];
      }
      if (d.holiday) {
        p.holiday = d.holiday;
        if (d.holiday_inverted) p.holiday_inverted = true;
        if (d.holiday_helper) p.holiday_helper = d.holiday_helper;
        if (d.holiday_weekday) p.holiday_weekday = d.holiday_weekday;
        if (this.presets[d.holiday_profile]) p.holiday_profile = d.holiday_profile;
        if (p.priority_entity && d.holiday_priority) p.holiday_priority = d.holiday_priority;
      }
      if (d.vacation && this.hass.states[d.vacation]) {
        if (!this.presets[d.vacation_profile]) throw Error(t.selectTemperatureProfile);
        p.vacation = d.vacation;
        p.vacation_profile = d.vacation_profile;
      }
      if (p.vacation && p.priority_entity && d.vacation_priority)
        p.vacation_priority = d.vacation_priority;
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
      if (d.profile) data.ms_profile = d.profile;
      else delete data.ms_profile;
      if (d.customTemperature) {
        const value = readTemperature(d.temperature);
        const ids = this.planProfiles(plan.id).map(([id]) => id);
        const [min, max] = this.limits(ids);
        if (value < min || value > max) throw Error(t.temperatureOutOfRange);
        data.ms_temperature = value;
      } else delete data.ms_temperature;
      if (d.priority) data.ms_priority = d.priority;
      else delete data.ms_priority;
      const b = { from: d.from, to: d.to, data };
      await this.updatePlan(plan, {
        [d.day]: changeDay(blocks, d.index, b),
      });
    }
  }
  sharedPriorities() {
    const opts = this.planProfiles(this.active)
      .map(([, p]) => this.priority(p.priority_entity))
      .filter((v) => v.length);
    if (!opts.length) return [...new Map(this.roomPrioritySources().flatMap(([id]) => this.priority(id)))];
    return opts[0].filter(([v]: string[]) => opts.every((list) => list.some(([x]: string[]) => x === v)));
  }
  inheritedTemperature(profile: string, planId: string): number | undefined {
    if (profile) return this.presets[profile]?.temperature;
    const values = new Set(this.planProfiles(planId).map(([, p]) => p.comfort));
    return values.size === 1 ? values.values().next().value : undefined;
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
      profile: data.ms_profile || "",
      customTemperature: data.ms_temperature != null,
      temperature: data.ms_temperature,
      priority: data.ms_priority || "",
    });
  }
  dialogBody(d: Data) {
    const t = this.t;
    const presets = Object.entries(this.presets).map(
      ([k, p]) =>
        [k, p.name + " · " + this.format(p.temperature) + " " + this.unit] as [
          string,
          string,
        ],
    );
    const sensors = (re: RegExp) =>
      Object.keys(this.hass.states)
        .filter((k) => re.test(k))
        .map((k) => [k, this.name(k) + " · " + k] as [string, string]);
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
        return html`${this.select("id",t.controllingThermostat,this.choices(d.oldId).map(k=>[k,this.name(k)+" · "+k]))}
        ${d.oldId!==d.id&&this.rooms[d.oldId]?html`<p>${t.transferPlan(this.name(d.oldId), this.name(d.id))}</p>`:nothing}
        ${this.rooms[d.id]&&this.choices(d.id).length>1?this.button("more",t.addThermostat,()=>this.assign(this.choices(d.id).find(k=>k!==d.id)!)):nothing}
         ${this.select(
            "helper",
            t.plan,
            this.plans.map((s) => [s.id, s.name]),
            t.createHelper,
          )}
          <div class="pair">
            ${this.field("comfort", t.comfort + " · " + this.unit, "number")}${this.field("eco", "Eco · " + this.unit, "number")}
          </div>
          ${this.roomPrioritySources().length ? this.select("priority_entity", t.prioritySource, this.roomPrioritySources(), t.none) : nothing}
          ${this.priority(d.priority_entity).length ? this.select("priority", t.priority, this.priority(d.priority_entity), t.firstOption) : nothing}
          <fieldset class="holiday-settings">
            <legend>${t.holiday}</legend>
            ${this.select("holiday", t.holidaySensor, sensors(/^binary_sensor\./), t.none, `${d.holiday} · ${t.missing}`)}
            ${d.holiday ? html`<label class="check">
              <input type="checkbox" .checked=${d.holiday_inverted === true}
                data-help=${this.tip("holiday_inverted")} aria-description=${this.tip("holiday_inverted")}
                @change=${(event: Event) => d.holiday_inverted = (event.target as HTMLInputElement).checked} />
              ${t.holidayInverted}</label>
              ${this.select("holiday_helper", t.holidaySchedule, this.holidaySchedules(), t.holidayNormal, t.missing)}
              ${this.select("holiday_weekday", t.holidayWeekday, dayOptions, t.holidayCalendarDay)}
              ${presets.length ? this.select("holiday_profile", t.holidayProfile, presets, t.holidayBlockValues) : nothing}
              ${this.priority(d.priority_entity).length ? this.select("holiday_priority", t.holidayPriority, this.priority(d.priority_entity), t.holidayBlockValues) : nothing}
              ${this.holidayWarnings(d).map((warning) => html`<p class="schedule-warning" role="status">${warning}</p>`)}
            ` : html`<p>${t.holidayInactive}</p>`}
          </fieldset>
          ${sensors(/^(input_boolean|binary_sensor)\./).length ? html`
            ${this.select("vacation", t.vacation, sensors(/^(input_boolean|binary_sensor)\./), t.none)}
            ${d.vacation ? this.select("vacation_profile", t.profile, presets, t.selectProfile) : nothing}` : nothing}
          ${d.vacation && this.priority(d.priority_entity).length ? this.select("vacation_priority", t.vacation + " · " + t.priority, this.priority(d.priority_entity), t.vacationInherit) : nothing}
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
        const priorities = this.sharedPriorities();
        if (d.priority && !priorities.some(([value]) => value === d.priority)) {
          priorities.push([d.priority, `${d.priority} (${t.notAvailable})`]);
        }
        if (d.profile && !presets.some(([value]) => value === d.profile)) {
          presets.push([d.profile, `(${t.notAvailable})`]);
        }
        const inherited = this.inheritedTemperature(d.profile, d.plan.id);
        const temperatureLabel = t.temperature + " · " + this.unit;
        return html`<div class="pair">
            ${this.select("from", t.from, times("from"))}${this.select("to", t.to, times("to"))}
          </div>
          ${this.select("profile", t.temperatureProfile, presets, t.roomComfort)}
          <label class="check"><input type="checkbox" .checked=${d.customTemperature}
            data-help=${this.tip("customTemperature")} aria-description=${this.tip("customTemperature")}
            @change=${(event: Event) => {
              d.customTemperature = (event.target as HTMLInputElement).checked;
              if (d.customTemperature) d.temperature ??= inherited ?? (this.unit === "°F" ? 70 : 21);
              this.requestUpdate();
            }} />${t.customTemperature}</label>
          ${d.customTemperature ? this.field("temperature", temperatureLabel, "number")
            : html`<label>${temperatureLabel}<input type="text" readonly
                data-help=${this.tip("inheritedTemperature")} aria-description=${this.tip("inheritedTemperature")}
                .value=${inherited == null ? t.fromRoom : this.format(inherited)} /></label>`}
          ${this.select("priority", t.priority, priorities, t.inherit)}
          ${!priorities.length ? html`<p>${t.noPriority}</p>` : nothing}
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
      case "priority":
        return html`${this.select("eid", t.choosePriority, this.prioritySources(), t.addPriority)}${!d.eid ? this.field("name", t.name) : nothing}${this.field("value", t.newOption, "text", "Standard")}`;
      case "preset":
        return html`${this.field("name", t.name)}${this.field("temperature", t.temperature + " · " + this.unit, "number")}${
          d.key
            ? this.button("removePreset", t.remove, () => {
                d.remove = true;
                this.run(() => this.save());
              })
            : nothing
        }`;
      case "remove":
        return html`<p>${t.confirmDelete(d.plan.name)}</p>`;
      case "legacy":
        return html`<p>${this.tip("unlinkLegacy")}</p>`;
      case "savedTargets":
        return html`<p>${t.savedTargetsInfo}</p><div class="actions">
          ${this.savedTargets().map((id) => this.button("assign", this.name(id) + " · " + id, () => this.assign(id)))}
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
                  temperature = d.ms_temperature != null ? this.format(d.ms_temperature) + " " + this.unit : "",
                  profile = this.presets[d.ms_profile]?.name ?? (temperature ? "" : t.comfort),
                  text = [profile, temperature, d.ms_priority].filter(Boolean).join(" · ");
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
      <p class="legend">${this.t.ecoLegend}</p>
    </section>`;
  }
  render() {
    if (!this.hass) return nothing;
    const t = this.t,
      p = this.plan,
      d = this.draft;
    const assigned = this.ids.filter(
      (id) => p && ([id, ...(!this.rooms[id] ? this.legacy(id) : [])].some((target) =>
        this.rooms[target]?.helper === p.id || this.rooms[target]?.holiday_helper === p.id)),
    );
    const title = d
      ? (
          {
            area: t.chooseRoom,
            assign: this.room(d.id || ""),
            block: this.weekdayLabel(d.day),
            days: t.copyDays,
            preset: t.temperatureProfile,
            priority: t.addPriority,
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
            <span>Modern-Schedule</span
            ><div class="header-actions">${this.helpButton("card-help")}
              ${this.localName === "modern-schedule-panel" ? this.button("menu", "☰", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })), this.tip("menu")) : nothing}</div>
          </header>
          ${this.helpContent("card-help")}
          <fieldset class="shell" ?disabled=${this.busy}>
            <label
              >${t.plan}<select
                class="plans" aria-label=${t.plan}
                data-help=${this.tip("plan")} aria-description=${this.tip("plan")}
                @change=${(e: any) => {
                  this.active = e.target.value;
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
              ${assigned.map((id) => (this.targets?.[id]?.group ? t.group + " · " : "") + this.room(id) + " · " + id).join("  /  ") || t.noAssignment}
            </p>
            ${this.savedTargets().length ? this.button("savedTargets", t.savedTargets, () => this.show("savedTargets")) : nothing}
            <nav>
              ${[
                ["dashboard", t.rooms, "rooms"],
                ["week", t.week, "week"],
                ["profiles", t.profiles, "profiles"],
              ].map(
                ([key, text, hint]) =>
                  html`<button
                    type="button"
                    aria-pressed=${this.mode === key}
                    data-help=${this.tip(hint as HelpKey)} aria-description=${this.tip(hint as HelpKey)}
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
                  : this.profileView()
            }
            ${!d && this.error ? html`<p role="alert">${this.error}</p>` : nothing}
          </fieldset>
          ${this.tooltip()}
          <dialog
            @cancel=${() => (this.draft = null)}
            @close=${() => { this.help?.hide(); if (this.help) this.help.enabled = false; this.draft = null; }}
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
                      <div class="header-actions">${this.helpButton("dialog-help")}${this.button("cancel", "×", () => (this.draft = null), this.tip("cancel"))}</div>
                    </div>
                    ${this.helpContent("dialog-help", d.kind)}
                    ${this.dialogBody(d)}
                    <p role="alert">${this.error}</p>
                    ${d.kind === "savedTargets" ? nothing : html`<footer>
                      <button class="primary" ?disabled=${this.busy}
                        data-help=${this.tip(d.kind === "remove" ? "removePlan" : d.kind === "legacy" ? "unlinkLegacy" : "save")}
                        aria-description=${this.tip(d.kind === "remove" ? "removePlan" : d.kind === "legacy" ? "unlinkLegacy" : "save")}>
                        ${d.kind === "remove" ? t.remove : t.save}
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
