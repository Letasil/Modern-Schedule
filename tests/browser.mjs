import { testProfiles } from "./profiles.mjs";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { chromium, webkit, devices } from "playwright";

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
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${server.address().port}/tests/dashboard.html?groups=1&legacy=1`;

async function check(browser, profile) {
  const context = await browser.newContext(devices[profile]);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const touch = devices[profile].hasTouch;
  const click = (element) => touch ? element.tap() : element.click();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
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
  const read = (expression) => page.evaluate(expression);
  const allHaveHelp = (host) => host.locator("button:visible,input:visible,select:visible").evaluateAll(
    (controls) => controls.every((el) => el.dataset.help && el.getAttribute("aria-description")),
  );
  try {
    await page.goto(url);
    const group = card.locator("article").filter({ hasText: "Heizgruppe Büro" });
    await group.waitFor();
    assert.equal(await card.locator(".device").count(), 3);
    assert.doesNotMatch(await card.locator(".rooms").innerText(), /Heizkörper Büro|Heizkörper Besprechung|flur_a|Wohnzimmer/i);
    const displayed = await card.locator("article").allTextContents();
    assert.match(displayed[0], /Heizgruppe Büro/);
    assert.match(displayed[1], /Heizgruppe\s*·\s*Flur/);
    assert.match(displayed[2], /Heizkörper Empfang/);
    assert.match(await group.innerText(), /Bestehende Zuordnungen · 2/);
    assert.ok(await allHaveHelp(card));
    await clickButton("Ausgeblendete Zuordnungen");
    assert.ok(await allHaveHelp(dialog));
    await clickButton("Wohnzimmer Override · climate.wohnzimmer_override", dialog);
    assert.equal(await dialog.getByLabel("Komfort · °C", { exact: true }).inputValue(), "21,0");
    await dialog.getByLabel("Komfort · °C", { exact: true }).fill("21,5");
    await submit();
    assert.equal(await read(() => fixture.rooms["climate.wohnzimmer_override"].comfort), 21.5);
    assert.doesNotMatch(await card.locator(".rooms").innerText(), /Wohnzimmer/);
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

    await clickButton("Zuordnen", group);
    assert.match(await dialog.innerText(), /gesamte Heizgruppe/);
    assert.ok(await allHaveHelp(dialog));
    const comfort = dialog.getByLabel("Komfort · °C", { exact: true });
    const eco = dialog.getByLabel("Eco · °C", { exact: true });
    assert.equal(await comfort.inputValue(), "22,0");
    await click(dialog.getByRole("button", { name: /Erhöht den Sollwert/ }).first());
    assert.equal(await comfort.inputValue(), "22,5");
    await eco.fill("18,5");
    await dialog.getByLabel("Feiertag", { exact: true }).selectOption("binary_sensor.arbeitstag");
    await click(dialog.getByRole("checkbox", { name: "Feiertagssignal umkehren", exact: true }));
    await dialog.getByLabel("Profil", { exact: true }).selectOption("night");
    await submit();
    const saved = await read(() => fixture.rooms["climate.heizgruppe_buero"]);
    assert.equal(saved.helper, "buero");
    assert.equal(saved.comfort, 22.5);
    assert.equal(saved.eco, 18.5);
    assert.equal(saved.holiday_inverted, true);
    assert.equal(saved.holiday, "binary_sensor.arbeitstag");
    assert.match(await group.innerText(), /Nacht/);
    assert.ok(await read(() => fixture.rooms["climate.buero"]));
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_heizgruppe_buero"))));

    const hallway = card.locator("article").filter({ hasText: "Heizgruppe · Flur" });
    await clickButton("Zuordnen", hallway);
    await dialog.getByLabel("Zeitplan", { exact: true }).selectOption("empfang");
    await dialog.getByLabel("Komfort · °C", { exact: true }).fill("20,5");
    await submit();
    assert.equal(await read(() => fixture.rooms["group.flur"].comfort), 20.5);
    assert.ok(await read(() => Object.keys(fixture.automations).some((key) => key.endsWith("/modern_schedule_group.flur"))));

    await clickButton("Neu");
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalplan");
    await submit();
    const week = card.locator(".week");
    await week.waitFor();
    const monday = week.locator(".row").first();
    await click(monday.getByRole("button", { name: /Montag/ }));
    await dialog.getByLabel("Temperaturprofil", { exact: true }).selectOption("own");
    const custom = dialog.getByLabel("Eigene Temperatur · °C", { exact: true });
    await custom.fill("21,5");
    await submit();
    assert.match(await monday.innerText(), /21,5 °C/);
    assert.equal(await read(() => fixture.helpers.find((item) => item.name === "Dezimalplan").monday[0].data.ms_temperature), 21.5);
    await click(monday.locator(".block"));
    assert.equal(await custom.inputValue(), "21,5");
    await dialog.getByRole("slider").fill("20.5");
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
    await clickButton("Wochenende", dialog);
    await submit();
    assert.equal(await read(() => fixture.helpers.find((p) => p.name === "Dezimalplan").saturday[0].data.ms_temperature),20.5);
    await clickButton("Kopieren");
    await dialog.getByLabel("Name", { exact: true }).fill("Dezimalkopie");
    await submit();
    assert.equal(await read(() => fixture.helpers.find((p) => p.name === "Dezimalkopie").monday[0].data.ms_temperature),20.5);
    await clickButton("Umbenennen");
    await dialog.getByLabel("Name", { exact: true }).fill("Kopie umbenannt");
    await submit();
    await clickButton("Löschen");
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
      assert.match(await host.locator(".tooltip:visible").innerText(),/eingeschalteter Hilfe/);
      await click(toggle);
      assert.equal(await toggle.getAttribute("aria-pressed"),"false");
    };
    await verifyHelp(card);
    await testProfiles(page,clickButton,async()=>{},"dark",0);
    assert.ok(await allHaveHelp(card));
    await card.locator(".selector").selectOption("");
    await clickButton("Profile");
    await clickButton("Profil anlegen");
    await dialog.getByLabel("Name", { exact: true }).fill("Genau");
    await dialog.getByLabel("Temperatur · °C", { exact: true }).fill("19,7");
    await submit();
    await byButton("Genau · 19,7 °C").waitFor();
    assert.equal(await read(() => Object.values(fixture.presets).find((p) => p.name === "Genau").temperature),19.7);
    await clickButton("Genau · 19,7 °C");
    assert.equal(await dialog.getByLabel("Temperatur · °C", { exact: true }).inputValue(),"19,7");
    await clickButton("Löschen", dialog);
    await formDone();
    assert.equal(await byButton("Genau · 19,7 °C").count(),0);
    await clickButton("Input Select +");
    await verifyHelp(dialog);
    await dialog.getByLabel("Name", { exact: true }).fill("QA Priority");
    await dialog.getByLabel("Neue Option", { exact: true }).fill("Leise");
    await submit();
    await clickButton("Input Select +");
    await dialog.getByLabel("Input Select", { exact: true }).selectOption("input_select.qa_priority");
    await dialog.getByLabel("Neue Option", { exact: true }).fill("Komfort");
    await submit();
    assert.deepEqual(await read(() => fixture.states["input_select.qa_priority"].attributes.options), ["Leise", "Komfort"]);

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
    await verifyHelp(editor);
    const dark = await card.locator("ha-card").evaluate((el) => getComputedStyle(el).backgroundColor);
    await read(() => document.body.classList.add("light"));
    const light = await card.locator("ha-card").evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(dark,light);
    assert.equal(await read(() => document.documentElement.scrollWidth <= innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log(`PASS: ${profile} · heating targets, CRUD, decimal setpoints, tooltips, theme and card editor`);
  } catch (error) {
    console.error(`${profile}`, errors, await card.locator('[role="alert"]').allTextContents());
    throw error;
  } finally {
    await context.close();
  }
}

try {
  const browsers = process.env.MS_ENGINE ? [process.env.MS_ENGINE] : ["chromium","webkit"];
  for (const engine of browsers) {
    const browser = engine === "chromium"
      ? await chromium.launch({ executablePath: process.env.CHROME_BIN === "playwright" ? undefined : process.env.CHROME_BIN || "/usr/bin/google-chrome", args: ["--no-sandbox"] })
      : await webkit.launch();
    try {
      const profiles = engine === "chromium" ? ["Desktop Chrome", "Pixel 7", "Galaxy Tab S4"] : ["iPhone 16", "iPad (gen 7)"];
      for (const profile of profiles) await check(browser, profile);
    } finally { await browser.close(); }
  }
} finally {
  server.close();
}
