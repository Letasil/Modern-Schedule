import { sortedPlans } from "./plans";
import { LitElement, html, nothing } from "lit";
import { Help, helpText } from "./help";
import type { Hass } from "./native";

type Config = Record<string, unknown> & { mode?: string; schedule?: string };
type Schedule = { id: string; name: string };
declare const __VERSION__: string;

class ScheduleEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    plans: { state: true },
  };
  declare hass?: Hass;
  declare config: Config;
  declare plans: Schedule[];
  private help?: Help;

  constructor() {
    super();
    this.config = {};
    this.plans = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.help ??= new Help(this.renderRoot as ShadowRoot);
    if (this.hass) this.load(this.hass);
  }

  updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has("hass") && !changed.get("hass") && this.hass) this.load(this.hass);
  }

  private async load(hass: Hass) {
    try {
      this.plans = sortedPlans(await hass.callWS<Schedule[]>({ type: "schedule/list" }), hass.language || "de");
    } catch {
      // Preserve the saved schedule as a selectable value while HA reloads.
      this.plans = [];
    }
  }

  setConfig(config: Config) {
    this.config = { ...config };
  }

  private updateConfig(key: "mode" | "schedule", value: string) {
    const config = { ...this.config, [key]: value };
    if (key === "schedule" && !value) delete config.schedule;
    this.config = config;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config }, bubbles: true, composed: true,
    }));
  }

  render() {
    if (!this.hass) return nothing;
    const language = this.hass.language || "de";
    const en = language.startsWith("en");
    const mode = this.config.mode === "week" ? "week" : "dashboard";
    const saved = this.config.schedule ?? "";
    const modeHelp = helpText(language, "mode");
    const planHelp = helpText(language, "openingPlan");
    const mobileHelp = helpText(language, "help");
    const modeLabel = en ? "Opening view" : "Startansicht";
    const planLabel = en ? "Opening schedule" : "Vorausgewählter Zeitplan";
    return html`
      <link rel="stylesheet" href=${new URL("./style.css?v=" + __VERSION__, import.meta.url).href} />
      <div class="visual-editor">
        <button type="button" data-help-toggle data-help=${mobileHelp} aria-description=${mobileHelp}
          aria-expanded=${!!this.help?.enabled} aria-controls="configuration-help"
          @click=${(e: Event) => { this.help?.toggle(this.renderRoot as ShadowRoot, e.currentTarget as HTMLElement); this.requestUpdate(); }}>${en ? "Help" : "Hilfe"}</button>
        <section class="help-content" id="configuration-help" ?hidden=${!this.help?.enabled}>
          <p>${modeHelp} ${planHelp}</p>
          <p>${helpText(language, "helpControls")}</p>
        </section>
        <label>${modeLabel}
          <select .value=${mode} aria-label=${modeLabel} data-help=${modeHelp} aria-description=${modeHelp}
            @change=${(event: Event) => this.updateConfig("mode", (event.target as HTMLSelectElement).value)}>
            <option value="dashboard">${en ? "Rooms" : "Räume"}</option>
            <option value="week">${en ? "Week" : "Woche"}</option>
          </select>
        </label>
        <label>${planLabel}
          <select aria-label=${planLabel} data-help=${planHelp} aria-description=${planHelp}
            @change=${(event: Event) => this.updateConfig("schedule", (event.target as HTMLSelectElement).value)}>
            <option value="" ?selected=${saved === ""}>${en ? "First available schedule" : "Erster verfügbarer Zeitplan"}</option>
            ${saved && !this.plans.some((plan) => plan.id === saved)
              ? html`<option value=${saved} selected>${saved}</option>` : nothing}
            ${this.plans.map((plan) => html`<option value=${plan.id} ?selected=${plan.id === saved}>${plan.name}</option>`)}
          </select>
        </label>
      </div>
      <div class="tooltip" popover="manual" role="tooltip" hidden></div>`;
  }
}
if (!customElements.get("modern-schedule-editor"))
  customElements.define("modern-schedule-editor", ScheduleEditor);
