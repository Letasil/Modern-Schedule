# Modern-Schedule 1.0.0

Modern-Schedule ist eine Heizungssteuerung von [SmartSphere](https://www.smart-sphere.eu/) für Home Assistant. Eine Lovelace-Karte verbindet die Raumübersicht mit der Wochenplanung. Die Integration führt die Temperaturwechsel auch bei geschlossenem Browser aus.

**Entwicklungsstand** · Die hier gezeigte Einzelkarte wird auf dem Entwicklungszweig getestet. Das veröffentlichte Paket v1.0.0 enthält die frühere Seitenleistenansicht.

![Wochenplan mit Komfort- und Nachtblöcken](docs/week-dark.png)

## Screenshots

| Raumübersicht | Zeitblock mit Temperatur und Priorität |
| --- | --- |
| ![Räume im dunklen Design](docs/rooms-dark.png) | ![Zeitblock im dunklen Design](docs/editor-dark.png) |
| ![Räume im hellen Design](docs/rooms-light.png) | ![Zeitblock im hellen Design](docs/editor-light.png) |

![Wochenplan im hellen Design](docs/week-light.png)

Die Beispielinstallation zeigt drei Räume. Büro und Besprechung nutzen denselben Plan. Der Empfang hat einen eigenen Plan ohne zugeordnete Priorität.

## Installation

1. Für einen Test dieses Zweigs den Ordner **custom_components/modern_schedule/** vollständig in das Verzeichnis **custom_components/** neben deiner configuration.yaml kopieren. Für eine freigegebene Version den Inhalt des passenden Release-Anhangs **modern_schedule.zip** in **custom_components/modern_schedule/** entpacken.
2. Home Assistant neu starten. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Modern-Schedule** auswählen. Für die Bearbeitung ist ein Administratorkonto erforderlich.
3. Unter **Einstellungen → Dashboards → Ressourcen** die URL `/modern_schedule_assets/panel.js?v=1.0.0` als JavaScript-Modul hinzufügen. Die Ressourcenverwaltung setzt gegebenenfalls den erweiterten Benutzermodus voraus.
4. Eine manuelle Karte hinzufügen. Die gleiche Oberfläche ist auch über die Seitenleiste erreichbar.

```yaml
type: custom:modern-schedule
mode: dashboard
```

## HACS

In HACS unter **Benutzerdefinierte Repositories** die Adresse `https://github.com/Letasil/Modern-Schedule` als **Integration** eintragen. Private Repositories erfordern entsprechenden Zugriff. HACS installiert das veröffentlichte Paket. Nach dem Neustart die Integration einrichten und für Versionen mit Einzelkarte die Dashboard-Ressource hinzufügen.

## Konfiguration und Beispiele

Mit **Neu** einen nativen Home-Assistant-Zeitplan erstellen. Alternativ einen vorhandenen, in der Oberfläche editierbaren Helfer auswählen. YAML-Zeitpläne werden in YAML gepflegt. Modern-Schedule speichert die Zeitblöcke ausschließlich im Schedule-Helfer. Im oberen Menü kannst du Pläne kopieren, umbenennen und nach dem Lösen aller Zuordnungen löschen.

Unter **Räume → Zuordnen** für jedes Thermostat einen Helfer auswählen. Die Auswahl **Neuen Helfer erstellen** erzeugt bei Bedarf einen Zeitplan. Mehrere Thermostate können denselben Helfer verwenden. Die Anzeige nutzt die Bereichszuordnung der Entität und ersatzweise die des Geräts. Heizgeräte benötigen einen einzelnen Sollwert und einen Heizmodus.

**Beispiel für einen gemeinsamen Plan** · Büro und Besprechung demselben Helfer zuweisen. Montag 04:00 bis 08:00 als Komfort eintragen. Beide Thermostate verwenden ihre jeweilige Komforttemperatur. Ein eigenes Profil mit 20 °C gilt für beide. Außerhalb der Blöcke gilt der Eco-Wert des jeweiligen Thermostats.

**Woche** · Auf freier Fläche ziehen, einen Block verschieben oder die Ränder ziehen. Mit **+** einen Block ohne Ziehen anlegen. Im Dialog Anfang, Ende, Profil und gegebenenfalls die Priorität festlegen. Das Raster umfasst 15 Minuten. Der Editor übernimmt vorhandene abweichende Zeiten. Für Zeiträume über Mitternacht zwei Blöcke bis 24:00 und ab 00:00 verwenden. **Tage kopieren** ersetzt die ausgewählten Zieltage.

**Profile** · Komfort, Eco, Nacht, Abwesend und Frostschutz stehen als bearbeitbare Profile bereit. Eigene Profile lassen sich anlegen, bearbeiten und nach dem Entfernen aller Verwendungen löschen. Die Raumwerte für Komfort und Eco bleiben individuell konfigurierbar.

**Prioritäten** · Über **Profile → Input Select +** einen Helfer anlegen oder eine Option ergänzen. Unter **Zuordnen** den passenden input_select wählen. Die Übersicht setzt die Raumpriorität. Ein Block kann die Raumpriorität übernehmen oder eine eigene Option wählen. Bei mehreren Geräten stehen die gemeinsamen Optionen zur Verfügung.

**Feiertag und Urlaub** · Ein aktiver binary_sensor kann ein Feiertagsprofil setzen. Für Urlaub sind input_boolean und binary_sensor verfügbar. Urlaub hat Vorrang vor Feiertag und Wochenplan. Ein fehlender oder nicht verfügbarer Sensor aktiviert keine Ausnahme.

**Automationen** · Beim Zuordnen wird pro Thermostat eine Automation mit stabiler ID angelegt oder aktualisiert. Der Bereich kommt aus Home Assistant. Für die Kategorie einen vorhandenen Namen auswählen oder einen neuen eingeben. Die Installation benötigt die native Bearbeitung von Automationen mit eingebundener automations.yaml. Bei einem Konflikt mit einer fremden Automation wird der Vorgang abgebrochen.

## FAQ

**Warum fehlt die Priorität?** Ohne zugeordneten input_select mit verfügbaren Optionen blendet die Karte das Feld aus.

**Was bleibt beim Lösen einer Zuordnung erhalten?** Der native Zeitplan bleibt für andere Geräte verfügbar.

**Warum ändert sich der Heizmodus nicht?** Die Regelung übermittelt Sollwerte an das Thermostat. Der Betriebsmodus wird am Gerät festgelegt.

## SmartSphere

[SmartSphere](https://www.smart-sphere.eu/) · [Modern-Thermostat](https://github.com/Letasil/Modern-Thermostat) · [Modern Shutter](https://github.com/Letasil/modern-shutter)

## Changelog

- **In Entwicklung** · Einzelkarte mit Lit und TypeScript, Bereiche, Profile, Tageskopien, Zeitplanverwaltung, Prioritätsoptionen, Feiertags- und Urlaubssteuerung sowie native Automationen mit Kategorie und Raum.
- **1.0.0** · Erste Seitenleistenansicht mit nativen Schedule-Helfern, Komfort, Eco und optionaler Priorität.

## Lizenz

Modern-Schedule steht unter der [MIT-Lizenz](LICENSE) von Letasil. Das [Kalender-Uhr-Symbol](custom_components/modern_schedule/brand/NOTICE.txt) basiert auf Material Design Icons von Pictogrammers und ist separat lizenziert.
