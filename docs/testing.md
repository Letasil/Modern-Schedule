# Prüfmatrix

## 3.0.6

Der Browsertest wechselt zwischen aktivem und inaktivem Feiertagssignal, bearbeitet jeweils einen anderen Plan und entfernt die Feiertagszuordnung. Er speichert den Raum bei fehlendem Urlaubssensor, prüft die gespeicherte Zuordnung und kontrolliert nach der Rückkehr des Sensors die Urlaubsanzeige ohne Schaltzeit.

## 3.0.5

Der Browsertest öffnet bei aktivem Feiertag den regulären Plan, aktualisiert die Daten, wechselt den Raum und lädt die Seite neu. Er prüft die Auswahl und Wochenüberschrift, die unveränderte Zuordnung, die Feiertagsanzeige und die Reihenfolge der Zeitpläne in allen vier Auswahllisten.

## 3.0.4

Der Core-Test aktiviert den Urlaub bei aktivem Feiertagsplan und fehlendem, unbekanntem oder nicht verfügbarem Wochenplan. Er prüft den Wechsel von 20 °C auf 16 °C, den unveränderten Sollwert bei Rückkehr des Wochenplans und die Rückkehr auf 20 °C nach Urlaubsende.

Der Browsertest prüft die Form des Zahnrad-Buttons und die Anzeige des Urlaubsprofils bei fehlendem Wochenplan.

## 3.0.3

- Der Core-Test simuliert eine 3.0.2-Installation mit übernommenen Profilen. Er prüft Sicherung, Archivierung, Erhalt lokaler Profile, Wiederholung, Löschschutz für explizite Verweise und die Sollwerte vor und nach bestätigtem Löschen beider Gerätestandards.
- Der Browsertest wechselt zwischen Räumen, vergleicht die Profiloptionen, prüft die Meldung mit Plan und Uhrzeit, bricht das Löschen ab und bestätigt es erneut. Er kontrolliert die Eco-Anzeige beider Räume und lädt die Karte neu.

## 3.0.2

Der Browsertest prüft die Überschrift und die Trennlinie der Übersicht, das Fehlen der Navigationsleiste und die drei Schaltflächen im geöffneten Raum. Er wechselt über **Räume** zurück zur Übersicht und öffnet einen anderen Raum.

## 3.0.1

Der Browsertest öffnet Räume über ihre Karten und prüft die reduzierte Übersicht, die Raumüberschrift, Gerätenamen sowie die Navigation ohne Raum-Dropdown. Zwei Räume verwenden denselben Zeitplan mit verschiedenen Profilen. Die Eco-Anzeige wird mit einem migrierten Gerätestandard, einer Profiländerung und beiden Sprachformaten geprüft.

## 3.0.0

- `npm run build` und `npm test` prüfen TypeScript, Temperaturen, Zeitgrenzen und Ziehen.
- `node tests/browser.mjs` prüft die Karte über HTTP mit einem simulierten Home-Assistant-Backend. Die Matrix umfasst Raumwechsel, Änderungen an gemeinsamen Plänen, Ladefehler beim Speichern, ausstehende Bestätigung, erneuten Versuch, Browser-Reload, DE/EN, Hilfe, Touch und Karteneditor.
- `python tests/test_core.py` startet Home Assistant mit temporärer Konfiguration, simulierten Thermostaten und echten Helfern. Der Test prüft Sicherung, Migration, konkurrierende Änderungen, unterschiedliche Raumwerte, Löschschutz, Feiertage, Urlaub, Gruppen und Automationen. Nach dem Beenden startet eine zweite Core-Instanz mit demselben Speicher.
- `tests/test_roommind.py` prüft mit RoomMind 2.2 die Geräteauswahl, Heizgruppen, Bereichs-IDs und den Zugriff auf native Blöcke. Die genauen Umgebungen und Aufrufe stehen in `.github/workflows/validate.yml`.

## 2.0.0

- Core 2025.1.0, 2026.12.2 und 2026.12.0b7 mit simulierten Thermostaten. Der Upgrade-Test lädt Zuordnungen aus 1.x, prüft den Erhalt der Sollwerte und verifiziert, dass beide Auswahlhelfer unverändert bleiben. Ein zusätzlicher Test unter Core 2026.12.2 läuft ohne Auswahlhelfer. Die Tests umfassen Raum- und Gruppensteuerung, Kategorien, Automationen, Feiertagspläne, Urlaub und Neustart der Integration.
- Der Browsertest prüft fehlende Prioritätsfelder, Profilverwaltung, Zeitblöcke, Kopien mit fremden Zusatzdaten, den Karteneditor und die deutsch- und englischsprachige Hilfe. Die CI umfasst Chrome, Edge, Firefox und WebKit mit emulierten Mobilansichten.
- Alle elf README-Aufnahmen zeigen die neue Oberfläche im Verhältnis 4:3 mit Beispieldaten.

## 1.7.2

- Ein Home-Assistant-Test setzt am Thermostat manuell 20,5 °C und wechselt ausschließlich die Raumpriorität. Er reproduziert in 1.7.1 das Zurücksetzen auf 22 °C. In 1.7.2 bleibt der manuelle Sollwert bestehen, bis ein Zeitblock regulär einen neuen Wert vorgibt.
- Die Desktop- und Mobil-Browsermatrix prüft direkte Dezimaleingaben, Plus/Minus und die Dialoge für Raumwerte, Zeitblöcke und Temperaturprofile ohne Schieberegler. Die Prioritätenliste blendet bereits verknüpfte Profilhelfer aus. Die Profilhilfe und ihr Beispiel sind weiterhin erreichbar.
- Die Einstellungen öffnen sich über das Zahnrad, auch für mehrere Geräte im selben Raum und Geräte ohne Raum. Der Browsertest prüft beide Fälle und die Raumübersicht ohne zusätzliche Zuordnungsschaltflächen.
- Für den Upgrade-Test wird das veröffentlichte HACS-Paket 1.7.1 mit gespeicherten Zuordnungen auf 1.7.2 aktualisiert. Der echte Lovelace-Editor prüft nach dem Neustart Speicherung, Feiertagsumschaltung und die unabhängige Raumpriorität.

## 1.7.1

- `npm run build` und `npm test` prüfen den TypeScript-Build, die erzeugten Ressourcen, Zeitgrenzen, Verschieben von Blöcken und die Eingabe von Dezimaltemperaturen.
- Die Browsermatrix prüft die Bedienung auf Deutsch sowie den Wechsel auf Englisch. Sie deckt unter anderem Profilhelfer, Raumzuordnung, Feiertagsfelder, Tageskopie, Zeitblock-Editor und die Lovelace-Einstellungen ab. Die Prüfung umfasst Chrome, Edge und Firefox auf dem Desktop sowie emulierte Android-, iPhone- und iPad-Ansichten.
- Native Integrationstests laufen mit Home Assistant Core 2025.1.0 und mit RoomMind 2.2.0 auf Home Assistant Core 2026.12.0. Der Installations- und Upgradetest verwendet HACS 2.0.5. Er prüft die Übernahme eines vorhandenen Wochenplans, der Sonntagsauswahl am Feiertag, eines verknüpften Temperaturprofils und einer vorhandenen Lovelace-Ressource nach dem Neustart.
- Die elf README-Bilder sind eingebunden. Das obere Wochenplanbild misst 1.120 × 815 Pixel und ist 186.462 Byte groß. Die Abbildung des Feiertagsdialogs misst 372 × 463 Pixel. Der SmartSphere-Verweis und beide Projektlinks sind erreichbar.

Als Vorlage diente Modern-Shutter 3.0.4. Dort folgen auf die Sensorwahl die Umkehrung und die Sonderregeln, und Home Assistant prüft das Signal bei der Ausführung der Fahrbefehle. Modern-Schedule übernimmt die Reihenfolge im Dialog und wertet das Signal beim Anwenden der Heizpläne aus. Die Auswahl verweist auf die stabile Kennung eines vorhandenen Home-Assistant-Zeitplans, auch wenn sein Name geändert wird. [Modern-Shutter 3.0.4](https://github.com/Letasil/modern-shutter/tree/v3.0.4)

## 1.4.0

Home Assistant Core 2026.12.2 und 2026.12.0b7 mit simulierten Thermostaten und nativer Registry. Geprüft wurden Mehrfachverknüpfung, ungültige Einträge, Speicherung über das Neuladen der Integration hinaus, Konflikte, Entfernen, Raumzuordnung und Gruppen. Chrome und Edge mit Desktop-, Smartphone- und Tablet-Profilen sowie Firefox in drei Fenstergrößen. Die neue Profilansicht und der Assistent sind in der README in beiden Farbschemata enthalten. Alle zehn Screenshots messen 1440 × 1080 Pixel.

## Automatisierte Abdeckung

| Prüfung | Abdeckung |
| --- | --- |
| Home Assistant Core 2025.1.0 | Native Entitäts- und Geräteregistry. Ein einzelnes Wandthermostat, zwei Geräte verschiedener Hersteller, registrierte Testgeräte von Homematic IP, Shelly, Danfoss, Eurotronic und Aqara. Zwei parallele Gruppen mit zwei und fünf Geräten, Mitglied mit Registry-Alias, Homematic IP Cloud-Gruppe, überlappende und ungültige Gruppen sowie Registry-Änderungen während der Laufzeit. |
| RoomMind 2.2.0 mit Home Assistant Core 2026.12.0 | Die veröffentlichte Integration erzeugt die Raum- und Override-Entitäten für Wohnzimmer und Badezimmer. Der Test aktiviert auch die Overrides. Die registrierten Wandthermostat- und TRV-Testgeräte erscheinen einzeln oder über eine echte Home-Assistant-Gruppe, die der Test für das Wohnzimmer anlegt. |
| Bestandsdaten | Zeitplan-Helfer, Dezimalwerte, Migration alter Zuordnungen, Urlaubsprofil, Feiertag und invertierter Arbeitstag, Automationskategorie, Bereich, Speichern, Löschen, Neustart und Neuladen. Tests prüfen getrennte Werte für Temperaturprofil und Sollwert. Eine gespeicherte Zuordnung für ein zuvor sichtbares virtuelles Thermostat bleibt aktiv und lässt sich weiterhin verwalten. |
| Feiertags-Zeitpläne | In Home Assistant mit zwei Räumen und verschiedenen Feiertags-Zeitplänen geprüft. Die Tests decken Aktivierung, Rückkehr, Änderungen aktiver Blöcke, Eco, optionale Temperaturprofile, Urlaubsvorrang, Invertierung, Sensorverlust, umbenannte und gelöschte Zeitplan-Entitäten sowie Neuladen ab. Playwright prüft die Auswahl gültiger Pläne mit Raumnamen, die Hilfe und die Rückfallhinweise in der Raumübersicht. |
| Wochentag am Feiertag | Ein simulierter Mittwoch verwendet die Sonntagsblöcke zur lokalen Uhrzeit. Home Assistant prüft Anfang, Ende, Änderungen eines laufenden Blocks, die Verwendung des normalen oder eines eigenen Feiertagsplans und die Rückkehr nach Ende des Feiertags. Der Browsertest prüft Speicherung und Anzeige der Tageswahl sowie den Wechsel zu Eco nach dem Blockende. |
| Kartenoberfläche | Google Chrome, Microsoft Edge und Firefox auf dem Desktop, emulierte Android-Smartphone- und Tablet-Ansicht sowie WebKit mit emulierter iPhone- und iPad-Ansicht. Die Tests laufen über lokales HTTP und prüfen mehrere Profile, Bearbeiten und Löschen, getrennte Blockeinstellungen, kontextbezogene Hilfe, Tooltips, Touch- und Tastaturbedienung, Wocheneditor, visuelle Lovelace-Einstellungen und helle/dunkle Ansicht. |
| HACS und Ressourcen | Offizielle HACS-Validierung, Paketbau und Vergleich des veröffentlichten Downloads mit dem Build. |
| README-Bilder | Zehn Ansichten mit 1.440 × 1.080 Pixeln und ein vollständiger Feiertagsdialog mit 1.728 × 1.296 Pixeln. Das Integrationssymbol misst 256 × 256 Pixel. |

Die Tests verwenden simulierte Thermostate mit echten Home-Assistant-Registry-Einträgen. Die Gruppenlogik läuft in Home Assistant, und die mobilen Bedienungstests laufen mit emulierten Geräteprofilen.

Lokal nach `npm ci` ausführen.

```bash
npm run build
npm test
npx playwright install firefox webkit
node tests/browser.mjs
docker run --rm -v "$PWD:/repo:ro" --entrypoint python ghcr.io/home-assistant/home-assistant:2025.1.0 /repo/tests/test_core.py
```

Die Browserprüfung verwendet standardmäßig `/usr/bin/google-chrome` und `/usr/bin/microsoft-edge`. Mit `CHROME_BIN` und `EDGE_BIN` lassen sich andere Pfade angeben.

Für den RoomMind-Test das veröffentlichte Tag `v2.2.0` auschecken und dessen Integrationsverzeichnis einbinden.

```bash
docker run --rm -v "$PWD:/repo:ro" \
  -v "/pfad/zu/RoomMind/custom_components/roommind:/roommind:ro" \
  --entrypoint python ghcr.io/home-assistant/home-assistant:2026.12.0 /repo/tests/test_roommind.py /roommind
```
