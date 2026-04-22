# ⚡ PokéSpot – Pokémon Sammel-Game

> Ein lokales Pokémon-Sammelspiel mit QR-Codes und interaktiver Karte.

## 📁 Projektstruktur

```
pokemon-go-webapp/
├── index.html          → Das Hauptspiel (Karte + Pokémon)
├── admin.html          → Admin-Panel (Spawns überwachen)
├── qr-generator.html   → QR-Codes für Spots generieren
├── game-config.js      → ⚙️ ALLE Spielvariablen hier anpassen!
├── game.js             → Spiellogik
├── style.css           → Styling
├── map.jpg             → ← Dein Satellitenbild hier ablegen!
└── images/
    ├── pikachu.png     ← Pokémon-Bilder hier ablegen
    ├── glumanda.png
    └── ...
```

---

## 🚀 Schritt-für-Schritt: GitHub Pages Deployment

### Schritt 1: GitHub Repository erstellen

1. Gehe auf [github.com](https://github.com) und melde dich an
2. Klicke auf **"New repository"** (grüner Button)
3. Name: z.B. `pokespot`
4. Sichtbarkeit: **Public** (für GitHub Pages kostenlos)
5. Klicke **"Create repository"**

### Schritt 2: Dateien hochladen

**Option A – Im Browser (einfachste Methode):**
1. Im neuen Repository klicke auf **"uploading an existing file"**
2. Ziehe ALLE Dateien in das Upload-Fenster:
   - `index.html`, `admin.html`, `qr-generator.html`
   - `game-config.js`, `game.js`, `style.css`
   - `map.jpg` (dein Satellitenbild!)
   - Den ganzen `images/` Ordner mit deinen Pokémon-Bildern
3. Commit-Nachricht eingeben (z.B. "Initial upload")
4. Klicke **"Commit changes"**

**Option B – Mit Git (für Entwickler):**
```bash
git init
git add .
git commit -m "PokéSpot initial commit"
git branch -M main
git remote add origin https://github.com/DEIN-USERNAME/pokespot.git
git push -u origin main
```

### Schritt 3: GitHub Pages aktivieren

1. Im Repository auf **"Settings"** klicken
2. Links im Menü: **"Pages"**
3. Unter "Source": **"Deploy from a branch"** wählen
4. Branch: **"main"**, Ordner: **"/ (root)"**
5. Klicke **"Save"**
6. Nach 1–2 Minuten ist deine App live unter:
   ```
   https://DEIN-USERNAME.github.io/pokespot/
   ```

---

## ⚙️ Spielvariablen anpassen (`game-config.js`)

Öffne `game-config.js` – dort kannst du alles einstellen:

| Variable | Beschreibung | Beispiel |
|----------|-------------|---------|
| `maxSimultaneousPokemon` | Wie viele Pokémon gleichzeitig | `5` |
| `defaultDurationMinutes` | Wie lange sie bleiben (Minuten) | `30` |
| `spawnCheckIntervalMinutes` | Wie oft neue erscheinen | `5` |
| `activeHoursStart` | Früheste Spawn-Zeit (Stunde) | `8` |
| `activeHoursEnd` | Letzte Spawn-Zeit (Stunde) | `21` |

**Pokémon-Häufigkeit** (`spawnWeight`):
- Höherer Wert = häufiger erscheinen
- z.B. Pikachu `spawnWeight: 20`, Mewtu `spawnWeight: 1`

---

## 🗺️ Spawn-Punkte einrichten

In `game-config.js` unter `spawnPoints`:
```js
spawnPoints: [
  { id: "spot-01", x: 15, y: 20, label: "Eingang" },
  { id: "spot-02", x: 50, y: 50, label: "Mitte" },
  // ...
]
```
- `x` und `y` sind **Prozentangaben** auf dem Satellitenbild (0–100)
- Öffne `index.html` und schaue dir die Karte an, um die richtigen Positionen zu finden

---

## 📱 QR-Codes generieren & aufhängen

1. Öffne `qr-generator.html`
2. Gib deine GitHub Pages URL ein
3. Klicke "Alle QR-Codes generieren"
4. Drucke jeden Code aus und hänge ihn an den entsprechenden Spot

---

## 🎮 So funktioniert das Spiel

1. **Pokémon erscheinen** automatisch zu den definierten Zeiten
2. **Spieler öffnen** die Karte und sehen, wo Pokémon sind
3. **Spieler gehen** zum echten Ort und scannen den QR-Code
4. **Wenn noch ein Pokémon da ist** → gefangen! 🎉
5. **Wenn keins mehr da ist** → Pech gehabt

---

## 🖼️ Bilder hinzufügen

- **Satellitenbild**: Datei `map.jpg` in den Hauptordner
  - Empfohlene Größe: mindestens 1200×750px
  - Google Maps → Satellitenbild → Screenshot
  
- **Pokémon-Sprites**: Dateien in `images/` ablegen
  - Dateinamen müssen mit der Config übereinstimmen
  - Offizielle Sprites: [pokemondb.net/sprites](https://pokemondb.net/sprites)
  - Empfohlene Größe: 80×80px (PNG mit Transparenz)

---

## 🔧 Admin-Panel

Öffne `admin.html` um:
- Aktive Spawns zu sehen und zu entfernen
- Statistiken zu prüfen
- Spawns manuell auszulösen

---

## ⚠️ Hinweise

- Das Spiel speichert den Zustand im **Browser-LocalStorage** – daher funktioniert der Spawn-Status pro Browser/Gerät
- Für ein echtes Multi-User-Erlebnis bräuchte man ein Backend (Node.js + Datenbank) – das ist aber ein deutlich größeres Projekt
- Die einfachste Lösung für einen echten Event: Alle Spieler nutzen denselben Browser auf demselben Gerät, oder du resetzt den Status regelmäßig über das Admin-Panel

---

*Viel Spaß beim Sammeln! ⚡*
