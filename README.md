# Modern-Schedule 1.0.0

Heizungswochenpläne für Home Assistant mit nativen Schedule-Helfern, Komfort- und Eco-Temperatur sowie optionaler Raum- und Blockpriorität über einen input_select-Helfer. Deutsche Admin-Oberfläche in der Glasoptik von Modern-Thermostat.

## Installation

1. Im GitHub-Release **v1.0.0** den Anhang **modern_schedule.zip** herunterladen.
2. Den Inhalt unter **config/custom_components/modern_schedule/** entpacken. Dort muss **manifest.json** direkt liegen.
3. Home Assistant neu starten. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** **Modern-Schedule** auswählen. Im Seitenmenü **Modern-Schedule** öffnen.
4. Alternativ das GitHub-Repository in HACS als benutzerdefiniertes Repository der Kategorie Integration hinzufügen, installieren und danach Schritt 3 ausführen. Für dieses private Repository ist berechtigter GitHub-Zugriff erforderlich.

## Raum und Priorität

Unter **Raum einrichten** einen vorhandenen, in der HA-Oberfläche editierbaren Schedule-Helfer auswählen oder einen neuen anlegen lassen. Neu angelegte Helfer sind auch unter **Einstellungen → Geräte & Dienste → Helfer** sichtbar. Ein automatisch benannter vorhandener Helfer desselben Thermostats wird wiederverwendet. YAML-Zeitpläne werden im HA-YAML verwaltet und erscheinen nicht in der Auswahl.

Komfort und Eco in der Temperatureinheit der Installation einstellen. Optional einen **input_select** als Prioritätsentität zuordnen. In der Gesamtübersicht lässt sich die Raumpriorität direkt ändern. Jeder Zeitblock erbt sie oder erhält eine eigene Option. Bei einem aktiven Block mit eigener Priorität greift die geänderte Raumpriorität beim nächsten erbenden Block oder außerhalb der Blöcke. Ohne zugeordneten input_select entfallen die Prioritätsfelder im Wochenplan und in der Übersicht. Raumprioritäten beschreiben die Optionen deiner Installation; deren Bedeutung für Wärmeerzeuger oder andere Gewerke bestimmt deine bestehende Regelung.

## Woche bearbeiten

Im Wochenplan eine freie Fläche ziehen, einen vorhandenen Block verschieben oder seinen Rand ziehen. Im anschließenden Dialog Zeiten und Werte prüfen und **Speichern** wählen. Über **+** sind Blöcke auch ohne Ziehen anlegbar. Ein Klick öffnet den Editor mit **Von**, **Bis**, **Komfort/Eigene Temperatur**, optionaler Priorität und **Löschen**. Ziehen rastet auf 15 Minuten ein, die Eingabefelder erlauben Minuten. Für einen Block über Mitternacht zwei Blöcke mit Tagesende **24:00** bzw. Tagesbeginn **00:00** verwenden. Berührende Blöcke sind möglich, überlappende werden abgewiesen.

Der Zeitplan läuft serverseitig bei geschlossenem Browser. Ein aktiver Block ohne eigenen Sollwert verwendet Komfort; außerhalb der Blöcke gilt Eco. Beim Aktivieren eines Plans werden die aktuell gültigen Werte sofort angewendet. Unterstützt werden Heizthermostate mit einem einzelnen Sollwert. Die Integration sendet Solltemperaturen und Prioritätsoptionen; sie wechselt keinen HVAC-Modus. Änderungen werden bei Helferereignissen, Neustart und Wiederverfügbarkeit angewendet. Ein gemeinsam genutzter Zeitplan steuert alle zugeordneten Räume. Fremde Blockdaten bleiben beim Bearbeiten erhalten. **Plan deaktivieren** löst die Raumzuordnung und erhält den nativen Helfer.
