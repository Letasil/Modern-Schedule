const de = {
  target: "Wählt das steuernde Gerät im Raum.",
  id: "Wählt einen Thermostat oder eine Heizgruppe.",
  key: "Wählt den Bereich in Home Assistant.",
  area: "Ordnet die Entität einem Bereich in Home Assistant zu.",
  more: "Richtet ein weiteres Gerät ein und behält die bisherige Zuordnung.",
  selector: "Wählt den Helfer, dessen Optionen mit Profilnamen verglichen werden.",
  link: "Markiere passende Profile und speichere anschließend die Zuordnung.",
  guide: "Öffnet die Anleitung mit YAML-Beispiel und Regeln für Profilnamen.",
  clearLinks: "Entfernt die Häkchen. Die Änderung gilt nach dem Speichern.",
  saveLinks: "Speichert die Profilzuordnung in Home Assistant.",
  back: "Schließt die Anleitung und erhält deine Eingaben.",
  help: "Tippe bei eingeschalteter Hilfe auf ein Bedienelement, um seine Erklärung zu lesen.",
  plan: "Wähle einen Zeitplan, um seine Zeitblöcke zu sehen und zu bearbeiten.",
  new: "Erstellt einen leeren Zeitplanhelfer für einen neuen Wochenablauf.",
  copy: "Erstellt einen eigenen Helfer mit allen Zeitblöcken des gewählten Plans.",
  rename: "Ändert den Namen des Plans. Zeitblöcke und Zuordnungen bleiben erhalten.",
  removePlan: "Löscht den Zeitplan und seine Zeitblöcke nach Bestätigung. Löse zuerst seine Zuordnungen.",
  refresh: "Lädt Zeitpläne, Zuordnungen und Profile neu, etwa nach Änderungen in Home Assistant.",
  rooms: "Zeigt die steuerbaren Thermostate und Heizgruppen nach Raum und öffnet ihre Zuordnung.",
  week: "Öffnet die Wochenübersicht, um Zeitblöcke hinzuzufügen oder zu ändern.",
  profiles: "Öffnet die Temperaturprofile und die Verwaltung der Prioritätsoptionen.",
  menu: "Öffnet die Home-Assistant-Seitenleiste, um zu anderen Ansichten zu wechseln.",
  summary: "Öffnet den zugeordneten Zeitplan. Bei einem Gerät ohne Plan öffnet sich die Zuordnung.",
  assign: "Wählt einen Zeitplan und die Standardtemperaturen für das Thermostat.",
  group: "Wählt einen Zeitplan und die Standardtemperaturen für die gesamte Heizgruppe.",
  priority: "Wählt die Prioritätsoption, die Home Assistant für diesen Raum oder Zeitblock verwenden soll.",
  helper: "Verknüpft das Heizgerät mit einem vorhandenen Zeitplan oder erstellt einen neuen Helfer.",
  comfort: "Legt den Standard-Sollwert während aktiver Komfort-Zeitblöcke fest.",
  eco: "Legt den Standard-Sollwert außerhalb der Zeitblöcke fest.",
  temperature: "Legt den Sollwert fest. Eine Nachkommastelle ist möglich.",
  minus: "Senkt den Sollwert um 0,5 Grad, bis die Untergrenze erreicht ist.",
  plus: "Erhöht den Sollwert um 0,5 Grad, bis die Obergrenze erreicht ist.",
  slider: "Verschiebe den Regler, um einen Sollwert in halben Grad zu wählen.",
  priority_entity: "Wählt den Input-Select-Helfer, dessen Option als Heizpriorität verwendet wird.",
  holiday: "Wählt den Sensor, der bei aktivem Feiertag das Wochenprogramm übersteuert.",
  holiday_inverted: "Verwendet Aus als Feiertagssignal. Wähle dies, wenn dein Sensor an Arbeitstagen Ein meldet.",
  vacation: "Wählt den Sensor, der bei aktivem Urlaub Vorrang vor Feiertag und Wochenplan hat.",
  holiday_profile: "Wählt das Temperaturprofil, das an einem aktiven Feiertag verwendet wird.",
  vacation_profile: "Wählt das Temperaturprofil, das bei aktivem Urlaub verwendet wird.",
  vacation_priority: "Wählt die Prioritätsoption für aktiven Urlaub. Ohne eigene Auswahl gilt die Raumpriorität.",
  category: "Ordnet die erzeugte Automation einer Kategorie in Home Assistant zu.",
  unlink: "Löst die Zuordnung. Der Zeitplan bleibt erhalten und ist erneut zuweisbar.",
  unlinkLegacy: "Löst die einzelnen alten Zuordnungen dieser Gruppe. Die Zeitpläne bleiben erhalten.",
  savedTargets: "Öffnet bereits gespeicherte Zuordnungen zu ausgeblendeten Entitäten, damit du sie bearbeiten oder lösen kannst.",
  from: "Wählt die Startzeit dieses Zeitblocks am angezeigten Wochentag.",
  to: "Wählt die Endzeit. Für einen Block bis Mitternacht verwende 24:00.",
  profile: "Wählt ein Temperaturprofil oder einen eigenen Sollwert für den Zeitblock.",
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
  addPriority: "Öffnet die Verwaltung des Input Select, um einen Helfer oder eine Option hinzuzufügen.",
  eid: "Wählt den Helfer, dem die Option hinzugefügt wird. Ohne Auswahl wird ein neuer erstellt.",
  name: "Legt den Namen fest, unter dem der Plan, das Profil oder der Helfer angezeigt wird.",
  value: "Legt den Text der neuen Prioritätsoption fest.",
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
  selector: "Choose an Input Select to compare its options with profile names.",
  link: "Check matching profiles and save the assignment.",
  guide: "Open the YAML example and naming rules.",
  clearLinks: "Clear the selection. Save to apply.",
  saveLinks: "Save profile assignments in Home Assistant.",
  back: "Close instructions and keep your input.",
  help: "With help enabled, tap a control to read its explanation.",
  plan: "Choose a schedule to view or edit its time blocks.",
  new: "Creates an empty schedule helper for a new weekly routine.",
  copy: "Creates a separate helper with all time blocks copied from this schedule.",
  rename: "Changes the schedule name while keeping time blocks and assignments.",
  removePlan: "Deletes the schedule and its time blocks after confirmation. Unlink its assignments first.",
  refresh: "Reloads schedules, assignments, and profiles after changes in Home Assistant.",
  rooms: "Shows thermostats and heating groups by room and lets you open their assignments.",
  week: "Opens the weekly view, where you can add or edit time blocks.",
  profiles: "Opens temperature profiles and heating priority options.",
  menu: "Opens the Home Assistant sidebar to switch views.",
  summary: "Opens the assigned schedule, or opens assignment if this target has no schedule.",
  assign: "Chooses a schedule and default temperatures for this thermostat.",
  group: "Chooses a schedule and default temperatures for the whole heating group.",
  priority: "Chooses which heating priority option Home Assistant applies to this room or time block.",
  helper: "Assigns an existing schedule or creates a new helper.",
  comfort: "Sets the default setpoint during active comfort blocks.",
  eco: "Sets the default setpoint outside scheduled blocks.",
  temperature: "Sets the target temperature. You can enter one decimal place.",
  minus: "Lowers the setpoint by 0.5 degrees down to the lower limit.",
  plus: "Raises the setpoint by 0.5 degrees up to the upper limit.",
  slider: "Move the slider to set a temperature in half-degree steps.",
  priority_entity: "Chooses which Input Select helper supplies the heating priority options.",
  holiday: "Chooses the sensor that overrides the weekly schedule on a holiday.",
  holiday_inverted: "Treats Off as a holiday. Enable this if your workday sensor reports On for workdays.",
  vacation: "Chooses the sensor that overrides holidays and the weekly schedule during vacation.",
  holiday_profile: "Chooses the temperature profile used on an active holiday.",
  vacation_profile: "Chooses the temperature profile used during an active vacation.",
  vacation_priority: "Chooses a priority for an active vacation. Leave it empty to use the room default.",
  category: "Groups the generated automation into a category in Home Assistant.",
  unlink: "Removes the assignment and keeps its schedule available for reuse.",
  unlinkLegacy: "Removes this group's previous individual assignments and keeps their schedules.",
  savedTargets: "Opens saved assignments for hidden entities so you can edit or unlink them.",
  from: "Chooses when this time block begins on the displayed day.",
  to: "Chooses when the time block ends. Use 24:00 for midnight.",
  profile: "Chooses a temperature profile or a custom setpoint for this time block.",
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
  addPriority: "Opens Input Select setup to add a helper or a new option.",
  eid: "Chooses the helper to update. Leave it empty to create a new helper.",
  name: "Sets the name shown for this schedule, profile, or helper.",
  value: "Sets the text for the new priority option.",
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
      if (!this.enabled || control(event)?.matches("[data-help-toggle]") || !control(event)) return;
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
