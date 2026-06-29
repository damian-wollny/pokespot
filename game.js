// ============================================================
//  POKESPOT – GAME LOGIC
// ============================================================

// ---- STATE ----
let gameState = {
  activeSpawns: [],    // { spawnId, spotId, pokemonId, spawnedAt, expiresAt }
  collection: [],      // { pokemonId, caughtAt, spawnId }
  lastSpawnCheck: null,
};

// ---- STORAGE ----
function saveState() {
  localStorage.setItem("pokespot_state", JSON.stringify(gameState));
}

function loadState() {
  const saved = localStorage.getItem("pokespot_state");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      gameState.collection = parsed.collection || [];
      // Aktive Spawns aus Storage laden, abgelaufene filtern
      const now = Date.now();
      gameState.activeSpawns = (parsed.activeSpawns || []).filter(
        s => s.expiresAt > now
      );
    } catch(e) {
      console.warn("State load error", e);
    }
  }
}

// ---- HELPERS ----
function getCurrentHour() {
  return new Date().getHours();
}

function isActiveHour() {
  const h = getCurrentHour();
  return h >= GAME_CONFIG.activeHoursStart && h < GAME_CONFIG.activeHoursEnd;
}

function weightedRandom(items) {
  const totalWeight = items.reduce((sum, p) => sum + p.spawnWeight, 0);
  let rand = Math.random() * totalWeight;
  for (const item of items) {
    rand -= item.spawnWeight;
    if (rand <= 0) return item;
  }
  return items[items.length - 1];
}

function generateSpawnId() {
  return "spawn-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
}

// ---- SPAWN LOGIC ----
function getAvailableSpots() {
  const usedSpotIds = gameState.activeSpawns.map(s => s.spotId);
  return GAME_CONFIG.spawnPoints.filter(sp => !usedSpotIds.includes(sp.id));
}

function trySpawnPokemon() {
  if (!isActiveHour()) return;

  const currentCount = gameState.activeSpawns.length;
  if (currentCount >= GAME_CONFIG.maxSimultaneousPokemon) return;

  const availableSpots = getAvailableSpots();
  if (availableSpots.length === 0) return;

  const slotsToFill = Math.min(
    GAME_CONFIG.maxSimultaneousPokemon - currentCount,
    availableSpots.length,
    Math.ceil(Math.random() * 2) // 1-2 auf einmal spawnen
  );

  for (let i = 0; i < slotsToFill; i++) {
    const spotsLeft = getAvailableSpots();
    if (spotsLeft.length === 0) break;

    const spot = spotsLeft[Math.floor(Math.random() * spotsLeft.length)];
    const pokemon = weightedRandom(GAME_CONFIG.pokemon);
    const duration = (pokemon.durationMinutes || GAME_CONFIG.defaultDurationMinutes) * 60 * 1000;
    const now = Date.now();

    const spawn = {
      spawnId: generateSpawnId(),
      spotId: spot.id,
      pokemonId: pokemon.id,
      spawnedAt: now,
      expiresAt: now + duration,
    };

    gameState.activeSpawns.push(spawn);
  }

  saveState();
}

function removeExpiredSpawns() {
  const now = Date.now();
  const before = gameState.activeSpawns.length;
  gameState.activeSpawns = gameState.activeSpawns.filter(s => s.expiresAt > now);
  if (gameState.activeSpawns.length !== before) saveState();
}

// ---- QR CODE CATCH ----
// URL-Format: index.html?catch=SPAWN_ID  oder  index.html?spot=SPOT_ID
function handleUrlParams() {
  const params = new URLSearchParams(window.location.search);

  if (params.has("catch")) {
    const spawnId = params.get("catch");
    attemptCatch(spawnId);
    // URL bereinigen
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  if (params.has("spot")) {
    const spotId = params.get("spot");
    attemptCatchBySpot(spotId);
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

function attemptCatch(spawnId) {
  removeExpiredSpawns();
  const spawn = gameState.activeSpawns.find(s => s.spawnId === spawnId);

  if (!spawn) {
    showError("Zu spät!", "Das Pokémon ist schon verschwunden. Schau öfter vorbei!");
    return;
  }

  catchPokemon(spawn);
}

function attemptCatchBySpot(spotId) {
  removeExpiredSpawns();
  const spawn = gameState.activeSpawns.find(s => s.spotId === spotId);

  if (!spawn) {
    showError("Kein Pokémon hier!", "Gerade ist kein Pokémon an diesem Spot. Komm später wieder!");
    return; // ← das fehlte, Code lief weiter
  }

  const alreadyCaught = gameState.collection.some(c => c.spawnId === spawn.spawnId);
  if (alreadyCaught) {
    showError("Schon gefangen!", "Du hast dieses Pokémon bereits gefangen.");
    return;
  }

  catchPokemon(spawn);
}

function catchPokemon(spawn) {
  // Nochmal prüfen ob Spawn noch existiert (Schutz gegen Race Condition)
  const stillExists = gameState.activeSpawns.find(s => s.spawnId === spawn.spawnId);
  if (!stillExists) {
    showError("Zu spät!", "Das Pokémon ist gerade verschwunden.");
    return;
  }

  const pokemon = GAME_CONFIG.pokemon.find(p => p.id === spawn.pokemonId);
  if (!pokemon) return;

  gameState.collection.push({
    pokemonId: spawn.pokemonId,
    caughtAt: Date.now(),
    spawnId: spawn.spawnId,
  });

  gameState.activeSpawns = gameState.activeSpawns.filter(s => s.spawnId !== spawn.spawnId);
  saveState();

  showCatchSuccess(pokemon);
  renderMap();
  updateStatusBar();
  updateCollectionCount();
}

// ---- RENDER MAP ----
function renderMap() {
  const layer = document.getElementById("pokemonLayer");
  const spawnLayer = document.getElementById("spawnLayer");
  if (!layer) return;

  layer.innerHTML = "";

  const now = Date.now();

  gameState.activeSpawns.forEach(spawn => {
    const spot = GAME_CONFIG.spawnPoints.find(sp => sp.id === spawn.spotId);
    const pokemon = GAME_CONFIG.pokemon.find(p => p.id === spawn.pokemonId);
    if (!spot || !pokemon) return;

    const timeLeft = spawn.expiresAt - now;
    const totalDuration = spawn.expiresAt - spawn.spawnedAt;
    const fraction = timeLeft / totalDuration;

    let urgencyClass = "normal";
    if (fraction < 0.2) urgencyClass = "expiring";
    else if (fraction < 0.5) urgencyClass = "soon";

    const marker = document.createElement("div");
    marker.className = `pokemon-marker ${urgencyClass}`;
    marker.style.left = spot.x + "%";
    marker.style.top = spot.y + "%";
    marker.setAttribute("data-spawn-id", spawn.spawnId);
    marker.setAttribute("data-spot-id", spawn.spotId);

    const typeColor = GAME_CONFIG.typeColors[pokemon.type] || "#888";
    const rarity = RARITY_LABELS[pokemon.rarity] || RARITY_LABELS.common;

    const minutesLeft = Math.ceil(timeLeft / 60000);
    const timeDisplay = minutesLeft <= 1 ? "< 1 min" : `${minutesLeft} min`;

    marker.innerHTML = `
      <div class="marker-bubble" style="--type-color: ${typeColor}">
        <img src="${pokemon.image}" alt="${pokemon.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
        <span class="marker-fallback" style="display:none">?</span>
        <div class="marker-pulse"></div>
      </div>
      <div class="marker-tooltip">
        <strong>${pokemon.name}</strong>
        <span class="rarity-badge" style="color:${rarity.color}">${rarity.stars} ${rarity.label}</span>
        <span class="time-left">⏱ ${timeDisplay}</span>
      </div>
    `;

    layer.appendChild(marker);
  });

  // Leere Spots anzeigen (dezent)
  if (spawnLayer) {
    spawnLayer.innerHTML = "";
    GAME_CONFIG.spawnPoints.forEach(spot => {
      const hasSpawn = gameState.activeSpawns.some(s => s.spotId === spot.id);
      if (!hasSpawn) {
        const dot = document.createElement("div");
        dot.className = "spot-dot empty";
        dot.style.left = spot.x + "%";
        dot.style.top = spot.y + "%";
        dot.title = spot.label;
        spawnLayer.appendChild(dot);
      }
    });
  }
}

// ---- STATUS BAR ----
function updateStatusBar() {
  const now = new Date();
  const timeEl = document.getElementById("currentTime");
  const countEl = document.getElementById("activeCount");
  const nextEl = document.getElementById("nextSpawn");

  if (timeEl) {
    timeEl.textContent = now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  }
  if (countEl) {
    countEl.textContent = gameState.activeSpawns.length;
  }
  if (nextEl) {
    const nextCheck = GAME_CONFIG.spawnCheckIntervalMinutes;
    const lastCheck = gameState.lastSpawnCheck || Date.now();
    const nextMs = lastCheck + nextCheck * 60000 - Date.now();
    const nextMin = Math.max(0, Math.ceil(nextMs / 60000));
    nextEl.textContent = nextMin <= 0 ? "Bald" : `~${nextMin} min`;
  }
}

function updateCollectionCount() {
  const el = document.getElementById("collectionCount");
  if (el) el.textContent = gameState.collection.length;
}

// ---- COLLECTION MODAL ----
function showCollection() {
  const modal = document.getElementById("collectionModal");
  const grid = document.getElementById("collectionGrid");
  modal.classList.remove("hidden");

  if (gameState.collection.length === 0) {
    grid.innerHTML = '<div class="empty-state">Noch keine Pokémon gefangen!<br><small>Scanne einen QR-Code an einem Spot.</small></div>';
    return;
  }

  // Gruppieren nach Pokémon
  const counts = {};
  gameState.collection.forEach(c => {
    counts[c.pokemonId] = (counts[c.pokemonId] || 0) + 1;
  });

  grid.innerHTML = Object.entries(counts).map(([id, count]) => {
    const p = GAME_CONFIG.pokemon.find(p => p.id === parseInt(id));
    if (!p) return "";
    const rarity = RARITY_LABELS[p.rarity] || RARITY_LABELS.common;
    const typeColor = GAME_CONFIG.typeColors[p.type] || "#888";
    return `
      <div class="collection-card" style="--type-color: ${typeColor}">
        <img src="${p.image}" alt="${p.name}" onerror="this.innerHTML='?'">
        <div class="card-name">${p.name}</div>
        <div class="card-rarity" style="color:${rarity.color}">${rarity.stars}</div>
        ${count > 1 ? `<div class="card-count">×${count}</div>` : ""}
      </div>
    `;
  }).join("");
}

function hideCollection() {
  document.getElementById("collectionModal").classList.add("hidden");
}

// ---- CATCH MODAL ----
function showCatchSuccess(pokemon) {
  const modal = document.getElementById("catchModal");
  const title = document.getElementById("catchTitle");
  const display = document.getElementById("catchPokemonDisplay");
  const msg = document.getElementById("catchMessage");
  const rarity = RARITY_LABELS[pokemon.rarity] || RARITY_LABELS.common;
  const typeColor = GAME_CONFIG.typeColors[pokemon.type] || "#888";

  title.textContent = `${pokemon.name} gefangen!`;
  display.innerHTML = `
    <div class="caught-pokemon" style="--type-color: ${typeColor}">
      <img src="${pokemon.image}" alt="${pokemon.name}">
    </div>
    <div class="caught-rarity" style="color:${rarity.color}">${rarity.stars} ${rarity.label}</div>
  `;
  msg.textContent = `Ein ${rarity.label.toLowerCase()}es Pokémon! Du hast jetzt ${gameState.collection.length} Pokémon in deiner Sammlung.`;

  modal.classList.remove("hidden");

  // Confetti-artiger Effekt
  setTimeout(() => {
    document.getElementById("catchAnimation").style.animation = "none";
  }, 1000);
}

function hideCatch() {
  document.getElementById("catchModal").classList.add("hidden");
}

// ---- ERROR MODAL ----
function showError(title, message) {
  document.getElementById("errorTitle").textContent = title;
  document.getElementById("errorMessage").textContent = message;
  document.getElementById("errorModal").classList.remove("hidden");
}

function hideError() {
  document.getElementById("errorModal").classList.add("hidden");
}

// ---- MAIN LOOP ----
function gameLoop() {
  removeExpiredSpawns();

  const now = Date.now();
  const checkInterval = GAME_CONFIG.spawnCheckIntervalMinutes * 60 * 1000;
  const shouldCheck = !gameState.lastSpawnCheck || (now - gameState.lastSpawnCheck) >= checkInterval;

  if (shouldCheck && isActiveHour()) {
    trySpawnPokemon();
    gameState.lastSpawnCheck = now;
    saveState();
  }

  renderMap();
  updateStatusBar();
}

// ---- INIT ----
function init() {
  loadState();
  updateCollectionCount();

  // Direkt beim Start spawnen falls nötig und in aktiver Zeit
  if (gameState.activeSpawns.length < GAME_CONFIG.maxSimultaneousPokemon && isActiveHour()) {
    trySpawnPokemon();
    gameState.lastSpawnCheck = Date.now();
    saveState();
  }

  renderMap();
  updateStatusBar();

  // QR-Code Parameter prüfen
  handleUrlParams();

  // Game loop: alle 15 Sekundens
  setInterval(gameLoop, 15 * 1000);

  // Status bar jede 30 Sekunden
  setInterval(updateStatusBar, 30 * 1000);
}

document.addEventListener("DOMContentLoaded", init);
