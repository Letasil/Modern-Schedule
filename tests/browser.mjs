import { testProfiles } from "./profiles.mjs";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { resolve, extname, sep } from "node:path";
import { chromium, firefox, webkit, devices } from "playwright";

const root = resolve(".");
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = createServer(async (req, res) => {
  const relative = new URL(req.url, "http://localhost").pathname;
  const path = resolve(root, "." + relative);
  const served = path === resolve("tests/dashboard.html") ||
    path.startsWith(resolve("custom_components/modern_schedule/frontend") + sep);
  if (!served || !mime[extname(path)]) {
    res.writeHead(404).end();
    return;
  }
  try {
    res.writeHead(200, { "Content-Type": mime[extname(path)] });
    res.end(await readFile(path));
  } catch {
    res.end();
  }
});
const localAddress = Object.values(networkInterfaces()).flat().find((address) => address.family === "IPv4" && !address.internal)?.address;
assert.ok(localAddress, "The HTTP regression check requires a non-loopback local address");
await new Promise((resolve) => server.listen(0, localAddress, resolve));
const url = `http://${localAddress}:${server.address().port}/tests/dashboard.html?groups=1&legacy=1`;
const browserEnv = { ...process.env };
for (const name of ["NO_PROXY", "no_proxy"]) browserEnv[name] = [browserEnv[name], localAddress].filter(Boolean).join(",");

async function check(browser, profile, engine) {
  const context = await browser.newContext(devices[profile]);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const touch = devices[profile].hasTouch;
  const click = (element) => touch ? element.tap() : element.click();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
  const card = page.locator("modern-schedule");
  const dialog = card.locator("dialog");
  const byButton = (text, host = card) => host.getByRole("button", { name: text, exact: true });
  const clickButton = (text, host) => click(byButton(text, host));
  const formDone = () => dialog.waitFor({ state: "hidden" });
  const submit = async (label = "Speichern") => {
    await clickButton(label, dialog);
    await formDone();
  };
  const tooltip = () => card.locator(".tooltip:visible");
  const read = (expression, arg) => page.evaluate(expression, arg);
  const allHaveHelp = (host) => host.locator("button:visible,input:visible,select:visible").evaluateAll(
    (controls) => controls.every((el) => el.dataset.help && el.getAttribute("aria-description")),
  );
  const checkHelp = async (host, expected) => {
    const help = byButton("Hilfe", host);
    await click(help);
    assert.match(await host.locator(".help-content:visible").innerText(), expected);
    assert.equal(await help.getAttribute("aria-expanded"), "true");
    await click(help);
    assert.equal(await host.locator(".help-content:visible").count(), 0);
  };
  try {
    await page.goto(url);
    assert.equal(await read(() => window.isSecureContext), false);
    assert.equal(await read(() => typeof crypto.randomUUID), "undefined");
    const group = card.locator("article").filter({ hasText: "Heizgruppe Büro" });
    await group.waitFor();
    assert.equal(await card.locator(".device").count(), 3);
    assert.doesNotMatch(await card.locator(".rooms").innerText(), /Heizkörper Büro|Heizkörper Besprechung|flur_a|Wohnzimmer/i);
    const displayed = await card.locator("article").allTextContents();
    assert.match(displayed[0], /Heizgruppe Büro/);
    assert.match(displayed[1], /Heizgruppe\s*·\s*Flur/);
    assert.match(displayed[2], /Heizkörper Empfang/);
    assert.match(await group.innerText(), /Bestehende Zuordnungen · 2/);
    assert.equal(await byButton("Zuordnen").count(), 0);
    const setReceptionArea = (area_id) => read((area) => {
      const { hass } = fixture.card;
      fixture.card.hass = { ...hass, entities: { ...hass.entities, "climate.empfang": { area_id: area } } };
    }, area_id);
    const closeAssignment = async () => {
      await click(dialog.getByRole("button", { name: /Schließt den Dialog/ }));
      await formDone();
    };
    await setReceptionArea("buero");
    await clickButton("Einstellungen · Heizkörper Empfang", group);
    assert.equal(await dialog.getByLabel("Steuernder Thermostat", { exact: true }).inputValue(), "climate.empfang");
    await closeAssignment();
    await setReceptionArea("");
    const withoutRoom = card.locator("details").filter({ hasText: "Geräte ohne Raum" });
    await click(withoutRoom.locator("summary"));
    await clickButton("Einstellungen · Heizkörper Empfang", withoutRoom);
    assert.equal(await dialog.getByLabel("Steuernder Thermostat", { exact: true }).inputValue(), "climate.empfang");
    await closeAssignment();
    await setReceptionArea("empfang");
    assert.ok(await allHaveHelp(card));
    await clickButton("Ausgeblendete Zuordnungen");
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /ausgeblendeten Entitäten/);
    await clickButton("Wohnzimmer Override · climate.wohnzimmer_override", dialog);
    assert.equal(await dialog.getByLabel("Komfort · °C", { exact: true }).inputValue(), "21,0");
    await dialog.getByLabel("Komfort · °C", { exact: true }).fill("21,5");
    await submit();
    assert.equal(await read(() => fixture.rooms["climate.wohnzimmer_override"].comfort), 21.5);
    assert.doesNotMatch(await card.locator(".rooms").innerText(), /Wohnzimmer/);
    if (touch) {
      await clickButton("Hilfe");
      assert.match(await card.locator(".help-content:visible").innerText(), /Thermostate und Heizgruppen/);
      await clickButton("Neu");
      assert.match(await tooltip().innerText(), /leeren Zeitplanhelfer/);
      assert.equal(await dialog.isVisible(), false);
      await clickButton("Hilfe");
    } else {
      await byButton("Neu").hover();
      assert.match(await tooltip().innerText(), /leeren Zeitplanhelfer/);
      await byButton("Neu").focus();
      assert.match(await tooltip().innerText(), /leeren Zeitplanhelfer/);
      await page.keyboard.press("Escape");
      assert.equal(await tooltip().count(), 0);
      await checkHelp(card, /Thermostate und Heizgruppen/);
    }

    await clickButton("Einstellungen · Büro", group);
    assert.match(await dialog.innerText(), /gesamte Heizgruppe/);
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /Standardtemperaturen/);
    const comfort = dialog.getByLabel("Komfort · °C", { exact: true });
    const eco = dialog.getByLabel("Eco · °C", { exact: true });
    assert.equal(await dialog.getByRole("slider").count(), 0);
    assert.equal(await comfort.inputValue(), "22,0");
    await click(dialog.getByRole("button", { name: /Erhöht den Sollwert/ }).first());
    assert.equal(await comfort.inputValue(), "22,5");
    await eco.fill("18,5");
    const holidaySensor = dialog.getByLabel("Feiertagssensor", { exact: true });
    const holidaySchedule = dialog.getByLabel("Feiertags-Zeitplan", { exact: true });
    const holidayWeekday = dialog.getByLabel("Wochentag am Feiertag", { exact: true });
    const holidayProfile = dialog.getByLabel("Feiertagsprofil", { exact: true });
    const holidayPriority = dialog.getByLabel("Feiertagspriorität", { exact: true });
    assert.equal(await holidaySchedule.count(), 0);
    await holidaySensor.selectOption("binary_sensor.arbeitstag");
    assert.equal(await holidayWeekday.inputValue(), "");
    assert.equal(await holidayWeekday.locator("option").count(), 8);
    await click(dialog.getByRole("checkbox", { name: "Feiertagssignal umkehren", exact: true }));
    assert.equal(await holidaySchedule.locator("option[value=empfang]").textContent(), "Empfang · Empfang");
    assert.equal(await holidaySchedule.locator("option[value=read_only]").count(), 0);
    assert.equal(await holidayPriority.count(), 0);
    await clickButton("Hilfe", dialog);
    await click(holidaySchedule);
    assert.match(await tooltip().innerText(), /der Feiertag endet oder der Zeitplan fehlt/);
    await clickButton("Hilfe", dialog);
    await holidaySchedule.selectOption("feiertag_buero");
    await holidayWeekday.selectOption("sunday");
    await holidayProfile.selectOption("night");
    const prioritySource = dialog.getByLabel("Prioritätenliste", { exact: true });
    assert.doesNotMatch(await prioritySource.innerText(), /input[_ ]select/i);
    await prioritySource.selectOption("input_select.buero");
    await dialog.getByLabel("Priorität", { exact: true }).selectOption("Standard");
    await holidayPriority.selectOption("Gäste");
    assert.ok(await allHaveHelp(dialog));
    await submit();
    const saved = await read(() => fixture.rooms["climate.heizgruppe_buero"]);
    assert.equal(saved.helper, "buero");
    assert.equal(saved.comfort, 22.5);
    assert.equal(saved.eco, 18.5);
    assert.equal(saved.holiday_inverted, true);
    assert.equal(saved.holiday, "binary_sensor.arbeitstag");
    assert.equal(saved.holiday_helper, "feiertag_buero");
    assert.equal(saved.holiday_weekday, "sunday");
    assert.equal(saved.holiday_profile, "night");
    assert.equal(saved.holiday_priority, "Gäste");
    assert.equal(saved.priority, "Standard");
    await group.getByLabel("Priorität", { exact: true }).selectOption("Frostschutz");
    await page.waitForFunction(() => fixture.rooms["climate.heizgruppe_buero"].priority === "Frostschutz");
    assert.match(await group.innerText(), /Nacht/);
    const summary = group.locator(".summary");
    assert.match(await summary.innerText(), /Feiertag · Büro Feiertag · Sonntag/);
    await read(() => {
      fixture.holidayDays["climate.heizgruppe_buero"].state = "off";
      fixture.publishHolidayDays();
    });
    await summary.getByText(/Eco/).waitFor();
    await read(() => {
      fixture.holidayDays["climate.heizgruppe_buero"].state = "on";
      fixture.publishHolidayDays();
    });
    await click(summary);
    assert.equal(await card.locator(".plans").inputValue(), "feiertag_buero");
    await clickButton("Räume");
    const publishState = (id, value) => read(([id, value]) => {
      if (value) fixture.states[id] = value;
      else delete fixture.states[id];
      fixture.card.hass = { ...fixture.card.hass };
    }, [id, value]);
    const workday = await read(() => fixture.states["binary_sensor.arbeitstag"]);
    const alternate = await read(() => fixture.states["schedule.feiertag_buero"]);
    await publishState("binary_sensor.arbeitstag", { ...workday, state: "on" });
    await summary.getByText(/Wochentags · Büro/).waitFor();
    assert.doesNotMatch(await summary.innerText(), /Sonntag/);
    await publishState("binary_sensor.arbeitstag", null);
    await group.getByText(/Der Feiertagssensor ist nicht verfügbar/).waitFor();
    await clickButton("Einstellungen · Büro", group);
    assert.equal(await holidaySensor.locator("option:checked").isDisabled(), true);
    assert.equal(await holidaySchedule.inputValue(), "feiertag_buero");
    await submit();
    await publishState("binary_sensor.arbeitstag", workday);
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    await publishState("schedule.feiertag_buero", null);
    await group.getByText(/Der Feiertags-Zeitplan ist nicht verfügbar/).waitFor();
    await summary.getByText(/Wochentags · Büro/).waitFor();
    await clickButton("Einstellungen · Büro", group);
    assert.equal(await holidaySchedule.locator("option:checked").isDisabled(), true);
    await submit();
    await publishState("schedule.feiertag_buero", alternate);
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    const trigger = await read(() => fixture.automations["config/automation/config/modern_schedule_heizgruppe_buero"].triggers[0]);
    assert.ok(trigger.entity_id.includes("schedule.feiertag_buero"));
    await clickButton("Einstellungen · Büro", group);
    await holidaySchedule.selectOption("");
    assert.equal(await holidayWeekday.inputValue(), "sunday");
    await submit();
    await summary.getByText(/Feiertag · Wochentags · Büro · Sonntag/).waitFor();
    assert.ok(await read(() => fixture.rooms["climate.buero"]));
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_heizgruppe_buero"))));

    const hallway = card.locator("article").filter({ hasText: "Heizgruppe · Flur" });
    await clickButton("Einstellungen · Flur", hallway);
    await dialog.getByLabel("Zeitplan", { exact: true }).selectOption("empfang");
    await dialog.getByLabel("Komfort · °C", { exact: true }).fill("20,5");
    await submit();
    assert.equal(await read(() => fixture.rooms["group.flur"].comfort), 20.5);
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_group.flur"))));

    await clickButton("Neu");
    await checkHelp(dialog, /leeren Zeitplanhelfer/);
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalplan");
    await submit();
    const week = card.locator(".week");
    await week.waitFor();
    const monday = week.locator(".row").first();
    await click(monday.getByRole("button", { name: /Montag/ }));
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /Priorität und ein eigener Sollwert/);
    const profileSelect = dialog.getByLabel("Temperaturprofil", { exact: true });
    const prioritySelect = dialog.getByLabel("Priorität", { exact: true });
    const override = dialog.getByRole("checkbox", { name: "Temperatur überschreiben" });
    const custom = dialog.getByLabel("Temperatur · °C", { exact: true });
    await profileSelect.selectOption("comfort");
    assert.equal(await custom.inputValue(), "22,0");
    await prioritySelect.selectOption("Standard");
    await click(override);
    await custom.fill("21,5");
    await submit();
    assert.match(await monday.innerText(), /Komfort · 21,5 °C · Standard/);
    const blockData = () => read(() => fixture.helpers.find((item) => item.name === "Dezimalplan").monday[0].data);
    assert.deepEqual(await blockData(), { ms_profile: "comfort", ms_temperature: 21.5, ms_priority: "Standard" });
    await click(monday.locator(".block"));
    assert.equal(await custom.inputValue(), "21,5");
    assert.equal(await profileSelect.inputValue(), "comfort");
    await prioritySelect.selectOption("Frostschutz");
    await profileSelect.selectOption("night");
    assert.equal(await prioritySelect.inputValue(), "Frostschutz");
    assert.equal(await custom.inputValue(), "21,5");
    await profileSelect.selectOption("comfort");
    await submit();
    assert.deepEqual(await blockData(), { ms_profile: "comfort", ms_temperature: 21.5, ms_priority: "Frostschutz" });
    await click(monday.locator(".block"));
    await click(override);
    assert.equal(await custom.inputValue(), "22,0");
    await submit();
    assert.deepEqual(await blockData(), { ms_profile: "comfort", ms_priority: "Frostschutz" });
    await click(monday.locator(".block"));
    await click(override);
    assert.equal(await dialog.getByRole("slider").count(), 0);
    await custom.fill("20,5");
    await submit();
    assert.match(await monday.innerText(), /20,5 °C/);

    if (!touch) {
      const { x, y, width, height } = await monday.locator(".track").boundingBox();
      await page.mouse.move(x + width * 0.6, y + height / 2);
      await page.mouse.down();
      await page.mouse.move(x + width * 0.7, y + height / 2, { steps: 6 });
      await page.mouse.up();
      await dialog.waitFor();
      assert.notEqual(await dialog.getByLabel("Von", { exact: true }).inputValue(), "08:00:00");
      await click(dialog.getByRole("button", { name: /Schließt den Dialog/ }));
      await formDone();
    }

    await clickButton("Tage kopieren");
    await checkHelp(dialog, /ersetzt deren Inhalt/);
    await clickButton("Wochenende", dialog);
    await submit();
    assert.equal(await read(() => fixture.helpers.find((p) => p.name === "Dezimalplan").saturday[0].data.ms_temperature),20.5);
    await clickButton("Kopieren");
    await checkHelp(dialog, /allen Zeitblöcken/);
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalkopie");
    await submit();
    assert.equal(await read(() => fixture.helpers.find((p) => p.name === "Dezimalkopie").monday[0].data.ms_temperature),20.5);
    await clickButton("Umbenennen");
    await checkHelp(dialog, /Ändert den Namen/);
    await dialog.getByLabel("Name", { exact: true }).fill("Kopie umbenannt");
    await submit();
    await clickButton("Löschen");
    await checkHelp(dialog, /Löscht den Zeitplan/);
    await submit("Löschen");
    assert.equal(await read(() => fixture.helpers.some((p) => p.name === "Kopie umbenannt")),false);
    await card.locator(".plans").selectOption(await read(() => fixture.helpers.find((p) => p.name === "Dezimalplan").id));
    await click(monday.locator(".block"));
    await clickButton("Löschen", dialog);
    await formDone();
    assert.equal(await monday.locator(".block").count(),0);

    const verifyHelp = async (host) => {
      const toggle=host.locator("[data-help-toggle]").first();
      await click(toggle);
      assert.match(await host.locator(".tooltip:visible").innerText(),/Öffnet die Hilfe zu dieser Ansicht/);
      await click(toggle);
      assert.equal(await toggle.getAttribute("aria-expanded"),"false");
    };
    await verifyHelp(card);
    await testProfiles(page,clickButton,async()=>{},"dark",0);
    assert.ok(await allHaveHelp(card));
    await card.locator(".selector").selectOption("");
    await clickButton("Profile");
    await clickButton("Profil anlegen");
    await checkHelp(dialog, /wiederverwendbares Temperaturprofil/);
    assert.equal(await dialog.getByRole("slider").count(), 0);
    await dialog.getByLabel("Name", { exact: true }).fill("Genau");
    await dialog.getByLabel("Temperatur · °C", { exact: true }).fill("19,7");
    await submit();
    await byButton("Genau · 19,7 °C").waitFor();
    assert.equal(await read(() => Object.values(fixture.presets).find((p) => p.name === "Genau").temperature),19.7);
    const presetId = await read(() => Object.keys(fixture.presets).find((key) => fixture.presets[key].name === "Genau"));
    await clickButton("Profil anlegen");
    await dialog.getByLabel("Name", { exact: true }).fill("Zweites Profil");
    await submit();
    await byButton("Zweites Profil · 21,0 °C").waitFor();
    await clickButton("Genau · 19,7 °C");
    assert.equal(await dialog.getByLabel("Temperatur · °C", { exact: true }).inputValue(),"19,7");
    await checkHelp(dialog, /Bearbeitet den Namen und Sollwert/);
    await dialog.getByLabel("Name", { exact: true }).fill("Genau bearbeitet");
    await dialog.getByLabel("Temperatur · °C", { exact: true }).fill("20,2");
    await submit();
    assert.deepEqual(await read((id) => fixture.presets[id], presetId), { name: "Genau bearbeitet", temperature: 20.2 });
    await clickButton("Genau bearbeitet · 20,2 °C");
    await clickButton("Löschen", dialog);
    await formDone();
    assert.equal(await byButton("Genau bearbeitet · 20,2 °C").count(),0);
    assert.equal(await byButton("Zweites Profil · 21,0 °C").count(),1);
    await clickButton("Nacht · 19,0 °C");
    await clickButton("Löschen", dialog);
    await dialog.getByText("Profil noch in Verwendung", { exact: true }).waitFor();
    await click(dialog.getByRole("button", { name: /Schließt den Dialog/ }));
    await formDone();
    await clickButton("Priorität anlegen");
    assert.ok(await allHaveHelp(dialog));
    assert.doesNotMatch(await dialog.innerText(), /input[_ -]select|wie muss/i);
    assert.equal(await dialog.getByLabel("Neue Option", { exact: true }).inputValue(), "");
    assert.equal(await dialog.getByLabel("Neue Option", { exact: true }).getAttribute("placeholder"), "Standard");
    await clickButton("Hilfe", dialog);
    assert.match(await dialog.locator("pre").innerText(), /input_select:\s+heizprofil:[\s\S]+Standard[\s\S]+Homeoffice[\s\S]+Urlaub[\s\S]+Gäste/);
    assert.match(await dialog.locator("ul").innerText(), /exakt übereinstimmen[\s\S]+doppelte Werte[\s\S]+Sonderzeichen[\s\S]+neu/);
    await clickButton("Hilfe", dialog);
    await dialog.getByLabel("Name", { exact: true }).fill("QA Priority");
    await dialog.getByLabel("Neue Option", { exact: true }).fill("Leise");
    await submit();
    await clickButton("Priorität anlegen");
    await dialog.getByLabel("Priorität auswählen", { exact: true }).selectOption("input_select.qa_priority");
    await dialog.getByLabel("Neue Option", { exact: true }).fill("Komfort");
    await submit();
    assert.deepEqual(await read(() => fixture.states["input_select.qa_priority"].attributes.options), ["Leise", "Komfort"]);
    await clickButton("Priorität anlegen");
    await dialog.getByLabel("Priorität auswählen", { exact: true }).selectOption("input_select.qa_priority");
    await dialog.getByLabel("Neue Option", { exact: true }).fill("Komfort");
    await clickButton("Speichern", dialog);
    await dialog.getByText("Diese Priorität ist bereits in der Liste vorhanden.", { exact: true }).waitFor();
    await click(dialog.getByRole("button", { name: /Schließt den Dialog/ }));
    await formDone();

    await read(() => {
      const editor=fixture.card.constructor.getConfigElement();
      editor.setConfig({type:"custom:modern-schedule",mode:"dashboard",legacy_option:"kept"});
      editor.hass=fixture.card.hass;
      editor.addEventListener("config-changed", (event) => {
        window.savedConfig=event.detail.config;
        fixture.card.setConfig(window.savedConfig);
      });
      document.body.append(editor);
    });
    const editor = page.locator("modern-schedule-editor");
    await editor.getByLabel("Startansicht", { exact: true }).selectOption("week");
    await editor.getByLabel("Vorausgewählter Zeitplan", { exact: true }).selectOption("empfang");
    assert.equal(await read(() => window.savedConfig.legacy_option),"kept");
    assert.match(await week.locator("h2").innerText(),/Empfang/);
    assert.ok(await allHaveHelp(editor));
    await checkHelp(editor, /vorausgewählt/);
    const dark = await card.locator("ha-card").evaluate((el) => getComputedStyle(el).backgroundColor);
    await read(() => document.body.classList.add("light"));
    const light = await card.locator("ha-card").evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(dark,light);
    assert.equal(await read(() => document.documentElement.scrollWidth <= innerWidth),true);

    await read(() => {
      fixture.card.hass = { ...fixture.card.hass, language: "en" };
      document.querySelector("modern-schedule-editor").hass = fixture.card.hass;
    });
    await editor.getByLabel("Opening schedule", { exact: true }).selectOption("buero");
    await clickButton("Copy days");
    const sourceDay = dialog.getByLabel("Copy from", { exact: true });
    assert.equal(await sourceDay.locator("option:checked").textContent(), "Monday");
    await sourceDay.selectOption("sunday");
    await clickButton("Weekend", dialog);
    assert.equal(await dialog.getByRole("checkbox", { name: "Saturday" }).isChecked(), true);
    await click(dialog.getByRole("button", { name: /Closes the dialog/ }));
    await formDone();
    await click(week.getByRole("button", { name: /Monday · Adds a time block/ }));
    await dialog.getByLabel("From", { exact: true }).selectOption("09:00:00");
    await dialog.getByLabel("To", { exact: true }).selectOption("10:00:00");
    await click(dialog.getByRole("button", { name: /Closes the dialog/ }));
    await formDone();
    await clickButton("Rooms");
    assert.equal(await byButton("Assign").count(), 0);
    await clickButton("Settings · Büro", group);
    await dialog.getByLabel("Controlling thermostat", { exact: true }).waitFor();
    assert.equal(await dialog.getByLabel("Comfort · °C", { exact: true }).inputValue(), "22.5");
    assert.equal(await dialog.getByLabel("Weekday to use on holidays", { exact: true }).locator("option:checked").textContent(), "Sunday");
    await clickButton("Help", dialog);
    const holidayProfileEn = dialog.getByLabel("Holiday temperature profile", { exact: true });
    await click(holidayProfileEn);
    assert.match(await tooltip().innerText(), /regular schedule and current weekday/);
    await click(dialog.getByRole("button", { name: /Closes the dialog/ }));
    await formDone();
    await clickButton("Profiles");
    await card.getByRole("heading", { name: "Link profiles" }).waitFor();
    await card.getByLabel("Profile helper", { exact: true }).selectOption("input_select.heizprofil");
    await card.getByText(/Missing options.*match/).waitFor();
    await clickButton("Clear selection");
    await clickButton("Save assignment");
    await card.getByRole("heading", { name: "Temperature profiles" }).waitFor();
    assert.deepEqual(errors,[]);
    console.log(`PASS: ${engine} ${profile} · HTTP profile CRUD, independent settings, contextual help, schedules, card editor and DE/EN localization`);
  } catch (error) {
    console.error(`${profile}`, errors, await card.locator('[role="alert"]').allTextContents());
    throw error;
  } finally {
    await context.close();
  }
}

try {
  const browsers = process.env.MS_ENGINE ? [process.env.MS_ENGINE] : ["chromium", "edge", "firefox", "webkit"];
  for (const engine of browsers) {
    const chromiumArgs = ["--no-sandbox", `--proxy-bypass-list=${localAddress}`];
    const browser = engine === "chromium"
      ? await chromium.launch({ executablePath: process.env.CHROME_BIN === "playwright" ? undefined : process.env.CHROME_BIN || "/usr/bin/google-chrome", args: chromiumArgs, env: browserEnv })
      : engine === "edge" ? await chromium.launch({ executablePath: process.env.EDGE_BIN || "/usr/bin/microsoft-edge", args: chromiumArgs, env: browserEnv })
      : engine === "firefox" ? await firefox.launch({ env: browserEnv }) : await webkit.launch({ env: browserEnv });
    try {
      const profiles = engine === "chromium" ? ["Desktop Chrome", "Pixel 7", "Galaxy Tab S4"]
        : engine === "webkit" ? ["iPhone 16", "iPad (gen 7)"] : [engine === "firefox" ? "Desktop Firefox" : "Desktop Edge"];
      for (const profile of profiles) await check(browser, profile, engine);
    } finally { await browser.close(); }
  }
} finally {
  server.close();
}
