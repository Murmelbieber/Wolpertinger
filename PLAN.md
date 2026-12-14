# 🗺️ Plan für neue Funktionen

Der tägliche Lauf baut pro Tag **eine** Funktion. Er nimmt dabei immer den **obersten offenen Punkt** (`- [ ]`) aus dieser Liste, hakt ihn danach ab (`- [x]`, mit Datum und PR-Nummer) und baut erst dann eigene Ideen, wenn hier nichts mehr offen ist. Neue Wünsche einfach hier eintragen.

## Mein Wolpertinger (Profil mit eigenem Namen und Profilbild)
Jeder Nutzer ist selbst ein Wolpertinger: Er gibt sich einen Namen und baut sich sein Profilbild aus Hasen-Grundform, Geweih und Reißzähnen zusammen.

- [ ] **Tag 1 – Profil mit Name und Baukasten:** Neuer Bereich „Mein Wolpertinger“ (Knopf im Kopfbereich, eigener Dialog). Name eingeben (nutzt den schon vorhandenen Namen `wolpertinger-name` aus dem Freunde-Vergleich, damit nichts verloren geht). Profilbild als selbst gezeichnete SVG-Ebenen, die übereinander liegen: mindestens 4 Hasen-Grundformen (z. B. Feldhase, Schlappohr, Pummel, Schneehase), 4 Geweihe (Reh-Gehörn, Hirsch, Steinbock-Hörner, Elch-Schaufel), 3 Reißzähne (keine, kleine Hauer, Säbelzähne). Auswahl mit Vorschau-Kacheln und großer Live-Vorschau. Gespeichert in `wolpertinger-profile` (JSON). Das Profilbild und der Name erscheinen oben im Kopfbereich. Alles DE + EN, hell und dunkel, offline.
- [ ] **Tag 2 – Mehr Teile und Farben:** Fellfarben (mind. 6), Flügel (keine, Entenflügel, Fasanenflügel), Schwanz (Hasenpuschel, Fuchsschwanz), Augen/Gesichtsausdruck; Knopf „🎲 Zufall“ für einen zufälligen Wolpertinger.
- [ ] **Tag 3 – Wolpertinger im Freunde-Vergleich:** Das Profil (Name + Bauplan, kompakt kodiert) kommt mit in den Vergleichs-Link/QR-Code. Beim Vergleich und in der Freundesliste wird der Wolpertinger des Freundes angezeigt. Alte Links ohne Profil müssen weiter funktionieren.
- [ ] **Tag 4 – Freischaltbare Teile:** Besondere Teile (z. B. goldenes Geweih, Krone, Taucherbrille) werden durch gesehene Tiere freigeschaltet (z. B. 10 Tiere im Roten Meer → Taucherbrille). Gesperrte Teile sind sichtbar, aber mit Schloss und Hinweis, wie man sie bekommt.

## Weitere Ideen (danach)
- [ ] Sicherung: Fortschritt als Datei exportieren und wieder importieren
- [ ] „Wo gesehen?“: kurze Notiz (Ort) pro gesehenem Tier
- [ ] Merkliste: Tiere, die ich auf der nächsten Reise sehen will
