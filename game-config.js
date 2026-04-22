// ============================================================
//  POKESPOT – GAME CONFIGURATION
//  Hier kannst du alle Spielvariablen anpassen!
// ============================================================

const GAME_CONFIG = {

  // ----------------------------------------------------------
  // KARTEN-EINSTELLUNGEN
  // ----------------------------------------------------------
  mapImage: "map.jpg",          // Dateiname des Satellitenbilds

  // ----------------------------------------------------------
  // SPIELVARIABLEN (a–d)
  // ----------------------------------------------------------

  // a) Wie viele Pokémon gleichzeitig auf der Karte sein sollen
  maxSimultaneousPokemon: 5,

  // b) Wie lange ein Pokémon an einer Stelle bleibt (in Minuten)
  //    Kann pro Pokémon individuell überschrieben werden (siehe unten)
  defaultDurationMinutes: 30,

  // c) Häufigkeit: Spawn-Intervall in Minuten
  //    Alle X Minuten prüft das Spiel, ob neue Pokémon spawnen sollen
  spawnCheckIntervalMinutes: 5,

  // d) Tageszeit: In diesen Stunden spawnen Pokémon (24h-Format)
  activeHoursStart: 8,   // 08:00 Uhr
  activeHoursEnd: 21,    // 21:00 Uhr

  // ----------------------------------------------------------
  // FESTE SPAWN-PUNKTE (10–20 Stellen)
  // Position in Prozent der Karte (0–100, von links/oben)
  // ----------------------------------------------------------
  spawnPoints: [
    { id: "spot-01", x: 60, y: 50, label: "Kleines Fenster 30A" },
    { id: "spot-02", x: 92, y: 39, label: "Zweiter Busch bei Paul" },
    { id: "spot-03", x: 27, y: 52, label: "Wipp Ding bei Sandkasten 2" },
    { id: "spot-04", x: 47, y: 47, label: "Bei Kellertreppe" },
    { id: "spot-05", x: 68, y: 32, label: "Müllraum 1" },
    { id: "spot-06", x: 51, y: 46, label: "Klettergerüst" },
    { id: "spot-07", x: 34, y: 32, label: "Letzter Kasten Tiefgarage" },
    { id: "spot-08", x: 13, y: 63, label: "Müllraum 3" }
  ],

  // ----------------------------------------------------------
  // POKÉMON-DATEN
  // ----------------------------------------------------------
  // rarity: "common" | "uncommon" | "rare" | "legendary"
  // spawnWeight: höher = häufiger (relativ zu anderen)
  // durationMinutes: wie lange es bleibt (überschreibt default)
  // image: Dateiname im /images/ Ordner
  // ----------------------------------------------------------
  pokemon: [
    {
      id: 1,
      name: "Bisasam",
      image: "images/bisasam.png",
      rarity: "common",
      spawnWeight: 27,
      durationMinutes: 30,
      type: "Pflanze",
    },
    {
      id: 2,
      name: "Glumanda",
      image: "images/glumanda.png",
      rarity: "common",
      spawnWeight: 27,
      durationMinutes: 30,
      type: "Feuer",
    },
    {
      id: 3,
      name: "Schiggy",
      image: "images/schiggy.png",
      rarity: "common",
      spawnWeight: 27,
      durationMinutes: 30,
      type: "Wasser",
    },
    {
      id: 4,
      name: "Pichu",
      image: "images/pichu.png",
      rarity: "uncommon",
      spawnWeight: 20,
      durationMinutes: 20,
      type: "Elektro",
    },
    {
      id: 5,
      name: "Evoli",
      image: "images/evoli.png",
      rarity: "uncommon",
      spawnWeight: 20,
      durationMinutes: 25,
      type: "Normal",
    },
    {
      id: 6,
      name: "Relaxo",
      image: "images/relaxo.png",
      rarity: "legendary",
      spawnWeight: 2,
      durationMinutes: 20,
      type: "Normal",
    },
    {
      id: 7,
      name: "Alpollo",
      image: "images/alpollo.png",
      rarity: "rare",
      spawnWeight: 10,
      durationMinutes: 15,
      type: "Geist",
    },
    {
      id: 8,
      name: "Taubsi",
      image: "images/taubsi.png",
      rarity: "common",
      spawnWeight: 30,
      durationMinutes: 10,
      type: "Normal",
    },
    {
      id: 9,
      name: "Sandan",
      image: "images/sandan.png",
      rarity: "uncommon",
      spawnWeight: 23,
      durationMinutes: 10,
      type: "Boden",
    },

  ],

  // ----------------------------------------------------------
  // TYPE COLORS (für visuelle Darstellung)
  // ----------------------------------------------------------
  typeColors: {
    Pflanze:    "#5dad34ff",
    Feuer:     "#f03a30ff",
    Wasser:    "#255de1ff",
    Elektro: "#fffb00ff",
    Normal:   "#ffffffff",
    Geist:    "#6a4888ff",
    Boden:  "#aa5c09ff",
  },

};

// ============================================================
// RARITY LABELS
// ============================================================
const RARITY_LABELS = {
  common:    { label: "Häufig",    color: "#78C850", stars: "★" },
  uncommon:  { label: "Selten",    color: "#6890F0", stars: "★★" },
  rare:      { label: "Rar",       color: "#F08030", stars: "★★★" },
  legendary: { label: "Legendär", color: "#F8D030", stars: "★★★★" },
};
