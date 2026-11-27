(() => {
  // =========================================================================
  // 1. CONSTANTS, 2D6 PROBABILITIES, BOARD DATA & EXACT UNO / CHANCE TABLES
  // =========================================================================
  const CONFIG = {
    START_CASH: 15000,
    START_VISA: 10000,
    START_SALARY: 2000,
    GALA_BONUS: 1000,
    RESORT_BONUS: 500,
    RESORT_FINE: 1200,
    MAX_LOAN: 12000,
    LOAN_STEP: 2000,
    LOAN_LAP_INTEREST: 0.10,
    BAIL_COST: 1500,
    PASSPORT_SEIZURE_LIMIT: 25000,
    PASSPORT_RECLAIM_COST: 25000,
    BUILDING_BUYBACK_RATE: 0.50,
    MORTGAGE_RATE: 0.50,
    UNMORTGAGE_RATE: 0.55,
    BULL_RENT_MULT: 1.25,
    BEAR_RENT_MULT: 0.75,
    STEP_DURATION_SEC: 0.36,
    HOP_HEIGHT: 0.74,
    DICE_GRAVITY: 26.0,
    DICE_RESTITUTION: 0.48,
    CARD_HEIGHT: 0.16,
  };

  const DICE_PROB = {
    2: 1 / 36, 3: 2 / 36, 4: 3 / 36, 5: 4 / 36, 6: 5 / 36, 7: 6 / 36,
    8: 5 / 36, 9: 4 / 36, 10: 3 / 36, 11: 2 / 36, 12: 1 / 36,
  };

  // True, rich, saturated player colors (Red is true crimson-red, not pink)
  const PLAYER_COLORS = [
    { name: "Red",    hex: "#d90429", int: 0xd90429 },
    { name: "Blue",   hex: "#0050d8", int: 0x0050d8 },
    { name: "Green",  hex: "#009e3c", int: 0x009e3c },
    { name: "Yellow", hex: "#eab308", int: 0xeab308 },
  ];

  // Rich, vivid zone colors matching classic International Business cards
  const ZONE_COLORS = {
    crimson:  "#cc0000",
    emerald:  "#008a32",
    sky:      "#0070c9",
    gold:     "#e69f00",
    violet:   "#6b21a8",
    cyan:     "#00838f",
    orange:   "#d9480f",
    obsidian: "#1e293b",
    white:    "#f1f5f9",
  };

  const FIXED_TILES = {
    0:  { type: "start",     name: "START",           sub: "Collect $2,000", accent: "#cc0000" },
    7:  { type: "fortune",   name: "FORTUNE",         sub: "CHANCE #7",      accent: "#e69f00" },
    9:  { type: "detention", name: "DETENTION",       sub: "JAIL #9",        accent: "#d9480f" },
    11: { type: "event",     name: "GLOBAL EVENT",    sub: "UNO #11",        accent: "#1d4ed8" },
    14: { type: "tax",       name: "TRAVELLING DUTY", sub: "Pay $1,000",     amount: 1000, accent: "#334155" },
    18: { type: "gala",      name: "NETWORKING GALA", sub: "+$1,000 Bonus",  accent: "#6b21a8" },
    20: { type: "fortune",   name: "FORTUNE",         sub: "CHANCE #20",     accent: "#e69f00" },
    23: { type: "tax",       name: "CUSTOM DUTY",     sub: "Pay $1,500",     amount: 1500, accent: "#334155" },
    27: { type: "resort",    name: "GLOBAL RESORT",   sub: "VIP RESORT",     accent: "#0070c9" },
    32: { type: "event",     name: "GLOBAL EVENT",    sub: "UNO #32",        accent: "#1d4ed8" },
  };

  const DEED_POOL = [
    { type: "deed",    name: "Singapore",   zone: "crimson",  art: "skyline",  sky: ["#0284c7", "#f59e0b"], flag: "SG", price: 3000, baseRent: 350, officeCost: 1000, towerCost: 3000 },
    { type: "deed",    name: "Malaysia",    zone: "crimson",  art: "twins",    sky: ["#1d4ed8", "#38bdf8"], flag: "MY", price: 1500, baseRent: 220, officeCost: 600,  towerCost: 1800 },
    { type: "deed",    name: "China",       zone: "crimson",  art: "pagoda",   sky: ["#b91c1c", "#f59e0b"], flag: "CN", price: 4500, baseRent: 500, officeCost: 1400, towerCost: 4200 },
    { type: "deed",    name: "India",       zone: "emerald",  art: "taj",      sky: ["#0284c7", "#fb923c"], flag: "IN", price: 4500, baseRent: 520, officeCost: 1400, towerCost: 4200 },
    { type: "deed",    name: "Saudi Arabia",zone: "emerald",  art: "spire",    sky: ["#0369a1", "#eab308"], flag: "SA", price: 5500, baseRent: 620, officeCost: 1600, towerCost: 4800 },
    { type: "deed",    name: "Brazil",      zone: "emerald",  art: "statue",   sky: ["#0284c7", "#4ade80"], flag: "BR", price: 2500, baseRent: 320, officeCost: 900,  towerCost: 2700 },
    { type: "deed",    name: "Australia",   zone: "sky",      art: "opera",    sky: ["#0369a1", "#7dd3fc"], flag: "AU", price: 3300, baseRent: 400, officeCost: 1100, towerCost: 3300 },
    { type: "deed",    name: "England",     zone: "sky",      art: "bigben",   sky: ["#1e40af", "#f59e0b"], flag: "GB", price: 2500, baseRent: 320, officeCost: 900,  towerCost: 2700 },
    { type: "deed",    name: "France",      zone: "sky",      art: "eiffel",   sky: ["#1d4ed8", "#fb7185"], flag: "FR", price: 2500, baseRent: 320, officeCost: 900,  towerCost: 2700 },
    { type: "deed",    name: "Hong Kong",   zone: "gold",     art: "skyline",  sky: ["#1e1b4b", "#e11d48"], flag: "HK", price: 2000, baseRent: 270, officeCost: 700,  towerCost: 2100 },
    { type: "deed",    name: "Germany",     zone: "gold",     art: "gate",     sky: ["#1d4ed8", "#facc15"], flag: "DE", price: 3500, baseRent: 420, officeCost: 1100, towerCost: 3300 },
    { type: "deed",    name: "Switzerland", zone: "gold",     art: "alps",     sky: ["#0284c7", "#e0f2fe"], flag: "CH", price: 3500, baseRent: 420, officeCost: 1100, towerCost: 3300 },
    { type: "deed",    name: "Mexico",      zone: "violet",   art: "mayan",    sky: ["#c2410c", "#facc15"], flag: "MX", price: 4000, baseRent: 470, officeCost: 1300, towerCost: 3900 },
    { type: "deed",    name: "Italy",       zone: "violet",   art: "colosseum",sky: ["#0284c7", "#f59e0b"], flag: "IT", price: 3500, baseRent: 420, officeCost: 1100, towerCost: 3300 },
    { type: "deed",    name: "Canada",      zone: "violet",   art: "cnTower",  sky: ["#1d4ed8", "#93c5fd"], flag: "CA", price: 4000, baseRent: 470, officeCost: 1300, towerCost: 3900 },
    { type: "deed",    name: "Japan",       zone: "cyan",     art: "fuji",     sky: ["#be185d", "#fb923c"], flag: "JP", price: 2500, baseRent: 320, officeCost: 900,  towerCost: 2700 },
    { type: "deed",    name: "Egypt",       zone: "cyan",     art: "pyramid",  sky: ["#c2410c", "#fde047"], flag: "EG", price: 3200, baseRent: 390, officeCost: 1000, towerCost: 3000 },
    { type: "deed",    name: "Iran",        zone: "cyan",     art: "arch",     sky: ["#0369a1", "#f59e0b"], flag: "IR", price: 2500, baseRent: 320, officeCost: 900,  towerCost: 2700 },
    { type: "deed",    name: "USA",         zone: "orange",   art: "liberty",  sky: ["#1e3a8a", "#38bdf8"], flag: "US", price: 8500, baseRent: 980, officeCost: 2400, towerCost: 7200 },
    { type: "deed",    name: "Iraq",        zone: "orange",   art: "dome",     sky: ["#0369a1", "#eab308"], flag: "IQ", price: 5000, baseRent: 560, officeCost: 1500, towerCost: 4500 },
    { type: "deed",    name: "Spain",       zone: "orange",   art: "palace",   sky: ["#b91c1c", "#facc15"], flag: "ES", price: 3600, baseRent: 430, officeCost: 1200, towerCost: 3600 },
    { type: "deed",    name: "Petroleum",   zone: "obsidian", art: "oilrig",   sky: ["#0f172a", "#ea580c"], flag: "OIL", price: 5500, baseRent: 640, officeCost: 1700, towerCost: 5100 },
    { type: "deed",    name: "Satellite",   zone: "obsidian", art: "dish",     sky: ["#020617", "#1d4ed8"], flag: "SAT", price: 2000, baseRent: 280, officeCost: 700,  towerCost: 2100 },
    { type: "deed",    name: "Roadways",    zone: "obsidian", art: "bus",      sky: ["#334155", "#f59e0b"], flag: "BUS", price: 3500, baseRent: 420, officeCost: 1100, towerCost: 3300 },
    { type: "utility", name: "Railways",    zone: "white",    art: "train",    sky: ["#0369a1", "#38bdf8"], flag: "TRN", price: 9500, baseRent: 1100 },
    { type: "utility", name: "Airways",     zone: "white",    art: "plane",    sky: ["#0284c7", "#7dd3fc"], flag: "AIR", price: 10500, baseRent: 1250 },
  ];

  const GLOBAL_EVENT_TABLE = {
    2:  { kind: "profit", name: "Networking Gala Bonus",        desc: "Move directly to Networking Gala (Tile 18) and collect $200 from each active player." },
    4:  { kind: "profit", name: "1st Prize Innovation Contest", desc: "Collect $2,500 from the Central Reserve (Bank)." },
    6:  { kind: "profit", name: "Fiscal Tax Refund",            desc: "Collect $2,000 from the Central Reserve (Bank)." },
    8:  { kind: "profit", name: "Corporate Anniversary",        desc: "Collect $500 from every active player." },
    10: { kind: "profit", name: "Share Dividend Payout",        desc: "Collect $1,500 from the Central Reserve (Bank)." },
    12: { kind: "profit", name: "Mega Stock Sale",              desc: "Collect $3,000 from the Central Reserve (Bank)." },
    3:  { kind: "loss",   name: "Under Investigation",          desc: "Go directly to Detention (Jail — Tile 9). Do not pass START and do not collect $2,000." },
    5:  { kind: "loss",   name: "Audit & Compliance Fees",      desc: "Pay $2,500 to the Central Reserve (Bank)." },
    7:  { kind: "loss",   name: "Passport Seized",              desc: "Submit your Passport to Central Reserve. Account is completely frozen (no turns, no rent collection, no buy/build) until you pay $25,000 to reclaim it." },
    9:  { kind: "loss",   name: "General Property Repairs",     desc: "Pay $50 for each Branch Office and $100 for each Corporate Tower you own." },
    11: { kind: "loss",   name: "Regulatory Settlement",        desc: "Pay $1,500 to the Central Reserve (Bank)." },
  };

  const FORTUNE_TABLE = {
    3:  { kind: "profit", name: "National Lottery Prize",       desc: "Collect $2,500 from the Central Reserve (Bank)." },
    5:  { kind: "profit", name: "Global Patent Award",          desc: "Collect $1,000 from the Central Reserve (Bank)." },
    7:  { kind: "profit", name: "Global Franchise Collection",  desc: "Collect $100 from each active player for every property card you own." },
    9:  { kind: "profit", name: "Sovereign Jackpot",            desc: "Collect $2,000 from the Central Reserve (Bank)." },
    11: { kind: "profit", name: "Best Export Performance",      desc: "Collect $1,500 from the Central Reserve (Bank)." },
    2:  { kind: "loss",   name: "Stock Market Crash",           desc: "Pay $2,000 to the Central Reserve (Bank)." },
    4:  { kind: "loss",   name: "Transit Violation Fine",       desc: "Pay $1,000 to the Central Reserve (Bank)." },
    6:  { kind: "loss",   name: "Office Storm Damage",          desc: "Pay $1,500 to the Central Reserve (Bank)." },
    8:  { kind: "loss",   name: "Warehouse Fire Loss",          desc: "Pay $3,000 to the Central Reserve (Bank)." },
    10: { kind: "loss",   name: "Regulatory Lockout",           desc: "Go directly to Detention (Jail — Tile 9). Do not pass START and do not collect $2,000." },
    12: { kind: "loss",   name: "Fleet Maintenance Fee",        desc: "Pay $200 to the Central Reserve (Bank)." },
  };

  // =========================================================================
  // 2. MATH & PHYSICS ENGINE (KINEMATICS, QUATERNIONS, HARMONIC SPRINGS)
  // =========================================================================
  const MathPhy = {
    smoothstep(u) {
      const t = Math.max(0, Math.min(1, u));
      return t * t * (3 - 2 * t);
    },
    parabolicArc(u, height) {
      return 4 * height * u * (1 - u);
    },
    hopSquashStretch(u) {
      const stretch = 1 + 0.14 * Math.sin(Math.PI * u) - 0.12 * Math.exp(-Math.pow((u - 0.96) / 0.08, 2));
      const invSqrt = 1 / Math.sqrt(Math.max(0.65, stretch));
      return { sx: invSqrt, sy: stretch, sz: invSqrt };
    },
    dampedSpringScale(t, omega = 18, zeta = 0.42) {
      if (t >= 0.65) return 1;
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      return Math.max(0.01, 1 - Math.exp(-zeta * omega * t) * Math.cos(wd * t));
    },
    dampedBounceY(t, v0, g, e) {
      let elapsed = t;
      let vel = v0;
      while (vel > 0.38) {
        const flightTime = (2 * vel) / g;
        if (elapsed <= flightTime) return Math.max(0, vel * elapsed - 0.5 * g * elapsed * elapsed);
        elapsed -= flightTime;
        vel *= e;
      }
      return 0;
    },
    diceTargetQuaternion(faceValue, yawRad) {
      const faceEulers = {
        1: new THREE.Euler(0, 0, 0),
        2: new THREE.Euler(-Math.PI / 2, 0, 0),
        3: new THREE.Euler(0, 0, Math.PI / 2),
        4: new THREE.Euler(0, 0, -Math.PI / 2),
        5: new THREE.Euler(Math.PI / 2, 0, 0),
        6: new THREE.Euler(Math.PI, 0, 0),
      };
      const qFace = new THREE.Quaternion().setFromEuler(faceEulers[faceValue]);
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawRad);
      return new THREE.Quaternion().multiplyQuaternions(qYaw, qFace);
    },
  };

  // =========================================================================
  // 3. SCATTERED COLOR-CARD GENERATOR
  // =========================================================================
  function shuffleArr(arr) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  }

  function buildScatteredBoard() {
    const sideSlots = [
      [1, 2, 3, 4, 5, 6, 8],
      [10, 12, 13, 15, 16, 17],
      [19, 21, 22, 24, 25, 26],
      [28, 29, 30, 31, 33, 34, 35],
    ];
    const sideBuckets = [[], [], [], []];
    const remainingCap = sideSlots.map((s) => s.length);
    const zonesMap = {};
    DEED_POOL.forEach((d) => {
      if (!zonesMap[d.zone]) zonesMap[d.zone] = [];
      zonesMap[d.zone].push({ ...d });
    });

    const orderedZones = shuffleArr(Object.keys(zonesMap)).sort((a, b) => zonesMap[b].length - zonesMap[a].length);
    orderedZones.forEach((zone) => {
      const cards = shuffleArr(zonesMap[zone]);
      const sideOrder = [0, 1, 2, 3].sort((a, b) => (remainingCap[b] !== remainingCap[a] ? remainingCap[b] - remainingCap[a] : Math.random() - 0.5));
      cards.forEach((card, idx) => {
        const s = sideOrder[idx];
        sideBuckets[s].push(card);
        remainingCap[s] -= 1;
      });
    });

    const tiles = new Array(36);
    Object.keys(FIXED_TILES).forEach((k) => { tiles[Number(k)] = { id: Number(k), ...FIXED_TILES[k] }; });
    sideSlots.forEach((slots, sideIdx) => {
      shuffleArr(sideBuckets[sideIdx]).forEach((card, idx) => {
        tiles[slots[idx]] = { id: slots[idx], ...card, ownerIdx: null, offices: 0, tower: false, mortgaged: false };
      });
    });
    return tiles;
  }

  // =========================================================================
  // 4. WEB AUDIO SOUND EFFECTS
  // =========================================================================
  let audioCtx = null;
  function playSFX(kind) {
    if (!state.sfxEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (kind === "step") {
        osc.type = "triangle"; osc.frequency.setValueAtTime(340, now); osc.frequency.exponentialRampToValueAtTime(175, now + 0.085);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.start(now); osc.stop(now + 0.09);
      } else if (kind === "dice") {
        osc.type = "square"; osc.frequency.setValueAtTime(210, now); osc.frequency.setValueAtTime(320, now + 0.08);
        osc.frequency.setValueAtTime(250, now + 0.16); osc.frequency.setValueAtTime(295, now + 0.25);
        gain.gain.setValueAtTime(0.055, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now); osc.stop(now + 0.35);
      } else if (kind === "cash") {
        osc.type = "sine"; osc.frequency.setValueAtTime(660, now); osc.frequency.setValueAtTime(990, now + 0.09);
        gain.gain.setValueAtTime(0.095, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now); osc.stop(now + 0.27);
      } else if (kind === "build") {
        osc.type = "triangle"; osc.frequency.setValueAtTime(420, now); osc.frequency.setValueAtTime(630, now + 0.07); osc.frequency.setValueAtTime(840, now + 0.14);
        gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.29);
      } else if (kind === "turn") {
        osc.type = "sine"; osc.frequency.setValueAtTime(480, now); osc.frequency.setValueAtTime(640, now + 0.07);
        gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.17);
      } else if (kind === "alert") {
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(240, now); osc.frequency.exponentialRampToValueAtTime(110, now + 0.24);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now); osc.stop(now + 0.26);
      }
    } catch (_) {}
  }

  // =========================================================================
  // 5. STATE & DOM REFERENCES
  // =========================================================================
  const state = {
    tiles: [], players: [], currentPlayerIdx: 0, market: "BULL",
    phase: "SETUP", lastRollTotal: 0, bonusRollEarned: false,
    doublesStreak: 0, pendingDebt: null, sfxEnabled: true,
    toastTimer: null, turnTimer: null,
    setupMode: "ai",
    setupTotalPlayers: 2,
    setupBots: 1,
  };

  const el = {
    viewport: document.getElementById("viewport-3d"),
    canvas: document.getElementById("game-canvas"),
    playersStrip: document.getElementById("players-strip"),
    marketPill: document.getElementById("market-pill"),
    btnRollDice: document.getElementById("btn-roll-dice"),
    toastBanner: document.getElementById("toast-banner"),
    setupOverlay: document.getElementById("setup-overlay"),
    btnModeAI: document.getElementById("btn-mode-ai"),
    btnModePVP: document.getElementById("btn-mode-pvp"),
    setupCountLabel: document.getElementById("setup-count-label"),
    setupCountRow: document.getElementById("setup-count-row"),
    btnStartMatch: document.getElementById("btn-start-match"),
    modalOverlay: document.getElementById("modal-overlay"),
    modalHeader: document.getElementById("modal-header"),
    modalTitle: document.getElementById("modal-title"),
    modalBadge: document.getElementById("modal-badge"),
    modalBody: document.getElementById("modal-body"),
    modalActions: document.getElementById("modal-actions"),
    btnOpenBank: document.getElementById("btn-open-bank"),
    btnZoomIn: document.getElementById("btn-zoom-in"),
    btnZoomOut: document.getElementById("btn-zoom-out"),
    btnResetCam: document.getElementById("btn-reset-cam"),
    btnSound: document.getElementById("btn-sound"),
    btnNewGame: document.getElementById("btn-new-game"),
  };

  // =========================================================================
  // 6. THREE.JS 3D SCENE, COLOR-ACCURATE LIGHTING & CAMERA
  // =========================================================================
  let scene, camera, renderer, controls, raycaster, boardGroup, dynamicGroup;
  let tileMeshes = [], tileCoords = [], pawnMeshes = [], buildingGroups = [], buildingSprings = [], diceMeshes = [];
  let diceClickZone = null, dicePadMaterial = null, diceGlowRingMat = null;
  let diceAnim = null, pawnAnim = null;
  const clock = new THREE.Clock();

  function initThreeScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe8f8);
    scene.fog = new THREE.Fog(0xdbe8f8, 55, 115);

    const w = el.viewport.clientWidth || window.innerWidth;
    const h = el.viewport.clientHeight || window.innerHeight;
    camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 140);

    renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    // LinearToneMapping keeps Reds true red and card artwork vivid without pastel washout
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 0.96;

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 8.5;
    controls.maxDistance = 44;
    controls.target.set(0, 0, 0);

    raycaster = new THREE.Raycaster();

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb6cbe6, 0.62);
    hemiLight.position.set(0, 24, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.82);
    keyLight.position.set(10, 22, 11);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 52;
    keyLight.shadow.camera.left = -10.5;
    keyLight.shadow.camera.right = 10.5;
    keyLight.shadow.camera.top = 10.5;
    keyLight.shadow.camera.bottom = -10.5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.25);
    fillLight.position.set(-12, 14, -10);
    scene.add(fillLight);

    const tableMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ color: 0xd4e3f5, roughness: 0.9, metalness: 0.02 })
    );
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.position.y = -0.45;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    boardGroup = new THREE.Group();
    dynamicGroup = new THREE.Group();
    scene.add(boardGroup);
    scene.add(dynamicGroup);

    buildStaticBoardBase();
    buildCenterDicePedestalAndDice();
    setupCanvasPointerEvents();
    fitCameraToBoard();
    animateLoop();
  }

  function fitCameraToBoard() {
    const w = el.viewport.clientWidth || window.innerWidth;
    const h = el.viewport.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    const isPortrait = aspect < 0.95;
    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const tanHalfH = tanHalfV * aspect;
    const boardHalf = 7.68;
    const elevRad = THREE.MathUtils.degToRad(isPortrait ? 66 : 56);
    const dist = Math.max(
      (boardHalf * Math.sin(elevRad) + 1.15) / tanHalfV + boardHalf * Math.cos(elevRad),
      (boardHalf * 1.07) / tanHalfH
    );

    camera.position.set(0, dist * Math.sin(elevRad), dist * Math.cos(elevRad));
    controls.target.set(0, 0, 0);
    controls.update();
  }

  function zoomCamera(factor) {
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const targetDist = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(targetDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function computeTileLayout() {
    const cornerSize = 1.85, edgeSpan = 9.7, slotW = edgeSpan / 8;
    const outer = edgeSpan / 2 + cornerSize / 2;
    const coords = new Array(36);
    coords[0]  = { x:  outer, z:  outer, w: cornerSize, d: cornerSize, rotY: 0 };
    for (let i = 1; i <= 8; i++)   coords[i] = { x: edgeSpan / 2 - (i - 0.5) * slotW, z: outer, w: slotW - 0.06, d: cornerSize, rotY: 0 };
    coords[9]  = { x: -outer, z:  outer, w: cornerSize, d: cornerSize, rotY: 0 };
    for (let i = 10; i <= 17; i++) coords[i] = { x: -outer, z: edgeSpan / 2 - (i - 9.5) * slotW, w: slotW - 0.06, d: cornerSize, rotY: Math.PI / 2 };
    coords[18] = { x: -outer, z: -outer, w: cornerSize, d: cornerSize, rotY: 0 };
    for (let i = 19; i <= 26; i++) coords[i] = { x: -edgeSpan / 2 + (i - 18.5) * slotW, z: -outer, w: slotW - 0.06, d: cornerSize, rotY: Math.PI };
    coords[27] = { x:  outer, z: -outer, w: cornerSize, d: cornerSize, rotY: 0 };
    for (let i = 28; i <= 35; i++) coords[i] = { x:  outer, z: -edgeSpan / 2 + (i - 27.5) * slotW, w: slotW - 0.06, d: cornerSize, rotY: -Math.PI / 2 };
    tileCoords = coords;
  }

  function buildStaticBoardBase() {
    computeTileLayout();
    const rimMesh = new THREE.Mesh(
      new THREE.BoxGeometry(14.35, 0.42, 14.35),
      new THREE.MeshStandardMaterial({ color: 0xb8860b, metalness: 0.65, roughness: 0.3 })
    );
    rimMesh.position.y = -0.23; rimMesh.castShadow = true; rimMesh.receiveShadow = true;
    boardGroup.add(rimMesh);

    const deckMesh = new THREE.Mesh(
      new THREE.BoxGeometry(14.0, 0.44, 14.0),
      new THREE.MeshStandardMaterial({ color: 0x0f3282, roughness: 0.45, metalness: 0.05 })
    );
    deckMesh.position.y = -0.20; deckMesh.receiveShadow = true;
    boardGroup.add(deckMesh);

    const centerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.62, 9.62),
      new THREE.MeshStandardMaterial({ map: createCenterArenaTexture(), roughness: 0.45, metalness: 0.02 })
    );
    centerMesh.rotation.x = -Math.PI / 2; centerMesh.position.y = 0.03; centerMesh.receiveShadow = true;
    boardGroup.add(centerMesh);
  }

  function createCenterArenaTexture() {
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const size = window.innerWidth < 768 ? Math.min(2048, maxTex) : Math.min(4096, maxTex);
    const canvas = document.createElement("canvas");
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.scale(size / 2048, size / 2048);

    const grad = ctx.createRadialGradient(1024, 1024, 120, 1024, 1024, 1480);
    grad.addColorStop(0, "#0ea5e9"); grad.addColorStop(0.58, "#0277bd"); grad.addColorStop(1, "#014f86");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 2048, 2048);

    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 14; ctx.strokeRect(20, 20, 2008, 2008);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 4; ctx.strokeRect(38, 38, 1972, 1972);

    const mid = 1024, hubR = 320;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(mid, 24); ctx.lineTo(mid, mid - hubR); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mid, mid + hubR); ctx.lineTo(mid, 2024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, mid); ctx.lineTo(mid - hubR, mid); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mid + hubR, mid); ctx.lineTo(2024, mid); ctx.stroke();

    function drawQuadrant({ x, y, w, h, tag, title, badgeColor, rows }) {
      ctx.fillStyle = "rgba(7, 24, 62, 0.92)";
      roundRect(ctx, x, y, w, h, 26); ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)"; ctx.lineWidth = 4; ctx.stroke();

      ctx.fillStyle = badgeColor;
      roundRect(ctx, x + 20, y + 20, w - 40, 62, 14); ctx.fill();

      ctx.fillStyle = "#ffffff"; ctx.font = "900 31px Arial, Segoe UI, sans-serif"; ctx.textAlign = "left";
      ctx.fillText(tag, x + 38, y + 62);
      ctx.fillStyle = "#fde047"; ctx.font = "900 32px Arial, Segoe UI, sans-serif";
      ctx.fillText(title, x + 24, y + 126);

      const rowStep = rows.length === 6 ? 86 : 100;
      let curY = y + 180;
      rows.forEach(([num, label, detail]) => {
        ctx.fillStyle = "#fde047"; roundRect(ctx, x + 22, curY - 34, 62, 46, 11); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.font = "900 30px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(num, x + 53, curY);
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff"; ctx.font = "900 28px Arial, Segoe UI, sans-serif";
        ctx.fillText(label, x + 98, curY - 4);
        ctx.fillStyle = "#bae6fd"; ctx.font = "700 24px Arial, Segoe UI, sans-serif";
        ctx.fillText(detail, x + 98, curY + 26);
        curY += rowStep;
      });
    }

    const pad = 54, qW = 906, qH = 700;
    drawQuadrant({
      x: pad, y: pad, w: qW, h: qH, tag: "GLOBAL EVENT (UNO • TILES 11 & 32)", title: "EVEN DICE (2,4,6,8,10,12) — PROFIT", badgeColor: "#15803d",
      rows: [
        ["2", "Networking Gala Bonus", "Move to Gala (#18) & +$200/player"],
        ["4", "1st Prize Innovation", "Collect $2,500 from Bank"],
        ["6", "Fiscal Tax Refund", "Collect $2,000 from Bank"],
        ["8", "Corporate Anniversary", "Collect $500 from every player"],
        ["10", "Share Dividend Payout", "Collect $1,500 from Bank"],
        ["12", "Mega Stock Sale", "Collect $3,000 from Bank"],
      ],
    });
    drawQuadrant({
      x: 2048 - pad - qW, y: pad, w: qW, h: qH, tag: "GLOBAL EVENT (UNO • TILES 11 & 32)", title: "ODD DICE (3,5,7,9,11) — LOSS", badgeColor: "#cc0000",
      rows: [
        ["3", "Under Investigation", "Go directly to Detention (#9)"],
        ["5", "Audit & Compliance", "Pay $2,500 to Central Reserve"],
        ["7", "Passport Seized", "Account frozen until $25,000 paid"],
        ["9", "Property Repairs", "Pay $50/Office & $100/Tower"],
        ["11", "Regulatory Settlement", "Pay $1,500 to Central Reserve"],
      ],
    });
    drawQuadrant({
      x: pad, y: 2048 - pad - qH, w: qW, h: qH, tag: "FORTUNE (CHANCE • TILES 7 & 20)", title: "ODD DICE (3,5,7,9,11) — PROFIT", badgeColor: "#047857",
      rows: [
        ["3", "National Lottery Prize", "Collect $2,500 from Bank"],
        ["5", "Global Patent Award", "Collect $1,000 from Bank"],
        ["7", "Franchise Collection", "Collect $100/card from each player"],
        ["9", "Sovereign Jackpot", "Collect $2,000 from Bank"],
        ["11", "Best Export Award", "Collect $1,500 from Bank"],
      ],
    });
    drawQuadrant({
      x: 2048 - pad - qW, y: 2048 - pad - qH, w: qW, h: qH, tag: "FORTUNE (CHANCE • TILES 7 & 20)", title: "EVEN DICE (2,4,6,8,10,12) — LOSS", badgeColor: "#b91c1c",
      rows: [
        ["2", "Stock Market Crash", "Pay $2,000 to Central Reserve"],
        ["4", "Transit Violation Fine", "Pay $1,000 to Central Reserve"],
        ["6", "Office Storm Damage", "Pay $1,500 to Central Reserve"],
        ["8", "Warehouse Fire Loss", "Pay $3,000 to Central Reserve"],
        ["10", "Regulatory Lockout", "Go directly to Detention (#9)"],
        ["12", "Fleet Maintenance Fee", "Pay $200 to Central Reserve"],
      ],
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // =========================================================================
  // 7. HD FULL-BLEED 3D CARD ARTWORK & ACCURATE COUNTRY FLAGS
  // =========================================================================
  function drawCountryFlag(ctx, code, x, y, w, h) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 6);
    ctx.clip();

    const stripes = (cols, vertical = false) => {
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        if (vertical) ctx.fillRect(x + (i * w) / cols.length, y, w / cols.length + 1, h);
        else ctx.fillRect(x, y + (i * h) / cols.length, w, h / cols.length + 1);
      });
    };

    if (code === "IN") {
      stripes(["#f97316", "#ffffff", "#15803d"]);
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.14, 0, Math.PI * 2); ctx.stroke();
    } else if (code === "US") {
      for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 === 0 ? "#cc0000" : "#ffffff"; ctx.fillRect(x, y + (i * h) / 7, w, h / 7 + 1); }
      ctx.fillStyle = "#1e3a8a"; ctx.fillRect(x, y, w * 0.45, h * 0.55);
      ctx.fillStyle = "#ffffff";
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(x + 6 + c * 9, y + 5 + r * 9, 3, 3);
    } else if (code === "JP") {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#cc0000"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (code === "GB") {
      ctx.fillStyle = "#1e3a8a"; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x + w / 2 - 9, y, 18, h); ctx.fillRect(x, y + h / 2 - 9, w, 18);
      ctx.fillStyle = "#cc0000"; ctx.fillRect(x + w / 2 - 5, y, 10, h); ctx.fillRect(x, y + h / 2 - 5, w, 10);
    } else if (code === "CH") {
      ctx.fillStyle = "#cc0000"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x + w / 2 - 6, y + 10, 12, h - 20); ctx.fillRect(x + w / 2 - 18, y + h / 2 - 6, 36, 12);
    } else if (code === "BR") {
      ctx.fillStyle = "#009e3c"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w - 8, y + h / 2); ctx.lineTo(x + w / 2, y + h - 6); ctx.lineTo(x + 8, y + h / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1e3a8a"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (code === "CA") {
      stripes(["#cc0000", "#ffffff", "#cc0000"], true);
      ctx.fillStyle = "#cc0000"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.18, 0, Math.PI * 2); ctx.fill();
    } else if (code === "FR") stripes(["#1d4ed8", "#ffffff", "#cc0000"], true);
    else if (code === "IT") stripes(["#15803d", "#ffffff", "#cc0000"], true);
    else if (code === "MX") { stripes(["#15803d", "#ffffff", "#cc0000"], true); ctx.fillStyle = "#78350f"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 7, 0, Math.PI * 2); ctx.fill(); }
    else if (code === "DE") stripes(["#0f172a", "#cc0000", "#facc15"]);
    else if (code === "ES") stripes(["#cc0000", "#facc15", "#facc15", "#cc0000"]);
    else if (code === "EG" || code === "IQ") stripes(["#cc0000", "#ffffff", "#0f172a"]);
    else if (code === "IR") stripes(["#15803d", "#ffffff", "#cc0000"]);
    else if (code === "CN") { ctx.fillStyle = "#cc0000"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(x + 20, y + 18, 8, 0, Math.PI * 2); ctx.fill(); }
    else if (code === "SG") { stripes(["#cc0000", "#ffffff"]); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + 18, y + 14, 7, 0, Math.PI * 2); ctx.fill(); }
    else if (code === "SA") { ctx.fillStyle = "#15803d"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 14, y + h * 0.62, w - 28, 5); }
    else if (code === "AU") { ctx.fillStyle = "#1e3a8a"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#cc0000"; ctx.fillRect(x, y, w * 0.45, h * 0.5); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.6, 5, 0, Math.PI * 2); ctx.fill(); }
    else if (code === "MY") { stripes(["#cc0000", "#ffffff", "#cc0000", "#ffffff", "#cc0000"]); ctx.fillStyle = "#1e3a8a"; ctx.fillRect(x, y, w * 0.48, h * 0.56); ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(x + 18, y + 16, 7, 0, Math.PI * 2); ctx.fill(); }
    else if (code === "HK") { ctx.fillStyle = "#cc0000"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 9, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.fillStyle = "#0f172a"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#facc15"; ctx.font = "900 22px Arial"; ctx.textAlign = "center"; ctx.fillText(code, x + w / 2, y + h * 0.68); }

    ctx.restore();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; roundRect(ctx, x, y, w, h, 6); ctx.stroke();
    ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 6); ctx.stroke();
  }

  function drawLandmarkArt(ctx, art, x, y, w, h, skyColors) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 18);
    ctx.clip();

    // Rich scenic sky + sun + clouds + water/ground depth
    const sg = ctx.createLinearGradient(x, y, x, y + h);
    sg.addColorStop(0, skyColors[0]);
    sg.addColorStop(0.75, skyColors[1]);
    sg.addColorStop(1, "#0f172a");
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);

    // Sun glow
    const sunG = ctx.createRadialGradient(x + w * 0.78, y + h * 0.24, 6, x + w * 0.78, y + h * 0.24, 62);
    sunG.addColorStop(0, "rgba(255,255,220,0.95)");
    sunG.addColorStop(1, "rgba(255,255,220,0)");
    ctx.fillStyle = sunG; ctx.fillRect(x, y, w, h);

    // Soft clouds
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.ellipse(x + w * 0.28, y + h * 0.2, 54, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.62, y + h * 0.32, 42, 11, 0, 0, Math.PI * 2); ctx.fill();

    const gy = y + h * 0.78, cx = x + w / 2;
    const waterG = ctx.createLinearGradient(x, gy, x, y + h);
    waterG.addColorStop(0, "#1e3a8a"); waterG.addColorStop(1, "#0f172a");
    ctx.fillStyle = waterG; ctx.fillRect(x, gy, w, h - (gy - y));

    if (art === "taj") {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(cx - 88, gy - 12, 176, 14);
      ctx.fillStyle = "#fffbeb"; ctx.fillRect(cx - 64, gy - 68, 128, 56);
      ctx.beginPath(); ctx.arc(cx, gy - 68, 42, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, gy - 134); ctx.lineTo(cx - 10, gy - 104); ctx.lineTo(cx + 10, gy - 104); ctx.closePath(); ctx.fill();
      ctx.fillRect(cx - 86, gy - 108, 14, 98); ctx.fillRect(cx + 72, gy - 108, 14, 98);
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(cx, gy - 12, 22, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(cx - 22, gy + 4, 44, 34);
    } else if (art === "eiffel") {
      ctx.fillStyle = "#1e293b"; ctx.beginPath();
      ctx.moveTo(cx, y + 18); ctx.lineTo(cx + 66, gy); ctx.lineTo(cx + 34, gy);
      ctx.lineTo(cx + 16, gy - 44); ctx.lineTo(cx - 16, gy - 44);
      ctx.lineTo(cx - 34, gy); ctx.lineTo(cx - 66, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(cx - 42, gy - 58, 84, 11); ctx.fillRect(cx - 24, gy - 104, 48, 10);
    } else if (art === "liberty") {
      ctx.fillStyle = "#0f766e"; ctx.fillRect(cx - 26, gy - 68, 52, 68);
      ctx.beginPath(); ctx.moveTo(cx - 20, gy - 68); ctx.lineTo(cx, gy - 122); ctx.lineTo(cx + 20, gy - 68); ctx.fill();
      ctx.fillStyle = "#14b8a6"; ctx.beginPath(); ctx.arc(cx, gy - 108, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#14b8a6"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(cx + 16, gy - 88); ctx.lineTo(cx + 46, gy - 142); ctx.stroke();
      ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(cx + 48, gy - 150, 14, 0, Math.PI * 2); ctx.fill();
    } else if (art === "pyramid" || art === "mayan") {
      ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.moveTo(cx - 98, gy); ctx.lineTo(cx - 12, y + 36); ctx.lineTo(cx + 76, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#92400e"; ctx.beginPath(); ctx.moveTo(cx - 12, y + 36); ctx.lineTo(cx + 76, gy); ctx.lineTo(cx + 24, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(cx + 18, gy); ctx.lineTo(cx + 74, y + 84); ctx.lineTo(cx + 116, gy); ctx.closePath(); ctx.fill();
      if (art === "mayan") { ctx.fillStyle = "#451a03"; ctx.fillRect(cx - 32, y + 30, 40, 20); }
    } else if (art === "opera") {
      ctx.fillStyle = "#ffffff";
      [-58, -6, 46].forEach((ox, idx) => {
        ctx.beginPath(); ctx.moveTo(cx + ox - 38, gy); ctx.quadraticCurveTo(cx + ox - 8, y + 34 + idx * 14, cx + ox + 36, gy); ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = "#0284c7"; ctx.fillRect(x, gy, w, h);
    } else if (art === "fuji") {
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.moveTo(x - 10, gy); ctx.lineTo(cx, y + 38); ctx.lineTo(x + w + 10, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(cx - 38, y + 92); ctx.lineTo(cx, y + 38); ctx.lineTo(cx + 38, y + 92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#cc0000"; ctx.fillRect(cx - 46, gy - 62, 13, 62); ctx.fillRect(cx + 33, gy - 62, 13, 62); ctx.fillRect(cx - 62, gy - 70, 124, 14);
    } else if (art === "bigben" || art === "cnTower" || art === "spire") {
      ctx.fillStyle = "#334155"; ctx.fillRect(cx - 24, y + 48, 48, gy - (y + 48));
      ctx.beginPath(); ctx.moveTo(cx - 26, y + 48); ctx.lineTo(cx, y + 12); ctx.lineTo(cx + 26, y + 48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(cx, y + 84, 16, 0, Math.PI * 2); ctx.fill();
    } else if (art === "colosseum" || art === "gate" || art === "arch" || art === "palace") {
      ctx.fillStyle = "#d6b88c"; ctx.fillRect(cx - 86, gy - 92, 172, 92);
      ctx.fillStyle = "#451a03";
      for (let ax = -62; ax <= 62; ax += 40) { ctx.beginPath(); ctx.arc(cx + ax, gy - 44, 13, Math.PI, 0); ctx.fill(); ctx.fillRect(cx + ax - 13, gy - 44, 26, 44); }
    } else if (art === "alps") {
      ctx.fillStyle = "#475569";
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(cx - 46, y + 36); ctx.lineTo(cx + 30, gy); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 20, gy); ctx.lineTo(cx + 52, y + 24); ctx.lineTo(x + w, gy); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(cx + 22, y + 72); ctx.lineTo(cx + 52, y + 24); ctx.lineTo(cx + 78, y + 72); ctx.fill();
    } else if (art === "train") {
      ctx.fillStyle = "#f8fafc"; roundRect(ctx, cx - 96, gy - 62, 192, 52, 22); ctx.fill();
      ctx.fillStyle = "#0284c7"; ctx.fillRect(cx - 86, gy - 46, 172, 16);
      ctx.fillStyle = "#facc15"; ctx.fillRect(cx + 72, gy - 26, 18, 10);
    } else if (art === "plane") {
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.48, 86, 20, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 16, y + h * 0.48); ctx.lineTo(cx - 56, y + h * 0.16); ctx.lineTo(cx + 12, y + h * 0.44); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 14, y + h * 0.48); ctx.lineTo(cx - 24, y + h * 0.80); ctx.lineTo(cx + 38, y + h * 0.46); ctx.fill();
    } else if (art === "oilrig") {
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(cx - 38, gy); ctx.lineTo(cx, y + 26); ctx.lineTo(cx + 38, gy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, gy - 50); ctx.lineTo(cx + 24, gy - 50); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(cx, y + 24, 15, 0, Math.PI * 2); ctx.fill();
    } else if (art === "bus") {
      ctx.fillStyle = "#f59e0b"; roundRect(ctx, cx - 86, gy - 68, 172, 56, 14); ctx.fill();
      ctx.fillStyle = "#bae6fd"; for (let wx = -70; wx <= 48; wx += 38) ctx.fillRect(cx + wx, gy - 58, 30, 24);
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(cx - 48, gy - 8, 14, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(cx + 48, gy - 8, 14, 0, Math.PI * 2); ctx.fill();
    } else if (art === "dish") {
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, y + 84, 56, 0.25 * Math.PI, 1.15 * Math.PI); ctx.stroke();
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - 10, gy - 60, 20, 60);
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(cx + 18, y + 66, 12, 0, Math.PI * 2); ctx.fill();
    } else {
      [[-86, 82, 32], [-48, 128, 34], [-8, 154, 34], [32, 114, 32], [70, 88, 28]].forEach(([bx, bh, bw], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? "#1e3a8a" : "#0f172a"; ctx.fillRect(cx + bx, gy - bh, bw, bh);
        ctx.fillStyle = "#fde047"; for (let wy = gy - bh + 10; wy < gy - 12; wy += 18) ctx.fillRect(cx + bx + 6, wy, bw - 12, 8);
      });
    }
    ctx.restore();
    ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 6; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  }

  function createTileTexture(tile) {
    const isCorner = [0, 9, 18, 27].includes(tile.id);
    const w = isCorner ? 512 : 440, h = 620;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = tile.mortgaged ? "#fee2e2" : "#ffffff";
    ctx.fillRect(0, 0, w, h);

    if (tile.type === "start") {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#cc0000"; ctx.lineWidth = 22; ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#cc0000"; ctx.font = "900 106px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText("START", w / 2, 220);
      ctx.fillStyle = "#0f172a"; ctx.font = "900 44px Arial, Segoe UI, sans-serif"; ctx.fillText("COLLECT $2,000", w / 2, 316); ctx.fillText("AS YOU PASS", w / 2, 372);
      ctx.fillStyle = "#cc0000"; ctx.fillRect(154, 456, 226, 36);
      ctx.beginPath(); ctx.moveTo(92, 474); ctx.lineTo(168, 422); ctx.lineTo(168, 526); ctx.closePath(); ctx.fill();
    } else if (tile.type === "detention") {
      ctx.fillStyle = "#d9480f"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fef3c7"; ctx.fillRect(52, 52, w - 104, 330);
      ctx.fillStyle = "#334155"; for (let bx = 94; bx <= w - 94; bx += 62) ctx.fillRect(bx, 52, 20, 330);
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 10; ctx.strokeRect(52, 52, w - 104, 330);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 66px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText("DETENTION", w / 2, 480);
      ctx.font = "800 34px Arial, Segoe UI, sans-serif"; ctx.fillText("JAIL • TILE #9", w / 2, 540);
    } else if (tile.type === "gala") {
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1e1b4b"); g.addColorStop(1, "#6b21a8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ["#ef4444", "#fde047", "#38bdf8", "#4ade80", "#f472b6"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(82 + i * 86, 98 + (i % 2) * 30, 28, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#fde047"; ctx.font = "900 58px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText("NETWORKING", w / 2, 306); ctx.fillText("GALA", w / 2, 378);
      ctx.fillStyle = "#86efac"; ctx.font = "900 44px Arial, Segoe UI, sans-serif"; ctx.fillText("+$1,000 BONUS", w / 2, 492);
    } else if (tile.type === "resort") {
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0070c9"); g.addColorStop(0.62, "#0ea5e9"); g.addColorStop(1, "#0369a1");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(392, 118, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(130, 204, 196, 128);
      ctx.fillStyle = "#cc0000"; ctx.beginPath(); ctx.moveTo(106, 204); ctx.lineTo(228, 122); ctx.lineTo(350, 204); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "900 66px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText("GLOBAL", w / 2, 434); ctx.fillText("RESORT", w / 2, 506);
      ctx.fillStyle = "#fef08a"; ctx.font = "800 32px Arial, Segoe UI, sans-serif"; ctx.fillText("PASSPORT VIP", w / 2, 566);
    } else if (isDeedTile(tile)) {
      // Classic vivid top color band
      ctx.fillStyle = ZONE_COLORS[tile.zone]; ctx.fillRect(0, 0, w, 114);
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 114); ctx.lineTo(w, 114); ctx.stroke();
      ctx.fillStyle = tile.zone === "white" ? "#0f172a" : "#ffffff";
      ctx.font = "900 38px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(tile.zone === "white" ? "UTILITY" : tile.zone.toUpperCase(), w / 2, 74);

      // Country / Asset Name
      ctx.fillStyle = "#0f172a"; ctx.font = "900 50px Arial, Segoe UI, sans-serif";
      ctx.fillText(tile.name.toUpperCase(), w / 2, 178, w - 28);

      // Large HD Landmark Illustration + Accurate Country Flag
      drawLandmarkArt(ctx, tile.art, 24, 198, w - 48, 232, tile.sky || ["#0284c7", "#f59e0b"]);
      drawCountryFlag(ctx, tile.flag || "GLB", 38, 212, 98, 60);

      // Crisp Price Pill
      ctx.fillStyle = "#eff6ff"; roundRect(ctx, 48, 452, w - 96, 76, 18); ctx.fill();
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = "#1d4ed8"; ctx.font = "900 54px Arial, Segoe UI, sans-serif";
      ctx.fillText(`$${fmt(tile.price)}`, w / 2, 508);

      // Owner Banner
      if (tile.ownerIdx !== null && state.players[tile.ownerIdx]) {
        const owner = state.players[tile.ownerIdx];
        ctx.fillStyle = owner.color; ctx.fillRect(0, h - 72, w, 72);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 34px Arial, Segoe UI, sans-serif";
        ctx.fillText(tile.mortgaged ? "MORTGAGED" : `${owner.name.toUpperCase()}${hasCompleteSet(tile.ownerIdx, tile.zone) ? " • 2X" : ""}`, w / 2, h - 24);
      }
    } else {
      ctx.fillStyle = tile.accent || "#1d4ed8"; ctx.fillRect(0, 0, w, 124);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 38px Arial, Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText(tile.sub || "", w / 2, 78);
      ctx.fillStyle = "#0f172a"; ctx.font = "900 46px Arial, Segoe UI, sans-serif";
      tile.name.split(" ").forEach((word, idx) => ctx.fillText(word, w / 2, 206 + idx * 52, w - 24));
      ctx.fillStyle = tile.type === "fortune" ? "#facc15" : tile.type === "event" ? "#1d4ed8" : "#cc0000";
      ctx.beginPath(); ctx.arc(w / 2, 404, 92, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 8; ctx.stroke();
      ctx.fillStyle = tile.type === "fortune" ? "#0f172a" : "#ffffff"; ctx.font = "900 72px Arial, Segoe UI, sans-serif";
      ctx.fillText(tile.type === "fortune" ? "?" : tile.type === "event" ? "UNO" : "$", w / 2, 428);
      if (tile.amount) { ctx.fillStyle = "#cc0000"; ctx.font = "900 54px Arial, Segoe UI, sans-serif"; ctx.fillText(`-$${fmt(tile.amount)}`, w / 2, 574); }
    }

    ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function rebuildBoardTiles3D() {
    tileMeshes.forEach((m) => {
      boardGroup.remove(m);
      if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => { if (mat.map) mat.map.dispose(); mat.dispose(); });
      m.geometry.dispose();
    });
    tileMeshes = [];
    buildingGroups.forEach((g) => { if (g) dynamicGroup.remove(g); });
    buildingGroups = new Array(36).fill(null);
    buildingSprings = [];

    const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.05 });
    state.tiles.forEach((tile) => {
      const c = tileCoords[tile.id];
      const topMat = new THREE.MeshStandardMaterial({ map: createTileTexture(tile), roughness: 0.28, metalness: 0.02 });
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(c.w, CONFIG.CARD_HEIGHT, c.d),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
      );
      mesh.position.set(c.x, CONFIG.CARD_HEIGHT / 2, c.z);
      mesh.rotation.y = c.rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { kind: "tile", tileId: tile.id };
      boardGroup.add(mesh);
      tileMeshes[tile.id] = mesh;
    });
  }

  function refreshTileTexture(tileId) {
    const mesh = tileMeshes[tileId];
    if (!mesh) return;
    const topMat = mesh.material[2];
    if (topMat.map) topMat.map.dispose();
    topMat.map = createTileTexture(state.tiles[tileId]);
    topMat.needsUpdate = true;
  }

  // =========================================================================
  // 8. GLOSSY 3D LUDO PAWNS WITH GOLD RINGS
  // =========================================================================
  function createLudoPawn3D(colorInt) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: colorInt, roughness: 0.16, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.1 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, metalness: 0.85, roughness: 0.2 });

    const lathePts = [
      new THREE.Vector2(0.0, 0.00), new THREE.Vector2(0.31, 0.00), new THREE.Vector2(0.31, 0.07),
      new THREE.Vector2(0.26, 0.11), new THREE.Vector2(0.23, 0.16), new THREE.Vector2(0.17, 0.36),
      new THREE.Vector2(0.13, 0.56), new THREE.Vector2(0.11, 0.65), new THREE.Vector2(0.15, 0.69), new THREE.Vector2(0.0, 0.69),
    ];
    const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 36), bodyMat);
    bodyMesh.castShadow = true; bodyMesh.receiveShadow = true; group.add(bodyMesh);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.028, 14, 36), goldMat);
    ring1.rotation.x = Math.PI / 2; ring1.position.y = 0.055; ring1.castShadow = true; group.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.022, 12, 36), goldMat);
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.135; ring2.castShadow = true; group.add(ring2);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 28, 22), bodyMat);
    headMesh.position.y = 0.83; headMesh.castShadow = true; headMesh.receiveShadow = true; group.add(headMesh);
    return group;
  }

  function rebuildPawns3D() {
    pawnMeshes.forEach((p) => dynamicGroup.remove(p));
    pawnMeshes = [];
    state.players.forEach((player) => {
      const pawn = createLudoPawn3D(player.colorInt);
      dynamicGroup.add(pawn);
      pawnMeshes.push(pawn);
      positionPawnAtTile(player.id, player.pos);
    });
  }

  function getPawnWorldPos(playerId, tileId) {
    const c = tileCoords[tileId];
    const offsets = [{ dx: -0.34, dz: -0.26 }, { dx: 0.34, dz: -0.26 }, { dx: -0.34, dz: 0.26 }, { dx: 0.34, dz: 0.26 }];
    const off = offsets[playerId % 4];
    return new THREE.Vector3(c.x + off.dx, CONFIG.CARD_HEIGHT, c.z + off.dz);
  }

  function positionPawnAtTile(playerId, tileId) {
    const pawn = pawnMeshes[playerId];
    if (!pawn) return;
    pawn.visible = !state.players[playerId].bankrupt;
    pawn.scale.set(1, 1, 1);
    pawn.position.copy(getPawnWorldPos(playerId, tileId));
  }

  // =========================================================================
  // 9. CLASSIC 3D MOLDED PLASTIC HUTS (OFFICES = GREEN HUTS, TOWER = RED HUT)
  // =========================================================================
  function createPlasticHut3D(colorInt, isTower = false) {
    const hut = new THREE.Group();
    const w = isTower ? 0.42 : 0.27, d = isTower ? 0.32 : 0.23;
    const wallH = isTower ? 0.24 : 0.17, roofH = isTower ? 0.20 : 0.14, overhang = 0.035;

    const plasticMat = new THREE.MeshPhysicalMaterial({ color: colorInt, roughness: 0.22, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.15 });
    const roofMat = new THREE.MeshPhysicalMaterial({ color: colorInt, roughness: 0.18, metalness: 0.06, clearcoat: 0.92, clearcoatRoughness: 0.12 });

    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), plasticMat);
    walls.position.y = wallH / 2; walls.castShadow = true; walls.receiveShadow = true; hut.add(walls);

    const roofShape = new THREE.Shape();
    const halfD = d / 2 + overhang;
    roofShape.moveTo(-halfD, 0); roofShape.lineTo(0, roofH); roofShape.lineTo(halfD, 0); roofShape.closePath();

    const extrudeLen = w + overhang * 2;
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: extrudeLen, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
    roofGeo.rotateY(Math.PI / 2); roofGeo.translate(-extrudeLen / 2, wallH - 0.01, 0);
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.castShadow = true; roofMesh.receiveShadow = true; hut.add(roofMesh);

    const chimW = isTower ? 0.075 : 0.05;
    const chim = new THREE.Mesh(new THREE.BoxGeometry(chimW, roofH * 0.85, chimW), plasticMat);
    chim.position.set(w * 0.24, wallH + roofH * 0.55, -d * 0.16); chim.castShadow = true; hut.add(chim);

    const accentMat = new THREE.MeshStandardMaterial({ color: isTower ? 0xfef08a : 0xe0f2fe, roughness: 0.35 });
    const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, wallH * 0.58, 0.015), accentMat);
    door.position.set(0, wallH * 0.3, d / 2 + 0.005); hut.add(door);

    if (isTower) {
      [-w * 0.28, w * 0.28].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.015), accentMat);
        win.position.set(wx, wallH * 0.55, d / 2 + 0.005); hut.add(win);
      });
    }
    return hut;
  }

  function rebuildBuildingsOnTile(tileId, animatePop = true) {
    if (buildingGroups[tileId]) { dynamicGroup.remove(buildingGroups[tileId]); buildingGroups[tileId] = null; }
    const tile = state.tiles[tileId];
    if (!tile || tile.type !== "deed" || (tile.offices === 0 && !tile.tower)) return;

    const c = tileCoords[tileId];
    const group = new THREE.Group();
    group.position.set(c.x, CONFIG.CARD_HEIGHT, c.z); group.rotation.y = c.rotY;

    const rowZ = -c.d / 2 + 0.20;
    for (let i = 0; i < tile.offices; i++) {
      const officeHut = createPlasticHut3D(0x009e3c, false);
      officeHut.position.set((i - (tile.offices - 1) / 2) * 0.34, 0, rowZ);
      group.add(officeHut);
    }
    if (tile.tower) {
      const towerHut = createPlasticHut3D(0xcc0000, true);
      towerHut.position.set(0, 0, tile.offices > 0 ? rowZ + 0.34 : rowZ + 0.05);
      group.add(towerHut);
    }

    if (animatePop) {
      group.scale.set(0.01, 0.01, 0.01);
      buildingSprings.push({ group, elapsed: 0 });
    }
    dynamicGroup.add(group);
    buildingGroups[tileId] = group;
  }

  // =========================================================================
  // 10. CENTER 3D DICE CIRCLE (ACTIVE TURN COLOR) & REAL 3D DICE
  // =========================================================================
  function createDieFaceTexture(value) {
    const s = 256, canvas = document.createElement("canvas");
    canvas.width = s; canvas.height = s;
    const ctx = canvas.getContext("2d");
    const bg = ctx.createRadialGradient(s * 0.35, s * 0.35, 10, s / 2, s / 2, s * 0.72);
    bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.75, "#f1f5f9"); bg.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 10; roundRect(ctx, 8, 8, s - 16, s - 16, 36); ctx.stroke();

    const p = { tl: [66, 66], tr: [190, 66], ml: [66, 128], c: [128, 128], mr: [190, 128], bl: [66, 190], br: [190, 190] };
    const layouts = { 1: [p.c], 2: [p.tl, p.br], 3: [p.tl, p.c, p.br], 4: [p.tl, p.tr, p.bl, p.br], 5: [p.tl, p.tr, p.c, p.bl, p.br], 6: [p.tl, p.tr, p.ml, p.mr, p.bl, p.br] };
    layouts[value].forEach(([cx, cy]) => {
      const r = value === 1 ? 30 : 23;
      ctx.fillStyle = value === 1 ? "#cc0000" : "#0f172a";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.28, 0, Math.PI * 2); ctx.fill();
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function create3DDieMesh() {
    const mats = [3, 4, 1, 6, 2, 5].map((val) =>
      new THREE.MeshPhysicalMaterial({ map: createDieFaceTexture(val), roughness: 0.16, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.12 })
    );
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), mats);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData = { kind: "dice" };
    return mesh;
  }

  function buildCenterDicePedestalAndDice() {
    dicePadMaterial = new THREE.MeshPhysicalMaterial({
      color: PLAYER_COLORS[0].int, roughness: 0.28, metalness: 0.1, clearcoat: 0.65,
      emissive: new THREE.Color(PLAYER_COLORS[0].int), emissiveIntensity: 0.12,
    });
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.15, 56), dicePadMaterial);
    baseDisc.position.y = 0.08; baseDisc.receiveShadow = true; baseDisc.castShadow = true; baseDisc.userData = { kind: "dice" };
    boardGroup.add(baseDisc);
    diceClickZone = baseDisc;

    diceGlowRingMat = new THREE.MeshStandardMaterial({
      color: PLAYER_COLORS[0].int, emissive: new THREE.Color(PLAYER_COLORS[0].int), emissiveIntensity: 0.55, roughness: 0.25,
    });
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.40, 0.045, 16, 60), diceGlowRingMat);
    innerRing.rotation.x = Math.PI / 2; innerRing.position.y = 0.165;
    boardGroup.add(innerRing);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.068, 16, 60),
      new THREE.MeshStandardMaterial({ color: 0xf4c430, metalness: 0.85, roughness: 0.2 })
    );
    goldRing.rotation.x = Math.PI / 2; goldRing.position.y = 0.15; goldRing.castShadow = true;
    boardGroup.add(goldRing);

    const d1 = create3DDieMesh(), d2 = create3DDieMesh();
    d1.position.set(-0.56, 0.58, 0.05); d2.position.set(0.56, 0.58, -0.05);
    d1.quaternion.copy(MathPhy.diceTargetQuaternion(6, 0.18)); d2.quaternion.copy(MathPhy.diceTargetQuaternion(1, -0.22));
    scene.add(d1); scene.add(d2);
    diceMeshes = [d1, d2];
  }

  function updateCenterDiceCircleColor() {
    const p = currentPlayer();
    if (!p || !dicePadMaterial || !diceGlowRingMat) return;
    dicePadMaterial.color.setHex(p.colorInt);
    dicePadMaterial.emissive.setHex(p.colorInt);
    diceGlowRingMat.color.setHex(p.colorInt);
    diceGlowRingMat.emissive.setHex(p.colorInt);
  }

  // =========================================================================
  // 11. POINTER & TOUCH RAYCASTING
  // =========================================================================
  function setupCanvasPointerEvents() {
    let downX = 0, downY = 0;
    el.canvas.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; });
    el.canvas.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 14) return;
      if (state.phase !== "READY_TO_ROLL" || !currentPlayer() || currentPlayer().isAI) return;
      const rect = el.canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects([diceClickZone, ...diceMeshes, ...tileMeshes]);
      if (hits.length === 0) return;
      const hitObj = hits[0].object;
      if (hitObj.userData.kind === "dice") rollDice();
      else if (hitObj.userData.kind === "tile") {
        const tile = state.tiles[hitObj.userData.tileId];
        if (isDeedTile(tile)) showDeedInspectModal(tile);
      }
    });
  }

  // =========================================================================
  // 12. REAL-TIME ANIMATION LOOP
  // =========================================================================
  function animateLoop() {
    requestAnimationFrame(animateLoop);
    const dt = Math.min(clock.getDelta(), 0.05);
    const nowSec = clock.elapsedTime;
    controls.update();

    if (diceGlowRingMat && dicePadMaterial) {
      if (state.phase === "READY_TO_ROLL") {
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * 4.4);
        diceGlowRingMat.emissiveIntensity = 0.35 + pulse * 0.55;
        dicePadMaterial.emissiveIntensity = 0.08 + pulse * 0.12;
      } else {
        diceGlowRingMat.emissiveIntensity = 0.2;
        dicePadMaterial.emissiveIntensity = 0.05;
      }
    }

    for (let i = buildingSprings.length - 1; i >= 0; i--) {
      const sp = buildingSprings[i];
      sp.elapsed += dt;
      const sc = MathPhy.dampedSpringScale(sp.elapsed);
      sp.group.scale.set(sc, sc, sc);
      if (sp.elapsed >= 0.65) { sp.group.scale.set(1, 1, 1); buildingSprings.splice(i, 1); }
    }

    if (diceAnim) {
      diceAnim.elapsed += dt;
      const u = Math.min(1, diceAnim.elapsed / diceAnim.duration);
      diceAnim.dice.forEach((d) => {
        const yBounce = MathPhy.dampedBounceY(diceAnim.elapsed, d.v0, CONFIG.DICE_GRAVITY, CONFIG.DICE_RESTITUTION);
        const s = MathPhy.smoothstep(u);
        d.mesh.position.set(THREE.MathUtils.lerp(d.startPos.x, d.endPos.x, s), 0.58 + yBounce, THREE.MathUtils.lerp(d.startPos.z, d.endPos.z, s));
        if (u < 0.72) {
          d.mesh.rotation.x += d.angVel.x * dt * (1 - u * 0.4);
          d.mesh.rotation.y += d.angVel.y * dt * (1 - u * 0.4);
          d.mesh.rotation.z += d.angVel.z * dt * (1 - u * 0.4);
        } else {
          d.mesh.quaternion.slerp(d.targetQuat, Math.min(1, ((u - 0.72) / 0.28) * 0.35 + 0.08));
        }
      });
      if (u >= 1) {
        diceAnim.dice.forEach((d) => { d.mesh.position.set(d.endPos.x, 0.58, d.endPos.z); d.mesh.quaternion.copy(d.targetQuat); });
        const cb = diceAnim.onComplete; diceAnim = null;
        if (cb) cb();
      }
    }

    if (pawnAnim) {
      pawnAnim.stepElapsed += dt;
      const u = Math.min(1, pawnAnim.stepElapsed / CONFIG.STEP_DURATION_SEC);
      const ease = MathPhy.smoothstep(u);
      const pawn = pawnMeshes[pawnAnim.playerId];
      pawn.position.set(
        THREE.MathUtils.lerp(pawnAnim.fromPos.x, pawnAnim.toPos.x, ease),
        CONFIG.CARD_HEIGHT + MathPhy.parabolicArc(u, CONFIG.HOP_HEIGHT),
        THREE.MathUtils.lerp(pawnAnim.fromPos.z, pawnAnim.toPos.z, ease)
      );
      const sq = MathPhy.hopSquashStretch(u);
      pawn.scale.set(sq.sx, sq.sy, sq.sz);

      if (u >= 1) {
        const player = state.players[pawnAnim.playerId];
        player.pos = pawnAnim.nextTileId;
        pawn.position.copy(pawnAnim.toPos);
        pawn.scale.set(1, 1, 1);
        playSFX("step");

        if (player.pos === 0) {
          player.cash += CONFIG.START_SALARY;
          playSFX("cash");
          showToast(`${player.name} passed START: +$${fmt(CONFIG.START_SALARY)} salary!`, "good");
          if (player.loan > 0) pawnAnim.lapInterest = Math.round(player.loan * CONFIG.LOAN_LAP_INTEREST);
          renderPlayersStrip();
        }

        pawnAnim.stepsLeft -= 1;
        if (pawnAnim.stepsLeft > 0) {
          pawnAnim.stepElapsed = 0;
          pawnAnim.fromPos.copy(pawnAnim.toPos);
          pawnAnim.nextTileId = (player.pos + 1) % 36;
          pawnAnim.toPos.copy(getPawnWorldPos(player.id, pawnAnim.nextTileId));
        } else {
          const interest = pawnAnim.lapInterest, doneCb = pawnAnim.onComplete;
          pawnAnim = null;
          setTimeout(() => doneCb(interest), 220);
        }
      }
    }
    renderer.render(scene, camera);
  }

  // =========================================================================
  // 13. STARTUP MODE SELECTOR, FINANCIAL HELPERS & TURN FLOW
  // =========================================================================
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const currentPlayer = () => state.players[state.currentPlayerIdx];
  const isDeedTile = (t) => t && (t.type === "deed" || t.type === "utility");
  const getZoneDeeds = (zone) => state.tiles.filter((t) => isDeedTile(t) && t.zone === zone);

  function renderSetupOptions() {
    el.btnModeAI.classList.toggle("selected", state.setupMode === "ai");
    el.btnModePVP.classList.toggle("selected", state.setupMode === "pvp");
    el.setupCountRow.innerHTML = "";

    const options = state.setupMode === "ai"
      ? [
          { label: "1 vs 1 AI", total: 2, bots: 1 },
          { label: "1 vs 2 AI", total: 3, bots: 2 },
          { label: "1 vs 3 AI", total: 4, bots: 3 },
        ]
      : [
          { label: "2 Players", total: 2, bots: 0 },
          { label: "3 Players", total: 3, bots: 0 },
          { label: "4 Players", total: 4, bots: 0 },
        ];

    el.setupCountLabel.textContent = state.setupMode === "ai"
      ? "Select AI Opponents:"
      : "Select Number of Players:";

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "count-btn" + (state.setupTotalPlayers === opt.total && state.setupBots === opt.bots ? " selected" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        state.setupTotalPlayers = opt.total;
        state.setupBots = opt.bots;
        renderSetupOptions();
      });
      el.setupCountRow.appendChild(btn);
    });
  }

  function openSetupModal() {
    clearTimeout(state.turnTimer);
    diceAnim = null;
    pawnAnim = null;
    closeModal();
    state.phase = "SETUP";
    renderSetupOptions();
    el.setupOverlay.classList.remove("hidden");
  }

  function hasCompleteSet(playerIdx, zone) {
    const group = getZoneDeeds(zone);
    return group.length > 0 && group.every((t) => t.ownerIdx === playerIdx && !t.mortgaged);
  }

  function calculateRentForBuild(tile, offices, tower, hasSet) {
    let rent = tile.baseRent;
    if (tile.type === "deed") {
      if (tower) rent = Math.round(tile.baseRent * 4.5 + offices * tile.baseRent * 0.5);
      else if (offices > 0) rent = Math.round(tile.baseRent * (1 + offices * 0.85));
    }
    if (hasSet) rent *= 2;
    return Math.round(rent * (state.market === "BULL" ? CONFIG.BULL_RENT_MULT : CONFIG.BEAR_RENT_MULT));
  }

  function calculateRent(tile) {
    if (!isDeedTile(tile) || tile.ownerIdx === null || tile.mortgaged) return 0;
    if (state.players[tile.ownerIdx].passportSeized) return 0;
    return calculateRentForBuild(tile, tile.offices, tile.tower, hasCompleteSet(tile.ownerIdx, tile.zone));
  }

  function getMortgagedExposure(playerIdx) {
    return state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === playerIdx && t.mortgaged)
      .reduce((sum, t) => sum + Math.round(t.price * CONFIG.MORTGAGE_RATE), 0);
  }

  function getBankExposure(player) {
    return player.loan + (CONFIG.START_VISA - player.visa) + getMortgagedExposure(player.id);
  }

  function checkPassportSeizure(player) {
    if (!player.passportSeized && getBankExposure(player) >= CONFIG.PASSPORT_SEIZURE_LIMIT) {
      player.passportSeized = true;
      playSFX("alert");
      showToast(`${player.name} reached $25,000 exposure — PASSPORT SEIZED & ACCOUNT FROZEN!`, "danger");
    }
  }

  function payAmount(player, amount, method = "split-cash") {
    if (amount <= 0) return true;
    if (method === "cash") { if (player.cash < amount) return false; player.cash -= amount; }
    else if (method === "visa") { if (player.visa < amount) return false; player.visa -= amount; }
    else if (method === "split-visa") {
      if (player.cash + player.visa < amount) return false;
      const v = Math.min(player.visa, amount); player.visa -= v; player.cash -= (amount - v);
    } else {
      if (player.cash + player.visa < amount) return false;
      const c = Math.min(player.cash, amount); player.cash -= c; player.visa -= (amount - c);
    }
    checkPassportSeizure(player);
    return true;
  }

  function showToast(text, kind = "") {
    clearTimeout(state.toastTimer);
    el.toastBanner.textContent = text;
    el.toastBanner.className = `toast-banner ${kind}`;
    state.toastTimer = setTimeout(() => el.toastBanner.classList.add("hidden"), 3600);
  }

  function initGame() {
    clearTimeout(state.turnTimer);
    diceAnim = null; pawnAnim = null;

    const count = state.setupTotalPlayers || 2;
    const bots = Math.min(state.setupBots || 0, count - 1);

    state.tiles = buildScatteredBoard();
    state.players = Array.from({ length: count }, (_, i) => {
      const isAI = i >= count - bots, clr = PLAYER_COLORS[i];
      return {
        id: i, name: isAI ? `AI ${clr.name}` : clr.name, short: clr.name[0], isAI,
        color: clr.hex, colorInt: clr.int, pos: 0, cash: CONFIG.START_CASH, visa: CONFIG.START_VISA,
        loan: 0, inDetention: false, passportSeized: false, stampedZones: [], bankrupt: false,
      };
    });

    state.currentPlayerIdx = 0; state.market = "BULL"; state.phase = "READY_TO_ROLL";
    state.lastRollTotal = 0; state.bonusRollEarned = false; state.doublesStreak = 0; state.pendingDebt = null;

    el.setupOverlay.classList.add("hidden");
    closeModal();
    rebuildBoardTiles3D();
    rebuildPawns3D();
    renderHUD();
    fitCameraToBoard();
    showToast("Tap Roll Dice, the center dice circle, or press Space to roll!", "bank");
  }

  function finishActionAndProceed(delayMs = 520) {
    clearTimeout(state.turnTimer);
    if (state.phase === "GAME_OVER") return;
    const p = currentPlayer();
    if (state.pendingDebt) { state.phase = "DEBT"; renderHUD(); showDebtSurvivalModal(); return; }
    if (state.bonusRollEarned && !p.inDetention && !p.passportSeized) {
      state.bonusRollEarned = false; state.phase = "READY_TO_ROLL"; renderHUD();
      showToast(`DOUBLES! ${p.name} rolls again!`, "good");
      if (p.isAI) state.turnTimer = setTimeout(rollDice, 800);
      return;
    }
    state.turnTimer = setTimeout(advanceToNextPlayer, p.isAI ? 850 : delayMs);
  }

  function advanceToNextPlayer() {
    clearTimeout(state.turnTimer);
    if (state.phase === "GAME_OVER" || state.pendingDebt) return;
    const total = state.players.length;
    let next = (state.currentPlayerIdx + 1) % total, guard = 0;
    while (state.players[next].bankrupt && guard < total) { next = (next + 1) % total; guard++; }

    state.currentPlayerIdx = next; state.phase = "READY_TO_ROLL";
    state.bonusRollEarned = false; state.doublesStreak = 0;
    playSFX("turn"); renderHUD();

    const p = currentPlayer();
    if (p.passportSeized) {
      if (p.isAI) StrategicAI.handleFrozenTurn(p); else showFrozenAccountModal(p);
      return;
    }
    if (p.isAI) state.turnTimer = setTimeout(() => StrategicAI.runTurnStart(p), 700);
    else if (p.inDetention) showDetentionModal(p);
  }

  // =========================================================================
  // 14. DICE ROLL & TILE LANDING
  // =========================================================================
  function rollDice() {
    const p = currentPlayer();
    if (!p || p.bankrupt || state.phase !== "READY_TO_ROLL" || state.pendingDebt) return;
    if (p.passportSeized) { if (p.isAI) StrategicAI.handleFrozenTurn(p); else showFrozenAccountModal(p); return; }

    clearTimeout(state.turnTimer);
    state.phase = "BUSY"; state.bonusRollEarned = false; renderHUD(); playSFX("dice");

    const d1 = Math.floor(Math.random() * 6) + 1, d2 = Math.floor(Math.random() * 6) + 1;
    const total = d1 + d2, isDoubles = d1 === d2;
    state.lastRollTotal = total;

    const endPos1 = new THREE.Vector3(-0.56 + (Math.random() - 0.5) * 0.22, 0.58, (Math.random() - 0.5) * 0.35);
    const endPos2 = new THREE.Vector3( 0.56 + (Math.random() - 0.5) * 0.22, 0.58, (Math.random() - 0.5) * 0.35);

    diceAnim = {
      elapsed: 0, duration: 1.15,
      dice: [
        { mesh: diceMeshes[0], startPos: diceMeshes[0].position.clone(), endPos: endPos1, v0: 9.2 + Math.random() * 1.4, angVel: new THREE.Vector3(14 + Math.random() * 5, 11 + Math.random() * 5, 13 + Math.random() * 5), targetQuat: MathPhy.diceTargetQuaternion(d1, Math.random() * Math.PI * 2) },
        { mesh: diceMeshes[1], startPos: diceMeshes[1].position.clone(), endPos: endPos2, v0: 9.6 + Math.random() * 1.4, angVel: new THREE.Vector3(-13 - Math.random() * 5, 13 + Math.random() * 5, -14 - Math.random() * 5), targetQuat: MathPhy.diceTargetQuaternion(d2, Math.random() * Math.PI * 2) },
      ],
      onComplete: () => {
        showToast(`${p.name} rolled ${d1} + ${d2} = ${total}${isDoubles ? " (DOUBLES!)" : ""}`);
        if (p.inDetention) {
          if (isDoubles) { p.inDetention = false; state.doublesStreak = 0; showToast(`${p.name} rolled doubles & escaped Detention!`, "good"); }
          else {
            if (p.isAI) { showToast(`${p.name} stays in Detention (rolled ${d1}+${d2}).`, "bank"); finishActionAndProceed(700); }
            else showInfoModal("Still in Detention", `Rolled ${d1} + ${d2}`, `<p><strong>${p.name}</strong> needed doubles to break free. Pay $1,500 bail or use Passport Escape next turn.</p>`, "#b45309");
            return;
          }
        } else if (isDoubles) {
          state.doublesStreak += 1;
          if (state.doublesStreak >= 3) { state.doublesStreak = 0; sendPlayerToDetention(p, "3 consecutive doubles"); return; }
          state.bonusRollEarned = true;
        } else {
          state.doublesStreak = 0;
        }

        startPawnSteps(p, total, (lapInterest) => {
          if (lapInterest > 0) {
            if (payAmount(p, lapInterest, "split-cash")) showToast(`10% lap loan interest ($${fmt(lapInterest)}) paid by ${p.name}.`, "bank");
            else if (p.isAI) { StrategicAI.payOrLiquidate(p, lapInterest, null, "10% Lap Loan Interest"); if (p.bankrupt) return; }
            else { state.pendingDebt = { amount: lapInterest, creditorIdx: null, reason: "10% Lap Loan Interest" }; showDebtSurvivalModal(); return; }
          }
          handleTileLanding(p, total);
        });
      },
    };
  }

  function startPawnSteps(player, steps, onComplete) {
    const startPos = getPawnWorldPos(player.id, player.pos);
    const nextTileId = (player.pos + 1) % 36;
    pawnAnim = { playerId: player.id, stepsLeft: steps, stepElapsed: 0, fromPos: startPos.clone(), toPos: getPawnWorldPos(player.id, nextTileId), nextTileId, lapInterest: 0, onComplete };
  }

  function sendPlayerToDetention(player, reasonText) {
    player.pos = 9; player.inDetention = true; state.bonusRollEarned = false; state.doublesStreak = 0;
    positionPawnAtTile(player.id, 9); playSFX("alert"); renderHUD();
    if (player.isAI) { showToast(`${player.name} sent to Detention (${reasonText})!`, "danger"); finishActionAndProceed(750); }
    else showInfoModal("Sent to Detention (Tile 9)", "Detained", `<p><strong>${player.name}</strong> was sent directly to Detention (${reasonText}). Do not pass START and do not collect $2,000.</p>`, "#cc0000");
  }

  function handleTileLanding(player, diceTotal) {
    const tile = state.tiles[player.pos];
    renderHUD();
    switch (tile.type) {
      case "start": finishActionAndProceed(520); break;
      case "detention": showToast(`${player.name} is just visiting Detention.`); finishActionAndProceed(520); break;
      case "gala":
        player.cash += CONFIG.GALA_BONUS; playSFX("cash"); renderHUD();
        if (player.isAI) { showToast(`${player.name} received +$1,000 Networking Gala bonus!`, "good"); finishActionAndProceed(700); }
        else showInfoModal("Networking Gala Bonus!", "+$1,000", `<p><strong>${player.name}</strong> attended Networking Gala and received <strong>+$1,000</strong> from Central Reserve!</p>`, "#6b21a8");
        break;
      case "resort":
        if (!player.passportSeized) {
          player.cash += CONFIG.RESORT_BONUS; playSFX("cash"); renderHUD();
          if (player.isAI) { showToast(`${player.name} collected +$500 Global Resort perk!`, "good"); finishActionAndProceed(700); }
          else showInfoModal("Global Resort VIP Stay", "+$500", `<p><strong>${player.name}</strong> checked in with an active Passport and received <strong>+$500</strong>!</p>`, "#0070c9");
        } else chargeEventFee(player, CONFIG.RESORT_FINE, "Global Resort (Seized Passport Fine)");
        break;
      case "tax": chargeEventFee(player, tile.amount, tile.name); break;
      case "event": resolveGlobalEventUNO(player, diceTotal); break;
      case "fortune": resolveFortuneChance(player, diceTotal); break;
      case "deed":
      case "utility":
        if (tile.ownerIdx === null) {
          if (player.isAI) { StrategicAI.evaluateUnownedPurchase(player, tile); finishActionAndProceed(850); }
          else showBuyDeedModal(player, tile);
        } else if (tile.ownerIdx === player.id) {
          if (player.isAI) { StrategicAI.evaluateOwnTileUpgrade(player, tile); finishActionAndProceed(850); }
          else showOwnPropertyBuildModal(player, tile);
        } else if (tile.mortgaged) {
          showToast(`${tile.name} is mortgaged — $0 rent.`); finishActionAndProceed(600);
        } else if (state.players[tile.ownerIdx].passportSeized) {
          showToast(`${state.players[tile.ownerIdx].name}'s account is frozen (Passport Seized) — $0 rent collected!`); finishActionAndProceed(650);
        } else {
          const rent = calculateRent(tile);
          const setTag = hasCompleteSet(tile.ownerIdx, tile.zone) ? " [2x SET]" : "";
          if (player.isAI) { StrategicAI.payOrLiquidate(player, rent, tile.ownerIdx, `Rent at ${tile.name}`); if (!player.bankrupt) finishActionAndProceed(750); }
          else showPaymentModal(player, rent, tile.ownerIdx, `Rent at ${tile.name}${setTag}`, tile);
        }
        break;
    }
  }

  // =========================================================================
  // 15. EXACT GLOBAL EVENT (UNO) & FORTUNE (CHANCE) EXECUTION
  // =========================================================================
  function collectFromAllOpponents(beneficiary, perPlayerAmount, reason) {
    let totalCollected = 0;
    state.players.forEach((other) => {
      if (other.id === beneficiary.id || other.bankrupt) return;
      const paid = Math.min(other.cash + other.visa, perPlayerAmount);
      if (paid > 0) { payAmount(other, paid, "split-cash"); beneficiary.cash += paid; totalCollected += paid; }
    });
    playSFX("cash"); renderHUD();
    showToast(`${beneficiary.name} collected $${fmt(totalCollected)} (${reason})!`, "good");
  }

  function resolveGlobalEventUNO(player, roll) {
    const entry = GLOBAL_EVENT_TABLE[roll], isProfit = roll % 2 === 0;
    const execute = () => {
      switch (roll) {
        case 2: player.pos = 18; positionPawnAtTile(player.id, 18); collectFromAllOpponents(player, 200, "Networking Gala Bonus"); finishActionAndProceed(550); break;
        case 4: player.cash += 2500; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 6: player.cash += 2000; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 8: collectFromAllOpponents(player, 500, "Corporate Anniversary"); finishActionAndProceed(550); break;
        case 10: player.cash += 1500; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 12: player.cash += 3000; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 3: sendPlayerToDetention(player, "Global Event: Under Investigation"); break;
        case 5: chargeEventFee(player, 2500, entry.name); break;
        case 7:
          player.passportSeized = true; state.bonusRollEarned = false; playSFX("alert"); renderHUD();
          showToast(`${player.name}'s Passport Seized! Account frozen until $25,000 is paid to Bank.`, "danger");
          finishActionAndProceed(750); break;
        case 9: {
          const owned = state.tiles.filter((t) => t.type === "deed" && t.ownerIdx === player.id);
          const o = owned.reduce((s, d) => s + d.offices, 0), tw = owned.reduce((s, d) => s + (d.tower ? 1 : 0), 0);
          const bill = o * 50 + tw * 100;
          if (bill === 0) { showToast(`${player.name} owns 0 huts — $0 repair bill!`, "good"); finishActionAndProceed(550); }
          else chargeEventFee(player, bill, `${entry.name} (${o}O × $50 + ${tw}T × $100)`);
          break;
        }
        case 11: chargeEventFee(player, 1500, entry.name); break;
      }
    };
    if (player.isAI) { showToast(`UNO #${player.pos} (Roll ${roll}): ${player.name} — ${entry.name}`, isProfit ? "good" : "danger"); execute(); }
    else showInfoModal(`Global Event (UNO #${player.pos}): ${entry.name}`, `Roll ${roll} • ${isProfit ? "EVEN PROFIT" : "ODD LOSS"}`, `<p><strong>${player.name}</strong> landed on Global Event with dice total <strong>${roll}</strong>.</p><div class="modal-callout ${isProfit ? "good" : "warn"}">${entry.desc}</div>`, isProfit ? "#15803d" : "#b91c1c", execute);
  }

  function resolveFortuneChance(player, roll) {
    const entry = FORTUNE_TABLE[roll], isProfit = roll % 2 === 1;
    const execute = () => {
      switch (roll) {
        case 3: player.cash += 2500; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 5: player.cash += 1000; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 7: {
          const cnt = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === player.id).length;
          if (cnt === 0) { showToast(`${player.name} owns 0 properties — $0 franchise collection.`); finishActionAndProceed(500); }
          else { collectFromAllOpponents(player, cnt * 100, `Franchise Collection (${cnt} cards × $100)`); finishActionAndProceed(550); }
          break;
        }
        case 9: player.cash += 2000; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 11: player.cash += 1500; playSFX("cash"); renderHUD(); finishActionAndProceed(500); break;
        case 2: chargeEventFee(player, 2000, entry.name); break;
        case 4: chargeEventFee(player, 1000, entry.name); break;
        case 6: chargeEventFee(player, 1500, entry.name); break;
        case 8: chargeEventFee(player, 3000, entry.name); break;
        case 10: sendPlayerToDetention(player, "Fortune: Regulatory Lockout"); break;
        case 12: chargeEventFee(player, 200, entry.name); break;
      }
    };
    if (player.isAI) { showToast(`Fortune #${player.pos} (Roll ${roll}): ${player.name} — ${entry.name}`, isProfit ? "good" : "danger"); execute(); }
    else showInfoModal(`Fortune (Chance #${player.pos}): ${entry.name}`, `Roll ${roll} • ${isProfit ? "ODD PROFIT" : "EVEN LOSS"}`, `<p><strong>${player.name}</strong> landed on Fortune with dice total <strong>${roll}</strong>.</p><div class="modal-callout ${isProfit ? "good" : "warn"}">${entry.desc}</div>`, isProfit ? "#047857" : "#991b1b", execute);
  }

  function chargeEventFee(player, amount, reason) {
    if (player.isAI) { StrategicAI.payOrLiquidate(player, amount, null, reason); if (!player.bankrupt) finishActionAndProceed(700); }
    else showPaymentModal(player, amount, null, reason);
  }

  // =========================================================================
  // 16. STRATEGIC COMPUTER AI
  // =========================================================================
  const StrategicAI = {
    estimateForwardRisk(player, fromPos = player.pos) {
      let expectedLoss = 0, maxThreat = 0;
      for (let roll = 2; roll <= 12; roll++) {
        const target = state.tiles[(fromPos + roll) % 36];
        let cost = 0;
        if (isDeedTile(target) && target.ownerIdx !== null && target.ownerIdx !== player.id) cost = calculateRent(target);
        else if (target.type === "tax") cost = target.amount;
        else if (target.type === "event" && roll % 2 === 1) cost = roll === 5 ? 2500 : roll === 11 ? 1500 : roll === 7 ? 3500 : 400;
        else if (target.type === "fortune" && roll % 2 === 0) cost = roll === 8 ? 3000 : roll === 2 ? 2000 : roll === 6 ? 1500 : roll === 4 ? 1000 : 200;
        expectedLoss += DICE_PROB[roll] * cost;
        if (cost > maxThreat) maxThreat = cost;
      }
      const distToStart = (36 - fromPos) % 36;
      if (player.loan > 0 && distToStart > 0 && distToStart <= 12) expectedLoss += Math.round(player.loan * CONFIG.LOAN_LAP_INTEREST) * 0.65;
      return { expectedLoss, maxThreat };
    },

    boardOpponentDanger(player) {
      let sumRent = 0, count = 0;
      state.tiles.forEach((t) => {
        if (isDeedTile(t) && t.ownerIdx !== null && t.ownerIdx !== player.id && !t.mortgaged) { sumRent += calculateRent(t); count++; }
      });
      return { totalRent: sumRent, oppCount: count, avgRent: count > 0 ? sumRent / count : 0 };
    },

    desiredSafetyReserve(player) {
      const { expectedLoss, maxThreat } = this.estimateForwardRisk(player);
      const boardStats = this.boardOpponentDanger(player);
      const loanBuffer = player.loan > 0 ? Math.round(player.loan * CONFIG.LOAN_LAP_INTEREST) + 500 : 0;
      const base = 1800 + expectedLoss * 1.65 + Math.min(maxThreat * 0.45, 3200) + loanBuffer;
      return Math.round(base * (boardStats.oppCount < 4 ? 0.65 : 1.0));
    },

    pickSafePaymentMethod(player, cost) {
      const exp = getBankExposure(player), cap = CONFIG.PASSPORT_SEIZURE_LIMIT - 4000;
      if (player.cash >= cost) return "cash";
      if (player.cash + player.visa < cost) return null;
      if (exp + Math.max(0, cost - player.cash) >= cap) return null;
      if (player.visa >= cost && player.cash < 2500 && exp + cost < cap) return "visa";
      return "split-cash";
    },

    runTurnStart(p) {
      if (!p || !p.isAI || p.bankrupt || state.phase !== "READY_TO_ROLL") return;
      const reserve = this.desiredSafetyReserve(p);

      while (p.loan > 0 && p.cash - CONFIG.LOAN_STEP >= reserve + 1200) {
        const repay = Math.min(CONFIG.LOAN_STEP, p.loan);
        p.cash -= repay; p.loan -= repay; playSFX("cash");
        showToast(`${p.name} repaid $${fmt(repay)} Bank Loan to save 10% lap interest.`, "bank");
      }

      if (CONFIG.START_VISA - p.visa >= 2000 && getBankExposure(p) >= 15000 && p.cash >= reserve + 2000) {
        p.cash -= 2000; p.visa += 2000;
        showToast(`${p.name} refilled $2,000 Visa to keep bank exposure safe.`, "bank");
      }

      const myMortgaged = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === p.id && t.mortgaged).sort((a, b) => b.price - a.price);
      for (const d of myMortgaged) {
        const payoff = Math.round(d.price * CONFIG.UNMORTGAGE_RATE);
        if (p.cash - payoff >= reserve + 1000) {
          p.cash -= payoff; d.mortgaged = false; refreshTileTexture(d.id); playSFX("cash");
          showToast(`${p.name} unmortgaged ${d.name} ($${fmt(payoff)}).`, "good");
          break;
        }
      }

      if (p.inDetention) {
        const unownedCount = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === null).length;
        const { avgRent, oppCount } = this.boardOpponentDanger(p);
        const staySafeInJail = unownedCount <= 5 && oppCount >= 6 && avgRent >= 1400;
        if (!staySafeInJail) {
          if (!p.passportSeized) { p.inDetention = false; showToast(`${p.name} used Passport Escape to grab remaining properties!`, "good"); }
          else if (p.cash >= CONFIG.BAIL_COST + reserve * 0.6) { payAmount(p, CONFIG.BAIL_COST, "cash"); p.inDetention = false; showToast(`${p.name} paid $1,500 bail.`, "bank"); }
        } else showToast(`${p.name} stays in Detention tactically to dodge high opponent rents.`, "bank");
      }

      renderHUD();
      state.turnTimer = setTimeout(() => { if (currentPlayer().id === p.id && state.phase === "READY_TO_ROLL") rollDice(); }, 650);
    },

    evaluateUnownedPurchase(player, tile) {
      const zoneDeeds = getZoneDeeds(tile.zone);
      const myInZone = zoneDeeds.filter((d) => d.ownerIdx === player.id).length;
      const oppCounts = {};
      zoneDeeds.forEach((d) => { if (d.ownerIdx !== null && d.ownerIdx !== player.id) oppCounts[d.ownerIdx] = (oppCounts[d.ownerIdx] || 0) + 1; });
      const completesMySet = myInZone + 1 === zoneDeeds.length;
      const blocksOppMonopoly = Math.max(0, ...Object.values(oppCounts)) === zoneDeeds.length - 1;
      const reserve = this.desiredSafetyReserve(player);

      let score = (calculateRentForBuild(tile, 0, false, completesMySet) / tile.price) * 340;
      if (completesMySet) score += 55;
      if (blocksOppMonopoly) score += 42;
      if (myInZone > 0) score += 18;
      score += state.market === "BULL" ? 8 : -10;

      const liquidSafe = player.cash + Math.max(0, Math.min(player.visa, CONFIG.PASSPORT_SEIZURE_LIMIT - 4500 - getBankExposure(player)));
      const budget = liquidSafe - (completesMySet || blocksOppMonopoly ? Math.round(reserve * 0.45) : reserve);

      if (budget < tile.price) {
        showToast(`${player.name} passed on ${tile.name} ($${fmt(tile.price)}) to keep a safe cash reserve.`, "bank");
        return;
      }
      if (!completesMySet && !blocksOppMonopoly && score < 34 && player.cash < tile.price * 2.2) {
        showToast(`${player.name} skipped ${tile.name} (low ROI in ${state.market} market).`, "bank");
        return;
      }

      const packages = tile.type === "deed"
        ? [
            { label: "Deed Only", offices: 0, tower: false, total: tile.price },
            { label: "+1 Office", offices: 1, tower: false, total: tile.price + tile.officeCost },
            { label: "+2 Offices", offices: 2, tower: false, total: tile.price + tile.officeCost * 2 },
            { label: "+3 Offices", offices: 3, tower: false, total: tile.price + tile.officeCost * 3 },
            { label: "+Tower", offices: 0, tower: true, total: tile.price + tile.towerCost },
          ]
        : [{ label: "Utility", offices: 0, tower: false, total: tile.price }];

      let bestPkg = packages[0], bestVal = -Infinity;
      const buildBudget = player.cash - reserve;
      packages.forEach((pkg) => {
        if (pkg.offices > 0 || pkg.tower) {
          if (pkg.total > buildBudget) return;
          if (state.market === "BEAR" && !completesMySet && (pkg.tower || pkg.offices >= 2)) return;
        }
        const rent = calculateRentForBuild(tile, pkg.offices, pkg.tower, completesMySet);
        const val = (rent / pkg.total) * 1000 + rent * (completesMySet ? 0.16 : 0.08) - pkg.total * 0.015;
        if (val > bestVal) { bestVal = val; bestPkg = pkg; }
      });

      const method = this.pickSafePaymentMethod(player, bestPkg.total);
      if (!method) {
        const fb = this.pickSafePaymentMethod(player, tile.price);
        if (!fb) { showToast(`${player.name} passed on ${tile.name} to avoid Visa exposure risk.`, "bank"); return; }
        bestPkg = packages[0];
        completeDeedPurchase(player, tile, bestPkg, fb);
      } else {
        completeDeedPurchase(player, tile, bestPkg, method);
      }

      if (completesMySet) showToast(`${player.name} bought ${tile.name} (${bestPkg.label}) — COMPLETED 2X SET!`, "good");
      else if (blocksOppMonopoly) showToast(`${player.name} bought ${tile.name} to block opponent's color set!`, "good");
    },

    evaluateOwnTileUpgrade(player, tile) {
      if (tile.type !== "deed" || tile.mortgaged) return;
      const reserve = this.desiredSafetyReserve(player), hasSet = hasCompleteSet(player.id, tile.zone), surplus = player.cash - reserve;
      if (surplus < tile.officeCost) { showToast(`${player.name} kept cash reserve instead of building on ${tile.name}.`, "bank"); return; }

      const candidates = [];
      for (let add = 1; add <= 3 - tile.offices; add++) candidates.push({ label: `+${add} Office Hut${add > 1 ? "s" : ""}`, offices: tile.offices + add, tower: tile.tower, cost: tile.officeCost * add });
      if (!tile.tower) candidates.push({ label: "Red Tower Hut", offices: tile.offices, tower: true, cost: tile.towerCost });

      const curRent = calculateRent(tile);
      let bestChoice = null, bestScore = 0;
      candidates.forEach((opt) => {
        if (opt.cost > surplus) return;
        const deltaRent = calculateRentForBuild(tile, opt.offices, opt.tower, hasSet) - curRent;
        const roi = deltaRent / opt.cost;
        if (roi >= (state.market === "BEAR" && !hasSet ? 0.34 : 0.22)) {
          const sc = roi * 100 + deltaRent * (hasSet ? 0.08 : 0.03);
          if (sc > bestScore) { bestScore = sc; bestChoice = opt; }
        }
      });

      if (!bestChoice) { showToast(`${player.name} ignored upgrade on ${tile.name} to conserve cash.`, "bank"); return; }
      if (payAmount(player, bestChoice.cost, "cash")) {
        tile.offices = bestChoice.offices; tile.tower = bestChoice.tower;
        rebuildBuildingsOnTile(tile.id, true); playSFX("build"); renderHUD();
        showToast(`${player.name} built ${bestChoice.label} on ${tile.name} ($${fmt(bestChoice.cost)})!`, "good");
      }
    },

    handleFrozenTurn(p) {
      if (p.cash + p.visa >= CONFIG.PASSPORT_RECLAIM_COST) {
        payAmount(p, CONFIG.PASSPORT_RECLAIM_COST, "split-cash"); p.passportSeized = false; playSFX("cash");
        showToast(`${p.name} paid $25,000 and unfroze their Passport!`, "good"); renderHUD();
        state.turnTimer = setTimeout(() => this.runTurnStart(p), 700);
      } else {
        showToast(`${p.name}'s account is frozen (Passport Seized) — turn skipped.`, "danger");
        state.turnTimer = setTimeout(advanceToNextPlayer, 850);
      }
    },

    payOrLiquidate(player, amount, creditorIdx, reason) {
      if (payAmount(player, amount, "split-cash")) {
        if (creditorIdx !== null) state.players[creditorIdx].cash += amount;
        showToast(`${player.name} paid $${fmt(amount)} (${reason}).`, "bank"); renderHUD(); return;
      }
      while (player.cash + player.visa < amount && player.loan < CONFIG.MAX_LOAN && getBankExposure(player) + CONFIG.LOAN_STEP < CONFIG.PASSPORT_SEIZURE_LIMIT) {
        const draw = Math.min(CONFIG.LOAN_STEP, CONFIG.MAX_LOAN - player.loan); player.loan += draw; player.cash += draw;
      }
      const owned = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === player.id && !t.mortgaged)
        .sort((a, b) => ((hasCompleteSet(player.id, a.zone) ? 1 : 0) - (hasCompleteSet(player.id, b.zone) ? 1 : 0)) || (a.price - b.price));
      for (const d of owned) {
        if (player.cash + player.visa >= amount) break;
        while ((d.tower || d.offices > 0) && player.cash + player.visa < amount) {
          const refund = Math.round((d.tower ? d.towerCost : d.officeCost) * CONFIG.BUILDING_BUYBACK_RATE);
          if (d.tower) d.tower = false; else d.offices -= 1;
          player.cash += refund; rebuildBuildingsOnTile(d.id, false);
        }
        if (player.cash + player.visa < amount && d.offices === 0 && !d.tower) {
          d.mortgaged = true; player.cash += Math.round(d.price * CONFIG.MORTGAGE_RATE); checkPassportSeizure(player); refreshTileTexture(d.id);
        }
      }
      while (player.cash + player.visa < amount && player.loan < CONFIG.MAX_LOAN) {
        const draw = Math.min(CONFIG.LOAN_STEP, CONFIG.MAX_LOAN - player.loan); player.loan += draw; player.cash += draw; checkPassportSeizure(player);
      }
      if (payAmount(player, amount, "split-cash")) {
        if (creditorIdx !== null) state.players[creditorIdx].cash += amount;
        showToast(`${player.name} restructured assets & paid $${fmt(amount)} (${reason}).`, "bank"); renderHUD();
      } else declareBankruptcy();
    },
  };

  // =========================================================================
  // 17. INTERACTIVE MODALS
  // =========================================================================
  function openModal({ title, badge = "", headerColor = "", bodyHTML, actions = [] }) {
    state.phase = "MODAL";
    el.modalTitle.textContent = title;
    el.modalBadge.textContent = badge;
    el.modalBadge.classList.toggle("hidden", !badge);
    el.modalHeader.style.background = headerColor || "linear-gradient(135deg, #0284c7, #1e3a8a)";
    el.modalHeader.style.color = headerColor === ZONE_COLORS.white ? "#0f172a" : "#ffffff";
    el.modalBody.innerHTML = bodyHTML;
    el.modalActions.innerHTML = "";
    actions.forEach((act) => {
      const btn = document.createElement("button");
      btn.textContent = act.label;
      if (act.cls) btn.className = act.cls;
      if (act.disabled) btn.disabled = true;
      btn.addEventListener("click", () => { if (act.onClick) act.onClick(); });
      el.modalActions.appendChild(btn);
    });
    el.modalOverlay.classList.remove("hidden");
  }

  const closeModal = () => el.modalOverlay.classList.add("hidden");

  function showBuyDeedModal(player, tile) {
    const packages = tile.type === "deed"
      ? [
          { id: "deed",  label: "Deed Only",                     offices: 0, tower: false, addCost: 0,                   total: tile.price },
          { id: "off1",  label: "Deed + 1 Office Hut",           offices: 1, tower: false, addCost: tile.officeCost,     total: tile.price + tile.officeCost },
          { id: "off2",  label: "Deed + 2 Office Huts",          offices: 2, tower: false, addCost: tile.officeCost * 2, total: tile.price + tile.officeCost * 2 },
          { id: "off3",  label: "Deed + 3 Office Huts",          offices: 3, tower: false, addCost: tile.officeCost * 3, total: tile.price + tile.officeCost * 3 },
          { id: "tower", label: "Deed + Red Tower Hut (Direct)", offices: 0, tower: true,  addCost: tile.towerCost,      total: tile.price + tile.towerCost },
        ]
      : [{ id: "deed", label: "Utility Deed Only", offices: 0, tower: false, addCost: 0, total: tile.price }];

    let selectedPkg = packages[0];
    const willCompleteSet = getZoneDeeds(tile.zone).filter((d) => d.ownerIdx === player.id && !d.mortgaged).length + 1 === getZoneDeeds(tile.zone).length;

    const renderOffer = () => {
      const totalCost = selectedPkg.total;
      const canCash = player.cash >= totalCost, canVisa = player.visa >= totalCost, canSplit = !canCash && !canVisa && (player.cash + player.visa >= totalCost);
      const previewRent = calculateRentForBuild(tile, selectedPkg.offices, selectedPkg.tower, willCompleteSet);

      const pkgHTML = packages.map((pkg) => {
        const rentEst = calculateRentForBuild(tile, pkg.offices, pkg.tower, willCompleteSet);
        const priceLine = pkg.addCost > 0 ? `$${fmt(tile.price)} + $${fmt(pkg.addCost)} = $${fmt(pkg.total)}` : `$${fmt(pkg.total)}`;
        return `<div class="pkg-option ${pkg.id === selectedPkg.id ? "selected" : ""} ${pkg.tower ? "pkg-tower" : ""}" data-pkg="${pkg.id}"><div class="pkg-label">${pkg.label}</div><div class="pkg-price">${priceLine}</div><div class="pkg-sub">Rent: $${fmt(rentEst)}${willCompleteSet ? " (2x Set!)" : ""}</div></div>`;
      }).join("");

      const actions = [];
      if (canCash) actions.push({ label: `Buy Cash ($${fmt(totalCost)})`, cls: "btn-success", onClick: () => { completeDeedPurchase(player, tile, selectedPkg, "cash"); closeModal(); finishActionAndProceed(480); } });
      if (canVisa) actions.push({ label: `Buy Visa ($${fmt(totalCost)})`, cls: "btn-primary", onClick: () => { completeDeedPurchase(player, tile, selectedPkg, "visa"); closeModal(); finishActionAndProceed(480); } });
      if (canSplit) actions.push({ label: `Split Cash+Visa ($${fmt(totalCost)})`, cls: "btn-gold", onClick: () => { completeDeedPurchase(player, tile, selectedPkg, "split-cash"); closeModal(); finishActionAndProceed(480); } });
      if (!canCash && !canVisa && !canSplit) actions.push({ label: `Need $${fmt(totalCost)} (Have $${fmt(player.cash + player.visa)})`, disabled: true });
      actions.push({ label: "Ignore / Don't Buy", onClick: () => { showToast(`${player.name} ignored ${tile.name}.`); closeModal(); finishActionAndProceed(380); } });

      openModal({
        title: `Buy Deed: ${tile.name}`, badge: `${tile.zone.toUpperCase()} • $${fmt(tile.price)}`, headerColor: ZONE_COLORS[tile.zone],
        bodyHTML: `<p><strong>${player.name}</strong> landed on unowned <strong>${tile.name}</strong> (Cash: <strong>$${fmt(player.cash)}</strong> | Visa: <strong>$${fmt(player.visa)}</strong>).</p><div class="build-pkg-title">${tile.type === "deed" ? "Buy Deed Only or Add Office / Tower Huts Now:" : "Utility Deed Offer:"}</div><div class="build-pkg-grid">${pkgHTML}</div><div class="pkg-summary-bar"><span>Selected: <strong>${selectedPkg.label}</strong></span><span>Total: <strong>$${fmt(totalCost)}</strong> (Rent $${fmt(previewRent)})</span></div><div class="modal-callout">You can build later <strong>only when you land on ${tile.name} again</strong>.</div>`,
        actions,
      });

      el.modalBody.querySelectorAll(".pkg-option").forEach((card) => {
        card.addEventListener("click", () => {
          const found = packages.find((pk) => pk.id === card.dataset.pkg);
          if (found) { selectedPkg = found; renderOffer(); }
        });
      });
    };
    renderOffer();
  }

  function completeDeedPurchase(player, tile, pkg, method) {
    if (!payAmount(player, pkg.total, method)) return;
    tile.ownerIdx = player.id; tile.offices = pkg.offices; tile.tower = pkg.tower;
    if (!player.stampedZones.includes(tile.zone)) player.stampedZones.push(tile.zone);
    refreshTileTexture(tile.id);
    if (hasCompleteSet(player.id, tile.zone)) getZoneDeeds(tile.zone).forEach((d) => refreshTileTexture(d.id));
    rebuildBuildingsOnTile(tile.id, true);
    playSFX(pkg.offices > 0 || pkg.tower ? "build" : "cash");
    renderHUD();
    const buildText = pkg.tower ? " + Red Tower Hut" : pkg.offices > 0 ? ` + ${pkg.offices} Office Hut(s)` : "";
    showToast(`${player.name} bought ${tile.name}${buildText} for $${fmt(pkg.total)}!`, "good");
  }

  function showOwnPropertyBuildModal(player, tile) {
    if (tile.type !== "deed" || tile.mortgaged) { showToast(`${player.name} landed on own ${tile.name}.`); finishActionAndProceed(600); return; }
    const options = [];
    for (let add = 1; add <= 3 - tile.offices; add++) options.push({ id: `off${add}`, label: `Build +${add} Office Hut${add > 1 ? "s" : ""}`, offices: tile.offices + add, tower: tile.tower, cost: tile.officeCost * add });
    if (!tile.tower) options.push({ id: "tower", label: "Build Red Tower Hut", offices: tile.offices, tower: true, cost: tile.towerCost });
    if (options.length === 0) { showToast(`${tile.name} is fully developed (3 Offices + Tower)!`); finishActionAndProceed(600); return; }

    let selected = options[0];
    const hasSet = hasCompleteSet(player.id, tile.zone);
    const renderBuild = () => {
      const canCash = player.cash >= selected.cost, canVisa = player.visa >= selected.cost, canSplit = !canCash && !canVisa && (player.cash + player.visa >= selected.cost);
      const gridHTML = options.map((opt) => `<div class="pkg-option ${opt.id === selected.id ? "selected" : ""} ${opt.id === "tower" ? "pkg-tower" : ""}" data-opt="${opt.id}"><div class="pkg-label">${opt.label}</div><div class="pkg-price">$${fmt(opt.cost)}</div><div class="pkg-sub">New Rent: $${fmt(calculateRentForBuild(tile, opt.offices, opt.tower, hasSet))}</div></div>`).join("");
      const doBuild = (method) => {
        if (!payAmount(player, selected.cost, method)) return;
        tile.offices = selected.offices; tile.tower = selected.tower;
        rebuildBuildingsOnTile(tile.id, true); playSFX("build"); renderHUD();
        showToast(`${player.name} built on ${tile.name} (${selected.label}) for $${fmt(selected.cost)}!`, "good");
        closeModal(); finishActionAndProceed(480);
      };
      const actions = [];
      if (canCash) actions.push({ label: `Build Cash ($${fmt(selected.cost)})`, cls: "btn-success", onClick: () => doBuild("cash") });
      if (canVisa) actions.push({ label: `Build Visa ($${fmt(selected.cost)})`, cls: "btn-primary", onClick: () => doBuild("visa") });
      if (canSplit) actions.push({ label: `Split Cash+Visa ($${fmt(selected.cost)})`, cls: "btn-gold", onClick: () => doBuild("split-cash") });
      actions.push({ label: "Ignore / Do Not Build", onClick: () => { showToast(`${player.name} chose not to build on ${tile.name}.`); closeModal(); finishActionAndProceed(380); } });

      openModal({
        title: `Your Deed: ${tile.name}`, badge: `${tile.offices} Office(s)${tile.tower ? " + Tower" : ""}`, headerColor: ZONE_COLORS[tile.zone],
        bodyHTML: `<p><strong>${player.name}</strong> landed on their own card <strong>${tile.name}</strong>! Build now or ignore.</p><div class="build-pkg-title">Choose Upgrade (Current Rent: $${fmt(calculateRent(tile))}):</div><div class="build-pkg-grid">${gridHTML}</div>`,
        actions,
      });
      el.modalBody.querySelectorAll(".pkg-option").forEach((card) => {
        card.addEventListener("click", () => {
          const found = options.find((o) => o.id === card.dataset.opt);
          if (found) { selected = found; renderBuild(); }
        });
      });
    };
    renderBuild();
  }

  function showDeedInspectModal(tile) {
    const p = currentPlayer(), isMine = tile.ownerIdx === p.id && !p.isAI;
    const ownerName = tile.ownerIdx === null ? "Central Reserve" : state.players[tile.ownerIdx].name;
    const isSet = tile.ownerIdx !== null && hasCompleteSet(tile.ownerIdx, tile.zone);
    const activeRent = tile.ownerIdx !== null ? calculateRent(tile) : tile.baseRent;
    const actions = [];

    if (isMine) {
      if (tile.type === "deed" && (tile.tower || tile.offices > 0)) {
        const refund = Math.round((tile.tower ? tile.towerCost : tile.officeCost) * CONFIG.BUILDING_BUYBACK_RATE);
        actions.push({ label: `Sell ${tile.tower ? "Tower" : "Office"} (+$${fmt(refund)})`, onClick: () => { if (tile.tower) tile.tower = false; else tile.offices -= 1; p.cash += refund; rebuildBuildingsOnTile(tile.id, false); playSFX("cash"); renderHUD(); showDeedInspectModal(tile); } });
      }
      if (!tile.mortgaged) {
        const payout = Math.round(tile.price * CONFIG.MORTGAGE_RATE);
        actions.push({ label: `Mortgage (+$${fmt(payout)})`, disabled: tile.offices > 0 || tile.tower, onClick: () => { tile.mortgaged = true; p.cash += payout; checkPassportSeizure(p); refreshTileTexture(tile.id); playSFX("cash"); renderHUD(); showDeedInspectModal(tile); } });
      } else {
        const payoff = Math.round(tile.price * CONFIG.UNMORTGAGE_RATE);
        actions.push({ label: `Unmortgage ($${fmt(payoff)})`, cls: "btn-primary", disabled: p.cash + p.visa < payoff, onClick: () => { if (payAmount(p, payoff, "split-cash")) { tile.mortgaged = false; refreshTileTexture(tile.id); playSFX("cash"); renderHUD(); showDeedInspectModal(tile); } } });
      }
    }
    actions.push({ label: "Close", onClick: () => { closeModal(); state.phase = "READY_TO_ROLL"; renderHUD(); } });

    openModal({
      title: `Deed Info: ${tile.name}`, badge: `${tile.zone.toUpperCase()}${isSet ? " • 2X SET" : ""}`, headerColor: ZONE_COLORS[tile.zone],
      bodyHTML: `<table class="modal-rent-table"><tr><td>Owner</td><td>${ownerName}</td></tr><tr><td>Deed Price</td><td>$${fmt(tile.price)}</td></tr><tr><td>Active Rent (${state.market})</td><td>$${fmt(activeRent)}</td></tr><tr><td>Mortgage Value (50%)</td><td>$${fmt(tile.price * CONFIG.MORTGAGE_RATE)}</td></tr>${tile.type === "deed" ? `<tr><td>Office / Tower Cost</td><td>$${fmt(tile.officeCost)} / $${fmt(tile.towerCost)}</td></tr><tr><td>Huts Built</td><td>${tile.mortgaged ? "Mortgaged" : `${tile.offices} Office(s)${tile.tower ? " + Tower" : ""}`}</td></tr>` : ""}</table>${isMine && tile.type === "deed" ? `<div class="modal-callout">Land directly on <strong>${tile.name}</strong> again to build Office or Tower huts.</div>` : ""}`,
      actions,
    });
  }

  function showFrozenAccountModal(player) {
    const liquid = player.cash + player.visa;
    openModal({
      title: `ACCOUNT FROZEN — ${player.name}`, badge: "PASSPORT SEIZED", headerColor: "#b91c1c",
      bodyHTML: `<p><strong>${player.name}</strong>'s Passport is held by the Central Reserve. Account is frozen until <strong>$25,000</strong> is paid to reclaim it.</p><div class="modal-callout warn">Liquid Funds: <strong>$${fmt(liquid)}</strong> (Cash $${fmt(player.cash)} + Visa $${fmt(player.visa)}).</div>`,
      actions: [
        { label: "Pay $25,000 to Unfreeze", cls: "btn-success", disabled: liquid < CONFIG.PASSPORT_RECLAIM_COST, onClick: () => { if (!payAmount(player, CONFIG.PASSPORT_RECLAIM_COST, "split-cash")) return; player.passportSeized = false; playSFX("cash"); showToast(`${player.name} reclaimed their Passport!`, "good"); closeModal(); state.phase = "READY_TO_ROLL"; renderHUD(); } },
        { label: "Raise Funds (Loan / Mortgage / Sell)", cls: "btn-primary", onClick: () => { closeModal(); state.pendingDebt = { amount: CONFIG.PASSPORT_RECLAIM_COST, creditorIdx: null, reason: "Reclaim Seized Passport ($25,000)", isPassportUnfreeze: true }; showDebtSurvivalModal(); } },
        { label: "Skip Turn (Stay Frozen)", onClick: () => { closeModal(); state.phase = "READY_TO_ROLL"; advanceToNextPlayer(); } },
        { label: "Declare Bankruptcy", cls: "btn-danger", onClick: () => { closeModal(); declareBankruptcy(); } },
      ],
    });
  }

  function showBankModal() {
    if (state.phase !== "READY_TO_ROLL") return;
    const p = currentPlayer();
    if (!p || p.isAI) return;
    const renderBank = () => {
      const visaUsed = CONFIG.START_VISA - p.visa, mortExp = getMortgagedExposure(p.id), exposure = getBankExposure(p);
      const stampsHTML = p.stampedZones.length === 0 ? `<span style="color:#64748b;font-size:0.74rem;">No color zones stamped yet.</span>` : p.stampedZones.map((z) => `<span class="stamp-pill" style="background:${ZONE_COLORS[z]};color:${z === "white" ? "#0f172a" : "#fff"}">${z}</span>`).join("");
      openModal({
        title: `Central Reserve Bank — ${p.name}`, badge: `Exposure $${fmt(exposure)} / $25k`, headerColor: "#b45309",
        bodyHTML: `<div class="bank-modal-stats"><div class="bank-stat-box">Cash On Hand<strong>$${fmt(p.cash)}</strong></div><div class="bank-stat-box">Visa Credit Left<strong>$${fmt(p.visa)} / $10k</strong></div><div class="bank-stat-box">Bank Loan (10%/lap)<strong>$${fmt(p.loan)} / $12k</strong></div><div class="bank-stat-box">Mortgages Held<strong>$${fmt(mortExp)}</strong></div></div><div class="build-pkg-title">Passport Zone Stamps</div><div class="stamps-row">${stampsHTML}</div>`,
        actions: [
          { label: `Loan +$2,000 ($${fmt(p.loan)}/$12k)`, cls: "btn-primary", disabled: p.loan >= CONFIG.MAX_LOAN, onClick: () => { const d = Math.min(CONFIG.LOAN_STEP, CONFIG.MAX_LOAN - p.loan); p.loan += d; p.cash += d; checkPassportSeizure(p); playSFX("cash"); renderHUD(); renderBank(); } },
          { label: "Repay Loan -$2,000", disabled: p.loan <= 0 || p.cash <= 0, onClick: () => { const pay = Math.min(CONFIG.LOAN_STEP, p.loan, p.cash); p.cash -= pay; p.loan -= pay; playSFX("cash"); renderHUD(); renderBank(); } },
          { label: "Refill Visa +$2,000", cls: "btn-success", disabled: visaUsed <= 0 || p.cash <= 0, onClick: () => { const r = Math.min(2000, visaUsed, p.cash); p.cash -= r; p.visa += r; playSFX("cash"); renderHUD(); renderBank(); } },
          { label: `Flip Market (${state.market})`, cls: "btn-gold", onClick: () => { state.market = state.market === "BULL" ? "BEAR" : "BULL"; playSFX("dice"); showToast(`Central Reserve flipped to ${state.market} MARKET!`, "bank"); renderHUD(); renderBank(); } },
          { label: "Return to Board", onClick: () => { closeModal(); state.phase = "READY_TO_ROLL"; renderHUD(); } },
        ],
      });
    };
    renderBank();
  }

  function showDetentionModal(player) {
    openModal({
      title: `Detention (Tile 9) — ${player.name}`, badge: "Detained", headerColor: "#d9480f",
      bodyHTML: `<p><strong>${player.name}</strong> is in Detention. Roll doubles, pay <strong>$1,500</strong> bail, or use your Passport to escape.</p>`,
      actions: [
        { label: "Roll for Doubles", cls: "btn-primary", onClick: () => { closeModal(); state.phase = "READY_TO_ROLL"; rollDice(); } },
        { label: "Pay $1,500 Bail", cls: "btn-gold", disabled: player.cash + player.visa < CONFIG.BAIL_COST, onClick: () => { if (payAmount(player, CONFIG.BAIL_COST, "split-cash")) { player.inDetention = false; playSFX("cash"); showToast(`${player.name} paid $1,500 bail!`, "good"); closeModal(); state.phase = "READY_TO_ROLL"; renderHUD(); } } },
        { label: "Use Passport Escape", cls: "btn-success", disabled: player.passportSeized, onClick: () => { player.inDetention = false; playSFX("cash"); showToast(`${player.name} escaped Detention via Passport!`, "good"); closeModal(); state.phase = "READY_TO_ROLL"; renderHUD(); } },
      ],
    });
  }

  function showPaymentModal(player, amount, creditorIdx, reason, tile = null) {
    const creditorName = creditorIdx === null ? "Central Reserve" : state.players[creditorIdx].name;
    const canCash = player.cash >= amount, canVisa = player.visa >= amount, canSplit = !canCash && !canVisa && (player.cash + player.visa >= amount);
    const extraInfo = tile
      ? `<table class="modal-rent-table"><tr><td>Property</td><td>${tile.name}</td></tr><tr><td>Buildings</td><td>${tile.type === "utility" ? "White Utility" : tile.tower ? `Tower + ${tile.offices} Office(s)` : `${tile.offices} Office(s)`}</td></tr><tr><td>Complete Set Bonus</td><td>${hasCompleteSet(tile.ownerIdx, tile.zone) ? "Yes (2x Rent)" : "No"}</td></tr><tr><td>Market Cycle</td><td>${state.market} (${state.market === "BULL" ? "+25%" : "-25%"})</td></tr><tr><td><strong>Total Due</strong></td><td><strong>$${fmt(amount)}</strong></td></tr></table>`
      : `<div class="modal-callout warn"><strong>Amount Due: $${fmt(amount)}</strong> payable to <strong>${creditorName}</strong> (${reason}).</div>`;

    const finishPay = (method) => {
      if (!payAmount(player, amount, method)) return;
      if (creditorIdx !== null) state.players[creditorIdx].cash += amount;
      playSFX("cash"); showToast(`${player.name} paid $${fmt(amount)} to ${creditorName}.`, "bank");
      closeModal(); renderHUD(); finishActionAndProceed(480);
    };
    const actions = [];
    if (canCash) actions.push({ label: `Pay Cash ($${fmt(amount)})`, cls: "btn-primary", onClick: () => finishPay("cash") });
    if (canVisa) actions.push({ label: `Pay Visa ($${fmt(amount)})`, cls: "btn-gold", onClick: () => finishPay("visa") });
    if (canSplit) actions.push({ label: `Split Cash+Visa ($${fmt(amount)})`, cls: "btn-gold", onClick: () => finishPay("split-cash") });
    if (!canCash && !canVisa && !canSplit) actions.push({ label: "Raise Funds (Loan / Mortgage / Sell 50%)", cls: "btn-danger", onClick: () => { state.pendingDebt = { amount, creditorIdx, reason }; playSFX("alert"); closeModal(); showDebtSurvivalModal(); } });

    openModal({
      title: creditorIdx === null ? "Central Reserve Charge" : `Rent Due to ${creditorName}`, badge: `$${fmt(amount)}`,
      headerColor: tile ? ZONE_COLORS[tile.zone] : "#cc0000",
      bodyHTML: `<p><strong>${player.name}</strong> owes <strong>$${fmt(amount)}</strong> (${reason}).</p>${extraInfo}`,
      actions,
    });
  }

  function showDebtSurvivalModal() {
    const p = currentPlayer();
    if (!state.pendingDebt) return;
    const { amount, creditorIdx, reason, isPassportUnfreeze } = state.pendingDebt;
    const liquid = p.cash + p.visa;
    const assetRows = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === p.id).map((d) => {
      if (d.type === "deed" && (d.tower || d.offices > 0)) {
        const refund = Math.round((d.tower ? d.towerCost : d.officeCost) * CONFIG.BUILDING_BUYBACK_RATE);
        return `<div class="survival-row"><span><strong>${d.name}</strong> (${d.tower ? "Tower" : `${d.offices}O`})</span><button data-sell-id="${d.id}">Sell 50% (+$${fmt(refund)})</button></div>`;
      }
      if (!d.mortgaged) return `<div class="survival-row"><span><strong>${d.name}</strong></span><button data-mort-id="${d.id}">Mortgage (+$${fmt(Math.round(d.price * CONFIG.MORTGAGE_RATE))})</button></div>`;
      return "";
    }).join("");

    const actions = [
      { label: `Take Loan +$2,000 ($${fmt(p.loan)}/$12k)`, cls: "btn-primary", disabled: p.loan >= CONFIG.MAX_LOAN, onClick: () => { const d = Math.min(CONFIG.LOAN_STEP, CONFIG.MAX_LOAN - p.loan); p.loan += d; p.cash += d; playSFX("cash"); renderHUD(); showDebtSurvivalModal(); } },
      { label: `Pay $${fmt(amount)}`, cls: "btn-success", disabled: liquid < amount, onClick: () => { if (!payAmount(p, amount, "split-cash")) return; if (creditorIdx !== null) state.players[creditorIdx].cash += amount; if (isPassportUnfreeze) p.passportSeized = false; state.pendingDebt = null; playSFX("cash"); showToast(`${p.name} paid $${fmt(amount)}!`, "good"); closeModal(); if (isPassportUnfreeze) { state.phase = "READY_TO_ROLL"; renderHUD(); } else { renderHUD(); finishActionAndProceed(450); } } },
    ];
    if (isPassportUnfreeze) actions.push({ label: "Back (Stay Frozen)", onClick: () => { state.pendingDebt = null; closeModal(); showFrozenAccountModal(p); } });
    else actions.push({ label: "Declare Bankruptcy", cls: "btn-danger", onClick: () => { closeModal(); declareBankruptcy(); } });

    openModal({
      title: `Raise Funds — ${p.name}`, badge: `Need $${fmt(amount)}`, headerColor: "#b91c1c",
      bodyHTML: `<p><strong>${p.name}</strong> needs <strong>$${fmt(amount)}</strong> (${reason}). Available: <strong>$${fmt(liquid)}</strong>.</p><div class="survival-list">${assetRows || `<span style="color:#64748b;font-size:0.75rem;">No unmortgaged deeds available.</span>`}</div>`,
      actions,
    });

    el.modalBody.querySelectorAll("[data-sell-id]").forEach((btn) => btn.addEventListener("click", () => {
      const d = state.tiles[Number(btn.dataset.sellId)];
      const refund = Math.round((d.tower ? d.towerCost : d.officeCost) * CONFIG.BUILDING_BUYBACK_RATE);
      if (d.tower) d.tower = false; else d.offices -= 1;
      p.cash += refund; rebuildBuildingsOnTile(d.id, false); playSFX("cash"); renderHUD(); showDebtSurvivalModal();
    }));
    el.modalBody.querySelectorAll("[data-mort-id]").forEach((btn) => btn.addEventListener("click", () => {
      const d = state.tiles[Number(btn.dataset.mortId)];
      d.mortgaged = true; p.cash += Math.round(d.price * CONFIG.MORTGAGE_RATE); refreshTileTexture(d.id); playSFX("cash"); renderHUD(); showDebtSurvivalModal();
    }));
  }

  function showInfoModal(title, badge, bodyHTML, headerColor = "", afterClose = null) {
    openModal({
      title, badge, headerColor, bodyHTML,
      actions: [{ label: "Continue", cls: "btn-primary", onClick: () => { closeModal(); if (afterClose) afterClose(); else finishActionAndProceed(400); } }],
    });
  }

  function declareBankruptcy() {
    const p = currentPlayer();
    p.bankrupt = true;
    positionPawnAtTile(p.id, p.pos);
    state.tiles.forEach((t) => {
      if (t.ownerIdx === p.id) { t.ownerIdx = null; t.offices = 0; t.tower = false; t.mortgaged = false; refreshTileTexture(t.id); rebuildBuildingsOnTile(t.id, false); }
    });
    state.pendingDebt = null; playSFX("alert");
    showToast(`${p.name} declared BANKRUPTCY! Deeds returned to Central Reserve.`, "danger");

    const active = state.players.filter((pl) => !pl.bankrupt);
    if (active.length === 1) {
      state.phase = "GAME_OVER"; renderHUD();
      showInfoModal("SUPREME TYCOON VICTORY!", active[0].name, `<p><strong>${active[0].name}</strong> wins International Business 3D with <strong>$${fmt(active[0].cash)}</strong> cash and <strong>$${fmt(active[0].visa)}</strong> Visa!</p>`, "#d97706", () => {});
      return;
    }
    advanceToNextPlayer();
  }

  // =========================================================================
  // 18. HUD RENDERING, EVENTS & BOOT
  // =========================================================================
  function renderHUD() {
    renderPlayersStrip();
    updateCenterDiceCircleColor();
    const isBull = state.market === "BULL";
    if (el.marketPill) {
      el.marketPill.textContent = isBull ? "BULL (+25%)" : "BEAR (-25%)";
      el.marketPill.classList.toggle("bear", !isBull);
    }
    if (el.btnRollDice) {
      const p = currentPlayer();
      el.btnRollDice.disabled = state.phase !== "READY_TO_ROLL" || !p || p.isAI;
    }
  }

  function renderPlayersStrip() {
    el.playersStrip.innerHTML = "";
    state.players.forEach((p) => {
      const ownedCount = state.tiles.filter((t) => isDeedTile(t) && t.ownerIdx === p.id).length;
      const card = document.createElement("div");
      card.className = `player-pill${p.id === state.currentPlayerIdx ? " active" : ""}${p.passportSeized ? " frozen" : ""}${p.bankrupt ? " bankrupt" : ""}`;
      card.innerHTML = `<div class="p-avatar" style="background:${p.color}">${p.short}</div><div class="p-info"><div class="p-top-row"><span class="p-name">${p.name}${p.inDetention ? " [JAIL]" : ""}</span><span class="p-passport ${p.passportSeized ? "seized" : ""}">${p.passportSeized ? "FROZEN" : "PASSPORT OK"}</span></div><div class="p-metrics"><span>Cash <strong>$${fmt(p.cash)}</strong></span><span>Visa <strong>$${fmt(p.visa)}</strong></span><span>Loan <strong>$${fmt(p.loan)}</strong></span><span>Deeds <strong>${ownedCount}</strong></span></div></div>`;
      el.playersStrip.appendChild(card);
    });
  }

  el.btnModeAI.addEventListener("click", () => {
    state.setupMode = "ai";
    state.setupTotalPlayers = 2;
    state.setupBots = 1;
    renderSetupOptions();
  });

  el.btnModePVP.addEventListener("click", () => {
    state.setupMode = "pvp";
    state.setupTotalPlayers = 2;
    state.setupBots = 0;
    renderSetupOptions();
  });

  el.btnStartMatch.addEventListener("click", initGame);
  if (el.btnRollDice) el.btnRollDice.addEventListener("click", rollDice);
  el.btnOpenBank.addEventListener("click", showBankModal);
  el.btnNewGame.addEventListener("click", openSetupModal);
  el.btnZoomIn.addEventListener("click", () => zoomCamera(0.84));
  el.btnZoomOut.addEventListener("click", () => zoomCamera(1.18));
  el.btnResetCam.addEventListener("click", fitCameraToBoard);
  el.btnSound.addEventListener("click", () => {
    state.sfxEnabled = !state.sfxEnabled;
    el.btnSound.textContent = state.sfxEnabled ? "SFX: ON" : "SFX: OFF";
  });

  window.addEventListener("resize", fitCameraToBoard);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && state.phase === "READY_TO_ROLL" && currentPlayer() && !currentPlayer().isAI) {
      e.preventDefault();
      rollDice();
    }
  });

  // Boot 3D Board in Background & Show Mode Selector First
  initThreeScene();
  state.tiles = buildScatteredBoard();
  rebuildBoardTiles3D();
  fitCameraToBoard();
  openSetupModal();
})();