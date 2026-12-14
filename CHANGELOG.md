# Changelog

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
