# Changelog

## 2.0.0

Modern-Schedule regelt nur noch die Solltemperatur nach Zeitplan. Pro Block legst du Anfang, Ende und Temperatur fest. Du kannst einen festen Wert, ein Temperaturprofil oder den Komfortwert des Raums verwenden. Außerhalb der Blöcke gilt Eco. Feiertags- und Urlaubsregeln bleiben verfügbar.

**Umstieg von 1.x**

- Prioritäten und die Ausgabe von Profilnamen an `input_select` entfallen. Prüfe vor dem Update eigene Automationen, die bisher auf diese Änderungen reagiert haben. Sichere deine Konfiguration für einen eventuellen Rückwechsel.
- Vorhandene Auswahlhelfer und ihre Werte bleiben erhalten. Modern-Schedule entfernt die alten Verknüpfungen beim Start. Temperaturen, Profile, Raumzuordnungen und native Zeitpläne bleiben erhalten.
- Alte Blockdaten unter `ms_priority` haben keine Wirkung mehr. Beim Speichern oder Kopieren eines Plans entfernt die Karte dieses Feld aus dem geschriebenen Plan. Andere Zusatzdaten bleiben erhalten.
- In HACS die Integration aktualisieren, Home Assistant neu starten und die vorhandene Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=2.0.0` ändern. Danach alle geöffneten Dashboards neu laden.

## 1.7.2

- Die Raumpriorität lässt sich ändern, ohne dabei den aktuellen Heizsollwert neu zu setzen. Die Prioritätenliste verwendet eigene Helfer und zeigt keine Temperaturzuordnungen.
- Die Temperaturdialoge verwenden direkte Eingabe und Plus/Minus. Die Schieberegler sind entfernt.
- Die Raumzuordnung öffnet sich über das Zahnrad. Die zusätzlichen Schaltflächen **Zuordnen** entfallen.

## 1.7.1

- Die englische Kartenoberfläche übersetzt auch die Profilverknüpfung, Raumzuordnung, Wochenansicht und Dialoge für Zeitblöcke und Tageskopien. Gespeicherte Namen von Räumen, Plänen, Profilen und Prioritäten werden weiterhin so angezeigt, wie sie in Home Assistant hinterlegt sind.
- Die Feiertagshilfe erklärt, wann das optionale Temperaturprofil ganztägig gilt und wann es den gewählten Zeitblöcken folgt.
- Die Browserprüfung deckt zusätzlich den Sprachwechsel und die Bedienung der englischen Felder ab. [Prüfmatrix](docs/testing.md)

## 1.7.0

- **Wochentag am Feiertag** verwendet die Zeitblöcke eines beliebigen Wochentags im normalen oder separaten Feiertags-Zeitplan. Beispielsweise kann ein Feiertag am Mittwoch das Sonntagsprogramm ausführen.
- Die Raumübersicht zeigt den verwendeten Wochentag und die nächste Zeitgrenze. Nach Ende des Feiertags übernimmt der normale Kalendertag.

## 1.6.0

- Ein Feiertagssensor kann pro Raum zwischen dem regulären Zeitplan und einem eigenen Feiertags-Zeitplan umschalten. Die Auswahl zeigt den Plannamen und die zugeordneten Räume.
- Feiertagsprofil und Feiertagspriorität lassen sich separat einstellen. Bestehende reine Profilregeln, invertierte Arbeitstag-Sensoren und der Vorrang der Urlaubsregel werden weiterhin unterstützt.
- Die Raumübersicht zeigt den aktiven Zeitplan und Hinweise, wenn Sensor oder Feiertags-Zeitplan fehlen. In beiden Fällen übernimmt der reguläre Zeitplan.

## 1.5.0

- Temperaturprofile lassen sich auch über lokale HTTP-Adressen erstellen, bearbeiten und speichern.
- Zeitblöcke führen Temperaturprofil, optionalen eigenen Sollwert und Priorität als getrennte Einstellungen. Feiertags- und Urlaubsprofile können die Temperatur wechseln, während die geplante Priorität gilt. Eine separat eingestellte Urlaubspriorität hat weiterhin Vorrang.
- **Priorität anlegen** bündelt das Anlegen von Prioritätenlisten und das Ergänzen ihrer Optionen. Die Dialoghilfe enthält das YAML-Beispiel und erklärt die Schreibweise und das Neuladen. Die Profilverknüpfung hat eine eigene Hilfe in der Profilansicht.
- Die GitHub-Prüfung deckt Chrome, Edge, Firefox und emulierte Android-, iPhone- und iPad-Ansichten ab. Die README zeigt den aktualisierten Zeitblock-Editor. [Prüfmatrix](docs/testing.md)

## 1.4.0

- Vorhandene Input-Select-Helfer lassen sich unter **Profile** einem oder mehreren Temperaturprofilen zuordnen. Die Auswahl bleibt in Home Assistant gespeichert. Die Karte kennzeichnet fehlende Optionen und abweichende Schreibweisen.
- Der Assistent **Wie muss mein Input_Select aussehen?** zeigt ein YAML-Beispiel und erklärt die Namensregeln. Die Bedienhilfe öffnet direkt einen Hinweis.
- Die Raumübersicht fasst Heizgeräte pro Bereich zusammen. Über das Zahnrad lassen sich Thermostate und Heizgruppen wählen. Bestehende Zuordnungen bleiben erreichbar.
- Bei widersprüchlichen Profilanforderungen bleibt der gemeinsame Helfer unverändert. Separate Helfer für Temperaturprofile und Raumprioritäten verhindern konkurrierende Schreibzugriffe.

## 1.3.0

- Die Raumübersicht erkennt physikalische Thermostate anhand der Home-Assistant-Registry. Raum- und Override-Entitäten von RoomMind, Templates, Helfer und Proxys werden ausgeblendet.
- Erkannte Heizgruppen stehen zuerst. Die Gruppe ersetzt ihre zugehörigen Thermostate in der Auswahl. Native Homematic IP Cloud-Heizgruppen werden als Gruppen gekennzeichnet.
- Beim Upgrade übernimmt Modern-Schedule vorhandene Zeitpläne und Zuordnungen. **Ausgeblendete Zuordnungen** bietet Zugriff auf die gespeicherten Zuordnungen des gewählten Zeitplans.
- Die Regressionstests decken Gruppen mit zwei und fünf Geräten, mehrere Hersteller, RoomMind 2.2.0 und mobile Ansichten ab. Die README zeigt die aktualisierte Raumübersicht. [Prüfmatrix](docs/testing.md)

## 1.2.0

- Heizgruppen und Hauptthermostate als Planungsziele, Dezimaltemperaturen, deutsch-englische Bedienhilfe, visueller Karteneditor und umkehrbares Feiertagssignal für Arbeitstag-Sensoren.

## 1.1.0

- Einzelkarte mit Lit und TypeScript, Bereiche, Profile, Tageskopien, Zeitplanverwaltung, Prioritätsoptionen, Feiertags- und Urlaubssteuerung sowie native Automationen mit Kategorie und Raum.

## 1.0.0

- Erste Seitenleistenansicht mit nativen Schedule-Helfern, Komfort, Eco und optionaler Priorität.
