import assert from "node:assert/strict";
export async function testProfiles(page, click, shot, theme, w) {
  const selector = page.locator(".selector"),
    choices = page.locator(".choices"),
    dialog = page.locator("dialog");
  const check = (k) => choices.locator("input[value=" + k + "]");
  const choose = (k) => selector.selectOption("input_select." + k);
  await click("Profile");
  assert.equal(await selector.locator("option").count(), 6);
  await choose("heizprofil");
  assert.match(
    await page.locator(".links").innerText(),
    /Optionen ohne Profil · Urlaub/,
  );
  assert(await check("away").isDisabled());
  await check("night").check();
  await check("comfort").check();
  await click("Zuordnung speichern");
  await click(/Lädt Zeitpläne/);
  assert(
    (await check("night").isChecked()) && (await check("comfort").isChecked()),
  );
  assert.doesNotMatch(await page.locator(".choices").innerText(), /°[CF]/);
  await click("Priorität anlegen");
  const prioritySelect = dialog.getByLabel("Priorität auswählen", { exact: true });
  assert.equal(await prioritySelect.inputValue(), "");
  assert.equal(await prioritySelect.locator('option[value="input_select.heizprofil"]').count(), 0);
  await click(/Schließt den Dialog/);
  if (w === 1440) await shot("profiles-" + theme);
  await click("Hilfe", page.locator("modern-schedule header"));
  assert.match(await page.locator("#card-help pre").innerText(), /heizprofil:[\s\S]+Komfort[\s\S]+Eco[\s\S]+Nacht[\s\S]+Urlaub/);
  await click("Hilfe", page.locator("modern-schedule header"));
  await click("Priorität anlegen");
  await prioritySelect.selectOption("input_select.buero");
  await dialog.locator("input").last().fill("Standard");
  await click("Hilfe", dialog);
  for (const s of [
    "input_select:",
    "Standard",
    "Homeoffice",
    "Urlaub",
    "Gäste",
    "Sonderzeichen",
    "Groß- und Kleinschreibung",
    "doppelte",
    "neu",
  ])
    assert((await dialog.innerText()).includes(s));
  if (w === 1440) await shot("help-" + theme);
  assert(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document
          .querySelector("modern-schedule")
          .shadowRoot.querySelector("dialog").scrollWidth <= innerWidth,
    ),
  );
  await click("Hilfe", dialog);
  assert.equal(await dialog.locator("input").last().inputValue(), "Standard");
  await click("Speichern");
  assert.match(await dialog.innerText(), /bereits.*vorhanden/);
  await click(/Schließt den Dialog/);
  await choose("wohnprofil");
  assert(await check("night").isDisabled());
  await check("comfort").check();
  await click("Zuordnung speichern");
  await choose("heizprofil");
  assert(!(await check("comfort").isChecked()));
  assert(await check("night").isChecked());
  for (const key of ["heizprofil", "wohnprofil"]) {
    await choose(key);
    await click("Auswahl aufheben");
    await click("Zuordnung speichern");
    await click(/Lädt Zeitpläne/);
    assert.equal(await choices.locator("input:checked").count(), 0);
  }
  await choose("buero");
  assert.match(await page.locator(".links").innerText(), /Raumpriorität/);
  assert(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document
          .querySelector("modern-schedule")
          .shadowRoot.querySelector("main").scrollWidth <=
          document.querySelector("modern-schedule").clientWidth,
    ),
  );
}
