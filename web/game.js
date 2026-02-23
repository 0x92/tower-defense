(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // Prefer Pointer Events so touch + mouse behave consistently.
  const coarsePointerMql = window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;

  const ui = {
    gold: document.getElementById('gold'),
    baseHp: document.getElementById('baseHp'),
    wave: document.getElementById('wave'),
    score: document.getElementById('score'),
    best: document.getElementById('best'),
    energy: document.getElementById('energy'),
    netStatus: document.getElementById('netStatus'),
    startWaveBtn: document.getElementById('startWaveBtn'),
    restartBtn: document.getElementById('restartBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    speedBtn: document.getElementById('speedBtn'),
    autoWaveBtn: document.getElementById('autoWaveBtn'),
    mapBtn: document.getElementById('mapBtn'),
    soundBtn: document.getElementById('soundBtn'),
    meteorBtn: document.getElementById('meteorBtn'),
    blizzardBtn: document.getElementById('blizzardBtn'),
    overlay: document.getElementById('overlay'),
    overlayText: document.getElementById('overlayText'),
    overlayRestart: document.getElementById('overlayRestart'),
    bossWarning: document.getElementById('bossWarning'),
    buildings: document.getElementById('buildings'),
    wavePanel: document.getElementById('wavePanel'),
    upgradePanel: document.getElementById('upgradePanel'),
    leaderboardPanel: document.getElementById('leaderboardPanel'),
    playerSetup: document.getElementById('playerSetup'),
    playerNameInput: document.getElementById('playerNameInput'),
    modeSelect: document.getElementById('modeSelect'),
    mapSelect: document.getElementById('mapSelect'),
    setPlayerBtn: document.getElementById('setPlayerBtn'),
    setupStatus: document.getElementById('setupStatus'),
    metaInfo: document.getElementById('metaInfo'),
    metaUpgrades: document.getElementById('metaUpgrades'),
    missionPanel: document.getElementById('missionPanel')
  };

  const PATH = [
    { x: -30, y: 260 },
    { x: 170, y: 260 },
    { x: 170, y: 120 },
    { x: 390, y: 120 },
    { x: 390, y: 380 },
    { x: 620, y: 380 },
    { x: 620, y: 190 },
    { x: 860, y: 190 },
    { x: 1010, y: 190 }
  ];

  const PROFILE_COOKIE = 'td_profile_lock';
  const META_KEY = 'td_meta_v1';

  const TOWER_TYPES = {
    rapid: { label: 'Rapid', cost: 50, range: 120, fireRate: 0.34, damage: 10, projectileSpeed: 430, color: '#60a5fa', icon: '/assets/buildings/rapid.svg', tier: 1 },
    heavy: { label: 'Heavy', cost: 90, range: 150, fireRate: 0.95, damage: 24, projectileSpeed: 350, color: '#f59e0b', icon: '/assets/buildings/heavy.svg', tier: 1 },
    frost: { label: 'Frost', cost: 105, range: 145, fireRate: 0.62, damage: 9, projectileSpeed: 360, slow: 0.62, slowDur: 1.6, color: '#67e8f9', icon: '/assets/buildings/frost.svg', tier: 1 },
    burst: { label: 'Burst', cost: 115, range: 138, fireRate: 0.45, damage: 11, projectileSpeed: 480, burst: 3, color: '#facc15', icon: '/assets/buildings/burst.svg', tier: 1 },
    income: { label: 'Income', cost: 125, range: 0, fireRate: 99, damage: 0, projectileSpeed: 0, income: 10, color: '#fde047', icon: '/assets/buildings/income.svg', tier: 1 },
    sniper: { label: 'Sniper', cost: 120, range: 245, fireRate: 1.25, damage: 46, projectileSpeed: 650, color: '#e2e8f0', icon: '/assets/buildings/sniper.svg', tier: 2, minWave: 2, requiresBuilt: ['rapid'] },
    cannon: { label: 'Cannon', cost: 135, range: 158, fireRate: 1.05, damage: 38, projectileSpeed: 290, splash: 54, color: '#f97316', icon: '/assets/buildings/cannon.svg', tier: 2, minWave: 2, requiresBuilt: ['heavy'] },
    poison: { label: 'Poison', cost: 140, range: 166, fireRate: 0.7, damage: 8, projectileSpeed: 320, dot: 9, dotDur: 2.8, color: '#84cc16', icon: '/assets/buildings/poison.svg', tier: 2, minWave: 3, requiresBuilt: ['frost'] },
    support: { label: 'Support', cost: 130, range: 120, fireRate: 99, damage: 0, projectileSpeed: 0, aura: 0.18, color: '#4ade80', icon: '/assets/buildings/support.svg', tier: 2, minWave: 3, requiresBuilt: ['income'] },
    laser: { label: 'Laser', cost: 160, range: 205, fireRate: 0.2, damage: 8, projectileSpeed: 760, armorBreak: 0.1, color: '#ef4444', icon: '/assets/buildings/laser.svg', tier: 3, minWave: 5, requiresBuilt: ['sniper', 'support'] },
    mortar: { label: 'Mortar', cost: 170, range: 235, fireRate: 1.5, damage: 44, projectileSpeed: 250, splash: 78, color: '#fb7185', icon: '/assets/buildings/mortar.svg', tier: 3, minWave: 5, requiresBuilt: ['cannon', 'poison'] },
    tesla: { label: 'Tesla', cost: 180, range: 175, fireRate: 0.82, damage: 21, chain: 3, chainRange: 90, color: '#22d3ee', icon: '/assets/buildings/tesla.svg', tier: 3, minWave: 6, requiresBuilt: ['frost', 'support'] }
  };

  const BUILD_ORDER = ['rapid', 'heavy', 'frost', 'burst', 'income', 'sniper', 'cannon', 'poison', 'support', 'laser', 'mortar', 'tesla'];

  const ENEMY_ARCHETYPES = {
    grunt: { hpMult: 1, speedMult: 1, rewardMult: 1, damageMult: 1, size: 11, color: '#f97316' },
    runner: { hpMult: 0.65, speedMult: 1.55, rewardMult: 0.9, damageMult: 0.9, size: 9, color: '#22c55e' },
    tank: { hpMult: 2.35, speedMult: 0.68, rewardMult: 1.9, damageMult: 1.5, size: 14, color: '#a78bfa', armor: 0.18 },
    shield: { hpMult: 1.55, speedMult: 0.95, rewardMult: 1.4, damageMult: 1.2, size: 12, color: '#38bdf8', armor: 0.34 },
    splitter: { hpMult: 1.25, speedMult: 1.02, rewardMult: 1.2, damageMult: 1.1, size: 12, color: '#f43f5e', splitCount: 2 },
    flyer: { hpMult: 0.92, speedMult: 1.2, rewardMult: 1.35, damageMult: 1.1, size: 10, color: '#fbbf24', flying: true, bombRate: 5.2 },
    gunship: { hpMult: 1.55, speedMult: 1.08, rewardMult: 2.1, damageMult: 1.5, size: 13, color: '#fb7185', flying: true, bombRate: 4.2, rocketRate: 8.5, armor: 0.12 },
    mini: { hpMult: 0.38, speedMult: 1.45, rewardMult: 0.4, damageMult: 0.7, size: 7, color: '#fb7185' },
    boss: { hpMult: 6.2, speedMult: 0.73, rewardMult: 7.5, damageMult: 3.4, size: 20, color: '#ef4444', armor: 0.24, boss: true, slowResist: 0.55 }
  };

  const WAVE_THEMES = [
    { id: 'balanced', label: 'Ausgewogen', desc: 'Klassische Mischung.', mix: { grunt: 0.62, runner: 0.16, tank: 0.1, shield: 0.06, splitter: 0.06 } },
    { id: 'rush', label: 'Rush', desc: 'Viele schnelle Gegner.', mix: { grunt: 0.38, runner: 0.44, tank: 0.04, shield: 0.1, splitter: 0.04 } },
    { id: 'armor', label: 'Panzerung', desc: 'Schwer gepanzert.', mix: { grunt: 0.26, runner: 0.08, tank: 0.34, shield: 0.26, splitter: 0.06 } },
    { id: 'split', label: 'Spalter', desc: 'Mehr Splitter-Einheiten.', mix: { grunt: 0.28, runner: 0.14, tank: 0.1, shield: 0.14, splitter: 0.34 } }
  ];

  const MAPS = {
    classic: {
      id: 'classic',
      label: 'Classic Route',
      path: [
        { x: -30, y: 260 },
        { x: 170, y: 260 },
        { x: 170, y: 120 },
        { x: 390, y: 120 },
        { x: 390, y: 380 },
        { x: 620, y: 380 },
        { x: 620, y: 190 },
        { x: 860, y: 190 },
        { x: 1010, y: 190 }
      ]
    },
    zigzag: {
      id: 'zigzag',
      label: 'Zigzag Canyon',
      path: [
        { x: -30, y: 110 },
        { x: 160, y: 110 },
        { x: 160, y: 420 },
        { x: 340, y: 420 },
        { x: 340, y: 140 },
        { x: 540, y: 140 },
        { x: 540, y: 390 },
        { x: 760, y: 390 },
        { x: 760, y: 180 },
        { x: 1010, y: 180 }
      ]
    },
    cross: {
      id: 'cross',
      label: 'Crossroads',
      path: [
        { x: -30, y: 280 },
        { x: 190, y: 280 },
        { x: 190, y: 90 },
        { x: 480, y: 90 },
        { x: 480, y: 260 },
        { x: 300, y: 260 },
        { x: 300, y: 450 },
        { x: 700, y: 450 },
        { x: 700, y: 220 },
        { x: 1010, y: 220 }
      ]
    }
  };

  const WAVE_MUTATORS = [
    { id: 'fortified', label: 'Festung', desc: '+Ruestung fuer alle Gegner', armorAdd: 0.18 },
    { id: 'frenzy', label: 'Raserei', desc: '+18% Gegnergeschwindigkeit', speedMult: 1.18 },
    { id: 'dense', label: 'Ueberzahl', desc: '+28% HP, +15% Goldwert', hpMult: 1.28, rewardMult: 1.15 },
    { id: 'fog', label: 'Nebel', desc: 'Tuerme haben -15% Reichweite', towerRangeMult: 0.85 },
    { id: 'drain', label: 'Energie-Drain', desc: '-35% Energiegewinn', energyGainMult: 0.65 }
  ];

  const TARGET_MODES = ['first', 'last', 'strong', 'fast'];

  const TARGET_LABELS = {
    first: 'First',
    last: 'Last',
    strong: 'Strong',
    fast: 'Fast'
  };

  const MISSION_POOL = [
    { id: 'wave6', label: 'Wave 6 erreichen', goal: 6, type: 'wave' },
    { id: 'wave10', label: 'Wave 10 erreichen', goal: 10, type: 'wave' },
    { id: 'ability20', label: '20 Ability-Kills', goal: 20, type: 'abilityKills' },
    { id: 'ability45', label: '45 Ability-Kills', goal: 45, type: 'abilityKills' },
    { id: 'gold1800', label: '1800 Gold verdienen', goal: 1800, type: 'goldEarned' },
    { id: 'tier3_2', label: '2 Tier-3 Tuerme bauen', goal: 2, type: 'tier3Built' }
  ];

  const iconImages = {};

  const state = {
    enemies: [],
    towers: [],
    projectiles: [],
    floatingTexts: [],
    selectedBuildType: 'rapid',
    selectedTowerId: null,
    wave: 0,
    score: 0,
    best: 0,
    gold: 180,
    baseHp: 20,
    energy: 0,
    maxEnergy: 100,
    spawnQueue: [],
    spawnTimer: 0,
    autoWaveDelay: 0,
    gameOver: false,
    paused: false,
    soundEnabled: localStorage.getItem('td_sound_enabled') !== '0',
    audioReady: false,
    audioCtx: null,
    speedIndex: 0,
    speedOptions: [1, 2, 3],
    autoWaveEnabled: true,
    profileReady: false,
    profile: null,
    currentIp: '',
    mode: 'casual',
    meta: { points: 0, dmgLvl: 0, hpLvl: 0, goldLvl: 0 },
    metaDamageMult: 1,
    nakamaToken: null,
    leaderboard: [],
    mouse: { x: 0, y: 0, inside: false },
    mapId: 'classic',
    nextWavePreview: null,
    activeMutator: null,
    rewardChoice: null,
    rewardChoiceWave: 0,
    pendingWaveStart: false,
    runBonuses: {
      towerDamageMult: 1,
      towerRangeMult: 1,
      goldMult: 1
    },
    runStats: {
      goldEarned: 0,
      abilityKills: 0,
      tier3Built: 0
    },
    missions: [],
    cosmetics: {
      shards: Number(localStorage.getItem('td_cosmetic_shards') || 0)
    },
    bossWarning: { text: '', until: 0 },
    uiRefreshTimer: 0,
    abilities: {
      meteor: { cooldown: 28, lastUsed: -999, energyCost: 60 },
      blizzard: { cooldown: 42, lastUsed: -999, energyCost: 50 }
    },
    pendingMeteors: [],
    meteorEffects: [],
    blizzardUntil: 0,
    blizzardPulse: 0,
    strikeEffects: []
  };

  state.input = {
    coarse: !!coarsePointerMql && coarsePointerMql.matches
  };
  if (coarsePointerMql && coarsePointerMql.addEventListener) {
    coarsePointerMql.addEventListener('change', (ev) => { state.input.coarse = !!ev.matches; });
  }

  let lastTs = performance.now();

  function nowSec() { return performance.now() / 1000; }
  function randId() { return 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36); }
  function randRange(min, max) { return min + Math.random() * (max - min); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function towerPickRadius() { return state.input && state.input.coarse ? 28 : 16; }

  function canvasCoordsFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function canvasCoordsFromEvent(ev) {
    // TouchEvent fallback if Pointer Events are not available.
    if (ev && ev.touches && ev.touches[0]) {
      return canvasCoordsFromClient(ev.touches[0].clientX, ev.touches[0].clientY);
    }
    if (ev && ev.changedTouches && ev.changedTouches[0]) {
      return canvasCoordsFromClient(ev.changedTouches[0].clientX, ev.changedTouches[0].clientY);
    }
    return canvasCoordsFromClient(ev.clientX, ev.clientY);
  }

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    if (!state.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      state.audioCtx = new Ctx();
    }
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
    state.audioReady = true;
    return state.audioCtx;
  }

  function sfx(kind) {
    if (!state.soundEnabled) return;
    const ctxA = ensureAudio();
    if (!ctxA) return;

    let f1 = 440;
    let f2 = 300;
    let dur = 0.07;
    let vol = 0.05;
    if (kind === 'shoot') { f1 = 620; f2 = 360; dur = 0.03; vol = 0.03; }
    if (kind === 'hit') { f1 = 220; f2 = 140; dur = 0.03; vol = 0.02; }
    if (kind === 'crit') { f1 = 920; f2 = 580; dur = 0.06; vol = 0.06; }
    if (kind === 'kill') { f1 = 300; f2 = 190; dur = 0.05; vol = 0.035; }
    if (kind === 'wave') { f1 = 460; f2 = 240; dur = 0.09; vol = 0.05; }
    if (kind === 'ability') { f1 = 180; f2 = 90; dur = 0.12; vol = 0.06; }
    if (kind === 'bomb') { f1 = 120; f2 = 52; dur = 0.12; vol = 0.07; }
    if (kind === 'rocket') { f1 = 240; f2 = 80; dur = 0.1; vol = 0.065; }
    if (kind === 'gameover') { f1 = 160; f2 = 60; dur = 0.25; vol = 0.08; }

    const osc = ctxA.createOscillator();
    const gain = ctxA.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f1, ctxA.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), ctxA.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctxA.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctxA.destination);
    osc.start();
    osc.stop(ctxA.currentTime + dur);
  }

  function setMapPath(mapId) {
    const map = MAPS[mapId] || MAPS.classic;
    PATH.length = 0;
    for (const p of map.path) PATH.push({ x: p.x, y: p.y });
    state.mapId = map.id;
    ui.mapSelect.value = map.id;
  }

  function seededIndex(seed, len) {
    if (len <= 0) return 0;
    const v = Math.sin(seed * 81.31 + 12.7) * 43758.5453;
    return Math.floor(Math.abs(v)) % len;
  }

  function mutatorForWave(wave) {
    if (wave < 4 || wave % 2 !== 0) return null;
    const mut = WAVE_MUTATORS[seededIndex(wave, WAVE_MUTATORS.length)];
    return mut ? { ...mut } : null;
  }

  function enemyThreat(kind) {
    const a = ENEMY_ARCHETYPES[kind] || ENEMY_ARCHETYPES.grunt;
    return a.hpMult * (a.speedMult + a.damageMult + (a.armor || 0) * 2.5);
  }

  function pickRewardChoices(wave) {
    const pool = [
      { id: 'dmg_boost', label: '+8% Tower DMG', desc: 'Mehr DPS fuer den Rest des Runs.' },
      { id: 'range_boost', label: '+8% Tower Range', desc: 'Mehr Reichweite fuer den Rest des Runs.' },
      { id: 'cash', label: '+140 Gold', desc: 'Sofort mehr Wirtschaftsspielraum.' },
      { id: 'core', label: '+20 Max Energie', desc: 'Mehr Raum fuer aktive Skills.' },
      { id: 'cooldown', label: '-4s Skill-CD', desc: 'Meteor/Blizzard sind schneller bereit.' },
      { id: 'hp', label: '+4 Base HP', desc: 'Mehr Puffer fuer schwierige Wellen.' }
    ];

    const first = seededIndex(wave * 3 + 1, pool.length);
    const second = seededIndex(wave * 3 + 3, pool.length);
    const third = seededIndex(wave * 3 + 5, pool.length);
    const ids = Array.from(new Set([first, second, third]));
    while (ids.length < 3) {
      const idx = seededIndex(wave * (ids.length + 9), pool.length);
      if (!ids.includes(idx)) ids.push(idx);
    }
    return ids.slice(0, 3).map((idx) => pool[idx]);
  }

  function assignMissions() {
    const selected = [];
    for (let i = 0; i < 3; i += 1) {
      const idx = seededIndex(Date.now() / 60000 + i * 17, MISSION_POOL.length);
      const mission = MISSION_POOL[idx];
      if (!selected.some((x) => x.id === mission.id)) selected.push(mission);
    }
    while (selected.length < 3) selected.push(MISSION_POOL[selected.length]);
    state.missions = selected.map((m) => ({ ...m, done: false, rewarded: false }));
  }

  function sanitizeName(v) {
    return String(v || '').replace(/[^a-zA-Z0-9_\- ]/g, '').trim().slice(0, 20);
  }

  function getCookie(name) {
    const match = document.cookie.split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
  }

  function setCookie(name, value, maxAgeSec) {
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSec}; Path=/; SameSite=Lax`;
  }

  function encodeProfileCookie(obj) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
  }

  function decodeProfileCookie(raw) {
    if (!raw) return null;
    try { return JSON.parse(decodeURIComponent(escape(atob(raw)))); } catch (_) { return null; }
  }

  function loadMeta() {
    try {
      const p = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      state.meta.points = Number(p.points || 0);
      state.meta.dmgLvl = Number(p.dmgLvl || 0);
      state.meta.hpLvl = Number(p.hpLvl || 0);
      state.meta.goldLvl = Number(p.goldLvl || 0);
    } catch (_) {
      state.meta = { points: 0, dmgLvl: 0, hpLvl: 0, goldLvl: 0 };
    }
  }

  function saveMeta() {
    localStorage.setItem(META_KEY, JSON.stringify(state.meta));
  }

  function renderMetaPanel() {
    ui.metaInfo.textContent = `Meta-Punkte: ${state.meta.points} | DMG ${state.meta.dmgLvl} | HP ${state.meta.hpLvl} | Gold ${state.meta.goldLvl}`;
    ui.metaUpgrades.innerHTML = `
      <button data-meta="dmg">+ DMG (2 Punkte)</button>
      <button data-meta="hp">+ Base HP (2 Punkte)</button>
      <button data-meta="gold">+ Startgold (2 Punkte)</button>
    `;

    ui.metaUpgrades.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.meta.points < 2) return;
        const type = btn.dataset.meta;
        if (type === 'dmg') state.meta.dmgLvl += 1;
        if (type === 'hp') state.meta.hpLvl += 1;
        if (type === 'gold') state.meta.goldLvl += 1;
        state.meta.points -= 2;
        saveMeta();
        renderMetaPanel();
      });
    });
  }

  async function fetchCurrentIp() {
    try {
      const res = await fetch('/meta/ip', { cache: 'no-store' });
      if (!res.ok) return '';
      return (await res.text()).trim();
    } catch (_) {
      return '';
    }
  }

  function showSetup(msg) {
    ui.playerSetup.classList.remove('hidden');
    ui.setupStatus.textContent = msg || '';
    renderMetaPanel();
  }

  function hideSetup() {
    ui.playerSetup.classList.add('hidden');
  }

  function setProfile(name, mode, mapId) {
    const profile = {
      lock: randId(),
      name,
      mode,
      mapId: MAPS[mapId] ? mapId : 'classic',
      ip: state.currentIp,
      createdAt: new Date().toISOString()
    };

    setCookie(PROFILE_COOKIE, encodeProfileCookie(profile), 60 * 60 * 24 * 365);
    state.profile = profile;
    state.mode = mode;
    setMapPath(profile.mapId);
    state.profileReady = true;
    hideSetup();
    state.best = Number(localStorage.getItem(`td_best_${state.mode}`) || 0);
  }

  async function initProfileGate() {
    state.currentIp = await fetchCurrentIp();
    const cookie = decodeProfileCookie(getCookie(PROFILE_COOKIE));

    if (cookie && cookie.name) {
      const ipMatches = !state.currentIp || !cookie.ip || cookie.ip === state.currentIp;
      if (ipMatches) {
        state.profile = cookie;
        state.mode = cookie.mode || 'casual';
        setMapPath(cookie.mapId || 'classic');
        state.profileReady = true;
        ui.modeSelect.value = state.mode;
        ui.mapSelect.value = state.mapId;
        ui.playerNameInput.value = cookie.name;
        hideSetup();
        state.best = Number(localStorage.getItem(`td_best_${state.mode}`) || 0);
        return;
      }
      ui.playerNameInput.value = cookie.name;
      ui.modeSelect.value = cookie.mode || 'casual';
      ui.mapSelect.value = cookie.mapId || 'classic';
      showSetup('IP geaendert: Profil bitte neu binden.');
      return;
    }

    showSetup('Bitte Spielername setzen.');
    setMapPath('classic');
  }

  function getDeviceId() {
    const key = 'td_device_id';
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const created = randId();
    localStorage.setItem(key, created);
    return created;
  }

  function leaderboardCollection() {
    return state.mode === 'ranked' ? 'td_leaderboard_ranked' : 'td_leaderboard_casual';
  }

  async function nakamaLogin() {
    if (!state.profile) {
      ui.netStatus.textContent = 'Nakama: wartet auf Profil';
      return;
    }

    ui.netStatus.textContent = 'Nakama: login...';
    try {
      const username = 'td_' + getDeviceId().slice(-8);
      const auth = btoa('devkey:');
      const res = await fetch('/nakama/v2/account/authenticate/device?create=true&username=' + encodeURIComponent(username), {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + auth,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: getDeviceId() })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);

      const data = await res.json();
      state.nakamaToken = data.token || null;
      ui.netStatus.textContent = state.nakamaToken ? `Nakama: online (${state.profile.name}, ${state.mode})` : 'Nakama: kein token';
      await loadLeaderboard();
    } catch (err) {
      ui.netStatus.textContent = 'Nakama: offline (' + err.message + ')';
      renderLeaderboard();
    }
  }

  async function writeStorageObject(collection, key, value) {
    if (!state.nakamaToken) return false;
    try {
      const res = await fetch('/nakama/v2/storage', {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer ' + state.nakamaToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          objects: [{
            collection,
            key,
            value: JSON.stringify(value),
            permission_read: 2,
            permission_write: 1
          }]
        })
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function writeBestScoreNakama(bestScore) {
    if (!state.profile) return;
    if (!state.nakamaToken) {
      await nakamaLogin();
      if (!state.nakamaToken) return;
    }
    const now = new Date().toISOString();
    const collection = leaderboardCollection();
    await writeStorageObject('tower_defense', `best_score_${state.mode}`, { score: bestScore, at: now, mode: state.mode });
    const wrote = await writeStorageObject(collection, state.profile.lock, {
      name: state.profile.name,
      score: bestScore,
      mode: state.mode,
      ip: state.currentIp || '',
      at: now
    });
    if (wrote) await loadLeaderboard();
  }

  async function loadLeaderboard() {
    if (!state.nakamaToken) {
      renderLeaderboard();
      return;
    }

    try {
      const collection = leaderboardCollection();
      const res = await fetch(`/nakama/v2/storage/${collection}?limit=200`, {
        headers: { Authorization: 'Bearer ' + state.nakamaToken }
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const objects = Array.isArray(data.objects) ? data.objects : [];

      const entries = objects.map((obj) => {
        let parsed = {};
        try { parsed = JSON.parse(obj.value || '{}'); } catch (_) { parsed = {}; }
        return {
          key: obj.key || '',
          name: parsed.name || 'unknown',
          score: Number(parsed.score || 0)
        };
      });

      entries.sort((a, b) => b.score - a.score);
      state.leaderboard = entries.slice(0, 10);
      renderLeaderboard();
    } catch (_) {
      renderLeaderboard();
    }
  }

  function renderLeaderboard() {
    if (state.leaderboard.length === 0) {
      ui.leaderboardPanel.innerHTML = '<p class="muted">Noch keine Eintraege.</p>';
      return;
    }

    const myLock = state.profile ? state.profile.lock : '';
    ui.leaderboardPanel.innerHTML = `<ol class="leaderboard-list">${state.leaderboard.map((row, idx) => `
      <li class="${row.key === myLock ? 'me' : ''}"><span>${idx + 1}.</span><span>${row.name}</span><strong>${row.score}</strong></li>
    `).join('')}</ol>`;
  }

  function missionProgress(mission) {
    if (mission.type === 'wave') return state.wave;
    if (mission.type === 'abilityKills') return state.runStats.abilityKills;
    if (mission.type === 'goldEarned') return state.runStats.goldEarned;
    if (mission.type === 'tier3Built') return state.runStats.tier3Built;
    return 0;
  }

  function checkMissions() {
    let changed = false;
    for (const m of state.missions) {
      if (m.done) continue;
      if (missionProgress(m) < m.goal) continue;
      m.done = true;
      changed = true;
      if (!m.rewarded) {
        m.rewarded = true;
        state.cosmetics.shards += 1;
        localStorage.setItem('td_cosmetic_shards', String(state.cosmetics.shards));
        pushFloatingText(130, 40 + Math.random() * 40, '+1 Skin-Splitter', 'rgb(120,235,170)');
      }
    }
    if (changed) renderMissionPanel();
  }

  function cosmeticHueShift() {
    return (state.cosmetics.shards % 6) * 18;
  }

  function renderMissionPanel() {
    if (!state.profileReady || state.missions.length === 0) {
      ui.missionPanel.innerHTML = '<p class="muted">Noch keine Mission aktiv.</p>';
      return;
    }

    ui.missionPanel.innerHTML = `
      <p class="muted">Kosmetik-Splitter: ${state.cosmetics.shards}</p>
      ${state.missions.map((m) => {
        const cur = clamp(missionProgress(m), 0, m.goal);
        return `<div class="mission-item ${m.done ? 'done' : ''}">
          <strong>${m.label}</strong>
          <div class="muted">${cur}/${m.goal}${m.done ? ' | Belohnung erhalten' : ''}</div>
        </div>`;
      }).join('')}
    `;
  }

  function preloadIcons() {
    Object.keys(TOWER_TYPES).forEach((k) => {
      const img = new Image();
      img.src = TOWER_TYPES[k].icon;
      iconImages[k] = img;
    });
  }

  function hasTowerType(type) {
    return state.towers.some((t) => t.type === type);
  }

  function techStatus(typeKey) {
    const type = TOWER_TYPES[typeKey];
    if (!type) return { unlocked: false, reason: 'Unbekannt' };
    if (!type.tier || type.tier === 1) return { unlocked: true, reason: '' };
    if (type.minWave && state.wave < type.minWave) return { unlocked: false, reason: 'Wave ' + type.minWave + ' noetig' };

    if (Array.isArray(type.requiresBuilt)) {
      for (const req of type.requiresBuilt) {
        if (!hasTowerType(req)) return { unlocked: false, reason: TOWER_TYPES[req].label + ' bauen' };
      }
    }
    return { unlocked: true, reason: '' };
  }

  function ensureSelectedBuildType() {
    if (techStatus(state.selectedBuildType).unlocked) return;
    for (const key of BUILD_ORDER) {
      if (techStatus(key).unlocked) {
        state.selectedBuildType = key;
        return;
      }
    }
    state.selectedBuildType = 'rapid';
  }

  function buildingTooltip(key) {
    const t = TOWER_TYPES[key];
    return `${t.label} | Cost ${t.cost} | DMG ${t.damage || 0} | Range ${t.range || 0} | Rate ${t.fireRate || 0}`;
  }

  function createBuildingsUI() {
    ensureSelectedBuildType();
    ui.buildings.innerHTML = BUILD_ORDER.map((key, idx) => {
      const t = TOWER_TYPES[key];
      const status = techStatus(key);
      const selected = key === state.selectedBuildType;
      const classes = ['building-btn'];
      if (selected) classes.push('active');
      if (!status.unlocked) classes.push('locked');
      classes.push(state.gold >= t.cost ? 'can-afford' : 'not-afford');

      return `
        <button class="${classes.join(' ')}" data-type="${key}" title="${buildingTooltip(key)}" ${status.unlocked ? '' : 'disabled'}>
          <img src="${t.icon}" alt="${t.label}">
          <span>${t.label}<br><small>${status.unlocked ? t.cost + ' Gold' : status.reason}</small></span>
          <strong>${selected ? 'x' : (idx < 9 ? (idx + 1) : 'T' + t.tier)}</strong>
        </button>
      `;
    }).join('');

    ui.buildings.querySelectorAll('.building-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        if (!techStatus(type).unlocked) return;
        state.selectedBuildType = type;
        createBuildingsUI();
      });
    });
  }

  function getTowerById(id) {
    return state.towers.find((t) => t.id === id) || null;
  }

  function towerBase(tower) {
    return TOWER_TYPES[tower.type];
  }

  function getTowerStats(tower, override = {}) {
    const base = towerBase(tower);
    const lvl = override.level ?? tower.level;
    const dmgUp = override.damageUp ?? tower.damageUp;
    const utilUp = override.utilityUp ?? tower.utilityUp;
    const spec = override.spec ?? tower.spec;

    const levelMult = 1 + 0.25 * (lvl - 1);
    const damageMult = 1 + 0.22 * dmgUp;
    const utilityMult = 1 + 0.1 * utilUp;
    const fireRateRed = 1 - 0.08 * (lvl - 1) - 0.06 * utilUp;
    let critChance = 0.08 + dmgUp * 0.04;
    let critMult = 1.55 + (lvl - 1) * 0.08;

    let damage = (base.damage || 0) * levelMult * damageMult;
    let range = (base.range || 0) * (1 + 0.08 * (lvl - 1)) * utilityMult;
    let fireRate = Math.max(0.14, (base.fireRate || 1) * Math.max(0.45, fireRateRed));

    if (spec === 'power') {
      damage *= 1.28;
      fireRate *= 1.15;
      range *= 0.95;
      critMult += 0.25;
    }
    if (spec === 'swift') {
      damage *= 0.86;
      fireRate *= 0.72;
      range *= 1.08;
      critChance += 0.06;
    }

    damage *= state.metaDamageMult * state.runBonuses.towerDamageMult;
    range *= state.runBonuses.towerRangeMult;
    if (state.activeMutator && state.activeMutator.id === 'fog') range *= state.activeMutator.towerRangeMult || 1;

    return {
      damage,
      range,
      fireRate,
      projectileSpeed: base.projectileSpeed || 0,
      splash: (base.splash || 0) * (1 + 0.08 * utilUp),
      slow: (base.slow || 0) * utilityMult,
      slowDur: base.slowDur || 0,
      dot: (base.dot || 0) * damageMult,
      dotDur: base.dotDur || 0,
      chain: base.chain || 0,
      chainRange: (base.chainRange || 0) * utilityMult,
      burst: base.burst || 1,
      aura: (base.aura || 0) * utilityMult,
      income: Math.floor((base.income || 0) * (1 + 0.25 * (lvl - 1) + 0.35 * utilUp)),
      armorBreak: base.armorBreak || 0,
      critChance: clamp(critChance, 0, 0.45),
      critMult
    };
  }

  function levelUpCost(t) { return Math.floor(towerBase(t).cost * (0.85 + 0.72 * t.level)); }
  function damageUpCost(t) { return Math.floor(35 * (t.damageUp + 1) + towerBase(t).cost * 0.22); }
  function utilityUpCost(t) { return Math.floor(30 * (t.utilityUp + 1) + towerBase(t).cost * 0.2); }

  function cycleTargetMode(tower) {
    const currentIdx = TARGET_MODES.indexOf(tower.targetMode || 'first');
    tower.targetMode = TARGET_MODES[(currentIdx + 1) % TARGET_MODES.length];
  }

  function renderUpgradePanel() {
    const tower = getTowerById(state.selectedTowerId);
    if (!tower) {
      ui.upgradePanel.innerHTML = '<p class="muted">Kein Gebaeude ausgewaehlt.</p>';
      return;
    }

    const stats = getTowerStats(tower);
    const nextStats = getTowerStats(tower, { level: tower.level + 1 });

    const canLevel = tower.level < 4;
    const canDamage = tower.damageUp < 3;
    const canUtil = tower.utilityUp < 3;
    const supportMult = supportMultiplierAt(tower);
    const effDps = stats.fireRate > 0 ? (stats.damage * supportMult / stats.fireRate) : 0;
    const nextDps = nextStats.fireRate > 0 ? (nextStats.damage * supportMult / nextStats.fireRate) : 0;
    const modeLabel = TARGET_LABELS[tower.targetMode || 'first'] || 'First';

    ui.upgradePanel.innerHTML = `
      <div class="row">
        <strong>${towerBase(tower).label}</strong>
        <span class="muted">Level ${tower.level} | DMG ${tower.damageUp} | UTIL ${tower.utilityUp} | Pfad: ${tower.spec || 'offen'} | Target: ${modeLabel}</span>
      </div>
      <div class="row">
        <span class="muted">Jetzt: DMG ${stats.damage.toFixed(1)} | Range ${stats.range.toFixed(0)} | Rate ${stats.fireRate.toFixed(2)}s</span>
        <span class="muted">Nach Level: DMG ${nextStats.damage.toFixed(1)} | Range ${nextStats.range.toFixed(0)} | Rate ${nextStats.fireRate.toFixed(2)}s</span>
        <span class="muted">Effektiver DPS: ${effDps.toFixed(1)} -> ${nextDps.toFixed(1)} | Aura x${supportMult.toFixed(2)} | ArmorBreak ${(stats.armorBreak * 100).toFixed(0)}%</span>
        <span class="muted">Crit: ${(stats.critChance * 100).toFixed(0)}% x${stats.critMult.toFixed(2)}</span>
      </div>
      <div class="upgrade-grid">
        <button id="upLevel" ${canLevel ? '' : 'disabled'}>${canLevel ? 'Level Upgrade (' + levelUpCost(tower) + ')' : 'Level Max'}</button>
        <button id="upDamage" ${canDamage ? '' : 'disabled'}>${canDamage ? 'Damage Upgrade (' + damageUpCost(tower) + ')' : 'Damage Max'}</button>
        <button id="upUtil" ${canUtil ? '' : 'disabled'}>${canUtil ? 'Utility Upgrade (' + utilityUpCost(tower) + ')' : 'Utility Max'}</button>
        <button id="setPower" ${tower.spec ? 'disabled' : ''}>Pfad: Power</button>
        <button id="setSwift" ${tower.spec ? 'disabled' : ''}>Pfad: Swift</button>
        <button id="cycleTarget">Targeting: ${modeLabel}</button>
        <button id="sellTower" class="secondary">Verkaufen (+${Math.floor(tower.spent * 0.6)})</button>
      </div>
    `;

    const upLevel = document.getElementById('upLevel');
    const upDamage = document.getElementById('upDamage');
    const upUtil = document.getElementById('upUtil');
    const setPower = document.getElementById('setPower');
    const setSwift = document.getElementById('setSwift');
    const cycleTarget = document.getElementById('cycleTarget');
    const sell = document.getElementById('sellTower');

    if (upLevel) upLevel.addEventListener('click', () => {
      const cost = levelUpCost(tower);
      if (tower.level >= 4 || state.gold < cost) return;
      state.gold -= cost;
      tower.spent += cost;
      tower.level += 1;
      updateHud();
      renderUpgradePanel();
    });

    if (upDamage) upDamage.addEventListener('click', () => {
      const cost = damageUpCost(tower);
      if (tower.damageUp >= 3 || state.gold < cost) return;
      state.gold -= cost;
      tower.spent += cost;
      tower.damageUp += 1;
      updateHud();
      renderUpgradePanel();
    });

    if (upUtil) upUtil.addEventListener('click', () => {
      const cost = utilityUpCost(tower);
      if (tower.utilityUp >= 3 || state.gold < cost) return;
      state.gold -= cost;
      tower.spent += cost;
      tower.utilityUp += 1;
      updateHud();
      renderUpgradePanel();
    });

    if (setPower) setPower.addEventListener('click', () => {
      if (tower.spec) return;
      tower.spec = 'power';
      renderUpgradePanel();
    });

    if (setSwift) setSwift.addEventListener('click', () => {
      if (tower.spec) return;
      tower.spec = 'swift';
      renderUpgradePanel();
    });

    if (cycleTarget) cycleTarget.addEventListener('click', () => {
      cycleTargetMode(tower);
      renderUpgradePanel();
    });

    if (sell) sell.addEventListener('click', () => {
      state.gold += Math.floor(tower.spent * 0.6);
      state.towers = state.towers.filter((t) => t.id !== tower.id);
      state.selectedTowerId = null;
      updateHud();
      renderUpgradePanel();
      createBuildingsUI();
    });
  }

  function waveThemeFor(wave) {
    if (wave % 5 === 0) {
      const mix = { grunt: 0.2, tank: 0.3, shield: 0.2, splitter: 0.15 };
      if (wave >= 6) mix.flyer = 0.08;
      if (wave >= 10) mix.gunship = 0.07;
      return { id: 'boss', label: 'Boss-Ansturm', desc: 'Boss-Welle mit Elite-Support.', mix };
    }
    const base = WAVE_THEMES[(wave - 1) % WAVE_THEMES.length];
    const mix = { ...base.mix };
    if (wave >= 6) {
      mix.grunt = Math.max(0.16, (mix.grunt || 0.3) - 0.08);
      mix.flyer = 0.08;
    }
    if (wave >= 10) {
      mix.runner = Math.max(0.05, (mix.runner || 0.2) - 0.05);
      mix.gunship = 0.07;
    }
    return { ...base, mix };
  }

  function waveEnemyCount(wave) {
    if (wave < 4) return 9 + wave * 2;
    if (wave < 9) return 16 + Math.floor((wave - 4) * 2.5);
    return 28 + Math.floor((wave - 9) * 2.1);
  }

  function buildWavePreview(wave) {
    const theme = waveThemeFor(wave);
    const mutator = mutatorForWave(wave);
    const count = waveEnemyCount(wave);
    const composition = [];
    let estReward = 0;

    const entries = Object.entries(theme.mix);
    for (const [kind, ratio] of entries) {
      const c = Math.max(1, Math.floor(count * ratio));
      composition.push({ kind, count: c });
      const arch = ENEMY_ARCHETYPES[kind];
      const baseReward = 8 + Math.floor(wave * 1.4);
      const rewardMult = (mutator && mutator.rewardMult) ? mutator.rewardMult : 1;
      estReward += Math.floor(baseReward * arch.rewardMult * rewardMult) * c;
    }

    if (wave % 5 === 0) {
      composition.push({ kind: 'boss', count: wave >= 10 ? 2 : 1 });
      const rewardMult = (mutator && mutator.rewardMult) ? mutator.rewardMult : 1;
      estReward += (wave >= 10 ? 2 : 1) * Math.floor((8 + Math.floor(wave * 1.4)) * ENEMY_ARCHETYPES.boss.rewardMult * rewardMult);
    }

    let dangerKind = 'grunt';
    let dangerScore = -1;
    for (const row of composition) {
      const score = enemyThreat(row.kind) * row.count;
      if (score > dangerScore) {
        dangerScore = score;
        dangerKind = row.kind;
      }
    }

    return { wave, theme, composition, estReward, mutator, dangerKind };
  }

  function renderWavePanel() {
    const next = buildWavePreview(state.wave + 1);
    state.nextWavePreview = next;

    const choicesHtml = state.rewardChoice ? `
      <p class="muted"><strong>Zwischen-Wave-Bonus (waehle 1):</strong></p>
      <div class="upgrade-grid">
        ${state.rewardChoice.map((c) => `<button class="choice-btn" data-choice="${c.id}">${c.label}<br><small>${c.desc}</small></button>`).join('')}
      </div>
    ` : '';

    ui.wavePanel.innerHTML = `
      <p class="muted">Wave ${next.wave}: <strong>${next.theme.label}</strong></p>
      <p class="muted">${next.theme.desc}</p>
      <ul class="wave-list">
        ${next.composition.map((x) => {
          const arch = ENEMY_ARCHETYPES[x.kind] || ENEMY_ARCHETYPES.grunt;
          const notes = [];
          if ((arch.armor || 0) > 0) notes.push('Armor');
          if ((arch.slowResist || 0) > 0) notes.push('SlowResist');
          if (arch.speedMult > 1.2) notes.push('Fast');
          if (arch.flying) notes.push('Flying');
          if (arch.rocketRate) notes.push('Rockets');
          return `<li><span>${x.kind} ${notes.length ? '(' + notes.join(',') + ')' : ''}</span><strong>x${x.count}</strong></li>`;
        }).join('')}
      </ul>
      <p class="muted">Gefaehrlichster Typ: <strong>${next.dangerKind}</strong></p>
      ${next.mutator ? `<p class="mutator-line">Mutator: ${next.mutator.label} - ${next.mutator.desc}</p>` : ''}
      <p class="muted">Erwartete Belohnung: ~${next.estReward} Gold</p>
      ${choicesHtml}
    `;

    ui.wavePanel.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyRewardChoice(btn.dataset.choice || '');
      });
    });
  }

  function applyRewardChoice(choiceId) {
    if (!state.rewardChoice) return;
    if (!state.rewardChoice.some((c) => c.id === choiceId)) return;

    if (choiceId === 'dmg_boost') state.runBonuses.towerDamageMult *= 1.08;
    if (choiceId === 'range_boost') state.runBonuses.towerRangeMult *= 1.08;
    if (choiceId === 'cash') state.gold += 140;
    if (choiceId === 'core') {
      state.maxEnergy += 20;
      state.energy = Math.min(state.maxEnergy, state.energy + 20);
    }
    if (choiceId === 'cooldown') {
      state.abilities.meteor.cooldown = Math.max(12, state.abilities.meteor.cooldown - 4);
      state.abilities.blizzard.cooldown = Math.max(18, state.abilities.blizzard.cooldown - 4);
    }
    if (choiceId === 'hp') state.baseHp += 4;

    state.rewardChoice = null;
    state.pendingWaveStart = false;
    updateHud();
    renderWavePanel();
    renderUpgradePanel();
  }

  function applyModeBonuses() {
    state.metaDamageMult = 1;
    if (state.mode !== 'casual') return;

    state.gold += state.meta.goldLvl * 25;
    state.baseHp += state.meta.hpLvl * 2;
    state.metaDamageMult = 1 + state.meta.dmgLvl * 0.06;
  }

  function resetGame() {
    setMapPath(state.mapId || 'classic');
    state.enemies = [];
    state.towers = [];
    state.projectiles = [];
    state.floatingTexts = [];
    state.selectedTowerId = null;
    state.wave = 0;
    state.score = 0;
    state.gold = 180;
    state.baseHp = 20;
    state.energy = 0;
    state.maxEnergy = 100;
    state.spawnQueue = [];
    state.spawnTimer = 0;
    state.autoWaveDelay = 0;
    state.rewardChoice = null;
    state.rewardChoiceWave = 0;
    state.pendingWaveStart = false;
    state.activeMutator = null;
    state.paused = false;
    state.speedIndex = 0;
    state.pendingMeteors = [];
    state.meteorEffects = [];
    state.strikeEffects = [];
    state.blizzardUntil = 0;
    state.blizzardPulse = 0;
    state.runBonuses = { towerDamageMult: 1, towerRangeMult: 1, goldMult: 1 };
    state.runStats = { goldEarned: 0, abilityKills: 0, tier3Built: 0 };
    state.bossWarning = { text: '', until: 0 };
    state.gameOver = false;
    ui.overlay.classList.add('hidden');
    assignMissions();

    applyModeBonuses();
    updateControlButtons();
    updateHud();
    renderUpgradePanel();
    createBuildingsUI();
    renderWavePanel();
    renderMissionPanel();
  }

  function queueEnemy(kind, wave, difficultyOffset) {
    const arch = ENEMY_ARCHETYPES[kind] || ENEMY_ARCHETYPES.grunt;
    const mut = state.activeMutator;

    const baseHp = 28 + wave * 10 + Math.pow(wave, 1.25) * 2;
    const baseSpeed = 56 + wave * 1.8 + Math.pow(wave, 0.9) * 1.3;
    const baseReward = 8 + Math.floor(wave * 1.4 + Math.pow(wave, 0.7));
    const baseDamage = 1 + Math.floor(wave / 5);

    const hp = Math.floor(baseHp * arch.hpMult * (1 + difficultyOffset * 0.02) * (mut?.hpMult || 1));
    const rewardBase = Math.floor(baseReward * arch.rewardMult * (mut?.rewardMult || 1) * state.runBonuses.goldMult);
    state.spawnQueue.push({
      kind,
      hp,
      maxHp: hp,
      speed: baseSpeed * arch.speedMult * (1 + difficultyOffset * 0.003) * (mut?.speedMult || 1),
      reward: rewardBase,
      damage: Math.max(1, Math.floor(baseDamage * arch.damageMult)),
      size: arch.size,
      color: arch.color,
      armor: (arch.armor || 0) + (mut?.armorAdd || 0),
      splitCount: arch.splitCount || 0,
      boss: Boolean(arch.boss),
      flying: Boolean(arch.flying),
      bombRate: arch.bombRate || 0,
      rocketRate: arch.rocketRate || 0,
      slowResist: arch.slowResist || 0,
      dotResist: arch.dotResist || 0
    });
  }

  function buildWaveQueue(wave) {
    const preview = buildWavePreview(wave);
    let idx = 0;
    for (const line of preview.composition) {
      for (let i = 0; i < line.count; i += 1) {
        queueEnemy(line.kind, wave, idx);
        idx += 1;
      }
    }
  }

  function startWave() {
    if (!state.profileReady || state.gameOver || state.spawnQueue.length > 0 || state.pendingWaveStart) return;
    state.wave += 1;
    state.activeMutator = mutatorForWave(state.wave);
    buildWaveQueue(state.wave);
    state.spawnTimer = 0;
    if (state.activeMutator) {
      state.bossWarning = { text: `Mutator aktiv: ${state.activeMutator.label}`, until: nowSec() + 3.5 };
    }
    sfx('wave');
    updateHud();
    createBuildingsUI();
    renderWavePanel();
    checkMissions();
    renderMissionPanel();
  }

  function spawnEnemy(config, parent = null) {
    if (config.boss) {
      state.bossWarning = { text: `Boss-Welle! ${config.kind.toUpperCase()} erscheint!`, until: nowSec() + 3.8 };
    }

    state.enemies.push({
      id: 'e' + Math.random().toString(36).slice(2),
      kind: config.kind,
      x: parent ? parent.x : PATH[0].x,
      y: parent ? parent.y : PATH[0].y,
      segment: parent ? parent.segment : 0,
      hp: config.hp,
      maxHp: config.maxHp,
      speed: config.speed,
      reward: config.reward,
      damage: config.damage,
      size: config.size,
      color: config.color,
      armor: config.armor,
      splitCount: config.splitCount,
      boss: config.boss,
      flying: config.flying,
      bombRate: config.bombRate,
      rocketRate: config.rocketRate,
      orbitPhase: Math.random() * Math.PI * 2,
      orbitRadius: config.flying ? randRange(18, 36) : 0,
      bombTimer: (config.bombRate || 0) > 0 ? randRange(1.5, config.bombRate) : 999,
      rocketTimer: (config.rocketRate || 0) > 0 ? randRange(2.2, config.rocketRate) : 999,
      slowResist: config.slowResist,
      dotResist: config.dotResist,
      armorBrokenUntil: 0,
      alive: true,
      slowFactor: 1,
      slowUntil: 0,
      dotDps: 0,
      dotUntil: 0
    });
  }

  function dist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.hypot(dx, dy);
  }

  function pointSegmentDistance(p, a, b) {
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const wx = p.x - a.x;
    const wy = p.y - a.y;
    const c1 = vx * wx + vy * wy;
    if (c1 <= 0) return dist(p, a);
    const c2 = vx * vx + vy * vy;
    if (c2 <= c1) return dist(p, b);
    const t = c1 / c2;
    return dist(p, { x: a.x + t * vx, y: a.y + t * vy });
  }

  function validTowerPosition(pos) {
    if (pos.x < 36 || pos.x > canvas.width - 36 || pos.y < 36 || pos.y > canvas.height - 36) return false;
    for (const tower of state.towers) if (dist(pos, tower) < 36) return false;
    for (let i = 0; i < PATH.length - 1; i += 1) {
      if (pointSegmentDistance(pos, PATH[i], PATH[i + 1]) < 32) return false;
    }
    return true;
  }

  function placeTower(x, y) {
    if (!state.profileReady || state.gameOver) return;

    const type = TOWER_TYPES[state.selectedBuildType];
    const unlock = techStatus(state.selectedBuildType);
    if (!type || !unlock.unlocked || state.gold < type.cost) return;

    const snapped = { x: Math.round(x / 20) * 20, y: Math.round(y / 20) * 20 };
    if (!validTowerPosition(snapped)) return;

    state.gold -= type.cost;
    const tower = {
      id: 't' + Math.random().toString(36).slice(2),
      x: snapped.x,
      y: snapped.y,
      type: state.selectedBuildType,
      cooldown: 0,
      incomeTick: 0,
      level: 1,
      damageUp: 0,
      utilityUp: 0,
      targetMode: 'first',
      spec: null,
      spent: type.cost,
      disabledUntil: 0
    };

    state.towers.push(tower);
    if (type.tier === 3) state.runStats.tier3Built += 1;
    state.selectedTowerId = tower.id;
    updateHud();
    renderUpgradePanel();
    createBuildingsUI();
    checkMissions();
    renderMissionPanel();
  }

  function towerAt(x, y) {
    for (const tower of state.towers) {
      if (dist({ x, y }, tower) <= towerPickRadius()) return tower;
    }
    return null;
  }

  function pushFloatingText(x, y, text, color) {
    state.floatingTexts.push({ x, y, text, color, ttl: 0.8 });
  }

  function spawnSplitMinis(enemy) {
    if (enemy.splitCount <= 0) return;
    for (let i = 0; i < enemy.splitCount; i += 1) {
      const miniHp = Math.max(12, Math.floor(enemy.maxHp * 0.33));
      spawnEnemy({
        kind: 'mini', hp: miniHp, maxHp: miniHp,
        speed: enemy.speed * 1.25,
        reward: Math.max(2, Math.floor(enemy.reward * 0.4)),
        damage: Math.max(1, Math.floor(enemy.damage * 0.7)),
        size: ENEMY_ARCHETYPES.mini.size,
        color: ENEMY_ARCHETYPES.mini.color,
        armor: 0, splitCount: 0, boss: false, slowResist: 0, dotResist: 0
      }, enemy);
    }
  }

  function gainEnergy(amount) {
    const energyMult = state.activeMutator && state.activeMutator.id === 'drain'
      ? state.activeMutator.energyGainMult || 1
      : 1;
    state.energy = Math.min(state.maxEnergy, state.energy + amount * energyMult);
  }

  function killEnemy(enemy, source = 'tower') {
    if (!enemy.alive) return;
    enemy.alive = false;
    state.gold += enemy.reward;
    state.runStats.goldEarned += enemy.reward;
    state.score += enemy.boss ? 180 : 10;
    gainEnergy(enemy.boss ? 18 : 3);
    if (source === 'ability') state.runStats.abilityKills += 1;
    pushFloatingText(enemy.x, enemy.y, '+' + enemy.reward + 'g', '#facc15');
    if (Math.random() < 0.35) sfx('kill');
    spawnSplitMinis(enemy);
    checkMissions();
    renderMissionPanel();
  }

  function hitEnemy(enemy, amount, meta, tickSec) {
    if (!enemy.alive) return;

    const armorBroken = enemy.armorBrokenUntil > tickSec;
    const effectiveArmor = Math.max(0, (enemy.armor || 0) - (armorBroken ? 0.2 : 0));
    const dmg = amount * (1 - effectiveArmor);
    enemy.hp -= dmg;

    const dmgText = (meta.isCrit ? 'CRIT ' : '') + '-' + Math.round(dmg);
    pushFloatingText(enemy.x + randRange(-8, 8), enemy.y - 6, dmgText, meta.isCrit ? '#facc15' : '#f8fafc');
    if (meta.isCrit) sfx('crit');
    else if (Math.random() < 0.2) sfx('hit');

    if (meta.slow && meta.slowDur) {
      const resistedSlow = 1 - (1 - meta.slow) * (1 - enemy.slowResist);
      enemy.slowFactor = Math.min(enemy.slowFactor, resistedSlow);
      enemy.slowUntil = Math.max(enemy.slowUntil, tickSec + meta.slowDur);
    }

    if (meta.dot && meta.dotDur) {
      const resistedDot = meta.dot * (1 - enemy.dotResist);
      enemy.dotDps = Math.max(enemy.dotDps, resistedDot);
      enemy.dotUntil = Math.max(enemy.dotUntil, tickSec + meta.dotDur);
    }

    if (meta.armorBreak) {
      enemy.armorBrokenUntil = Math.max(enemy.armorBrokenUntil, tickSec + 2.0);
    }

    if (enemy.hp <= 0) {
      killEnemy(enemy, meta.source || 'tower');
      return;
    }

    if (meta.splash > 0) {
      for (const other of state.enemies) {
        if (!other.alive || other.id === enemy.id) continue;
        if (dist(enemy, other) <= meta.splash) {
          const splash = dmg * 0.5 * (1 - (other.armor || 0));
          other.hp -= splash;
          pushFloatingText(other.x + randRange(-7, 7), other.y - 3, '-' + Math.round(splash), '#fb7185');
          if (other.hp <= 0) killEnemy(other, meta.source || 'tower');
        }
      }
    }
  }

  function towerStrikeDamage(tower, disableSec) {
    tower.disabledUntil = Math.max(tower.disabledUntil || 0, nowSec() + disableSec);
    pushFloatingText(tower.x, tower.y - 14, 'DISABLED', '#fca5a5');
  }

  function executeBombStrike(enemy) {
    const livingTowers = state.towers;
    if (livingTowers.length === 0) {
      state.baseHp -= 1;
      pushFloatingText(PATH[PATH.length - 1].x - 28, PATH[PATH.length - 1].y - 30, '-1 HP (Bombe)', '#fb923c');
      if (state.baseHp <= 0) endGame();
      sfx('bomb');
      return;
    }
    const target = livingTowers[Math.floor(Math.random() * livingTowers.length)];
    towerStrikeDamage(target, 2.1);
    state.strikeEffects.push({ x: target.x, y: target.y, r: 30, ttl: 0.35, color: 'rgba(251,146,60,0.45)' });
    sfx('bomb');
  }

  function executeRocketStrike(enemy) {
    if (state.towers.length > 0) {
      const sorted = [...state.towers].sort((a, b) => dist(enemy, a) - dist(enemy, b));
      const target = sorted[0];
      towerStrikeDamage(target, 3.8);
      state.strikeEffects.push({ x: target.x, y: target.y, r: 38, ttl: 0.45, color: 'rgba(251,113,133,0.48)' });
    } else {
      state.baseHp -= 1;
      pushFloatingText(PATH[PATH.length - 1].x - 26, PATH[PATH.length - 1].y - 44, '-1 HP (Rakete)', '#fb7185');
      if (state.baseHp <= 0) endGame();
    }
    sfx('rocket');
  }

  function updateFlyingEnemy(enemy, dt, tickSec) {
    enemy.bombTimer -= dt;
    enemy.rocketTimer -= dt;

    if (enemy.bombRate > 0 && enemy.bombTimer <= 0) {
      enemy.bombTimer = enemy.bombRate;
      executeBombStrike(enemy);
    }
    if (enemy.rocketRate > 0 && enemy.rocketTimer <= 0) {
      enemy.rocketTimer = enemy.rocketRate;
      executeRocketStrike(enemy);
    }

    let remaining = enemy.speed * enemy.slowFactor * dt;
    while (remaining > 0 && enemy.segment < PATH.length - 1) {
      const from = PATH[enemy.segment];
      const to = PATH[enemy.segment + 1];
      const segLen = dist(from, to);
      const segDx = (to.x - from.x) / segLen;
      const segDy = (to.y - from.y) / segLen;
      const toEnd = dist(enemy, to);

      if (remaining < toEnd) {
        enemy.x += segDx * remaining;
        enemy.y += segDy * remaining;
        remaining = 0;
      } else {
        enemy.x = to.x;
        enemy.y = to.y;
        enemy.segment += 1;
        remaining -= toEnd;
      }
    }

    enemy.orbitPhase += dt * 3.2;
    enemy.x += Math.cos(enemy.orbitPhase) * enemy.orbitRadius * dt * 2.1;
    enemy.y += Math.sin(enemy.orbitPhase) * enemy.orbitRadius * dt * 2.1;
  }

  function updateEnemy(enemy, dt, tickSec) {
    if (enemy.dotUntil > tickSec) {
      enemy.hp -= enemy.dotDps * dt;
      if (enemy.hp <= 0) {
        killEnemy(enemy, 'tower');
        return;
      }
    }

    if (enemy.slowUntil <= tickSec) enemy.slowFactor = 1;

    if (enemy.flying) {
      updateFlyingEnemy(enemy, dt, tickSec);
      if (enemy.segment >= PATH.length - 1) {
        enemy.alive = false;
        state.baseHp -= enemy.damage;
        pushFloatingText(PATH[PATH.length - 1].x - 35, PATH[PATH.length - 1].y - 25, '-' + enemy.damage + ' HP', '#fb7185');
        if (state.baseHp <= 0) endGame();
      }
      return;
    }

    const blizzardSlow = state.blizzardUntil > tickSec ? 0.45 : 1;
    let remaining = enemy.speed * enemy.slowFactor * blizzardSlow * dt;

    while (remaining > 0 && enemy.segment < PATH.length - 1) {
      const from = PATH[enemy.segment];
      const to = PATH[enemy.segment + 1];
      const segLen = dist(from, to);
      const segDx = (to.x - from.x) / segLen;
      const segDy = (to.y - from.y) / segLen;
      const toEnd = dist(enemy, to);

      if (remaining < toEnd) {
        enemy.x += segDx * remaining;
        enemy.y += segDy * remaining;
        remaining = 0;
      } else {
        enemy.x = to.x;
        enemy.y = to.y;
        enemy.segment += 1;
        remaining -= toEnd;
      }
    }

    if (enemy.segment >= PATH.length - 1) {
      enemy.alive = false;
      state.baseHp -= enemy.damage;
      pushFloatingText(PATH[PATH.length - 1].x - 35, PATH[PATH.length - 1].y - 25, '-' + enemy.damage + ' HP', '#fb7185');
      if (state.baseHp <= 0) endGame();
    }
  }

  function findTarget(tower, range) {
    let best = null;
    let bestMetric = tower.targetMode === 'last' ? Number.POSITIVE_INFINITY : -1;
    let bestProgress = -1;
    for (const enemy of state.enemies) {
      if (!enemy.alive) continue;
      if (dist(tower, enemy) > range) continue;
      const toNext = dist(PATH[enemy.segment + 1] || enemy, enemy);
      const progress = enemy.segment * 10000 + (10000 - toNext);
      let metric = progress;
      if (tower.targetMode === 'strong') metric = enemy.hp;
      if (tower.targetMode === 'fast') metric = enemy.speed;

      if (tower.targetMode === 'last') {
        if (progress < bestMetric) {
          best = enemy;
          bestMetric = progress;
        }
        continue;
      }

      if (metric > bestMetric || (metric === bestMetric && progress > bestProgress)) {
        best = enemy;
        bestMetric = metric;
        bestProgress = progress;
      }
    }
    return best;
  }

  function supportMultiplierAt(tower) {
    let mult = 1;
    for (const other of state.towers) {
      if (other.id === tower.id || other.type !== 'support') continue;
      const stats = getTowerStats(other);
      if (dist(tower, other) <= stats.range) mult += stats.aura;
    }
    return mult;
  }

  function fireTowerProjectile(tower, target, stats) {
    const shots = stats.burst || 1;
    for (let i = 0; i < shots; i += 1) {
      const isCrit = Math.random() < stats.critChance;
      state.projectiles.push({
        x: tower.x,
        y: tower.y,
        target,
        damage: isCrit ? stats.damage * stats.critMult : stats.damage,
        isCrit,
        speed: stats.projectileSpeed,
        color: towerBase(tower).color,
        splash: stats.splash,
        slow: stats.slow,
        slowDur: stats.slowDur,
        dot: stats.dot,
        dotDur: stats.dotDur,
        armorBreak: stats.armorBreak,
        delay: i * 0.06,
        alive: true
      });
    }
    if (Math.random() < 0.4) sfx('shoot');
  }

  function fireTesla(target, stats, tickSec) {
    const hits = [target];
    for (const enemy of state.enemies) {
      if (!enemy.alive || enemy.id === target.id) continue;
      if (dist(target, enemy) <= stats.chainRange && hits.length < stats.chain) hits.push(enemy);
    }
    for (const enemy of hits) {
      const isCrit = Math.random() < stats.critChance;
      hitEnemy(enemy, isCrit ? stats.damage * stats.critMult : stats.damage, {
        splash: 0, slow: 0, slowDur: 0, dot: 0, dotDur: 0, armorBreak: 0, source: 'tower', isCrit
      }, tickSec);
    }
    if (Math.random() < 0.45) sfx('shoot');
  }

  function updateTowers(dt, tickSec) {
    for (const tower of state.towers) {
      if ((tower.disabledUntil || 0) > tickSec) continue;
      const stats = getTowerStats(tower);

      if (tower.type === 'income') {
        tower.incomeTick += dt;
        if (tower.incomeTick >= 1.1) {
          tower.incomeTick = 0;
          state.gold += stats.income;
          pushFloatingText(tower.x, tower.y - 18, '+' + stats.income, '#fde047');
        }
        continue;
      }

      if (tower.type === 'support') continue;

      tower.cooldown -= dt;
      if (tower.cooldown > 0) continue;

      const target = findTarget(tower, stats.range);
      if (!target) continue;

      stats.damage *= supportMultiplierAt(tower);
      tower.cooldown = stats.fireRate;

      if (tower.type === 'tesla') fireTesla(target, stats, tickSec);
      else fireTowerProjectile(tower, target, stats);
    }
  }

  function updateProjectiles(dt, tickSec) {
    for (const p of state.projectiles) {
      if (!p.alive) continue;
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      if (!p.target || !p.target.alive) {
        p.alive = false;
        continue;
      }

      const dx = p.target.x - p.x;
      const dy = p.target.y - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (d <= step || d < 8) {
        hitEnemy(p.target, p.damage, {
          splash: p.splash || 0,
          slow: p.slow || 0,
          slowDur: p.slowDur || 0,
          dot: p.dot || 0,
          dotDur: p.dotDur || 0,
          armorBreak: p.armorBreak || 0,
          source: 'tower',
          isCrit: p.isCrit
        }, tickSec);
        p.alive = false;
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
      }
    }

    state.projectiles = state.projectiles.filter((p) => p.alive);
  }

  function randomPointOnPath() {
    const i = Math.floor(randRange(0, PATH.length - 1));
    const a = PATH[i];
    const b = PATH[i + 1];
    const t = Math.random();
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  function queueMeteorSwarm() {
    if (!state.profileReady || state.gameOver) return;
    const t = nowSec();
    const a = state.abilities.meteor;
    if (t - a.lastUsed < a.cooldown || state.energy < a.energyCost) return;

    state.energy -= a.energyCost;
    a.lastUsed = t;
    for (let i = 0; i < 12; i += 1) state.pendingMeteors.push({ delay: i * 0.15 });
    sfx('ability');
  }

  function castBlizzard() {
    if (!state.profileReady || state.gameOver) return;
    const t = nowSec();
    const a = state.abilities.blizzard;
    if (t - a.lastUsed < a.cooldown || state.energy < a.energyCost) return;

    state.energy -= a.energyCost;
    a.lastUsed = t;
    state.blizzardUntil = t + 8;
    state.blizzardPulse = 0;
    sfx('ability');
  }

  function executeMeteorStrike(tickSec) {
    let center;
    if (state.enemies.length > 0 && Math.random() < 0.8) {
      const target = state.enemies[Math.floor(Math.random() * state.enemies.length)];
      center = { x: target.x + randRange(-40, 40), y: target.y + randRange(-40, 40) };
    } else center = randomPointOnPath();

    const radius = 74;
    const damage = 95;
    state.meteorEffects.push({ x: center.x, y: center.y, r: radius, ttl: 0.45 });

    for (const enemy of state.enemies) {
      if (!enemy.alive) continue;
      if (dist(center, enemy) <= radius) {
        hitEnemy(enemy, damage, { splash: 0, slow: 0, slowDur: 0, dot: 0, dotDur: 0, armorBreak: 0.08, source: 'ability' }, tickSec);
      }
    }
  }

  function updateAbilities(dt, tickSec) {
    for (const pending of state.pendingMeteors) pending.delay -= dt;
    const ready = state.pendingMeteors.filter((m) => m.delay <= 0);
    state.pendingMeteors = state.pendingMeteors.filter((m) => m.delay > 0);
    for (const _m of ready) executeMeteorStrike(tickSec);

    for (const fx of state.meteorEffects) {
      fx.ttl -= dt;
      fx.r += 28 * dt;
    }
    state.meteorEffects = state.meteorEffects.filter((fx) => fx.ttl > 0);

    if (state.blizzardUntil > tickSec) {
      state.blizzardPulse += dt;
      if (state.blizzardPulse >= 0.45) {
        state.blizzardPulse = 0;
        for (const enemy of state.enemies) {
          if (!enemy.alive) continue;
          hitEnemy(enemy, 7, { splash: 0, slow: 0.5, slowDur: 0.6, dot: 0, dotDur: 0, armorBreak: 0, source: 'ability' }, tickSec);
        }
      }
    }

    for (const fx of state.strikeEffects) {
      fx.ttl -= dt;
      fx.r += 30 * dt;
    }
    state.strikeEffects = state.strikeEffects.filter((fx) => fx.ttl > 0);
  }

  function updateAbilityButtons(tickSec) {
    const m = state.abilities.meteor;
    const b = state.abilities.blizzard;

    const mRemain = Math.max(0, Math.ceil(m.cooldown - (tickSec - m.lastUsed)));
    const bRemain = Math.max(0, Math.ceil(b.cooldown - (tickSec - b.lastUsed)));

    const mReady = state.profileReady && mRemain <= 0 && state.energy >= m.energyCost;
    const bReady = state.profileReady && bRemain <= 0 && state.energy >= b.energyCost;

    ui.meteorBtn.textContent = mReady ? `Meteoriten-Schwarm (${m.energyCost}E)` : `Meteoriten-Schwarm ${mRemain > 0 ? '(' + mRemain + 's)' : '(Energie)'}`;
    ui.blizzardBtn.textContent = bReady ? `Blizzard (${b.energyCost}E)` : `Blizzard ${bRemain > 0 ? '(' + bRemain + 's)' : '(Energie)'}`;

    ui.meteorBtn.disabled = !mReady;
    ui.blizzardBtn.disabled = !bReady;
    ui.meteorBtn.classList.toggle('ready', mReady);
    ui.blizzardBtn.classList.toggle('ready', bReady);
  }

  function currentGameSpeed() {
    return state.speedOptions[state.speedIndex] || 1;
  }

  function updateControlButtons() {
    const speed = currentGameSpeed();
    if (ui.pauseBtn) {
      ui.pauseBtn.textContent = state.paused ? 'Weiter' : 'Pause';
      ui.pauseBtn.classList.toggle('toggle-off', state.paused);
      ui.pauseBtn.classList.toggle('toggle-on', !state.paused);
    }
    if (ui.speedBtn) ui.speedBtn.textContent = `Speed ${speed}x`;
    if (ui.autoWaveBtn) {
      ui.autoWaveBtn.textContent = `Auto-Wave: ${state.autoWaveEnabled ? 'An' : 'Aus'}`;
      ui.autoWaveBtn.classList.toggle('toggle-on', state.autoWaveEnabled);
      ui.autoWaveBtn.classList.toggle('toggle-off', !state.autoWaveEnabled);
    }
    if (ui.mapBtn) ui.mapBtn.textContent = `Map: ${(MAPS[state.mapId] || MAPS.classic).label}`;
    if (ui.soundBtn) {
      ui.soundBtn.textContent = `Sound: ${state.soundEnabled ? 'An' : 'Aus'}`;
      ui.soundBtn.classList.toggle('toggle-on', state.soundEnabled);
      ui.soundBtn.classList.toggle('toggle-off', !state.soundEnabled);
    }
  }

  function togglePause() {
    if (!state.profileReady || state.gameOver) return;
    state.paused = !state.paused;
    updateControlButtons();
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % state.speedOptions.length;
    updateControlButtons();
  }

  function toggleAutoWave() {
    state.autoWaveEnabled = !state.autoWaveEnabled;
    updateControlButtons();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('td_sound_enabled', state.soundEnabled ? '1' : '0');
    if (state.soundEnabled) ensureAudio();
    updateControlButtons();
  }

  function cycleMap() {
    const keys = Object.keys(MAPS);
    const idx = Math.max(0, keys.indexOf(state.mapId));
    const next = keys[(idx + 1) % keys.length];
    setMapPath(next);
    if (state.profile) {
      state.profile.mapId = next;
      setCookie(PROFILE_COOKIE, encodeProfileCookie(state.profile), 60 * 60 * 24 * 365);
    }
    resetGame();
  }

  function updateSpawning(dt) {
    if (state.spawnQueue.length === 0) return;
    state.spawnTimer -= dt;
    if (state.spawnTimer > 0) return;
    spawnEnemy(state.spawnQueue.shift(), null);
    state.spawnTimer = 0.55;
  }

  function checkWaveEnd(dt) {
    if (state.gameOver) return;
    if (state.spawnQueue.length === 0 && state.enemies.length === 0) {
      state.autoWaveDelay += dt;
      if (state.wave > 0 && !state.rewardChoice && state.wave % 3 === 0 && state.rewardChoiceWave !== state.wave) {
        state.rewardChoice = pickRewardChoices(state.wave);
        state.rewardChoiceWave = state.wave;
        state.pendingWaveStart = true;
        renderWavePanel();
      }
      if (!state.autoWaveEnabled || state.pendingWaveStart) return;
      if (state.wave > 0 && state.autoWaveDelay > 2.2) {
        state.score += 22 + state.wave * 5;
        gainEnergy(10);
        startWave();
        state.autoWaveDelay = 0;
      }
    } else state.autoWaveDelay = 0;
  }

  function endGame() {
    state.gameOver = true;
    const runScore = state.score;

    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem(`td_best_${state.mode}`, String(state.best));
    }
    const leaderboardScore = Math.max(state.best, runScore);
    writeBestScoreNakama(leaderboardScore);

    const earnedMeta = Math.floor(state.score / 220);
    if (earnedMeta > 0) {
      state.meta.points += earnedMeta;
      saveMeta();
    }

    ui.overlayText.textContent = `Wave ${state.wave} | Score ${state.score} | Meta +${earnedMeta}`;
    ui.overlay.classList.remove('hidden');
    sfx('gameover');
    updateHud();
  }

  function updateBossWarning() {
    if (state.bossWarning.until > nowSec()) {
      ui.bossWarning.textContent = state.bossWarning.text;
      ui.bossWarning.classList.remove('hidden');
    } else {
      ui.bossWarning.classList.add('hidden');
    }
  }

  function update(dt) {
    const tickSec = nowSec();
    updateBossWarning();
    updateAbilityButtons(tickSec);
    if (!state.profileReady || state.gameOver) return;
    if (state.paused) return;

    updateSpawning(dt);
    for (const enemy of state.enemies) if (enemy.alive) updateEnemy(enemy, dt, tickSec);

    updateTowers(dt, tickSec);
    updateProjectiles(dt, tickSec);
    updateAbilities(dt, tickSec);

    for (const ft of state.floatingTexts) {
      ft.ttl -= dt;
      ft.y -= 24 * dt;
    }
    state.floatingTexts = state.floatingTexts.filter((f) => f.ttl > 0);

    state.enemies = state.enemies.filter((e) => e.alive);
    checkWaveEnd(dt);
    checkMissions();
    updateHud();
    state.uiRefreshTimer += dt;
    if (state.uiRefreshTimer >= 0.35) {
      state.uiRefreshTimer = 0;
      createBuildingsUI();
    }
  }

  function drawPath() {
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5e1f2b';
    ctx.beginPath();
    ctx.moveTo(PATH[0].x, PATH[0].y);
    for (let i = 1; i < PATH.length; i += 1) ctx.lineTo(PATH[i].x, PATH[i].y);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(PATH[0].x, PATH[0].y);
    for (let i = 1; i < PATH.length; i += 1) ctx.lineTo(PATH[i].x, PATH[i].y);
    ctx.stroke();
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function drawPolygon(x, y, radius, sides) {
    ctx.beginPath();
    for (let i = 0; i < sides; i += 1) {
      const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawTower(tower) {
    const base = towerBase(tower);
    const img = iconImages[tower.type];

    const coreR = 11 + tower.level * 1.2;
    const ringR = coreR + 3 + tower.utilityUp;

    ctx.fillStyle = '#0b1d2f';
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, ringR + 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = tower.spec === 'power' ? '#fb7185' : (tower.spec === 'swift' ? '#67e8f9' : base.color);
    ctx.lineWidth = 2 + tower.level * 0.25;
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, ringR, 0, Math.PI * 2);
    ctx.stroke();

    if (tower.level >= 3) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, ringR + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.cosmetics.shards > 0) {
      ctx.strokeStyle = `hsla(${(195 + cosmeticHueShift()) % 360}, 85%, 68%, 0.55)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, ringR + 7 + (tower.level * 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }

    if ((tower.disabledUntil || 0) > nowSec()) {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tower.x - 8, tower.y - 8);
      ctx.lineTo(tower.x + 8, tower.y + 8);
      ctx.moveTo(tower.x + 8, tower.y - 8);
      ctx.lineTo(tower.x - 8, tower.y + 8);
      ctx.stroke();
    }

    if (img && img.complete) {
      const size = 20 + tower.level * 2;
      ctx.drawImage(img, tower.x - size / 2, tower.y - size / 2, size, size);
    } else {
      ctx.fillStyle = base.color;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, coreR, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < tower.damageUp; i += 1) {
      const ang = -Math.PI / 2 + i * 0.85;
      const px = tower.x + Math.cos(ang) * (ringR + 6);
      const py = tower.y + Math.sin(ang) * (ringR + 6);
      ctx.fillStyle = '#fb7185';
      drawPolygon(px, py, 3.6, 3);
      ctx.fill();
    }

    for (let i = 0; i < tower.utilityUp; i += 1) {
      const ang = Math.PI / 2 + i * 0.9;
      const px = tower.x + Math.cos(ang) * (ringR + 6);
      const py = tower.y + Math.sin(ang) * (ringR + 6);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
    }

    if (tower.id === state.selectedTowerId) {
      const stats = getTowerStats(tower);
      if (stats.range > 0) {
        ctx.strokeStyle = 'rgba(90, 180, 255, 0.26)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, stats.range, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawEnemy(enemy, tickSec) {
    ctx.fillStyle = enemy.slowFactor < 1 ? '#67e8f9' : enemy.color;

    if (enemy.flying) {
      drawPolygon(enemy.x, enemy.y, enemy.size, 3);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(enemy.x - enemy.size - 3, enemy.y);
      ctx.lineTo(enemy.x + enemy.size + 3, enemy.y);
      ctx.stroke();
    } else if (enemy.boss) {
      drawPolygon(enemy.x, enemy.y, enemy.size, 6);
      ctx.fill();
      ctx.strokeStyle = '#fee2e2';
      ctx.lineWidth = 2;
      drawPolygon(enemy.x, enemy.y, enemy.size + 3, 6);
      ctx.stroke();

      const pulse = 10 + Math.sin(tickSec * 6) * 4;
      ctx.strokeStyle = 'rgba(244,63,94,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.size + pulse, 0, Math.PI * 2);
      ctx.stroke();
    } else if (enemy.kind === 'runner' || enemy.kind === 'mini') {
      drawPolygon(enemy.x, enemy.y, enemy.size, 4);
      ctx.fill();
    } else if (enemy.kind === 'tank') {
      ctx.fillRect(enemy.x - enemy.size, enemy.y - enemy.size, enemy.size * 2, enemy.size * 2);
    } else {
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
      ctx.fill();
    }

    if (enemy.kind === 'shield') {
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.size + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    const w = enemy.boss ? 48 : 24;
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(enemy.x - w / 2, enemy.y - enemy.size - 11, w, 4);
    ctx.fillStyle = enemy.boss ? '#ef4444' : '#22c55e';
    ctx.fillRect(enemy.x - w / 2, enemy.y - enemy.size - 11, w * hpRatio, 4);

    const iconY = enemy.y - enemy.size - 18;
    let iconX = enemy.x - 8;
    if (enemy.slowUntil > tickSec) {
      ctx.fillStyle = '#67e8f9';
      ctx.fillText('S', iconX, iconY);
      iconX += 8;
    }
    if (enemy.dotUntil > tickSec) {
      ctx.fillStyle = '#84cc16';
      ctx.fillText('P', iconX, iconY);
      iconX += 8;
    }
    if (enemy.armorBrokenUntil > tickSec) {
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('B', iconX, iconY);
      iconX += 8;
    }
    if (enemy.flying) {
      ctx.fillStyle = '#fef08a';
      ctx.fillText('F', iconX, iconY);
    }
  }

  function drawAbilityEffects(tickSec) {
    if (state.blizzardUntil > tickSec) {
      ctx.fillStyle = 'rgba(120, 180, 255, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(220,240,255,0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 32; i += 1) {
        const x = (i * 37 + tickSec * 180) % canvas.width;
        const y = (i * 73 + tickSec * 90) % canvas.height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 7, y + 10);
        ctx.stroke();
      }
    }

    for (const fx of state.meteorEffects) {
      const alpha = Math.max(0, fx.ttl / 0.45);
      ctx.fillStyle = 'rgba(251,146,60,' + (0.35 * alpha) + ')';
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(254,215,170,' + (0.65 * alpha) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const fx of state.strikeEffects) {
      const alpha = Math.max(0, fx.ttl / 0.45);
      ctx.fillStyle = fx.color.replace('0.45', String(0.32 * alpha)).replace('0.48', String(0.35 * alpha));
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,241,214,' + (0.6 * alpha) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawBuildPreview() {
    if (!state.mouse.inside) return;
    const type = TOWER_TYPES[state.selectedBuildType];
    if (!type) return;

    const p = { x: Math.round(state.mouse.x / 20) * 20, y: Math.round(state.mouse.y / 20) * 20 };
    const unlocked = techStatus(state.selectedBuildType).unlocked;
    const ok = state.profileReady && unlocked && validTowerPosition(p) && state.gold >= type.cost;

    if ((type.range || 0) > 0) {
      const ghost = getTowerStats({
        type: state.selectedBuildType,
        level: 1,
        damageUp: 0,
        utilityUp: 0,
        spec: null
      });
      ctx.strokeStyle = ok ? 'rgba(85, 180, 255, 0.2)' : 'rgba(251, 113, 133, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, ghost.range, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let gx = -2; gx <= 2; gx += 1) {
      for (let gy = -2; gy <= 2; gy += 1) {
        const cell = { x: p.x + gx * 20, y: p.y + gy * 20 };
        const valid = validTowerPosition(cell);
        ctx.fillStyle = valid ? 'rgba(74,222,128,0.08)' : 'rgba(251,113,133,0.08)';
        ctx.fillRect(cell.x - 9, cell.y - 9, 18, 18);
      }
    }

    ctx.strokeStyle = ok ? 'rgba(74, 222, 128, 0.6)' : 'rgba(251, 113, 133, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
    ctx.stroke();

    const img = iconImages[state.selectedBuildType];
    if (img && img.complete) {
      ctx.globalAlpha = 0.7;
      ctx.drawImage(img, p.x - 12, p.y - 12, 24, 24);
      ctx.globalAlpha = 1;
    }
  }

  function drawBase() {
    const end = PATH[PATH.length - 1];
    ctx.fillStyle = '#312e81';
    ctx.fillRect(end.x - 60, end.y - 34, 50, 68);
    ctx.strokeStyle = '#a5b4fc';
    ctx.lineWidth = 2;
    ctx.strokeRect(end.x - 60, end.y - 34, 50, 68);
  }

  function draw() {
    const tickSec = nowSec();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0b1728';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawPath();
    drawBase();
    for (const tower of state.towers) drawTower(tower);

    ctx.font = '11px Trebuchet MS';
    ctx.textAlign = 'left';
    for (const enemy of state.enemies) drawEnemy(enemy, tickSec);

    for (const p of state.projectiles) {
      if (p.delay > 0) continue;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawAbilityEffects(tickSec);

    for (const ft of state.floatingTexts) {
      const a = Math.max(0, ft.ttl / 0.8);
      ctx.fillStyle = ft.color.replace(')', ',' + a + ')').replace('rgb', 'rgba');
      if (!ctx.fillStyle.includes('rgba')) ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    drawBuildPreview();

    ctx.fillStyle = '#8ea2bd';
    ctx.font = '12px Trebuchet MS';
    ctx.fillText(`Map: ${(MAPS[state.mapId] || MAPS.classic).label}`, 12, 18);
  }

  function updateHud() {
    ui.gold.textContent = String(Math.floor(state.gold));
    ui.baseHp.textContent = String(Math.max(0, state.baseHp));
    ui.wave.textContent = String(state.wave);
    ui.score.textContent = String(state.score);
    ui.best.textContent = String(state.best);
    ui.energy.textContent = String(Math.floor(state.energy)) + '/' + state.maxEnergy;
    updateControlButtons();
  }

  function loop(ts) {
    const rawDt = Math.min((ts - lastTs) / 1000, 0.033);
    lastTs = ts;
    const dt = rawDt * currentGameSpeed();

    update(dt);
    draw();

    requestAnimationFrame(loop);
  }

  function bindHotkeys() {
    window.addEventListener('keydown', (ev) => {
      if (!state.profileReady) return;
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      const setupVisible = !ui.playerSetup.classList.contains('hidden');
      if (setupVisible && (tag === 'input' || tag === 'select' || tag === 'textarea')) return;

      if (ev.key >= '1' && ev.key <= '9') {
        const idx = Number(ev.key) - 1;
        const key = BUILD_ORDER[idx];
        if (key && techStatus(key).unlocked) {
          state.selectedBuildType = key;
          createBuildingsUI();
        }
      }

      if (ev.key.toLowerCase() === 'u') {
        const t = getTowerById(state.selectedTowerId);
        if (!t) return;
        const cost = levelUpCost(t);
        if (t.level >= 4 || state.gold < cost) return;
        state.gold -= cost;
        t.spent += cost;
        t.level += 1;
        updateHud();
        renderUpgradePanel();
      }

      if (ev.key.toLowerCase() === 'v') {
        const t = getTowerById(state.selectedTowerId);
        if (!t) return;
        state.gold += Math.floor(t.spent * 0.6);
        state.towers = state.towers.filter((x) => x.id !== t.id);
        state.selectedTowerId = null;
        updateHud();
        renderUpgradePanel();
      }

      if (ev.key.toLowerCase() === 't') {
        const t = getTowerById(state.selectedTowerId);
        if (!t) return;
        cycleTargetMode(t);
        renderUpgradePanel();
      }

      if (ev.key === ' ') {
        ev.preventDefault();
        togglePause();
      }

      if (ev.key.toLowerCase() === 'g') {
        cycleSpeed();
      }
      if (ev.key.toLowerCase() === 'k') cycleMap();
      if (ev.key.toLowerCase() === 'o') toggleSound();

      if (ev.key.toLowerCase() === 'm') queueMeteorSwarm();
      if (ev.key.toLowerCase() === 'b') castBlizzard();
    });
  }

  function handleStagePrimaryAction(ev) {
    // Avoid scroll/zoom gestures on the game canvas.
    if (ev && ev.cancelable) ev.preventDefault();
    ensureAudio();
    if (!state.profileReady) return;
    const { x, y } = canvasCoordsFromEvent(ev);

    // For touch, also update "mouse" so placement preview is usable.
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.inside = true;

    const existing = towerAt(x, y);
    if (existing) {
      state.selectedTowerId = existing.id;
      renderUpgradePanel();
      return;
    }

    state.selectedTowerId = null;
    renderUpgradePanel();
    placeTower(x, y);
  }

  function handleStageMove(ev) {
    const { x, y } = canvasCoordsFromEvent(ev);
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.inside = true;
  }

  function handleStageLeave() {
    state.mouse.inside = false;
  }

  if (window.PointerEvent) {
    canvas.addEventListener('pointerdown', handleStagePrimaryAction, { passive: false });
    canvas.addEventListener('pointermove', handleStageMove, { passive: true });
    canvas.addEventListener('pointerleave', handleStageLeave, { passive: true });
    canvas.addEventListener('pointercancel', handleStageLeave, { passive: true });
  } else {
    canvas.addEventListener('touchstart', handleStagePrimaryAction, { passive: false });
    canvas.addEventListener('touchmove', handleStageMove, { passive: true });
    canvas.addEventListener('touchend', handleStageLeave, { passive: true });
    canvas.addEventListener('mousedown', handleStagePrimaryAction);
    canvas.addEventListener('mousemove', handleStageMove);
    canvas.addEventListener('mouseleave', handleStageLeave);
  }

  canvas.addEventListener('dblclick', (ev) => {
    if (!state.profileReady) return;
    const { x, y } = canvasCoordsFromEvent(ev);
    placeTower(x, y);
  });

  on(ui.startWaveBtn, 'click', startWave);
  on(ui.restartBtn, 'click', resetGame);
  on(ui.pauseBtn, 'click', togglePause);
  on(ui.speedBtn, 'click', cycleSpeed);
  on(ui.autoWaveBtn, 'click', toggleAutoWave);
  on(ui.mapBtn, 'click', cycleMap);
  on(ui.soundBtn, 'click', toggleSound);
  on(ui.overlayRestart, 'click', resetGame);
  on(ui.meteorBtn, 'click', queueMeteorSwarm);
  on(ui.blizzardBtn, 'click', castBlizzard);
  on(ui.mapSelect, 'change', () => {
    const mapId = MAPS[ui.mapSelect.value] ? ui.mapSelect.value : 'classic';
    setMapPath(mapId);
    if (state.profile) {
      state.profile.mapId = mapId;
      setCookie(PROFILE_COOKIE, encodeProfileCookie(state.profile), 60 * 60 * 24 * 365);
    }
    if (state.profileReady) resetGame();
  });

  ui.setPlayerBtn.addEventListener('click', async () => {
    ensureAudio();
    const name = sanitizeName(ui.playerNameInput.value);
    if (name.length < 3) {
      ui.setupStatus.textContent = 'Name muss mindestens 3 Zeichen haben.';
      return;
    }

    const mode = ui.modeSelect.value === 'ranked' ? 'ranked' : 'casual';
    const mapId = MAPS[ui.mapSelect.value] ? ui.mapSelect.value : 'classic';
    if (!state.currentIp) state.currentIp = await fetchCurrentIp();

    setProfile(name, mode, mapId);
    resetGame();
    await nakamaLogin();
  });

  loadMeta();
  if (state.soundEnabled) ensureAudio();
  preloadIcons();
  createBuildingsUI();
  renderUpgradePanel();
  renderLeaderboard();
  renderWavePanel();
  renderMissionPanel();
  updateHud();
  updateControlButtons();
  updateAbilityButtons(nowSec());
  bindHotkeys();

  initProfileGate().then(async () => {
    renderMetaPanel();
    if (state.profileReady) {
      ui.playerNameInput.value = state.profile.name;
      ui.modeSelect.value = state.mode;
      ui.mapSelect.value = state.mapId;
      resetGame();
      await nakamaLogin();
    }
  });

  requestAnimationFrame(loop);
})();
