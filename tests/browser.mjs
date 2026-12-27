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
    const gear = byButton("Einstellungen · Büro", group);
    await gear.waitFor();
    assert.ok(await gear.evaluate(el => {
      const { width, height } = el.getBoundingClientRect();
      return width >= 1.8 * height && height >= 28 && parseFloat(getComputedStyle(el).borderRadius) >= height / 2;
    }));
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
    const header = card.locator("header > span");
    const noRoomDropdown = async () => assert.equal(await card.getByLabel("Räume", {exact:true}).count(), 0);
    const openRoom = async (id) => {
      if (await card.locator(".week").count() || await byButton("Profile").count()) {
        await clickButton("Räume");
      }
      assert.equal(await card.locator("nav").count(), 0);
      assert.equal(await byButton("Räume").count(), 0);
      assert.equal(await byButton("Woche").count(), 0);
      assert.equal(await card.locator("header").evaluate(el => getComputedStyle(el).borderBottomStyle), "solid");
      assert.equal(await header.innerText(), "Modern-Schedule");
      assert.equal(await card.locator(".plans, .assigned").count(), 0);
      assert.equal(await byButton("Neu").count(), 0);
      assert.equal(await byButton("Profile").count(), 0);
      const name = id === "buero" ? "Büro" : "Empfang";
      await click(card.locator("article").filter({has: page.getByRole("heading", { name, exact: true })}).locator(".summary"));
      assert.equal(await header.innerText(), "Modern-Schedule · " + name);
      assert.deepEqual(await card.locator("nav button").allInnerTexts(), ["Räume", "Woche", "Profile"]);
      await noRoomDropdown();
      assert.doesNotMatch(await card.locator(".assigned").innerText(), /climate\.|group\./);
    };
    assert.equal(await card.locator(".plans, .assigned").count(), 0);
    await checkHelp(card, /Thermostate und Heizgruppen/);
    await openRoom("buero");
    await clickButton("Ausgeblendete Zuordnungen");
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /ausgeblendeten Entitäten/);
    await clickButton("Wohnzimmer Override", dialog);
    assert.equal(await dialog.locator(".temperature").count(), 0);
    await submit();
    if (touch) {
      await clickButton("Hilfe");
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
    }

    await clickButton("Räume");
    await clickButton("Einstellungen · Büro", group);
    assert.equal(await dialog.getByLabel("Steuernder Thermostat", {exact:true}).locator("option:checked").innerText(), "Heizgruppe Büro");
    assert.match(await dialog.innerText(), /gesamte Heizgruppe/);
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /Zeitplan/);
    assert.equal(await dialog.locator(".temperature").count(), 0);
    const checkPlanOrder = async (menu) => {
      const names = await menu.locator('option:not([value=""])').allTextContents();
      assert.ok(names.length >= 2);
      assert.deepEqual(names, [...names].sort(new Intl.Collator("de", { numeric: true, sensitivity: "base" }).compare));
    };
    await checkPlanOrder(dialog.getByLabel("Zeitplan", { exact: true }));
    const holidaySensor = dialog.getByLabel("Feiertagssensor", { exact: true });
    const holidaySchedule = dialog.getByLabel("Feiertags-Zeitplan", { exact: true });
    const holidayWeekday = dialog.getByLabel("Wochentag am Feiertag", { exact: true });
    const holidayProfile = dialog.getByLabel("Feiertagsprofil", { exact: true });
    const holidayPriority = dialog.getByLabel("Feiertagspriorität", { exact: true });
    assert.equal(await holidaySchedule.count(), 0);
    await holidaySensor.selectOption("binary_sensor.arbeitstag");
    assert.equal(await holidayWeekday.count(), 0);
    assert.equal(await holidayProfile.count(), 0);
    assert.equal(await dialog.getByRole("checkbox", { name: "Feiertagssignal umkehren" }).count(), 0);
    assert.equal(await holidaySchedule.locator("option[value=empfang]").textContent(), "Empfang · Empfang");
    assert.equal(await holidaySchedule.locator("option[value=read_only]").count(), 0);
    assert.equal(await holidayPriority.count(), 0);
    await clickButton("Hilfe", dialog);
    await click(holidaySchedule);
    assert.match(await tooltip().innerText(), /der Feiertag endet oder der Zeitplan fehlt/);
    await clickButton("Hilfe", dialog);
    await checkPlanOrder(holidaySchedule);
    await holidaySchedule.selectOption("feiertag_buero");
    await dialog.getByLabel("Urlaub", { exact: true }).selectOption("input_boolean.urlaub");
    await dialog.getByLabel("Profil", { exact: true }).selectOption("away");
    assert.doesNotMatch(await dialog.innerText(), /Priorität/i);
    assert.ok(await allHaveHelp(dialog));
    await submit();
    const saved = await read(() => fixture.rooms["climate.heizgruppe_buero"]);
    assert.equal(saved.helper, "buero");
    for (const key of ["comfort","eco","holiday_inverted","holiday_weekday","holiday_profile"]) assert.ok(!(key in saved));
    assert.equal(saved.holiday, "binary_sensor.arbeitstag");
    assert.equal(saved.holiday_helper, "feiertag_buero");
    assert.ok(!Object.keys(saved).some(key => key.includes("priority")));
    const summary = group.locator(".summary");
    assert.match(await summary.innerText(), /Feiertag · Büro Feiertag/);
    await click(summary);
    const picker = card.locator(".plans");
    assert.equal(await picker.inputValue(), "feiertag_buero");
    await checkPlanOrder(picker);
    await picker.selectOption("buero");
    await card.locator(".week h2").filter({ hasText: "Wochentags · Büro" }).waitFor();
    await read(() => fixture.card.refresh());
    await openRoom("empfang");
    await openRoom("buero");
    assert.equal(await picker.inputValue(), "buero");
    assert.match(await card.locator(".week h2").innerText(), /Wochentags · Büro/);
    assert.deepEqual(await read(() => fixture.rooms["climate.heizgruppe_buero"]), saved);
    await clickButton("Räume");
    assert.match(await summary.innerText(), /Feiertag · Büro Feiertag/);
    const publishState = (id, value) => read(([id, value]) => {
      if (value) fixture.states[id] = value;
      else delete fixture.states[id];
      fixture.card.hass = { ...fixture.card.hass };
    }, [id, value]);
    const regular = await read(() => fixture.states["schedule.buero"]);
    const vacation = await read(() => fixture.states["input_boolean.urlaub"]);
    await publishState("input_boolean.urlaub", null);
    await clickButton("Einstellungen · Büro", group);
    const vacationSensor = dialog.getByLabel("Urlaub", { exact: true });
    assert.equal(await vacationSensor.inputValue(), "input_boolean.urlaub");
    assert.equal(await vacationSensor.locator("option:checked").isDisabled(), true);
    await submit();
    assert.deepEqual(await read(() => fixture.rooms["climate.heizgruppe_buero"]), saved);
    await publishState("schedule.buero", null);
    await publishState("input_boolean.urlaub", { ...vacation, state: "on" });
    await summary.getByText(/Abwesend/).waitFor();
    await publishState("schedule.buero", regular);
    assert.match(await summary.innerText(), /Urlaub/);
    assert.doesNotMatch(await summary.innerText(), /Nächster Wechsel|Wochentags · Büro|Büro Feiertag/);
    await publishState("input_boolean.urlaub", vacation);
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    const workday = await read(() => fixture.states["binary_sensor.arbeitstag"]);
    const alternate = await read(() => fixture.states["schedule.feiertag_buero"]);
    await publishState("binary_sensor.arbeitstag", { ...workday, state: "off" });
    await summary.getByText(/Wochentags · Büro/).waitFor();
    assert.doesNotMatch(await summary.innerText(), /Sonntag/);
    await click(summary);
    assert.equal(await picker.inputValue(), "buero");
    await picker.selectOption("feiertag_buero");
    await clickButton("Räume");
    assert.match(await summary.innerText(), /Wochentags · Büro/);
    await publishState("binary_sensor.arbeitstag", null);
    await group.getByText(/Der Feiertagssensor ist nicht verfügbar/).waitFor();
    await clickButton("Einstellungen · Büro", group);
    assert.equal(await holidaySensor.locator("option:checked").isDisabled(), true);
    assert.equal(await holidaySchedule.inputValue(), "feiertag_buero");
    await submit();
    await publishState("binary_sensor.arbeitstag", workday);
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    await click(summary);
    assert.equal(await picker.inputValue(), "buero");
    await clickButton("Räume");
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
    await submit();
    await summary.getByText(/Wochentags · Büro/).waitFor();
    await click(summary);
    assert.equal(await picker.inputValue(), "buero");
    await clickButton("Räume");
    assert.ok(await read(() => fixture.rooms["climate.buero"]));
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_heizgruppe_buero"))));

    const hallway = card.locator("article").filter({ hasText: "Heizgruppe · Flur" });
    await clickButton("Einstellungen · Flur", hallway);
    await dialog.getByLabel("Zeitplan", { exact: true }).selectOption("empfang");
    await submit();
    assert.equal(await read(() => fixture.rooms["group.flur"].helper), "empfang");
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_group.flur"))));

    await openRoom("empfang");
    assert.match(await card.locator(".assigned").innerText(), /Heizkörper Empfang/);
    assert.match(await card.locator(".legend").innerText(), /16,5 °C/);
    await openRoom("buero");
    assert.match(await card.locator(".legend").innerText(), /18,0 °C/);
    await clickButton("Neu");
    await checkHelp(dialog, /leeren Zeitplanhelfer/);
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalplan");
    await submit();
    const week = card.locator(".week");
    await week.waitFor();
    const monday = week.locator(".row").first();
    await click(monday.getByRole("button", { name: /Montag/ }));
    assert.ok(await allHaveHelp(dialog));
    await checkHelp(dialog, /ausgewählten Raum/);
    const profileSelect = dialog.getByLabel("Temperaturprofil", { exact: true });
    assert.equal(await dialog.locator(".temperature, input[type=checkbox]").count(), 0);
    assert.match(await profileSelect.textContent(), /Normal Büro/);
    assert.doesNotMatch(await profileSelect.textContent(), /Normal Empfang/);
    await profileSelect.selectOption("comfort");
    await submit();
    assert.match(await monday.innerText(), /Komfort · 22,0 °C/);
    const blockData = () => read(() => fixture.helpers.find((item) => item.name === "Dezimalplan").monday[0].data);
    assert.deepEqual(await blockData(), { ms_room_buero: "comfort" });
    const choosePlan = async (room) => {
      await openRoom(room);
      await card.locator(".plans").selectOption(await read(() => fixture.helpers.find(p => p.name === "Dezimalplan").id));
    };
    await choosePlan("empfang");
    await click(monday.locator(".block"));
    assert.match(await profileSelect.textContent(), /Normal Empfang/);
    assert.doesNotMatch(await profileSelect.textContent(), /Normal Büro/);
    await profileSelect.selectOption("night");
    await submit();
    assert.deepEqual(await blockData(), { ms_room_buero: "comfort", ms_room_empfang: "night" });
    assert.match(await monday.innerText(), /Nacht · 19,0 °C/);
    await choosePlan("buero");
    assert.match(await monday.innerText(), /Komfort · 22,0 °C/);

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
    assert.equal(await read(() => fixture.helpers.find((p) => p.name === "Dezimalplan").saturday[0].data.ms_room_empfang),"night");
    await read(() => {
      const plan = fixture.helpers.find(p => p.name === "Dezimalplan");
      Object.assign(plan.monday[0].data, { ms_priority: "Old", external: "keep" });
      return fixture.card.refresh();
    });
    assert.doesNotMatch(await monday.innerText(), /Old/);
    await clickButton("Kopieren");
    await checkHelp(dialog, /allen Zeitblöcken/);
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalkopie");
    await submit();
    const copied = await read(() => fixture.helpers.find(p => p.name === "Dezimalkopie").monday[0].data);
    assert.equal(copied.ms_room_buero, "comfort");
    assert.equal(copied.external, "keep");
    assert.ok(!("ms_priority" in copied));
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
    await card.locator(".plans").selectOption("buero");
    await clickButton("Profile");
    assert.ok(await allHaveHelp(card));
    await clickButton("Profile");
    await clickButton("Profil anlegen");
    await checkHelp(dialog, /wiederverwendbares Temperaturprofil/);
    assert.equal(await dialog.getByRole("slider").count(), 0);
    await dialog.getByLabel("Name", { exact: true }).fill("Genau");
    await dialog.getByLabel("Temperatur · °C", { exact: true }).fill("19,7");
    await submit();
    await byButton("Genau · 19,7 °C").waitFor();
    assert.equal(await read(() => Object.values(fixture.books.buero).find((p) => p.name === "Genau").temperature),19.7);
    const presetId = await read(() => Object.keys(fixture.books.buero).find((key) => fixture.books.buero[key].name === "Genau"));
    await clickButton("Profil anlegen");
    await dialog.getByLabel("Name", { exact: true }).fill("Zweites Profil");
    await submit();
    await byButton("Zweites Profil · 21,0 °C").waitFor();
    await clickButton("Genau · 19,7 °C");
    assert.equal(await dialog.getByLabel("Temperatur · °C", { exact: true }).inputValue(),"19,7");
    await checkHelp(dialog, /Bearbeitet den Namen und Sollwert/);
    await dialog.getByLabel("Name", { exact: true }).fill("Genau bearbeitet");
    await dialog.getByLabel("Temperatur · °C", { exact: true }).fill("20,2");
    await read(() => fixture.fail = true);
    await clickButton("Speichern", dialog);
    await dialog.getByText("offline").waitFor();
    assert.equal(await dialog.getByLabel("Temperatur · °C", {exact:true}).inputValue(), "20,2");
    await read(() => {
      fixture.fail = false;
      fixture.pending = new Promise(resolve => fixture.release = resolve);
    });
    await clickButton("Speichern", dialog);
    await dialog.locator("form[inert]").waitFor();
    assert.ok(await dialog.isVisible());
    await read(() => fixture.release());
    await formDone();
    assert.deepEqual(await read((id) => fixture.books.buero[id], presetId), { name: "Genau bearbeitet", temperature: 20.2 });
    await clickButton("Genau bearbeitet · 20,2 °C");
    await clickButton("Löschen", dialog);
    await formDone();
    assert.equal(await byButton("Genau bearbeitet · 20,2 °C").count(),0);
    assert.equal(await byButton("Zweites Profil · 21,0 °C").count(),1);
    await clickButton("Nacht · 19,0 °C");
    await clickButton("Löschen", dialog);
    await dialog.getByText(/Profil noch in Verwendung · Wochentags · Büro · Montag · 17:00–21:00/).waitFor();
    await click(dialog.getByRole("button", { name: /Schließt den Dialog/ }));
    await formDone();
    assert.doesNotMatch(await card.innerText(), /Priorität|Profilhelfer/i);

    const openProfiles = async (room) => {
      await openRoom(room);
      await clickButton("Profile");
      await noRoomDropdown();
      assert.equal(await header.innerText(), "Modern-Schedule · " + (room === "buero" ? "Büro" : "Empfang"));
    };
    await clickButton("Eco · 18,0 °C");
    await dialog.getByLabel("Temperatur · °C", {exact:true}).fill("17,5");
    await submit();
    await clickButton("Woche");
    assert.match(await card.locator(".legend").innerText(), /17,5 °C/);
    await openProfiles("empfang");
    assert.equal(await byButton("Normal Büro · 20,0 °C").count(), 0);
    const migrated = "Eco · Standard · 16,5 °C";
    await clickButton(migrated);
    await clickButton("Löschen", dialog);
    assert.match(await dialog.innerText(), /Eco · 18,0 °C/);
    await closeAssignment();
    await clickButton(migrated);
    await clickButton("Löschen", dialog);
    await submit("Löschen");
    assert.equal(await byButton(migrated).count(), 0);
    await clickButton("Woche");
    assert.match(await card.locator(".legend").innerText(), /18,0 °C/);
    await openRoom("buero");
    assert.match(await card.locator(".legend").innerText(), /17,5 °C/);
    for (const [room, temp] of [["buero","22,5"],["empfang","19,0"]]) {
      await openProfiles(room);
      await clickButton("Komfort · 22,0 °C");
      await dialog.getByLabel("Temperatur · °C", {exact:true}).fill(temp);
      await submit();
      await byButton("Komfort · " + temp + " °C").waitFor();
    }
    await openProfiles("buero");
    await byButton("Komfort · 22,5 °C").waitFor();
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
    await checkPlanOrder(editor.getByLabel("Vorausgewählter Zeitplan", { exact: true }));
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
    assert.match(await week.locator(".legend").innerText(), /17\.5 °C/);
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
    assert.equal(await card.locator("nav").count(), 0);
    assert.equal(await byButton("Assign").count(), 0);
    await clickButton("Settings · Büro", group);
    await dialog.getByLabel("Controlling thermostat", { exact: true }).waitFor();
    assert.equal(await dialog.locator(".temperature").count(), 0);
    await clickButton("Help", dialog);
    await click(dialog.getByLabel("Holiday schedule", { exact: true }));
    assert.match(await tooltip().innerText(), /regular schedule takes over/);
    await click(dialog.getByRole("button", { name: /Closes the dialog/ }));
    await formDone();
    await click(group.locator(".summary"));
    await clickButton("Profiles");
    assert.doesNotMatch(await card.innerText(), /priority|profile helper/i);
    await card.getByRole("heading", { name: "Temperature profiles" }).waitFor();

    await page.reload();
    await clickButton("Einstellungen · Büro", group);
    await clickButton("Profile", dialog);
    await byButton("Komfort · 22,5 °C").waitFor();
    await openProfiles("empfang");
    await byButton("Komfort · 19,0 °C").waitFor();
    assert.equal(await byButton(migrated).count(), 0);
    // A normal schedule selected during a holiday survives reloading the same tab.
    await page.goto(url + "&holiday=1");
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    await click(summary);
    await picker.selectOption("buero");
    await page.reload();
    await summary.getByText(/Feiertag · Büro Feiertag/).waitFor();
    await click(summary);
    assert.equal(await picker.inputValue(), "buero");
    assert.match(await card.locator(".week h2").innerText(), /Wochentags · Büro/);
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
