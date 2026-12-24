const de = {
  target: "Wählt das steuernde Gerät im Raum.",
  id: "Wählt einen Thermostat oder eine Heizgruppe.",
  key: "Wählt den Bereich in Home Assistant.",
  area: "Ordnet die Entität einem Bereich in Home Assistant zu.",
  more: "Richtet ein weiteres Gerät ein und behält die bisherige Zuordnung.",
  help: "Öffnet die Hilfe zu dieser Ansicht. Tippe auf ein Bedienelement, um seine Funktion zu lesen.",
  helpControls: "Wähle ein Bedienelement, um mehr darüber zu erfahren. Wähle Hilfe erneut, um weiterzuarbeiten.",
  plan: "Wähle einen Zeitplan, um seine Zeitblöcke zu sehen und zu bearbeiten.",
  new: "Erstellt einen leeren Zeitplanhelfer für einen neuen Wochenablauf.",
  copy: "Erstellt einen eigenen Helfer mit allen Zeitblöcken des gewählten Plans.",
  rename: "Ändert den Namen des Plans. Zeitblöcke und Zuordnungen bleiben erhalten.",
  removePlan: "Löscht den Zeitplan und seine Zeitblöcke nach Bestätigung. Löse zuerst seine Zuordnungen.",
  refresh: "Lädt Zeitpläne, Zuordnungen und Profile neu, etwa nach Änderungen in Home Assistant.",
  rooms: "Zeigt die steuerbaren Thermostate und Heizgruppen nach Raum und öffnet ihre Zuordnung.",
  week: "Öffnet die Wochenübersicht, um Zeitblöcke hinzuzufügen oder zu ändern.",
  profiles: "Hier kannst du Temperaturprofile anlegen, bearbeiten und löschen.",
  menu: "Öffnet die Home-Assistant-Seitenleiste, um zu anderen Ansichten zu wechseln.",
  summary: "Öffnet den zugeordneten Zeitplan. Bei einem Gerät ohne Plan öffnet sich die Zuordnung.",
  assign: "Wählt einen Zeitplan und die Standardtemperaturen für das Thermostat.",
  group: "Wählt einen Zeitplan und die Standardtemperaturen für die gesamte Heizgruppe.",
  helper: "Verknüpft das Heizgerät mit einem vorhandenen Zeitplan oder erstellt einen neuen Helfer.",
  comfort: "Legt den Standard-Sollwert während aktiver Komfort-Zeitblöcke fest.",
  eco: "Legt den Standard-Sollwert außerhalb der Zeitblöcke fest.",
  temperature: "Legt den Sollwert fest. Eine Nachkommastelle ist möglich.",
  minus: "Senkt den Sollwert um 0,5 Grad, bis die Untergrenze erreicht ist.",
  plus: "Erhöht den Sollwert um 0,5 Grad, bis die Obergrenze erreicht ist.",
  holiday: "Wählt den Sensor für die Feiertagsregel. Wenn er aktiv wird, gilt der gewählte Feiertags-Zeitplan. Ohne Sensor läuft der normale Zeitplan.",
  holiday_inverted: "Verwendet Aus als Feiertagssignal. Wähle dies, wenn dein Sensor an Arbeitstagen Ein meldet.",
  vacation: "Wählt den Sensor, der bei aktivem Urlaub Vorrang vor Feiertag und Wochenplan hat.",
  holiday_helper: "Wählt den Zeitplan für aktive Feiertage. Sobald der Feiertag endet oder der Zeitplan fehlt, übernimmt der normale Zeitplan.",
  holiday_weekday: "Verwendet an aktiven Feiertagen die Zeitblöcke dieses Wochentags zur aktuellen Uhrzeit. Die Auswahl gilt für den Feiertags-Zeitplan oder den normalen Plan, wenn kein eigener Plan gewählt ist.",
  holiday_profile: "Überschreibt die Temperatur aktiver Feiertagsblöcke. Ohne eigenen Feiertags-Zeitplan und ohne abweichenden Wochentag gilt das Profil während des gesamten Feiertags.",
  vacation_profile: "Wählt das Temperaturprofil, das bei aktivem Urlaub verwendet wird.",
  category: "Ordnet die erzeugte Automation einer Kategorie in Home Assistant zu.",
  unlink: "Löst die Zuordnung. Der Zeitplan bleibt erhalten und ist erneut zuweisbar.",
  unlinkLegacy: "Löst die einzelnen alten Zuordnungen dieser Gruppe. Die Zeitpläne bleiben erhalten.",
  savedTargets: "Öffnet bereits gespeicherte Zuordnungen zu ausgeblendeten Entitäten, damit du sie bearbeiten oder lösen kannst.",
  from: "Wählt die Startzeit dieses Zeitblocks am angezeigten Wochentag.",
  to: "Wählt die Endzeit. Für einen Block bis Mitternacht verwende 24:00.",
  profile: "Wählt das Temperaturprofil des Zeitblocks. Ein eigener Sollwert gilt nur für diesen Block.",
  customTemperature: "Aktiviert einen eigenen Sollwert für diesen Block. Ohne ihn folgt die Temperatur dem gewählten Profil oder dem Raum.",
  inheritedTemperature: "Zeigt, welche Temperatur das Profil oder die Raumzuordnung für diesen Zeitblock vorgibt.",
  block: "Öffnet den Zeitblock zum Bearbeiten. Ziehen verschiebt den Block oder passt seinen Rand an.",
  addBlock: "Fügt an diesem Wochentag einen Zeitblock mit Start, Ende und Temperatur hinzu.",
  removeBlock: "Entfernt diesen Zeitblock aus dem Plan. Danach gilt in diesem Zeitraum die Eco-Regel.",
  days: "Überträgt die Zeitblöcke eines Tages auf ausgewählte Tage und ersetzt deren Inhalt.",
  source: "Wählt den Wochentag, dessen Zeitblöcke kopiert werden.",
  day: "Markiert diesen Wochentag als Kopierziel. Seine bisherigen Zeitblöcke werden ersetzt.",
  all: "Markiert alle Tage außer dem Quelltag als Kopierziele.",
  weekend: "Markiert Samstag und Sonntag als Kopierziele.",
  addPreset: "Erstellt ein wiederverwendbares Temperaturprofil für Zeitblöcke, Feiertag oder Urlaub.",
  editPreset: "Bearbeitet den Namen und Sollwert dieses Profils. Änderungen gelten überall, wo es verwendet wird.",
  removePreset: "Entfernt dieses Profil, wenn es in keinem Plan und keiner Ausnahme verwendet wird.",
  name: "Legt den Namen fest, unter dem der Plan, das Profil oder der Helfer angezeigt wird.",
  save: "Übernimmt die Eingaben und speichert sie in Home Assistant.",
  cancel: "Schließt den Dialog und verwirft ungespeicherte Eingaben.",
  mode: "Wählt, ob die Karte mit der Raumübersicht oder dem Wochenplan öffnet.",
  openingPlan: "Wählt den Zeitplan, der beim Öffnen der Karte vorausgewählt wird.",
};
export type HelpKey = keyof typeof de;
const en: Record<HelpKey, string> = {
  target: "Choose the room thermostat.",
  id: "Select a thermostat or heating group.",
  key: "Choose a Home Assistant area.",
  area: "Assign this entity to an area.",
  more: "Add another device without replacing the current one.",
  help: "Opens help for this view. Select a control to read what it does.",
  helpControls: "Select a control to learn what it does. Select Help again to resume editing.",
  plan: "Choose a schedule to view or edit its time blocks.",
  new: "Creates an empty schedule helper for a new weekly routine.",
  copy: "Creates a separate helper with all time blocks copied from this schedule.",
  rename: "Changes the schedule name while keeping time blocks and assignments.",
  removePlan: "Deletes the schedule and its time blocks after confirmation. Unlink its assignments first.",
  refresh: "Reloads schedules, assignments, and profiles after changes in Home Assistant.",
  rooms: "Shows thermostats and heating groups by room and lets you open their assignments.",
  week: "Opens the weekly view, where you can add or edit time blocks.",
  profiles: "Create, edit and delete temperature profiles here.",
  menu: "Opens the Home Assistant sidebar to switch views.",
  summary: "Opens the assigned schedule, or opens assignment if this target has no schedule.",
  assign: "Chooses a schedule and default temperatures for this thermostat.",
  group: "Chooses a schedule and default temperatures for the whole heating group.",
  helper: "Assigns an existing schedule or creates a new helper.",
  comfort: "Sets the default setpoint during active comfort blocks.",
  eco: "Sets the default setpoint outside scheduled blocks.",
  temperature: "Sets the target temperature. You can enter one decimal place.",
  minus: "Lowers the setpoint by 0.5 degrees down to the lower limit.",
  plus: "Raises the setpoint by 0.5 degrees up to the upper limit.",
  holiday: "Chooses the holiday sensor. An active sensor selects the holiday schedule. Without a sensor, the regular schedule applies.",
  holiday_inverted: "Treats Off as a holiday. Enable this if your workday sensor reports On for workdays.",
  vacation: "Chooses the sensor that overrides holidays and the weekly schedule during vacation.",
  holiday_helper: "Chooses the schedule for active holidays. When the holiday ends or the schedule is unavailable, the regular schedule takes over.",
  holiday_weekday: "Runs the selected weekday’s time blocks at the current time on holidays. This applies to the holiday schedule, or to the regular schedule when there is no separate holiday schedule.",
  holiday_profile: "Overrides the temperature in active holiday blocks. If you keep the regular schedule and current weekday, the profile applies throughout the holiday.",
  vacation_profile: "Chooses the temperature profile used during an active vacation.",
  category: "Groups the generated automation into a category in Home Assistant.",
  unlink: "Removes the assignment and keeps its schedule available for reuse.",
  unlinkLegacy: "Removes this group's previous individual assignments and keeps their schedules.",
  savedTargets: "Opens saved assignments for hidden entities so you can edit or unlink them.",
  from: "Chooses when this time block begins on the displayed day.",
  to: "Chooses when the time block ends. Use 24:00 for midnight.",
  profile: "Select a temperature profile. A custom setpoint applies only to this block.",
  customTemperature: "Enables a custom setpoint for this block. Otherwise the setpoint follows the selected profile or room.",
  inheritedTemperature: "Shows the temperature set by the selected profile or room assignment.",
  block: "Opens this time block to edit it. Drag the block or its edges to change the time.",
  addBlock: "Adds a time block with a start, an end, and a temperature on this day.",
  removeBlock: "Removes this time block. The Eco rule then applies during this period.",
  days: "Copies one day's time blocks to selected days, replacing their current blocks.",
  source: "Chooses which day to copy time blocks from.",
  day: "Marks this day as a destination. Its previous time blocks will be replaced.",
  all: "Selects all days except the source day as copy destinations.",
  weekend: "Selects Saturday and Sunday as copy destinations.",
  addPreset: "Creates a reusable temperature profile for time blocks, holidays, or vacation.",
  editPreset: "Changes the profile name and setpoint wherever the profile is used.",
  removePreset: "Removes this profile when it is unused by plans or exceptions.",
  name: "Sets the name shown for this schedule, profile, or helper.",
  save: "Applies the current changes and saves them in Home Assistant.",
  cancel: "Closes the dialog and discards unsaved changes.",
  mode: "Chooses whether the card opens to the room overview or the weekly schedule.",
  openingPlan: "Chooses the schedule selected when the card opens.",
};
export const helpText = (language: string, key: HelpKey) => (language.startsWith("en") ? en : de)[key];

export class Help {
  enabled = false;
  private active?: HTMLElement;

  constructor(root: ShadowRoot) {
    const control = (event: Event) => event.target instanceof Element
      ? event.target.closest<HTMLElement>("[data-help]")
      : null;
    const show = (event: Event) => {
      const target = control(event);
      if (target) this.show(root, target);
    };
    root.addEventListener("pointerover", (event) => {
      if ((event as PointerEvent).pointerType === "mouse") show(event);
    });
    root.addEventListener("focusin", (event) => {
      if (control(event)?.matches(":focus-visible")) show(event);
    });
    for (const type of ["focusout", "pointerout"])
      root.addEventListener(type, (event) => {
        if (this.enabled || control(event) == null) return;
        const to = (event as MouseEvent).relatedTarget;
        if (!(to instanceof Node) || !control(event)?.contains(to)) this.hide();
      });
    const describe = (event: Event) => {
      if (!this.enabled || control(event)?.matches("[data-help-toggle], [data-help-close]") || !control(event)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      show(event);
    };
    root.addEventListener("pointerdown", describe, true);
    root.addEventListener("click", describe, true);
    root.addEventListener("keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape" && this.active) {
        this.hide();
        event.preventDefault();
        event.stopPropagation();
      }
    });
  }

  private show(root: ShadowRoot, target: HTMLElement) {
    const tip = root.querySelector<HTMLElement>("dialog[open] > form .tooltip") ??
      root.querySelector<HTMLElement>(".tooltip");
    if (!tip) return;
    if (this.active !== tip) this.hide();
    this.active = tip;
    tip.textContent = target.dataset.help || "";
    tip.hidden = false;
    if (tip.showPopover && !tip.matches(":popover-open")) tip.showPopover();
    const rect = target.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8));
    const top = rect.bottom + tip.offsetHeight + 12 > innerHeight
      ? Math.max(8, rect.top - tip.offsetHeight - 6) : rect.bottom + 6;
    Object.assign(tip.style, { left: left + "px", top: top + "px" });
  }

  toggle(root:ShadowRoot,target:HTMLElement){
    this.enabled=!this.enabled;
    this.hide();
    if(this.enabled)this.show(root,target);
  }

  hide() {
    if (!this.active) return;
    if (this.active.hidePopover && this.active.matches(":popover-open")) this.active.hidePopover();
    this.active.hidden = true;
    this.active = undefined;
  }
}
