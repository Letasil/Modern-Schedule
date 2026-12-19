# Modern-Schedule 1.7.2

Modern-Schedule ist eine Heizungssteuerung von [SmartSphere](https://www.smart-sphere.eu/) für Home Assistant. Eine Lovelace-Karte verbindet die Raumübersicht mit der Wochenplanung. Die Integration führt die Temperaturwechsel auch bei geschlossenem Browser aus.

**[Modern-Schedule v1.7.2 herunterladen](https://github.com/Letasil/Modern-Schedule/releases/download/v1.7.2/modern_schedule.zip)**

![Wochenplan mit Komfort- und Nachtblöcken](docs/week-dark.png)

## Screenshots

| Raumübersicht | Zeitblock mit Temperatur und Priorität |
| --- | --- |
| ![Räume im dunklen Design](docs/rooms-dark.png) | ![Zeitblock im dunklen Design](docs/editor-dark.png) |
| ![Räume im hellen Design](docs/rooms-light.png) | ![Zeitblock im hellen Design](docs/editor-light.png) |

| Vorhandene Helfer und Profilprüfung | Hilfe für Prioritäten |
| --- | --- |
| ![Profile im dunklen Design](docs/profiles-dark.png) | ![Hilfe im dunklen Design](docs/help-dark.png) |
| ![Profile im hellen Design](docs/profiles-light.png) | ![Hilfe im hellen Design](docs/help-light.png) |

![Wochenplan im hellen Design](docs/week-light.png)

Die Beispielinstallation zeigt zuerst die Heizgruppen für Büro und Flur. Danach folgt das einzelne Empfangsthermostat. Der Zeitblock-Editor zeigt das Profil **Komfort**, den Sollwert **21,5 °C** und die Priorität **Standard** als getrennte Einstellungen.

## Installation

1. Den Inhalt des Release-Anhangs **modern_schedule.zip** in **custom_components/modern_schedule/** entpacken.
2. Home Assistant neu starten. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Modern-Schedule** auswählen. Für die Bearbeitung ist ein Administratorkonto erforderlich.
3. Unter **Einstellungen → Dashboards → Ressourcen** die URL `/modern_schedule_assets/panel.js?v=1.7.2` als JavaScript-Modul hinzufügen. Die Ressourcenverwaltung setzt gegebenenfalls den erweiterten Benutzermodus voraus.
4. Eine manuelle Karte hinzufügen. Die gleiche Oberfläche ist auch über die Seitenleiste erreichbar.

```yaml
type: custom:modern-schedule
mode: dashboard
```

## HACS

In HACS unter **Benutzerdefinierte Repositories** die Adresse `https://github.com/Letasil/Modern-Schedule` als **Integration** eintragen. HACS installiert das veröffentlichte Paket. Nach dem Neustart die Integration einrichten und für Versionen mit Einzelkarte die Dashboard-Ressource hinzufügen.

## Konfiguration und Beispiele

Mit **Neu** einen nativen Home-Assistant-Zeitplan erstellen. Alternativ einen vorhandenen, in der Oberfläche editierbaren Helfer auswählen. YAML-Zeitpläne werden in YAML gepflegt. Modern-Schedule speichert die Zeitblöcke ausschließlich im Schedule-Helfer. Im oberen Menü kannst du Pläne kopieren, umbenennen und nach dem Lösen aller Zuordnungen löschen.

Für jeden Bereich erscheint eine Raumkarte. Über das **Zahnrad** wählst du den steuernden Thermostat oder die Gruppe anhand von Name und ID. Ein Wechsel überträgt den Plan. Bereits aktive weitere Geräte bleiben auf der Karte sichtbar. **Weiteren Thermostat einrichten** lässt bestehende Zuordnungen bestehen. **Geräte ohne Raum** listet nicht zugeordnete Heizungen. Die Raumwahl ändert bei registrierten Geräten den Gerätebereich und damit auch den Bereich der Entitäten ohne eigene Zuordnung. Ohne Gerät wird die Entität zugeordnet. Vor dem Umstieg die konkurrierende RoomMind-Steuerung des betroffenen Thermostats deaktivieren.

Unter **Räume → Zahnrad** für ein physikalisches Thermostat oder eine Heizgruppe einen Helfer auswählen. Die Auswahl **Neuen Helfer erstellen** erzeugt bei Bedarf einen Zeitplan. Mehrere unabhängige Heizgeräte können denselben Helfer verwenden. Sind mehrere Steuerziele in einem Raum sichtbar, hat jedes sein eigenes Zahnrad. Die Anzeige nutzt die Bereichszuordnung der Entität und ersatzweise die des Geräts. Heizgeräte benötigen einen einzelnen Sollwert und einen Heizmodus.

Modern-Schedule erkennt Geräte anhand der Entitäts- und Geräteregistry von Home Assistant. Die Karte berücksichtigt die Integration, das registrierte Gerät und dessen Kennungen, gegebenenfalls auch Hersteller und Modell. Virtuelle Thermostate, Template-Entitäten, RoomMind-Räume und Overrides sowie Hilfs- und Proxy-Entitäten werden aus der normalen Auswahl ausgeblendet. Eine Climate-Entität ohne belastbare Gerätezuordnung bleibt ebenfalls ausgeblendet.

Heizgruppen stehen oben. Dazu zählen Home-Assistant-Gruppen mit Heizthermostaten oder weiteren Heizgruppen, steuerbare Climate-Gruppen mit veröffentlichter Mitgliedsliste und native Homematic IP Cloud-Heizgruppen. In der Übersicht erscheint für eine erkannte Gruppe nur das gemeinsame Steuerziel. Für die Zuordnung einzelner Mitglieder verwendet die Karte die veröffentlichten Entitätsbeziehungen. Der Home-Assistant-Bereich dient der Anzeige. Zwei unabhängige Geräte im selben Bereich lassen sich einzeln zuordnen.

Mit RoomMind 2.2 erscheinen die physikalischen Wandthermostate und Heizkörperregler. Eine Home-Assistant-Heizgruppe aus diesen Geräten erscheint als gemeinsames Steuerziel. RoomMind 2.2 stellt seine Raum- und Override-Entitäten zusätzlich in Home Assistant bereit. Modern-Schedule blendet diese in der Raumübersicht aus.

Beim Upgrade bleiben Einzelzuordnungen untergeordneter Geräte erhalten. Sie gelten weiter, bis der Heizgruppe ein eigener Plan zugewiesen wird. Der Gruppenplan hat danach Vorrang. Beim Lösen der Gruppenzuordnung greifen die bisherigen Einzelpläne bei ihren nächsten Zeit- oder Sensorwechseln wieder. Im Gruppendialog lassen sich alte Einzelzuordnungen nach Bestätigung gesondert lösen. Andere vorhandene Zuordnungen kannst du im jeweiligen Zeitplan über **Ausgeblendete Zuordnungen** prüfen, bearbeiten oder lösen. Die Zeitplanhelfer und ihre Zeitblöcke bleiben dabei erhalten.

Die [Prüfmatrix](docs/testing.md) beschreibt die automatisierten Tests und ihre Abdeckung.

**Beispiel für einen gemeinsamen Plan** · Büro und Besprechung demselben Helfer zuweisen. Montag 04:00 bis 08:00 als Komfort eintragen. Beide Thermostate verwenden ihre jeweilige Komforttemperatur. Ein eigenes Profil mit 20 °C gilt für beide. Außerhalb der Blöcke gilt der Eco-Wert des jeweiligen Thermostats.

**Woche** · Auf freier Fläche ziehen, einen Block verschieben oder die Ränder ziehen. Mit **+** einen Block ohne Ziehen anlegen. Im Dialog Anfang und Ende wählen. **Temperaturprofil**, **Temperatur** und **Priorität** sind getrennte Einstellungen. Mit **Temperatur überschreiben** gilt für diesen Block der eingetragene Sollwert. Ohne Überschreibung übernimmt der Block die Temperatur des Profils oder die Komforttemperatur des Raums. Für Zeiträume über Mitternacht zwei Blöcke bis 24:00 und ab 00:00 verwenden. Das Raster umfasst 15 Minuten, und der Editor übernimmt vorhandene abweichende Zeiten. **Tage kopieren** ersetzt die ausgewählten Zieltage.

**Profile** · Komfort, Eco, Nacht, Abwesend und Frostschutz stehen als bearbeitbare Profile bereit. Eigene Profile lassen sich anlegen, bearbeiten und nach dem Entfernen aller Verwendungen löschen. Die Raumwerte für Komfort und Eco bleiben individuell konfigurierbar.

**Temperaturen** · Sollwerte lassen sich mit einer Nachkommastelle eingeben. Mit **−** und **+** änderst du den Sollwert in Schritten von 0,5 Grad. Die Anzeige verwendet das Dezimaltrennzeichen deiner Home-Assistant-Sprache. Gespeichert wird ein Zahlenwert. Bereits gespeicherte Werte mit höherer Genauigkeit werden beim Upgrade übernommen.

**Bedienhilfe** · Zeige mit der Maus auf ein Bedienelement oder fokussiere es per Tastatur, um seine Erklärung zu lesen. **Hilfe** zeigt Informationen zur aktuellen Ansicht oder zum Dialog. Bei geöffneter Hilfe kannst du auch auf dem Touchscreen auf ein Bedienelement tippen, um seine Erklärung zu lesen. Tippe erneut auf **Hilfe**, um weiterzuarbeiten. Beschriftungen und Hilfe folgen der deutschen oder englischen Sprache von Home Assistant. Die Namen deiner Räume, Zeitpläne und Profile werden so angezeigt, wie du sie gespeichert hast.

### Temperaturprofile mit einem Helfer verknüpfen

1. **Profile → Profilhelfer** öffnen. Das Auswahlfeld listet vorhandene Helfer aus Home Assistant auf, einschließlich YAML-Helfern.
2. Einen Helfer wählen, zum Beispiel `input_select.heizprofil`. Ein oder mehrere passende Profile markieren und **Zuordnung speichern** drücken. Die Integration speichert die Zuordnungen in Home Assistant.
3. Um zu wechseln, dasselbe Profil unter einem anderen Helfer markieren und speichern. Jedes Profil hat höchstens einen Helfer. Zum Lösen das Häkchen entfernen oder **Auswahl aufheben** wählen und speichern. Der Helfer bleibt erhalten.

Ein ausdrücklich ausgewähltes Zeitblock-, Feiertags- oder Urlaubsprofil setzt die gleichnamige Option des verknüpften Helfers. Der Helfer dient als Ausgabe. Manuelle Änderungen am Helfer überschreiben keinen Zeitplan. Individuelle Raumtemperaturen und Zeiträume ohne Profil ändern den Helfer nicht. Verlangen mehrere Räume gleichzeitig verschiedene Optionen desselben Helfers, bleibt dessen Wert unverändert. Die Thermostate erhalten ihre jeweiligen Temperaturen.

**Beispiel für einen bestehenden YAML-Helfer**

```yaml
input_select:
  heizprofil:
    name: Heizprofil
    options:
      - Komfort
      - Eco
      - Nacht
      - Urlaub
```

Die Schreibweise muss exakt stimmen. Doppelte Einträge und Sonderzeichen vermeiden. Leerzeichen sind erlaubt. Ein fehlendes Temperaturprofil kannst du unter **Profil anlegen** erstellen. Fehlt die passende Option, ergänze sie im Profilhelfer in Home Assistant. Für YAML-Änderungen die Home-Assistant-Konfiguration neu laden. **Profile → Hilfe** erklärt die Zuordnung. Für die Raumpriorität wählst du eine eigene Liste.

**Prioritäten** · Über **Profile → Priorität anlegen** eine Liste erstellen oder eine vorhandene Liste um eine Option erweitern. Unter **Räume → Zahnrad → Prioritätenliste** die passende Liste und anschließend die Raumpriorität wählen. Änderst du nur die Raumpriorität, behält das Thermostat seinen aktuellen Sollwert. Ein Zeitblock kann die Raumpriorität übernehmen oder eine eigene Option festlegen. Bei mehreren zugeordneten Listen stehen im Block die gemeinsamen Optionen zur Verfügung. Ein YAML-Beispiel steht im Dialog **Priorität anlegen** unter **Hilfe**.

### Feiertags-Zeitplan

![Feiertagseinstellungen mit Sensor, Feiertags-Zeitplan, Profil und Priorität](docs/holiday-dark.png)

Unter **Räume → Zahnrad → Feiertag** den **Feiertagssensor** auswählen. Danach kann unter **Feiertags-Zeitplan** ein verfügbarer Zeitplan gewählt werden. Die Liste zeigt die Namen der editierbaren Pläne und die zugeordneten Räume, sofern vorhanden. Jedes Heizgerät und jede Heizgruppe kann einen eigenen Feiertags-Zeitplan verwenden.

Bei aktivem Feiertag übernimmt der gewählte Plan sofort mit dem Zeitblock, der gerade gilt. Sobald das Signal endet, gilt wieder der normale Zeitplan. Für einen Arbeitstag-Sensor **Feiertagssignal umkehren** aktivieren. Dann gilt `off` als Feiertag, auch an arbeitsfreien Wochenendtagen. Ein nicht erreichbarer Sensor oder Feiertags-Zeitplan führt zur normalen Planung. Die Raumübersicht zeigt den aktiven Plan und weist auf fehlende Einstellungen hin.

Unter **Wochentag am Feiertag** kannst du zum Beispiel **Sonntag** wählen. Fällt der Feiertag auf einen Mittwoch, gelten dann am Mittwoch die Sonntagsblöcke zur jeweiligen lokalen Uhrzeit. Die Tagesauswahl bezieht sich auf den gewählten Feiertags-Zeitplan oder auf den normalen Plan, wenn kein eigener Plan gewählt ist. Die Vorgabe **Aktueller Wochentag** übernimmt den tatsächlichen Kalendertag.

Ein optionales **Feiertagsprofil** überschreibt die Solltemperatur während aktiver Feiertagsblöcke. Außerhalb dieser Blöcke gilt Eco. Wenn du den normalen Plan und die Einstellung **Aktueller Wochentag** beibehältst, gilt das Feiertagsprofil ganztägig. Eine optionale **Feiertagspriorität** gilt, solange der Feiertag aktiv ist. Ohne eigene Auswahl gilt die Block- oder Raumpriorität.

**Urlaub** hat weiterhin Vorrang. Ein Urlaubsprofil kann über einen binären Sensor oder einen Schalter aktiviert werden. Die Raumzuordnung kann zusätzlich eine Urlaubspriorität festlegen.

**Automationen** · Beim Zuordnen wird pro Hauptthermostat oder Heizgruppe eine Automation mit stabiler ID angelegt oder aktualisiert. Der Bereich kommt aus Home Assistant. Für die Kategorie einen vorhandenen Namen auswählen oder einen neuen eingeben. Die Installation benötigt die native Bearbeitung von Automationen mit eingebundener automations.yaml. Bei einem Konflikt mit einer fremden Automation wird der Vorgang abgebrochen.

## FAQ

**Warum kann ich nur „Wie im Raum“ wählen?** Lege unter **Profile → Priorität anlegen** Optionen an. Wenn mehrere Listen dem Zeitplan zugeordnet sind, muss die gewünschte Option in allen vorkommen.

**Was bleibt beim Lösen einer Zuordnung erhalten?** Der native Zeitplan bleibt für andere Geräte verfügbar.

**Warum ändert sich der Heizmodus nicht?** Die Regelung übermittelt Sollwerte an das Thermostat. Der Betriebsmodus wird am Gerät festgelegt.

## SmartSphere

[SmartSphere](https://www.smart-sphere.eu/) · [Modern-Thermostat](https://github.com/Letasil/Modern-Thermostat) · [Modern Shutter](https://github.com/Letasil/modern-shutter)

## Changelog

Die Versionsübersicht steht im [Changelog](CHANGELOG.md).

## Lizenz

Modern-Schedule steht unter der [MIT-Lizenz](LICENSE) von Letasil. Das [Kalender-Uhr-Symbol](custom_components/modern_schedule/brand/NOTICE.txt) basiert auf Material Design Icons von Pictogrammers und ist separat lizenziert.
