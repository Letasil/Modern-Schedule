# Changelog

## 3.0.6

### Ferien, Urlaub und Wochenansicht

Bei aktivem Ferien- oder Feiertagssignal öffnet die Raumkarte zunächst den gültigen Feiertagsplan. Bei inaktivem Signal öffnet sie den regulären Plan. Die Wochenansicht merkt sich eine manuelle Auswahl im selben Tab getrennt nach Raum, Thermostat und wirksamem Plan. Dadurch bleibt die Auswahl beim Bearbeiten erhalten, ohne die Heizungssteuerung zu ändern.

Im Urlaub zeigt die Raumkarte das Urlaubsprofil an und blendet den nächsten Schaltzeitpunkt des Wochenplans aus. Fehlt der Urlaubssensor vorübergehend, bleibt seine Zuordnung beim Speichern der Raumeinstellungen erhalten. Sie lässt sich weiterhin bewusst entfernen.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` aktualisieren. Anschließend geöffnete Karten neu laden.

## 3.0.5

### Zeitpläne im selben Raum bearbeiten

Die Wochenansicht merkt sich die manuelle Auswahl eines verknüpften Zeitplans pro Raum im aktuellen Browser-Tab. Das gilt auch beim Raumwechsel und nach dem Neuladen. Ist der gewählte Plan nicht mehr verknüpft oder vorhanden, öffnet sich wieder der aktuell wirksame Plan.

Wenn der Feiertagsplan „Badezimmer Ferien“ aktiv ist, kannst du „Badezimmer“ bearbeiten und später erneut öffnen. Die Heizung folgt weiterhin dem Feiertagsplan.

Die Zeitpläne in der Wochenansicht, in den Raumeinstellungen, bei der Feiertagszuordnung und im Karteneditor sind nach Namen sortiert. Zahlen werden in natürlicher Reihenfolge angezeigt, etwa „Raum 2“ vor „Raum 10“.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.5` aktualisieren. Anschließend geöffnete Karten neu laden.

## 3.0.4

### Urlaubsprofil und Raumübersicht

Bei aktivem Urlaubsmodus setzt Modern-Schedule die Temperatur des zugeordneten Urlaubsprofils auch dann, wenn der Wochenplan fehlt oder Home Assistant seinen Zustand als `unknown` oder `unavailable` meldet. Kehrt der Plan zurück, bleibt das Urlaubsprofil bis zum Ausschalten des Urlaubsmodus aktiv. Danach gilt wieder der verfügbare Feiertags- oder Wochenplan.

Die Raumübersicht zeigt das aktive Urlaubsprofil auch bei fehlendem Wochenplan an. Die Zahnrad-Buttons haben jetzt die längliche Form mit abgerundeten Enden aus Modern-Thermostat.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.4` aktualisieren. Anschließend geöffnete Karten neu laden.

## 3.0.3

### Raumprofile und übernommene Gerätestandards

- Frühere Versionen kopierten bei der Umstellung alle globalen Profile in jeden Raum. Das Update archiviert erkennbare, unveränderte Fremdkopien. Sie verschwinden aus der Profilübersicht und aus der Auswahl für Zeitblöcke und Urlaub.
- Lokal geänderte oder verwendete Profile bleiben erhalten. Die Zuordnung berücksichtigt die Raum- und Profil-IDs sowie Verweise in Zeitplänen und Urlaubseinstellungen. Bei alten Kopien kann auch ein eindeutiger Raumname am Ende des Profilnamens die Zuordnung klären. Unklare Fälle bleiben erhalten.
- Automatisch erzeugte Gerätestandards heißen jetzt beispielsweise **Komfort · Standard** und **Eco · Standard**. Ihre Sollwerte bleiben beim Update erhalten.
- Zum Entfernen eines solchen Standards das Profil öffnen und **Löschen** wählen. Prüfe den angezeigten Ersatzwert vor der Bestätigung. Danach gilt das entsprechende Basisprofil des Raums. Der neue Sollwert kann sofort wirksam werden.
- Ist das Profil ausdrücklich in einem Zeitblock oder für Urlaub ausgewählt, zeigt der Dialog die Verwendung an. Ändere zuerst die Zuordnung. Die beiden Basisprofile bleiben geschützt.

Vor dem Update ein Home-Assistant-Backup erstellen. Beim Upgrade von 3.0.0 bis 3.0.2 sichert die Integration die bisherigen Optionen unter `.storage/modern_schedule.pre_cleanup.<Eintrags-ID>`. Native Zeitpläne werden nicht umgeschrieben.

Home Assistant nach dem Update neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.3` aktualisieren. Anschließend geöffnete Karten neu laden.

## 3.0.2

Die Raumübersicht zeigt die Raumkarten direkt unter der Überschrift **Modern-Schedule** und der Trennlinie. Die Schaltflächen **Räume** und **Woche** entfallen dort.

Öffne eine Raumkarte, um den zugehörigen Wochenplan zu sehen. Im geöffneten Raum bleiben **Räume**, **Woche** und **Profile** verfügbar. Zeitpläne und Temperatureinstellungen bleiben unverändert.

Nach dem Update Home Assistant neu starten, die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.2` aktualisieren und die Karte neu laden.

## 3.0.1

### Übersicht und Raumansicht

- Die Raumübersicht zeigt die Raumkarten ohne Zeitplanauswahl, Bearbeitungsschaltflächen und Zuordnungszeile.
- Öffne eine Raumkarte, um den Zeitplan zu bearbeiten. Der Raumname steht neben **Modern-Schedule**. Über **Räume** wechselst du zurück zur Übersicht. Das zusätzliche Raum-Dropdown entfällt.
- Die Zuordnung zeigt den Anzeigenamen des Thermostats oder der Heizgruppe aus Home Assistant. Die internen Entitäts-IDs bleiben erhalten.
- Unter der Woche steht die eingestellte Eco-Temperatur des Raums. Bei unterschiedlichen Eco-Werten im selben Raum zeigt die Karte die Werte je Gerät an.

Bestehende Profile und Zeitpläne bleiben unverändert. Nach dem Update Home Assistant neu starten, die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.1` aktualisieren und die Karte neu laden.

## 3.0.0

### Temperaturprofile pro Raum

- Unter **Räume → Zahnrad → Profile** oder in der Wochenansicht des gewählten Raums Temperaturprofile anlegen, ändern und löschen. Mehrere Thermostate im selben Home-Assistant-Bereich verwenden denselben Profilbestand.
- Gemeinsame Helfer teilen die Blockzeiten. Jedes Zimmer kann einem Block ein eigenes Profil zuordnen. Außerhalb der Blöcke gilt das Eco-Profil. Temperaturfelder in der Zuordnung und direkte Blockwerte entfallen.
- Der Dialog schließt nach der Speicherbestätigung. Bei einem Fehler bleiben die Eingaben erhalten. Profile in Verwendung sind vor dem Löschen geschützt.
- An Feiertagen schaltet ausschließlich das Signal `on` auf den ausgewählten Plan um. Bei fehlendem Signal oder Plan gilt der normale Zeitplan. Urlaub hat weiter Vorrang.

### Vor dem Update

Erstelle ein Home-Assistant-Backup für einen möglichen Rückwechsel. Prüfe bisher invertierte Arbeitstagssensoren und ersetze sie durch einen Sensor, der am Feiertag `on` meldet. Bisherige Wochentagsumleitungen und Feiertagsprofile entfallen. Lege die gewünschten Zeiten und Profile im Feiertagsplan fest.

Die Integration sichert die bisherigen Optionen einmalig unter `.storage/modern_schedule.pre_room.<Eintrags-ID>`. Sie kopiert globale Profile pro Raum und erhält abweichende Komfort-, Eco- und Blockwerte als zusätzliche Profile. Native Helfer bleiben erhalten. Die Konfiguration von 3.0 ist mit der alten Karte und der alten WebSocket-Schnittstelle inkompatibel.

Nach dem Update Home Assistant neu starten, die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.0` ändern und alle offenen Karten neu laden.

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
