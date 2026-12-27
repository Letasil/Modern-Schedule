# Modern-Schedule 3.0.6

Modern-Schedule ist eine Heizungssteuerung von [SmartSphere](https://www.smart-sphere.eu/) für Home Assistant. Eine Lovelace-Karte verbindet die Raumübersicht mit der Wochenplanung. Die Integration führt die Temperaturwechsel auch bei geschlossenem Browser aus.

**[Modern-Schedule v3.0.6 herunterladen](https://github.com/Letasil/Modern-Schedule/releases/download/v3.0.6/modern_schedule.zip)**

![Wochenplan mit Komfort- und Nachtblöcken](docs/week-dark.png)

## Screenshots

| Raumübersicht | Zeitblock mit Raumprofil |
| --- | --- |
| ![Räume im dunklen Design](docs/rooms-dark.png) | ![Zeitblock im dunklen Design](docs/editor-dark.png) |
| ![Räume im hellen Design](docs/rooms-light.png) | ![Zeitblock im hellen Design](docs/editor-light.png) |

| Temperaturprofile | Hilfe beim Anlegen eines Profils |
| --- | --- |
| ![Profile im dunklen Design](docs/profiles-dark.png) | ![Hilfe im dunklen Design](docs/help-dark.png) |
| ![Profile im hellen Design](docs/profiles-light.png) | ![Hilfe im hellen Design](docs/help-light.png) |

![Wochenplan im hellen Design](docs/week-light.png)

## Update auf 3.0.6

### Ferien, Urlaub und Wochenansicht

Bei aktivem Ferien- oder Feiertagssignal öffnet die Raumkarte zunächst den gültigen Feiertagsplan. Bei inaktivem Signal öffnet sie den regulären Plan. Die Wochenansicht merkt sich eine manuelle Auswahl im selben Tab getrennt nach Raum, Thermostat und wirksamem Plan. Dadurch bleibt die Auswahl beim Bearbeiten erhalten, ohne die Heizungssteuerung zu ändern.

Im Urlaub zeigt die Raumkarte das Urlaubsprofil an und blendet den nächsten Schaltzeitpunkt des Wochenplans aus. Fehlt der Urlaubssensor vorübergehend, bleibt seine Zuordnung beim Speichern der Raumeinstellungen erhalten. Sie lässt sich weiterhin bewusst entfernen.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` aktualisieren. Anschließend geöffnete Karten neu laden.

## Update auf 3.0.5

### Zeitpläne im selben Raum bearbeiten

Die Wochenansicht merkt sich die manuelle Auswahl eines verknüpften Zeitplans pro Raum im aktuellen Browser-Tab. Das gilt auch beim Raumwechsel und nach dem Neuladen. Ist der gewählte Plan nicht mehr verknüpft oder vorhanden, öffnet sich wieder der aktuell wirksame Plan.

Wenn der Feiertagsplan „Badezimmer Ferien“ aktiv ist, kannst du „Badezimmer“ bearbeiten und später erneut öffnen. Die Heizung folgt weiterhin dem Feiertagsplan.

Die Zeitpläne in der Wochenansicht, in den Raumeinstellungen, bei der Feiertagszuordnung und im Karteneditor sind nach Namen sortiert. Zahlen werden in natürlicher Reihenfolge angezeigt, etwa „Raum 2“ vor „Raum 10“.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` aktualisieren. Anschließend geöffnete Karten neu laden.

## Update auf 3.0.4

### Urlaubsprofil und Raumübersicht

Bei aktivem Urlaubsmodus setzt Modern-Schedule die Temperatur des zugeordneten Urlaubsprofils auch dann, wenn der Wochenplan fehlt oder Home Assistant seinen Zustand als `unknown` oder `unavailable` meldet. Kehrt der Plan zurück, bleibt das Urlaubsprofil bis zum Ausschalten des Urlaubsmodus aktiv. Danach gilt wieder der verfügbare Feiertags- oder Wochenplan.

Die Raumübersicht zeigt das aktive Urlaubsprofil auch bei fehlendem Wochenplan an. Die Zahnrad-Buttons haben jetzt die längliche Form mit abgerundeten Enden aus Modern-Thermostat.

Nach dem Update Home Assistant neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` aktualisieren. Anschließend geöffnete Karten neu laden.

## Update auf 3.0.3

### Raumprofile und übernommene Gerätestandards

- Frühere Versionen kopierten bei der Umstellung alle globalen Profile in jeden Raum. Das Update archiviert erkennbare, unveränderte Fremdkopien. Sie verschwinden aus der Profilübersicht und aus der Auswahl für Zeitblöcke und Urlaub.
- Lokal geänderte oder verwendete Profile bleiben erhalten. Die Zuordnung berücksichtigt die Raum- und Profil-IDs sowie Verweise in Zeitplänen und Urlaubseinstellungen. Bei alten Kopien kann auch ein eindeutiger Raumname am Ende des Profilnamens die Zuordnung klären. Unklare Fälle bleiben erhalten.
- Automatisch erzeugte Gerätestandards heißen jetzt beispielsweise **Komfort · Standard** und **Eco · Standard**. Ihre Sollwerte bleiben beim Update erhalten.
- Zum Entfernen eines solchen Standards das Profil öffnen und **Löschen** wählen. Prüfe den angezeigten Ersatzwert vor der Bestätigung. Danach gilt das entsprechende Basisprofil des Raums. Der neue Sollwert kann sofort wirksam werden.
- Ist das Profil ausdrücklich in einem Zeitblock oder für Urlaub ausgewählt, zeigt der Dialog die Verwendung an. Ändere zuerst die Zuordnung. Die beiden Basisprofile bleiben geschützt.

Vor dem Update ein Home-Assistant-Backup erstellen. Beim Upgrade von 3.0.0 bis 3.0.2 sichert die Integration die bisherigen Optionen unter `.storage/modern_schedule.pre_cleanup.<Eintrags-ID>`. Native Zeitpläne werden nicht umgeschrieben.

Home Assistant nach dem Update neu starten und die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` aktualisieren. Anschließend geöffnete Karten neu laden.


### Übersicht und Raumansicht

- Die Raumkarten stehen direkt unter der Überschrift und der Trennlinie. Die Navigation erscheint erst im geöffneten Raum.
- Öffne eine Raumkarte, um den Zeitplan zu bearbeiten. Der Raumname steht neben **Modern-Schedule**. Über **Räume** wechselst du zurück zur Übersicht. Das zusätzliche Raum-Dropdown entfällt.
- Die Zuordnung zeigt den Anzeigenamen des Thermostats oder der Heizgruppe aus Home Assistant. Die internen Entitäts-IDs bleiben erhalten.
- Unter der Woche steht die eingestellte Eco-Temperatur des Raums. Bei unterschiedlichen Eco-Werten im selben Raum zeigt die Karte die Werte je Gerät an.

## Umstieg auf 3.0

### Temperaturprofile pro Raum

- Unter **Räume → Zahnrad → Profile** oder in der Wochenansicht des gewählten Raums Temperaturprofile anlegen, ändern und löschen. Mehrere Thermostate im selben Home-Assistant-Bereich verwenden denselben Profilbestand.
- Gemeinsame Helfer teilen die Blockzeiten. Jedes Zimmer kann einem Block ein eigenes Profil zuordnen. Außerhalb der Blöcke gilt das Eco-Profil. Temperaturfelder in der Zuordnung und direkte Blockwerte entfallen.
- Der Dialog schließt nach der Speicherbestätigung. Bei einem Fehler bleiben die Eingaben erhalten. Profile in Verwendung sind vor dem Löschen geschützt.
- An Feiertagen schaltet ausschließlich das Signal `on` auf den ausgewählten Plan um. Bei fehlendem Signal oder Plan gilt der normale Zeitplan. Urlaub hat weiter Vorrang.

### Vor dem Update

Erstelle ein Home-Assistant-Backup für einen möglichen Rückwechsel. Prüfe bisher invertierte Arbeitstagssensoren und ersetze sie durch einen Sensor, der am Feiertag `on` meldet. Bisherige Wochentagsumleitungen und Feiertagsprofile entfallen. Lege die gewünschten Zeiten und Profile im Feiertagsplan fest.

Die Integration sichert die bisherigen Optionen einmalig unter `.storage/modern_schedule.pre_room.<Eintrags-ID>`. Sie kopiert globale Profile pro Raum und erhält abweichende Komfort-, Eco- und Blockwerte als zusätzliche Profile. Native Helfer bleiben erhalten. Die Konfiguration von 3.0 ist mit der alten Karte und der alten WebSocket-Schnittstelle inkompatibel.

Nach dem Update Home Assistant neu starten, die Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` ändern und alle offenen Karten neu laden.

**Umstieg von 1.x**

- Prioritäten und die Ausgabe von Profilnamen an `input_select` entfallen. Prüfe vor dem Update eigene Automationen, die bisher auf diese Änderungen reagiert haben. Sichere deine Konfiguration für einen eventuellen Rückwechsel.
- Vorhandene Auswahlhelfer und ihre Werte bleiben erhalten. Modern-Schedule entfernt die alten Verknüpfungen beim Start. Temperaturen, Profile, Raumzuordnungen und native Zeitpläne bleiben erhalten.
- Alte Blockdaten unter `ms_priority` haben keine Wirkung mehr. Beim Speichern oder Kopieren eines Plans entfernt die Karte dieses Feld aus dem geschriebenen Plan. Andere Zusatzdaten bleiben erhalten.
- In HACS die Integration aktualisieren, Home Assistant neu starten und die vorhandene Dashboard-Ressource auf `/modern_schedule_assets/panel.js?v=3.0.6` ändern. Danach alle geöffneten Dashboards neu laden.

## Installation

1. Den Inhalt des Release-Anhangs **modern_schedule.zip** in **custom_components/modern_schedule/** entpacken.
2. Home Assistant neu starten. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Modern-Schedule** auswählen. Für die Bearbeitung ist ein Administratorkonto erforderlich.
3. Unter **Einstellungen → Dashboards → Ressourcen** die URL `/modern_schedule_assets/panel.js?v=3.0.6` als JavaScript-Modul hinzufügen. Die Ressourcenverwaltung setzt gegebenenfalls den erweiterten Benutzermodus voraus.
4. Eine manuelle Karte hinzufügen. Die gleiche Oberfläche ist auch über die Seitenleiste erreichbar.

```yaml
type: custom:modern-schedule
mode: dashboard
```

## HACS

In HACS unter **Benutzerdefinierte Repositories** die Adresse `https://github.com/Letasil/Modern-Schedule` als **Integration** eintragen. HACS installiert das veröffentlichte Paket. Nach dem Neustart die Integration einrichten und für Versionen mit Einzelkarte die Dashboard-Ressource hinzufügen.

## Konfiguration und Beispiele

Öffne in der Übersicht eine Raumkarte mit zugeordnetem Plan. Mit **Neu** einen nativen Home-Assistant-Zeitplan erstellen. Alternativ einen vorhandenen, in der Oberfläche editierbaren Helfer auswählen. YAML-Zeitpläne werden in YAML gepflegt. Modern-Schedule speichert die Zeitblöcke ausschließlich im Schedule-Helfer. Im oberen Menü kannst du Pläne kopieren, umbenennen und nach dem Lösen aller Zuordnungen löschen.

Für jeden Bereich erscheint eine Raumkarte. Über das **Zahnrad** wählst du den steuernden Thermostat oder die Gruppe anhand des Anzeigenamens. Ein Wechsel überträgt den Plan. Bereits aktive weitere Geräte bleiben auf der Karte sichtbar. **Weiteren Thermostat einrichten** lässt bestehende Zuordnungen bestehen. **Geräte ohne Raum** listet nicht zugeordnete Heizungen. Die Raumwahl ändert bei registrierten Geräten den Gerätebereich und damit auch den Bereich der Entitäten ohne eigene Zuordnung. Ohne Gerät wird die Entität zugeordnet. Vor dem Umstieg die konkurrierende RoomMind-Steuerung des betroffenen Thermostats deaktivieren.

Unter **Räume → Zahnrad** für ein physikalisches Thermostat oder eine Heizgruppe einen Helfer auswählen. Die Auswahl **Neuen Helfer erstellen** erzeugt bei Bedarf einen Zeitplan. Mehrere unabhängige Heizgeräte können denselben Helfer verwenden. Sind mehrere Steuerziele in einem Raum sichtbar, hat jedes sein eigenes Zahnrad. Die Anzeige nutzt die Bereichszuordnung der Entität und ersatzweise die des Geräts. Heizgeräte benötigen einen einzelnen Sollwert und einen Heizmodus.

Modern-Schedule erkennt Geräte anhand der Entitäts- und Geräteregistry von Home Assistant. Die Karte berücksichtigt die Integration, das registrierte Gerät und dessen Kennungen, gegebenenfalls auch Hersteller und Modell. Virtuelle Thermostate, Template-Entitäten, RoomMind-Räume und Overrides sowie Hilfs- und Proxy-Entitäten werden aus der normalen Auswahl ausgeblendet. Eine Climate-Entität ohne belastbare Gerätezuordnung bleibt ebenfalls ausgeblendet.

Heizgruppen stehen oben. Dazu zählen Home-Assistant-Gruppen mit Heizthermostaten oder weiteren Heizgruppen, steuerbare Climate-Gruppen mit veröffentlichter Mitgliedsliste und native Homematic IP Cloud-Heizgruppen. In der Übersicht erscheint für eine erkannte Gruppe nur das gemeinsame Steuerziel. Für die Zuordnung einzelner Mitglieder verwendet die Karte die veröffentlichten Entitätsbeziehungen. Die Bereichs-ID bestimmt den Profilbestand. Für Geräte ohne Bereich gilt die Entitäts-ID. Zwei unabhängige Geräte im selben Bereich lassen sich einzeln zuordnen.

Mit RoomMind 2.2 erscheinen die physikalischen Wandthermostate und Heizkörperregler. Eine Home-Assistant-Heizgruppe aus diesen Geräten erscheint als gemeinsames Steuerziel. RoomMind 2.2 stellt seine Raum- und Override-Entitäten zusätzlich in Home Assistant bereit. Modern-Schedule blendet diese in der Raumübersicht aus.

Beim Upgrade bleiben Einzelzuordnungen untergeordneter Geräte erhalten. Sie gelten weiter, bis der Heizgruppe ein eigener Plan zugewiesen wird. Der Gruppenplan hat danach Vorrang. Beim Lösen der Gruppenzuordnung greifen die bisherigen Einzelpläne bei ihren nächsten Zeit- oder Sensorwechseln wieder. Im Gruppendialog lassen sich alte Einzelzuordnungen nach Bestätigung gesondert lösen. Andere vorhandene Zuordnungen kannst du im jeweiligen Zeitplan über **Ausgeblendete Zuordnungen** prüfen, bearbeiten oder lösen. Die Zeitplanhelfer und ihre Zeitblöcke bleiben dabei erhalten.

Die [Prüfmatrix](docs/testing.md) beschreibt die automatisierten Tests und ihre Abdeckung.

**Beispiel für einen gemeinsamen Plan** · Büro und Besprechung demselben Helfer zuweisen. Montag 04:00 bis 08:00 als Komfort eintragen. Beide Thermostate verwenden ihre jeweilige Komforttemperatur. Wähle im Büro für diesen Block ein anderes Profil. Das Besprechungszimmer behält sein Komfortprofil. Außerhalb der Blöcke gilt der Eco-Wert des jeweiligen Thermostats.

**Woche** · Auf freier Fläche ziehen, einen Block verschieben oder die Ränder ziehen. Mit **+** einen Block ohne Ziehen anlegen. Im Dialog Anfang und Ende wählen. Wähle das Profil für den in der Überschrift angezeigten Raum. Bei einem gemeinsamen Zeitplan gelten Änderungen an Beginn und Ende sowie das Löschen eines Blocks für alle zugeordneten Räume. Für Zeiträume über Mitternacht zwei Blöcke bis 24:00 und ab 00:00 verwenden. Das Raster umfasst 15 Minuten, und der Editor übernimmt vorhandene abweichende Zeiten. **Tage kopieren** ersetzt die ausgewählten Zieltage.

**Profile** · Komfort, Eco, Nacht, Abwesend und Frostschutz stehen als bearbeitbare Profile bereit. Eigene Profile lassen sich anlegen, bearbeiten und nach dem Entfernen aller Verwendungen löschen. Die Standardprofile für aktive Blöcke und Pausen sind vor dem Löschen geschützt. Alte Werte mit abweichender Temperatur erscheinen als zusätzliche Standardprofile oder als Blockprofil. Die vorhandenen Helferdaten bleiben lesbar. Neue Zuordnungen stehen unter `ms_room_<Raum-ID>` und haben für diesen Raum Vorrang.

**Temperaturen** · Sollwerte lassen sich mit einer Nachkommastelle eingeben. Mit **−** und **+** änderst du den Sollwert in Schritten von 0,5 Grad. Die Anzeige verwendet das Dezimaltrennzeichen deiner Home-Assistant-Sprache. Gespeichert wird ein Zahlenwert. Bereits gespeicherte Werte mit höherer Genauigkeit werden beim Upgrade übernommen.

**Bedienhilfe** · Zeige mit der Maus auf ein Bedienelement oder fokussiere es per Tastatur, um seine Erklärung zu lesen. **Hilfe** zeigt Informationen zur aktuellen Ansicht oder zum Dialog. Bei geöffneter Hilfe kannst du auch auf dem Touchscreen auf ein Bedienelement tippen, um seine Erklärung zu lesen. Tippe erneut auf **Hilfe**, um weiterzuarbeiten. Beschriftungen und Hilfe folgen der deutschen oder englischen Sprache von Home Assistant. Die Namen deiner Räume, Zeitpläne und Profile werden so angezeigt, wie du sie gespeichert hast.

### Feiertags-Zeitplan

![Feiertagseinstellungen mit Sensor und Feiertags-Zeitplan](docs/holiday-dark.png)

Unter **Räume → Zahnrad → Feiertag** den **Feiertagssensor** auswählen. Danach kann unter **Feiertags-Zeitplan** ein verfügbarer Zeitplan gewählt werden. Die Liste zeigt die Namen der editierbaren Pläne und die zugeordneten Räume, sofern vorhanden. Jedes Heizgerät und jede Heizgruppe kann einen eigenen Feiertags-Zeitplan verwenden.

Bei aktivem Feiertag übernimmt der gewählte Plan sofort mit dem Zeitblock, der gerade gilt. Sobald das Signal endet, gilt wieder der normale Zeitplan. Bei `off`, `unknown`, `unavailable` oder einem fehlenden Feiertagsplan bleibt der normale Plan aktiv. Die Übersicht warnt vor fehlenden Sensoren oder Plänen.

**Urlaub** hat weiterhin Vorrang. Ein Urlaubsprofil kann über einen binären Sensor oder einen Schalter aktiviert werden.

**Automationen** · Beim Zuordnen wird pro Hauptthermostat oder Heizgruppe eine Automation mit stabiler ID angelegt oder aktualisiert. Der Bereich kommt aus Home Assistant. Für die Kategorie einen vorhandenen Namen auswählen oder einen neuen eingeben. Die Installation benötigt die native Bearbeitung von Automationen mit eingebundener automations.yaml. Bei einem Konflikt mit einer fremden Automation wird der Vorgang abgebrochen.

## FAQ

**Was bleibt beim Lösen einer Zuordnung erhalten?** Der native Zeitplan bleibt für andere Geräte verfügbar.

**Warum ändert sich der Heizmodus nicht?** Die Regelung übermittelt Sollwerte an das Thermostat. Der Betriebsmodus wird am Gerät festgelegt.

## SmartSphere

[SmartSphere](https://www.smart-sphere.eu/) · [Modern-Thermostat](https://github.com/Letasil/Modern-Thermostat) · [Modern Shutter](https://github.com/Letasil/modern-shutter)

## Changelog

Die Versionsübersicht steht im [Changelog](CHANGELOG.md).

## Lizenz

Modern-Schedule steht unter der [MIT-Lizenz](LICENSE) von Letasil. Das [Kalender-Uhr-Symbol](custom_components/modern_schedule/brand/NOTICE.txt) basiert auf Material Design Icons von Pictogrammers und ist separat lizenziert.
