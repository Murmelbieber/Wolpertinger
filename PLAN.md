# 🗺️ Plan für neue Funktionen

Der tägliche Lauf baut pro Tag **eine** Funktion. Er nimmt dabei immer den **obersten offenen Punkt** (`- [ ]`) aus dieser Liste, hakt ihn danach ab (`- [x]`, mit Datum und PR-Nummer) und baut erst dann eigene Ideen, wenn hier nichts mehr offen ist. Neue Wünsche einfach hier eintragen.

## 🐾 Tierauswahl (gilt für die täglichen 20 Tiere, geht vor der normalen Regionen-Reihenfolge)
**Zurzeit kein Schwerpunkt** (Stand 02.01.2027): wieder die normale Reihenfolge Region für Region.
- **Keine weiteren Tiere für `indonesien`** – der Indonesien-Schwerpunkt (23.–28.12.2026, 120 Tiere) ist beendet, Sven: „Indonesien reicht“. Die vorhandenen Tiere bleiben.
- Zuerst Regionen mit wenigen Tieren auffüllen (z. B. `neuseeland` hat erst 10; `madagaskar` ist seit 29.12.2026, `arktis` seit 30.12.2026, `suedafrika` seit 31.12.2026, `ostasien` seit 01.01.2027, `mittelamerika` seit 02.01.2027 mit 20 aufgefüllt), danach neue Regionen beginnen.
- Keine Doppelten: vor der Auswahl `data.js` nach wissenschaftlichem Namen prüfen, über alle Regionen.

## Mein Wolpertinger (Profil mit eigenem Namen und Profilbild)
Grundfunktion separat gebaut (eigener Auftrag vom 14.12.2026, Branch `claude/project-thread-qt6wy1`): Name, Profilbild aus Hasenform, Fell, Geweih und Reißzähnen (`avatar.js`), Bild im Freunde-Vergleich. Neue Teile in `avatar.js` nur **am Ende** einer Liste anhängen. Erweiterungen (z. B. Flügel) als offene Punkte unten eintragen.

## Offene Punkte
- [x] Sicherung: Fortschritt als Datei exportieren und wieder importieren (15.12.2026, PR #17)
- [x] „Wo gesehen?“: kurze Notiz (Ort) pro gesehenem Tier (16.12.2026, PR #18)
- [x] „Keine Spinnen“: Schalter in den Einstellungen; wenn an, werden Spinnen nirgends in der App angezeigt (Listen, Suche, Fotos, Fortschritt, Freunde-Vergleich). Neue Spinnen künftig im Datensatz markieren (`"sp": 1`), damit sie auch ausgeblendet werden (17.12.2026, PR #20)
- [x] Merkliste: Tiere, die ich auf der nächsten Reise sehen will (18.12.2026, PR #21)
- [x] Reisetagebuch: gesehene Tiere nach Tagen geordnet, mit Ort und Foto (eigene Idee, 19.12.2026, PR #22)
- [x] Abzeichen: Sammelstufen, Regionen komplett, Big Five und mehr, mit Hinweis bei neuem Abzeichen (eigene Idee, 20.12.2026, PR #23)
- [x] Tier-Quiz: Foto erkennen, 4 Namen zur Auswahl, 10 Fragen je Runde, aus allen Tieren, einer Region oder den gesehenen, mit Bestleistung (eigene Idee, 21.12.2026, PR #24)
- [x] „Wann gesehen?“: Datum eines gesehenen Tiers nachträglich ändern, z. B. für frühere Reisen (eigene Idee, 22.12.2026, PR #25)
- [x] „Neu dabei“: Hinweis auf die Tiere, die seit dem letzten Besuch dazugekommen sind, mit eigener Ansicht und Plakette „Neu“ (eigene Idee, 23.12.2026, PR #27)
- [x] „Postkarte“: ein gesehenes Tier als Bild mit Ort, Datum, Gruß und eigenem Wolpertinger verschicken (eigene Idee, 24.12.2026, PR #28)
- [x] „Vorsicht“: gefährliche und giftige Tiere je Reiseziel auf einen Blick, mit Foto und Verhaltenshinweis (eigene Idee, 25.12.2026, PR #29)
- [x] „Kurzliste“: schmale Zeilen mit Foto, Name und Häkchen zum schnellen Abhaken vieler Tiere, Antippen klappt die Karte auf (eigene Idee, 26.12.2026, PR #30)
- [x] „Unterwegs“: aktuellen Ort einmal eintragen, danach bekommt ihn jedes neu abgehakte Tier automatisch (eigene Idee, 27.12.2026, PR #31)
- [x] „Jahresrückblick“: das eigene Tierjahr in Zahlen als Bild zum Teilen, mit Jahresauswahl und Vergleich zum Vorjahr (eigene Idee, 28.12.2026, PR #32)
- [x] „Reise-Bingo“: Karte mit 9 noch nicht gesehenen Tieren eines Reiseziels, drei in einer Reihe sind ein Bingo (eigene Idee, 29.12.2026, PR #34)
- [x] „Meine Orte“: Reisetagebuch nach Orten geordnet, Orte für alle Tiere auf einmal umbenennen oder zusammenlegen (eigene Idee, 30.12.2026, PR #35)
- [x] „Jahresziel“: eigene Zahl von Tieren für ein Jahr vornehmen, mit Balken im Kopf und Meldung beim Erreichen (eigene Idee, 31.12.2026, PR #36)
- [x] „Mein Erlebnis“: kurze eigene Notiz zu jedem gesehenen Tier, auch im Reisetagebuch, in der Suche und in der Sicherung (eigene Idee, 01.01.2027, PR #37)
- [x] „Sortieren“: Liste nach Klasse, Name A–Z, zuletzt gesehen oder neu in der App ordnen, mit Zahl der angezeigten Tiere (eigene Idee, 02.01.2027, PR #38)
