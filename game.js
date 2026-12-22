// =========================================================
// ここをいじってキャラ（ツム）を増やしたり調整したりできる
// =========================================================
const TSUM_CHARACTERS = [
  {
    id: "chernabog",
    name: "闇夜の魔神チェルナボーグ",
    emoji: "😈",
    color: "#2b1055",
    borderColor: "#b5179e",
    rarity: "SSR",
    gachaWeight: 10,
    skillName: "少しの間2種類だけになるよ！",
    skillType: "chernabog",
    skillCharge: 20, // SL1: 20 -> SL6: 15
    baseScore: 150
  },
  {
    id: "striker",
    name: "ストライカー",
    emoji: "⚽",
    color: "#ffffff",
    borderColor: "#1d3557",
    rarity: "N",
    gachaWeight: 35,
    skillName: "横ライン消去",
    skillType: "horizontal",
    skillCharge: 14,
    baseScore: 100
  },
  {
    id: "fire",
    name: "ファイア",
    emoji: "🔥",
    color: "#ff9f1c",
    borderColor: "#d62828",
    rarity: "R",
    gachaWeight: 25,
    skillName: "中央消去",
    skillType: "center",
    skillCharge: 15,
    baseScore: 120
  },
  {
    id: "thunder",
    name: "サンダー",
    emoji: "⚡",
    color: "#ffe66d",
    borderColor: "#f77f00",
    rarity: "R",
    gachaWeight: 20,
    skillName: "縦ライン消去",
    skillType: "vertical",
    skillCharge: 14,
    baseScore: 130
  },
  {
    id: "diamond",
    name: "ダイヤ",
    emoji: "💎",
    color: "#90e0ef",
    borderColor: "#0077b6",
    rarity: "SR",
    gachaWeight: 10,
    skillName: "ボム生成",
    skillType: "bomb",
    skillCharge: 15,
    baseScore: 140
  }
];

// チェルナボーグのスキルで出現する「悪霊」
const SPIRIT_CHAR = {
  id: "spirit",
  name: "悪霊",
  emoji: "👻",
  color: "#e0f2fe",
  borderColor: "#38bdf8",
  rarity: "SPECIAL"
};

const GACHA_COST = 3000;
const SAVE_KEY = "cck_tsum_save_v2";

// =========================================================
// セーブデータ管理
// =========================================================
function loadSave() {
  const defaultSave = {
    coins: 10000,
    gems: 10,
    myTsumId: "chernabog",
    owned: { chernabog: 1 } // 最初のマイツム：闇夜の魔神チェルナボーグ
  };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave;
    const parsed = JSON.parse(raw);
    return { ...defaultSave, ...parsed };
  } catch {
    return defaultSave;
  }
}

let saveData = loadSave();

function persistSave() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateHeaderUI();
}

function getCharById(id) {
  return TSUM_CHARACTERS.find((c) => c.id === id) || TSUM_CHARACTERS[0];
}

function getMyTsumSkillLevel() {
  return Math.min(6, saveData.owned[saveData.myTsumId] || 1);
}

function getRequiredCharge(charData, sl) {
  if (charData.skillType === "chernabog") {
    return Math.max(15, 21 - sl); // SL1:20, SL2:19 ... SL6:15
  }
  return charData.skillCharge;
}

// =========================================================
// 画面切り替え & UI更新
// =========================================================
const screens = {
  home: document.getElementById("screen-home"),
  game: document.getElementById("screen-game"),
  gacha: document.getElementById("screen-gacha"),
  select: document.getElementById("screen-select"),
  result: document.getElementById("screen-result")
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  document.getElementById("top-bar").style.display = name === "game" ? "none" : "flex";
  if (name === "home") renderHomeMyTsum();
  if (name === "select") renderSelectGrid();
  updateHeaderUI();
}

function updateHeaderUI() {
  document.getElementById("coin-count").textContent = saveData.coins.toLocaleString();
  document.getElementById("gem-count").textContent = saveData.gems.toLocaleString();
}

function renderHomeMyTsum() {
  const c = getCharById(saveData.myTsumId);
  const el = document.getElementById("home-my-tsum");
  el.style.background = c.color;
  el.style.borderColor = c.borderColor;
  el.style.color = "#fff";
  el.innerHTML = `<div>${c.emoji}</div><span class="name" style="color:${c.id === "chernabog" ? "#fff" : "#333"};text-align:center;padding:0 6px;">${c.name}</span>`;
}

function renderSelectGrid() {
  const grid = document.getElementById("tsum-grid");
  grid.innerHTML = "";
  TSUM_CHARACTERS.forEach((c) => {
    const lv = saveData.owned[c.id] || 0;
    const card = document.createElement("div");
    card.className = "tsum-card" + (lv === 0 ? " locked" : "") + (saveData.myTsumId === c.id ? " selected" : "");
    card.innerHTML = `
      <div class="emoji">${c.emoji}</div>
      <div class="name">${c.name}</div>
      <div class="lv">${lv > 0 ? "Lv." + Math.min(6, lv) + " / " + c.rarity : "未所持"}</div>
    `;
    if (lv > 0) {
      card.addEventListener("click", () => {
        saveData.myTsumId = c.id;
        persistSave();
        renderSelectGrid();
      });
    }
    grid.appendChild(card);
  });
}

// =========================================================
// ガチャ処理
// =========================================================
function drawGacha() {
  if (saveData.coins < GACHA_COST) {
    alert("コインが足りないよ！");
    return;
  }
  saveData.coins -= GACHA_COST;

  const totalWeight = TSUM_CHARACTERS.reduce((sum, c) => sum + c.gachaWeight, 0);
  let r = Math.random() * totalWeight;
  let picked = TSUM_CHARACTERS[0];
  for (const c of TSUM_CHARACTERS) {
    r -= c.gachaWeight;
    if (r <= 0) {
      picked = c;
      break;
    }
  }

  const prevLv = saveData.owned[picked.id] || 0;
  saveData.owned[picked.id] = prevLv + 1;
  persistSave();

  const resEl = document.getElementById("gacha-result");
  resEl.classList.remove("hidden");
  resEl.innerHTML = `
    <div style="font-size:14px;font-weight:bold;color:#e76f51;">${prevLv === 0 ? "NEW!" : "SKILL UP!"} [${picked.rarity}]</div>
    <div class="gacha-emoji">${picked.emoji}</div>
    <div style="font-size:20px;font-weight:900;">${picked.name}</div>
    <div style="font-size:13px;color:#555;margin-top:4px;">スキル: ${picked.skillName} (SL.${Math.min(6, prevLv + 1)})</div>
  `;
}

// =========================================================
// 演出エフェクト管理
// =========================================================
let effects = []; // { type, x, y, r, maxR, alpha, color, text, vy }
let skillBannerTimer = 0;
let skillBannerText = "";

function spawnRingEffect(x, y, maxR, color = "#ffbe0b") {
  effects.push({ type: "ring", x, y, r: 10, maxR, alpha: 1, color });
}

function spawnTextEffect(x, y, text, color = "#fff") {
  effects.push({ type: "text", x, y, text, alpha: 1, color, vy: -1.4 });
}

function triggerSkillCutin(text) {
  skillBannerText = text;
  skillBannerTimer = 1.1; // 秒
}

// =========================================================
// ゲーム本体（Matter.js 物理演算）
// =========================================================
const { Engine, World, Bodies, Body } = Matter;

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

let engine, world;
let tsums = [];
let walls = [];
let activePool = [];
let chain = [];
let isDragging = false;
let gameRunning = false;
let gamePaused = false;
let timerInterval = null;

let timeLeft = 60;
let score = 0;
let combo = 0;
let maxCombo = 0;
let comboTimer = 0;
let feverGauge = 0;
let isFever = false;
let feverTimeLeft = 0;
let skillGauge = 0;
let earnedCoins = 0;

// チェルナボーグ スキル状態
let chernabogActive = false;
let chernabogTimeLeft = 0;
let chernabogMaxTime = 4.0;

// 本家比率に合わせたツムサイズ＆ツム数（45個固定）
let TSUM_RADIUS = 28;
const MAX_TSUMS = 45;

function resizeCanvas() {
  const wrap = document.getElementById("canvas-wrap");
  canvas.width = wrap.clientWidth;
  canvas.height = wrap.clientHeight;
  TSUM_RADIUS = Math.max(24, Math.floor(canvas.width / 13.4));
}

function buildWalls() {
  walls.forEach((w) => World.remove(world, w));
  const w = canvas.width;
  const h = canvas.height;
  const thickness = 80;
  walls = [
    Bodies.rectangle(w / 2, h + thickness / 2, w + 120, thickness, { isStatic: true, friction: 0.6 }),
    Bodies.rectangle(-thickness / 2, h / 2, thickness, h * 3, { isStatic: true, friction: 0.3 }),
    Bodies.rectangle(w + thickness / 2, h / 2, thickness, h * 3, { isStatic: true, friction: 0.3 })
  ];
  World.add(world, walls);
}

function chooseActivePool() {
  const myTsum = getCharById(saveData.myTsumId);
  const others = TSUM_CHARACTERS.filter((c) => c.id !== myTsum.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  activePool = [myTsum, ...shuffled.slice(0, 4)];
}

function getNormalTsumCount() {
  return tsums.filter((t) => !t.tsumData.isBomb).length;
}

function spawnTsum(kind = "normal", xPos = null, yPos = null, forcedChar = null) {
  const w = canvas.width;
  const x = xPos !== null ? xPos : TSUM_RADIUS + Math.random() * (w - TSUM_RADIUS * 2);
  const y = yPos !== null ? yPos : -TSUM_RADIUS - Math.random() * 80;
  const isBomb = kind === "bomb";
  const isFlame = kind === "flame";
  const radius = isBomb ? TSUM_RADIUS * 1.12 : TSUM_RADIUS;

  let charData = null;
  if (forcedChar) {
    charData = forcedChar;
  } else if (!isBomb && !isFlame) {
    if (chernabogActive) {
      const myTsum = getCharById(saveData.myTsumId);
      charData = Math.random() < 0.65 ? SPIRIT_CHAR : myTsum;
    } else {
      charData = activePool[Math.floor(Math.random() * activePool.length)];
    }
  }

  // 本家らしい重みのある動き（跳ねない・プルプル揺れない）
  const body = Bodies.circle(x, y, radius, {
    restitution: 0.02,
    friction: 0.4,
    frictionAir: 0.03,
    density: 0.003
  });

  body.tsumData = {
    isBomb,
    isFlame,
    char: charData,
    radius
  };

  tsums.push(body);
  World.add(world, body);
  return body;
}

// 開始時に空中からドサッと落とさず、本家のように最初から積もった状態で配置する
function populateInitialTsums() {
  const w = canvas.width;
  const h = canvas.height;
  const cols = 6;
  const spacingX = (w - TSUM_RADIUS * 2) / (cols - 1);
  const spacingY = TSUM_RADIUS * 1.95;

  let count = 0;
  let row = 0;
  while (count < MAX_TSUMS) {
    for (let col = 0; col < cols && count < MAX_TSUMS; col++) {
      const offsetX = row % 2 === 1 ? spacingX * 0.15 : -spacingX * 0.15;
      const jitterX = (Math.random() - 0.5) * 6;
      const x = Math.min(w - TSUM_RADIUS, Math.max(TSUM_RADIUS, TSUM_RADIUS + col * spacingX + offsetX + jitterX));
      const y = h - TSUM_RADIUS - row * spacingY - Math.random() * 6;
      spawnTsum("normal", x, y);
      count++;
    }
    row++;
  }
}

// ボム以外の通常ツムが常に MAX_TSUMS（45個）になるようにだけ補充する
function refillTsums() {
  let missing = MAX_TSUMS - getNormalTsumCount();
  for (let i = 0; i < missing; i++) {
    const spawnY = -TSUM_RADIUS - i * (TSUM_RADIUS * 1.6);
    spawnTsum("normal", null, spawnY);
  }
}

function startGame() {
  showScreen("game");
  resizeCanvas();

  if (engine) World.clear(world);
  engine = Engine.create();
  world = engine.world;
  engine.gravity.y = 2.0;

  tsums = [];
  chain = [];
  effects = [];
  isDragging = false;
  gameRunning = true;
  gamePaused = false;
  chernabogActive = false;
  chernabogTimeLeft = 0;
  skillBannerTimer = 0;
  document.body.classList.remove("fever");

  timeLeft = 60;
  score = 0;
  combo = 0;
  maxCombo = 0;
  comboTimer = 0;
  feverGauge = 0;
  isFever = false;
  feverTimeLeft = 0;
  skillGauge = 0;
  earnedCoins = 0;

  chooseActivePool();
  buildWalls();
  populateInitialTsums();
  updateGameHUD();

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(gameTick, 100);
  requestAnimationFrame(loop);
}

function gameTick() {
  if (!gameRunning || gamePaused) return;

  timeLeft = Math.max(0, timeLeft - 0.1);

  if (skillBannerTimer > 0) {
    skillBannerTimer = Math.max(0, skillBannerTimer - 0.1);
  }

  if (chernabogActive) {
    chernabogTimeLeft = Math.max(0, chernabogTimeLeft - 0.1);
    if (chernabogTimeLeft <= 0) {
      chernabogActive = false;
      // スキル終了時、残っている悪霊を通常のサブツムに戻す
      tsums.forEach((t) => {
        if (t.tsumData.char && t.tsumData.char.id === "spirit") {
          const subs = activePool.slice(1);
          t.tsumData.char = subs[Math.floor(Math.random() * subs.length)];
        }
      });
    }
  }

  if (comboTimer > 0) {
    comboTimer -= 0.1;
    if (comboTimer <= 0 && !isFever) {
      combo = 0;
    }
  }

  if (isFever) {
    feverTimeLeft -= 0.1;
    feverGauge = Math.max(0, (feverTimeLeft / 10) * 100);
    if (feverTimeLeft <= 0) {
      isFever = false;
      document.body.classList.remove("fever");
    }
  }

  updateGameHUD();

  if (timeLeft <= 0) {
    endGame();
  }
}

function endGame() {
  gameRunning = false;
  clearInterval(timerInterval);
  document.body.classList.remove("fever");

  saveData.coins += earnedCoins;
  persistSave();

  document.getElementById("result-score").textContent = score.toLocaleString();
  document.getElementById("result-combo").textContent = maxCombo;
  document.getElementById("result-coins").textContent = "+" + earnedCoins.toLocaleString();
  showScreen("result");
}

function updateGameHUD() {
  document.getElementById("hud-time").textContent = Math.ceil(timeLeft);
  document.getElementById("hud-score").textContent = score.toLocaleString();
  document.getElementById("hud-combo").textContent = combo >= 2 ? `${combo} COMBO!` : "";
  document.getElementById("fever-bar").style.width = `${Math.min(100, feverGauge)}%`;
  document.getElementById("fever-text").textContent = isFever ? "FEVER x3!" : "FEVER";

  const myTsum = getCharById(saveData.myTsumId);
  const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
  const pct = Math.min(100, (skillGauge / req) * 100);
  document.getElementById("skill-gauge-fill").style.width = `${pct}%`;
  const skillBtn = document.getElementById("btn-skill");
  skillBtn.disabled = skillGauge < req;

  if (chernabogActive) {
    document.getElementById("skill-btn-label").textContent = `😈 ${chernabogTimeLeft.toFixed(1)}s`;
  } else {
    document.getElementById("skill-btn-label").textContent =
      skillGauge >= req ? `${myTsum.emoji} SKILL READY!` : `SKILL ${Math.floor(pct)}%`;
  }
}

// =========================================================
// つながっている炎をすべて集めるヘルパー
// =========================================================
function collectConnectedFlames(startFlames) {
  const visited = new Set();
  const queue = [...startFlames];
  startFlames.forEach((f) => visited.add(f));

  const connectDist = TSUM_RADIUS * 3.8;

  while (queue.length > 0) {
    const current = queue.shift();
    tsums.forEach((t) => {
      if (!t.tsumData.isFlame || visited.has(t)) return;
      const d = Math.hypot(t.position.x - current.position.x, t.position.y - current.position.y);
      if (d <= connectDist) {
        visited.add(t);
        queue.push(t);
      }
    });
  }
  return Array.from(visited);
}

// =========================================================
// 消去・ボム・炎・スキル・フィーバー処理
// =========================================================
function removeBodies(bodiesToRemove, isChainBonus = false, flameBonusCount = 0) {
  if (bodiesToRemove.length === 0) return;

  const unique = Array.from(new Set(bodiesToRemove));
  const myTsum = getCharById(saveData.myTsumId);
  let myTsumCleared = 0;

  unique.forEach((b) => {
    if (b.tsumData && b.tsumData.char && b.tsumData.char.id === myTsum.id) {
      myTsumCleared++;
    }
    spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 1.9, b.tsumData.isFlame ? "#ff4d6d" : "#ffd166");
    World.remove(world, b);
    tsums = tsums.filter((t) => t !== b);
  });

  const count = unique.length;
  combo++;
  if (combo > maxCombo) maxCombo = combo;
  comboTimer = 3.0;

  const feverMult = isFever ? 3 : 1;
  const chainMult = 1 + Math.max(0, count - 3) * 0.28;
  const gainedScore = Math.floor(count * 120 * (1 + combo * 0.05) * feverMult * chainMult);
  score += gainedScore;

  // 炎を巻き込むとコイン補正+3段階相当のボーナス
  const coinBonus = flameBonusCount * 15;
  earnedCoins += Math.floor(count * (count >= 7 ? 7 : 4)) + coinBonus;

  const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
  const chargeAdd = chernabogActive ? Math.floor(myTsumCleared * 0.4) : myTsumCleared;
  skillGauge = Math.min(req, skillGauge + chargeAdd);

  if (!isFever) {
    feverGauge = Math.min(100, feverGauge + count * 3.5);
    if (feverGauge >= 100) {
      isFever = true;
      feverTimeLeft = 10;
      timeLeft += 5;
      document.body.classList.add("fever");
      triggerSkillCutin("FEVER TIME!");
    }
  }

  const last = unique[unique.length - 1];
  spawnTextEffect(last.position.x, last.position.y - 10, `${count}消去! +${gainedScore.toLocaleString()}`, "#fff3b0");

  // 7チェーン以上でボム生成
  if (isChainBonus && count >= 7) {
    spawnTsum("bomb", last.position.x, last.position.y);
  }

  refillTsums();
  updateGameHUD();
}

// ボムは他のボムを連鎖して消さない
function explodeBomb(bombBody) {
  const bx = bombBody.position.x;
  const by = bombBody.position.y;
  spawnRingEffect(bx, by, TSUM_RADIUS * 3.9, "#ffdd57");
  const targets = tsums.filter((t) => {
    if (t === bombBody) return true;
    if (t.tsumData.isBomb) return false;
    const dx = t.position.x - bx;
    const dy = t.position.y - by;
    return Math.hypot(dx, dy) <= TSUM_RADIUS * 3.6;
  });
  removeBodies(targets, false);
}

// 炎をタップした時：つながっている炎すべてが消える
function popFlameTap(flameBody) {
  const connectedFlames = collectConnectedFlames([flameBody]);
  connectedFlames.forEach((f) => {
    spawnRingEffect(f.position.x, f.position.y, TSUM_RADIUS * 2.5, "#ff4d6d");
  });
  removeBodies(connectedFlames, false, connectedFlames.length);
}

// スキル中にチェルナボーグを消すと、つながっている炎すべて＋周囲が消える
function executeChernabogChain(chainBodies) {
  let targets = new Set(chainBodies);
  let startFlames = [];

  chainBodies.forEach((b) => {
    const bx = b.position.x;
    const by = b.position.y;
    spawnRingEffect(bx, by, TSUM_RADIUS * 3.4, "#c77dff");

    tsums.forEach((t) => {
      if (t.tsumData.isBomb) return;
      const d = Math.hypot(t.position.x - bx, t.position.y - by);
      if (d <= TSUM_RADIUS * 2.9) {
        targets.add(t);
        if (t.tsumData.isFlame) {
          startFlames.push(t);
        }
      }
    });
  });

  let allConnectedFlames = [];
  if (startFlames.length > 0) {
    allConnectedFlames = collectConnectedFlames(startFlames);
    allConnectedFlames.forEach((f) => {
      targets.add(f);
      spawnRingEffect(f.position.x, f.position.y, TSUM_RADIUS * 4.0, "#ff006e");
      tsums.forEach((t2) => {
        if (t2.tsumData.isBomb) return;
        if (Math.hypot(t2.position.x - f.position.x, t2.position.y - f.position.y) <= TSUM_RADIUS * 3.2) {
          targets.add(t2);
        }
      });
    });
  }

  removeBodies(Array.from(targets), true, allConnectedFlames.length);
}

function triggerSkill() {
  const myTsum = getCharById(saveData.myTsumId);
  const sl = getMyTsumSkillLevel();
  const req = getRequiredCharge(myTsum, sl);
  if (skillGauge < req || !gameRunning) return;
  skillGauge = 0;

  const w = canvas.width;
  const h = canvas.height;

  if (myTsum.skillType === "chernabog") {
    chernabogActive = true;
    chernabogMaxTime = 4.0 + (sl - 1) * 0.8;
    chernabogTimeLeft = chernabogMaxTime;
    triggerSkillCutin("闇夜の魔人！");
    spawnRingEffect(w / 2, h / 2, w * 0.8, "#9d4edd");

    tsums.forEach((t) => {
      if (t.tsumData.isBomb || t.tsumData.isFlame) return;
      t.tsumData.char = Math.random() < 0.65 ? SPIRIT_CHAR : myTsum;
    });
  } else if (myTsum.skillType === "horizontal") {
    triggerSkillCutin("横ライン消去！");
    const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.abs(t.position.y - h * 0.55) < TSUM_RADIUS * 2.5);
    removeBodies(targets, false);
  } else if (myTsum.skillType === "vertical") {
    triggerSkillCutin("縦ライン消去！");
    const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.abs(t.position.x - w * 0.5) < TSUM_RADIUS * 2.5);
    removeBodies(targets, false);
  } else if (myTsum.skillType === "center") {
    triggerSkillCutin("中央消去！");
    const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.58) < TSUM_RADIUS * 4.2);
    removeBodies(targets, false);
  } else if (myTsum.skillType === "bomb") {
    triggerSkillCutin("ボム生成！");
    spawnTsum("bomb", w * 0.3, h * 0.3);
    spawnTsum("bomb", w * 0.5, h * 0.25);
    spawnTsum("bomb", w * 0.7, h * 0.3);
  }

  updateGameHUD();
}

function shuffleTsums() {
  if (!gameRunning) return;
  tsums.forEach((b) => {
    Body.applyForce(b, b.position, {
      x: (Math.random() - 0.5) * 0.08,
      y: -0.09 - Math.random() * 0.05
    });
  });
}

// =========================================================
// タッチ・マウス操作
// =========================================================
let lastPointerPos = null;

function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
}

function findTsumAt(x, y, radiusMultiplier = 1.45) {
  let closest = null;
  let closestDist = Infinity;
  for (let i = tsums.length - 1; i >= 0; i--) {
    const b = tsums[i];
    const dist = Math.hypot(b.position.x - x, b.position.y - y);
    if (dist <= b.tsumData.radius * radiusMultiplier && dist < closestDist) {
      closest = b;
      closestDist = dist;
    }
  }
  return closest;
}

function tryAddToChain(hit) {
  if (!hit || hit.tsumData.isBomb || hit.tsumData.isFlame) return;
  const first = chain[0];
  if (hit.tsumData.char.id !== first.tsumData.char.id) return;

  if (chain.length >= 2 && hit === chain[chain.length - 2]) {
    chain.pop();
    return;
  }

  if (chain.includes(hit)) return;

  const last = chain[chain.length - 1];
  const dist = Math.hypot(hit.position.x - last.position.x, hit.position.y - last.position.y);
  if (dist <= TSUM_RADIUS * 3.8) {
    chain.push(hit);
  }
}

function onPointerDown(e) {
  if (!gameRunning || gamePaused) return;
  const pos = getPointerPos(e);
  lastPointerPos = pos;
  const hit = findTsumAt(pos.x, pos.y, 1.35);
  if (!hit) return;

  if (hit.tsumData.isBomb) {
    explodeBomb(hit);
    return;
  }
  if (hit.tsumData.isFlame) {
    popFlameTap(hit);
    return;
  }

  isDragging = true;
  chain = [hit];
}

function onPointerMove(e) {
  if (!isDragging || !gameRunning || gamePaused) return;
  e.preventDefault();
  const pos = getPointerPos(e);

  if (lastPointerPos) {
    const dx = pos.x - lastPointerPos.x;
    const dy = pos.y - lastPointerPos.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10));
    for (let i = 1; i <= steps; i++) {
      const px = lastPointerPos.x + (dx * i) / steps;
      const py = lastPointerPos.y + (dy * i) / steps;
      const hit = findTsumAt(px, py, 1.45);
      if (hit) tryAddToChain(hit);
    }
  } else {
    const hit = findTsumAt(pos.x, pos.y, 1.45);
    if (hit) tryAddToChain(hit);
  }
  lastPointerPos = pos;
}

function onPointerUp() {
  if (!isDragging) return;
  isDragging = false;
  lastPointerPos = null;

  if (chain.length >= 3) {
    const first = chain[0];
    const charId = first && first.tsumData && first.tsumData.char ? first.tsumData.char.id : null;

    if (charId === "spirit") {
      chain.forEach((b) => {
        b.tsumData.isFlame = true;
        b.tsumData.char = null;
        spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 1.9, "#ff7b00");
      });
      const last = chain[chain.length - 1];
      spawnTextEffect(last.position.x, last.position.y - 18, `🔥 ${chain.length}個が炎に変化！`, "#ffbe0b");
    } else if (charId === "chernabog" && chernabogActive) {
      executeChernabogChain(chain);
    } else {
      removeBodies(chain, true);
    }
  }
  chain = [];
}

canvas.addEventListener("mousedown", onPointerDown);
canvas.addEventListener("mousemove", onPointerMove);
window.addEventListener("mouseup", onPointerUp);

canvas.addEventListener("touchstart", onPointerDown, { passive: false });
canvas.addEventListener("touchmove", onPointerMove, { passive: false });
window.addEventListener("touchend", onPointerUp);

// =========================================================
// 描画ループ
// =========================================================
function loop() {
  if (!gameRunning) return;
  if (!gamePaused) {
    Engine.update(engine, 1000 / 60);
  }
  render();
  requestAnimationFrame(loop);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (chernabogActive) {
    ctx.fillStyle = "rgba(43, 16, 85, 0.45)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  tsums.forEach((b) => {
    const { x, y } = b.position;
    const { isBomb, isFlame, char, radius } = b.tsumData;
    const selected = chain.includes(b);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(b.angle);

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);

    if (isBomb) {
      ctx.fillStyle = "#222";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffd166";
      ctx.stroke();
      ctx.font = `${Math.floor(radius * 1.15)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("💣", 0, 2);
    } else if (isFlame) {
      ctx.fillStyle = "#ff4d6d";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#fff3b0";
      ctx.shadowColor = "#ff9f1c";
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = `${Math.floor(radius * 1.3)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🔥", 0, 2);
    } else {
      ctx.fillStyle = char.color;
      ctx.fill();
      ctx.lineWidth = selected ? 5 : 3;
      ctx.strokeStyle = selected ? "#ff006e" : char.borderColor;
      ctx.stroke();
      ctx.font = `${Math.floor(radius * 1.15)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(char.emoji, 0, 2);
    }
    ctx.restore();
  });

  if (chain.length >= 2) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(chain[0].position.x, chain[0].position.y);
    for (let i = 1; i < chain.length; i++) {
      ctx.lineTo(chain[i].position.x, chain[i].position.y);
    }
    ctx.strokeStyle = chernabogActive ? "rgba(199, 125, 255, 0.9)" : "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  for (let i = effects.length - 1; i >= 0; i--) {
    const ef = effects[i];
    if (ef.type === "ring") {
      ef.r += (ef.maxR - ef.r) * 0.18;
      ef.alpha -= 0.05;
      if (ef.alpha <= 0) {
        effects.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = ef.alpha;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    } else if (ef.type === "text") {
      ef.y += ef.vy;
      ef.alpha -= 0.025;
      if (ef.alpha <= 0) {
        effects.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = ef.alpha;
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#000";
      ctx.fillText(ef.text, ef.x + 1, ef.y + 1);
      ctx.fillStyle = ef.color;
      ctx.fillText(ef.text, ef.x, ef.y);
      ctx.restore();
    }
  }

  if (skillBannerTimer > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(20, 0, 40, ${Math.min(0.65, skillBannerTimer)})`;
    ctx.fillRect(0, canvas.height * 0.35, canvas.width, 90);
    ctx.font = "900 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "#c77dff";
    ctx.shadowBlur = 18;
    ctx.fillText(skillBannerText, canvas.width / 2, canvas.height * 0.35 + 45);
    ctx.restore();
  }
}

// =========================================================
// ボタンイベント接続
// =========================================================
document.getElementById("btn-play").addEventListener("click", startGame);
document.getElementById("btn-retry").addEventListener("click", startGame);
document.getElementById("btn-open-gacha").addEventListener("click", () => {
  document.getElementById("gacha-result").classList.add("hidden");
  showScreen("gacha");
});
document.getElementById("btn-open-select").addEventListener("click", () => showScreen("select"));
document.getElementById("btn-draw-gacha").addEventListener("click", drawGacha);
document.getElementById("btn-skill").addEventListener("click", triggerSkill);
document.getElementById("btn-shuffle").addEventListener("click", shuffleTsums);
document.getElementById("btn-pause").addEventListener("click", () => {
  gamePaused = !gamePaused;
  document.getElementById("btn-pause").textContent = gamePaused ? "▶" : "⏸";
});

document.querySelectorAll(".btn-back-home").forEach((btn) => {
  btn.addEventListener("click", () => showScreen("home"));
});

// 初期表示
showScreen("home");
