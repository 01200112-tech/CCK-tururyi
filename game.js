// =========================================================
// ここをいじってキャラ（ツム）を増やしたり調整したりできる
// =========================================================
const TSUM_CHARACTERS = [
  {
    id: "striker",
    name: "ストライカー",
    emoji: "⚽",
    color: "#ffffff",
    borderColor: "#1d3557",
    rarity: "N",
    gachaWeight: 40,
    skillName: "横ライン消去",
    skillType: "horizontal", // horizontal / vertical / center / time / bomb
    skillCharge: 12,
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
    skillCharge: 14,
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
    skillCharge: 13,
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
    skillCharge: 14,
    baseScore: 150
  },
  {
    id: "crown",
    name: "キング",
    emoji: "👑",
    color: "#ffd166",
    borderColor: "#b56576",
    rarity: "SSR",
    gachaWeight: 5,
    skillName: "時間プラス+3秒",
    skillType: "time",
    skillCharge: 16,
    baseScore: 200
  }
];

const GACHA_COST = 3000;
const SAVE_KEY = "cck_tsum_save_v1";

// =========================================================
// セーブデータ管理
// =========================================================
function loadSave() {
  const defaultSave = {
    coins: 10000,
    gems: 10,
    myTsumId: TSUM_CHARACTERS[0].id,
    owned: { [TSUM_CHARACTERS[0].id]: 1 } // id: スキルレベル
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
  el.innerHTML = `<div>${c.emoji}</div><span class="name">${c.name}</span>`;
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
      <div class="lv">${lv > 0 ? "Lv." + lv + " / " + c.rarity : "未所持"}</div>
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
    <div style="font-size:13px;color:#555;margin-top:4px;">スキル: ${picked.skillName} (Lv.${prevLv + 1})</div>
  `;
}

// =========================================================
// ゲーム本体（Matter.js 物理演算）
// =========================================================
const { Engine, World, Bodies, Body, Events } = Matter;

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

const TSUM_RADIUS = 24;
const MAX_TSUMS = 46;

function resizeCanvas() {
  const wrap = document.getElementById("canvas-wrap");
  canvas.width = wrap.clientWidth;
  canvas.height = wrap.clientHeight;
}

function buildWalls() {
  walls.forEach((w) => World.remove(world, w));
  const w = canvas.width;
  const h = canvas.height;
  const thickness = 60;
  walls = [
    Bodies.rectangle(w / 2, h + thickness / 2, w + 100, thickness, { isStatic: true, friction: 0.4 }),
    Bodies.rectangle(-thickness / 2, h / 2, thickness, h * 3, { isStatic: true, friction: 0.2 }),
    Bodies.rectangle(w + thickness / 2, h / 2, thickness, h * 3, { isStatic: true, friction: 0.2 })
  ];
  World.add(world, walls);
}

function chooseActivePool() {
  const myTsum = getCharById(saveData.myTsumId);
  const others = TSUM_CHARACTERS.filter((c) => c.id !== myTsum.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  activePool = [myTsum, ...shuffled.slice(0, 4)];
}

function spawnTsum(isBomb = false, xPos = null, yPos = null) {
  const w = canvas.width;
  const x = xPos !== null ? xPos : TSUM_RADIUS + Math.random() * (w - TSUM_RADIUS * 2);
  const y = yPos !== null ? yPos : -TSUM_RADIUS - Math.random() * 140;
  const radius = isBomb ? TSUM_RADIUS * 1.15 : TSUM_RADIUS;
  const charData = isBomb ? null : activePool[Math.floor(Math.random() * activePool.length)];

  const body = Bodies.circle(x, y, radius, {
    restitution: 0.15,
    friction: 0.25,
    density: 0.002
  });

  body.tsumData = {
    isBomb,
    char: charData,
    radius
  };

  tsums.push(body);
  World.add(world, body);
}

function refillTsums() {
  while (tsums.length < MAX_TSUMS) {
    spawnTsum(false);
  }
}

function startGame() {
  showScreen("game");
  resizeCanvas();

  if (engine) World.clear(world);
  engine = Engine.create();
  world = engine.world;
  engine.gravity.y = 1.6;

  tsums = [];
  chain = [];
  isDragging = false;
  gameRunning = true;
  gamePaused = false;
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
  refillTsums();
  updateGameHUD();

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(gameTick, 100);
  requestAnimationFrame(loop);
}

function gameTick() {
  if (!gameRunning || gamePaused) return;

  timeLeft = Math.max(0, timeLeft - 0.1);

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
  const pct = Math.min(100, (skillGauge / myTsum.skillCharge) * 100);
  document.getElementById("skill-gauge-fill").style.width = `${pct}%`;
  const skillBtn = document.getElementById("btn-skill");
  skillBtn.disabled = skillGauge < myTsum.skillCharge;
  document.getElementById("skill-btn-label").textContent =
    skillGauge >= myTsum.skillCharge ? `${myTsum.emoji} ${myTsum.skillName}!` : `SKILL ${Math.floor(pct)}%`;
}

// =========================================================
// 消去・ボム・スキル・フィーバー処理
// =========================================================
function removeBodies(bodiesToRemove, isChainBonus = false) {
  if (bodiesToRemove.length === 0) return;

  const unique = Array.from(new Set(bodiesToRemove));
  const myTsum = getCharById(saveData.myTsumId);
  let myTsumCleared = 0;

  unique.forEach((b) => {
    if (b.tsumData && b.tsumData.char && b.tsumData.char.id === myTsum.id) {
      myTsumCleared++;
    }
    World.remove(world, b);
    tsums = tsums.filter((t) => t !== b);
  });

  const count = unique.length;
  combo++;
  if (combo > maxCombo) maxCombo = combo;
  comboTimer = 3.0;

  const feverMult = isFever ? 3 : 1;
  const chainMult = 1 + (count - 3) * 0.25;
  const gainedScore = Math.floor(count * 100 * (1 + combo * 0.05) * feverMult * Math.max(1, chainMult));
  score += gainedScore;
  earnedCoins += Math.floor(count * (count >= 5 ? 6 : 3));

  skillGauge = Math.min(myTsum.skillCharge, skillGauge + myTsumCleared);

  if (!isFever) {
    feverGauge = Math.min(100, feverGauge + count * 3.5);
    if (feverGauge >= 100) {
      isFever = true;
      feverTimeLeft = 10;
      timeLeft += 5;
      document.body.classList.add("fever");
    }
  }

  // 7チェーン以上でボム生成
  if (isChainBonus && count >= 7) {
    const last = unique[unique.length - 1];
    spawnTsum(true, last.position.x, last.position.y);
  }

  refillTsums();
  updateGameHUD();
}

function explodeBomb(bombBody) {
  const bx = bombBody.position.x;
  const by = bombBody.position.y;
  const targets = tsums.filter((t) => {
    const dx = t.position.x - bx;
    const dy = t.position.y - by;
    return Math.hypot(dx, dy) <= TSUM_RADIUS * 3.6;
  });
  removeBodies(targets, false);
}

function triggerSkill() {
  const myTsum = getCharById(saveData.myTsumId);
  if (skillGauge < myTsum.skillCharge || !gameRunning) return;
  skillGauge = 0;

  const w = canvas.width;
  const h = canvas.height;
  let targets = [];

  if (myTsum.skillType === "horizontal") {
    targets = tsums.filter((t) => Math.abs(t.position.y - h * 0.55) < 75);
  } else if (myTsum.skillType === "vertical") {
    targets = tsums.filter((t) => Math.abs(t.position.x - w * 0.5) < 65);
  } else if (myTsum.skillType === "center") {
    targets = tsums.filter((t) => Math.hypot(t.position.x - w / 2, t.position.y - h * 0.58) < 115);
  } else if (myTsum.skillType === "bomb") {
    spawnTsum(true, w * 0.3, h * 0.3);
    spawnTsum(true, w * 0.5, h * 0.25);
    spawnTsum(true, w * 0.7, h * 0.3);
  } else if (myTsum.skillType === "time") {
    timeLeft += 3;
  }

  if (targets.length > 0) removeBodies(targets, false);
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
// タッチ・マウス操作（なぞってつなげる）
// =========================================================
function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
}

function findTsumAt(x, y) {
  for (let i = tsums.length - 1; i >= 0; i--) {
    const b = tsums[i];
    const dist = Math.hypot(b.position.x - x, b.position.y - y);
    if (dist <= b.tsumData.radius * 1.15) return b;
  }
  return null;
}

function onPointerDown(e) {
  if (!gameRunning || gamePaused) return;
  const pos = getPointerPos(e);
  const hit = findTsumAt(pos.x, pos.y);
  if (!hit) return;

  if (hit.tsumData.isBomb) {
    explodeBomb(hit);
    return;
  }

  isDragging = true;
  chain = [hit];
}

function onPointerMove(e) {
  if (!isDragging || !gameRunning || gamePaused) return;
  e.preventDefault();
  const pos = getPointerPos(e);
  const hit = findTsumAt(pos.x, pos.y);
  if (!hit || hit.tsumData.isBomb) return;

  const first = chain[0];
  if (hit.tsumData.char.id !== first.tsumData.char.id) return;

  // 1つ前に戻ったら解除
  if (chain.length >= 2 && hit === chain[chain.length - 2]) {
    chain.pop();
    return;
  }

  if (chain.includes(hit)) return;

  const last = chain[chain.length - 1];
  const dist = Math.hypot(hit.position.x - last.position.x, hit.position.y - last.position.y);
  if (dist <= TSUM_RADIUS * 3.1) {
    chain.push(hit);
  }
}

function onPointerUp() {
  if (!isDragging) return;
  isDragging = false;
  if (chain.length >= 3) {
    removeBodies(chain, true);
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

  // ツム描画
  tsums.forEach((b) => {
    const { x, y } = b.position;
    const { isBomb, char, radius } = b.tsumData;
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
      ctx.font = `${Math.floor(radius * 1.1)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("💣", 0, 2);
    } else {
      ctx.fillStyle = char.color;
      ctx.fill();
      ctx.lineWidth = selected ? 5 : 3;
      ctx.strokeStyle = selected ? "#ff006e" : char.borderColor;
      ctx.stroke();
      ctx.font = `${Math.floor(radius * 1.1)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(char.emoji, 0, 2);
    }
    ctx.restore();
  });

  // チェーンライン描画
  if (chain.length >= 2) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(chain[0].position.x, chain[0].position.y);
    for (let i = 1; i < chain.length; i++) {
      ctx.lineTo(chain[i].position.x, chain[i].position.y);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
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
