# 🦌🐇 Wolpertinger – Alle Tiere der Welt sammeln

Sammle alle Tiere der Welt! Wolpertinger ist eine Checkliste fürs Handy: Hake ab, welche Tiere du auf deinen Reisen gesehen hast, und vergleiche deine Sammlung mit Freunden (der Vergleich kommt bald). Die Tiere sind nach **Säugetieren, Fischen, Amphibien, Reptilien** und **Wirbellosen** sortiert. Den Anfang machen je 10 Tiere aus Deutschland in jeder der vier Klassen und die Meeresbewohner der Makadi Bay im Roten Meer.

### 👉 App öffnen: **https://murmelbieber.github.io/Wolpertinger/**

<img src="qr-teilen.png" alt="QR-Code zur App Wolpertinger" width="320">

Einfach den QR-Code mit der Handykamera scannen.

## 📲 Als App auf dem Handy installieren

Die App muss nicht aus einem App Store geladen werden. Sie wird direkt aus dem Browser auf den Startbildschirm gelegt und verhält sich dann wie eine normale App (eigenes Symbol, Vollbild, funktioniert offline).

### iPhone / iPad (Safari)
1. Link oben in **Safari** öffnen (nicht in Chrome oder der Instagram/WhatsApp-Vorschau).
2. Unten auf **Teilen** tippen (Quadrat mit Pfeil nach oben).
3. **„Zum Home-Bildschirm“** wählen und auf **Hinzufügen** tippen.

### Android (Chrome)
1. Link oben in **Chrome** öffnen.
2. Auf **„App installieren“** in der App tippen, oder im Menü **⋮** auf **„Zum Startbildschirm hinzufügen“** bzw. **„App installieren“**.

### Offline unterwegs
Beim ersten Öffnen mit Internet lädt die App **alle Fotos** auf das Handy. Wenn oben „✓ Offline bereit“ steht, funktioniert sie auch ohne Netz. Am besten also schon im WLAN einmal öffnen.

### Wo werden meine Häkchen gespeichert?
Nur auf deinem Gerät (im Browser-Speicher). Es gibt kein Konto und keine Datenübertragung. Jeder, der die App öffnet, hat seine eigene Liste. Wichtig: Auf dem iPhone sind Safari und die installierte App getrennt – hake am besten nur in der installierten App ab.

## ✨ Funktionen
- Fotos der Arten, teils mit mehreren Bildern zum Wischen (Männchen, Weibchen, Jungtier)
- Suche und Filter nach Klasse (Säugetiere, Fische, Amphibien, Reptilien, Wirbellose) sowie „Offen“ / „Gesehen“
- Steckbrief mit Größe, Lebensraum, Nahrung, Verhalten und Warnhinweisen (giftig, beißt …)
- Datum, an dem du ein Tier zuerst gesehen hast
- 📤 Teilen-Knopf oben neben den Flaggen: zeigt einen QR-Code mit dem App-Link zum Weitergeben
- 🇩🇪 🇬🇧 Deutsch und Englisch, umschaltbar über die Flaggen ganz oben (Deutsch ist voreingestellt, die Wahl wird gemerkt)
- Hell- und Dunkelmodus, funktioniert komplett offline

## 🛠 Technik
Reine statische Web-App (HTML, CSS, JavaScript) ohne Build-Schritt, als **Progressive Web App (PWA)**:

| Datei | Zweck |
|---|---|
| `index.html`, `style.css`, `app.js` | Die App |
| `data.js` | Alle Tiere mit Klasse (`k`), Region (`r`), Texten und Fotonachweisen – hier neue Arten ergänzen |
| `i18n/` | Übersetzungen: `ui.js` (Oberfläche, Klassen, Familien) und `en.js` (englische Steckbriefe) |
| `img/` | Fotos (500 px breit) |
| `sw.js` | Service Worker: speichert App und Fotos für die Offline-Nutzung |
| `manifest.webmanifest`, `icons/` | Name, Symbol und Farben der installierten App |
| `.github/workflows/pages.yml` | Veröffentlicht bei jedem Push auf `main` automatisch auf GitHub Pages |
| `.github/workflows/release.yml` | Erstellt bei einem Tag `v…` ein Release mit ZIP zum Selbst-Hosten |

**Lokal testen:** `python3 -m http.server` im Ordner starten und http://localhost:8000 öffnen (direkt als Datei geöffnet funktioniert der Offline-Modus nicht).

**Einmalig einrichten:** Unter *Settings → Pages → Build and deployment → Source* „**GitHub Actions**“ auswählen.

## 📷 Bildnachweis
Alle Fotos stammen von [Wikimedia Commons](https://commons.wikimedia.org/) und stehen unter freien Lizenzen (CC BY, CC BY-SA oder gemeinfrei). Fotograf, Lizenz und Link zur Originaldatei stehen in der App unter jedem Bild und in `data.js`. Für die Tiere aus Deutschland folgen die Fotos noch. Schriften: siehe [fonts/LIZENZ.md](fonts/LIZENZ.md).

## 🐾 Bitte bei Tierbeobachtungen
Wildtiere nie anfassen oder füttern, Abstand halten und Lebensräume schonen. Beim Schnorcheln nicht auf Korallen stehen.
