// =========================================================
// 【追加パッチ】マイツム選択スクロール＆戻るボタン＆ゲーム中断メニュー
// =========================================================
(function applyUiPatches() {
  // 1. マイツム選択画面を縦スクロール可能にし、上部に固定の「もどる」ボタンを配置
  const selectScreen = document.getElementById("screen-select");
  const tsumGrid = document.getElementById("tsum-grid");

  if (selectScreen && tsumGrid) {
    // 画面全体からはみ出さず、グリッドの中だけスクロールさせる
    selectScreen.style.overflow = "hidden";
    selectScreen.style.display = "none"; // showScreenのactiveクラスに任せる

    const patchSelectLayout = () => {
      tsumGrid.style.maxHeight = "65vh";
      tsumGrid.style.overflowY = "auto";
      tsumGrid.style.webkitOverflowScrolling = "touch";
      tsumGrid.style.paddingBottom = "24px";

      if (!document.getElementById("btn-select-back-top")) {
        const backBtn = document.createElement("button");
        backBtn.id = "btn-select-back-top";
        backBtn.textContent = "← もどる";
        backBtn.style.cssText =
          "position:absolute;top:14px;left:14px;padding:6px 14px;border-radius:16px;font-weight:900;font-size:13px;background:rgba(0,0,0,0.5);color:#fff;border:2px solid #fff;cursor:pointer;z-index:30;";
        backBtn.addEventListener("click", () => showScreen("home"));

        if (getComputedStyle(selectScreen).position === "static") {
          selectScreen.style.position = "relative";
        }
        selectScreen.appendChild(backBtn);
      }
    };

    patchSelectLayout();
  }

  // 2. ゲーム画面に「ポーズ／やめる（中断）」メニューを追加
  const gameScreen = document.getElementById("screen-game");
  const pauseBtn = document.getElementById("btn-pause");

  if (gameScreen && pauseBtn) {
    if (getComputedStyle(gameScreen).position === "static") {
      gameScreen.style.position = "relative";
    }

    const pauseOverlay = document.createElement("div");
    pauseOverlay.id = "pause-overlay";
    pauseOverlay.style.cssText =
      "display:none;position:absolute;inset:0;background:rgba(0,0,0,0.65);z-index:50;flex-direction:column;align-items:center;justify-content:center;gap:14px;";
    pauseOverlay.innerHTML = `
      <div style="color:#fff;font-size:24px;font-weight:900;margin-bottom:6px;">一時停止</div>
      <button id="btn-resume-game" style="width:200px;padding:12px;border-radius:20px;font-weight:900;font-size:16px;background:#2b9348;color:#fff;border:2px solid #fff;cursor:pointer;">▶ つづける</button>
      <button id="btn-quit-game" style="width:200px;padding:12px;border-radius:20px;font-weight:900;font-size:16px;background:#d62828;color:#fff;border:2px solid #fff;cursor:pointer;">🏠 やめる（中断）</button>
    `;
    gameScreen.appendChild(pauseOverlay);

    // 既存のpauseBtnクリックイベントを上書きしてメニューを表示
    const newPauseBtn = pauseBtn.cloneNode(true);
    pauseBtn.parentNode.replaceChild(newPauseBtn, pauseBtn);

    newPauseBtn.addEventListener("click", () => {
      if (!gameRunning) return;
      gamePaused = !gamePaused;
      newPauseBtn.textContent = gamePaused ? "▶" : "⏸";
      pauseOverlay.style.display = gamePaused ? "flex" : "none";
    });

    document.getElementById("btn-resume-game").addEventListener("click", () => {
      gamePaused = false;
      newPauseBtn.textContent = "⏸";
      pauseOverlay.style.display = "none";
    });

    document.getElementById("btn-quit-game").addEventListener("click", () => {
      // ゲームを完全に中断してホームへ戻る
      gameRunning = false;
      gamePaused = false;
      isDragging = false;
      isSkillAnimating = false;
      chain = [];
      if (timerInterval) clearInterval(timerInterval);
      document.body.classList.remove("fever");
      newPauseBtn.textContent = "⏸";
      pauseOverlay.style.display = "none";
      showScreen("home");
    });
  }
})();
// =========================================================
// ツム（キャラクター）データ一覧
// ・初期マイツム：闇夜の魔神チェルナボーグ
// ・クリスマスセレボ：全12種類
// ・プレミアムBOX：大当たり枠「ジャック＆サリー」＋常駐10種
// =========================================================
const TSUM_CHARACTERS = [
  // --- 初期マイツム ---
  {
    id: "chernabog",
    name: "闇夜の魔神チェルナボーグ",
    emoji: "😈",
    color: "#2b1055",
    borderColor: "#b5179e",
    rarity: "SSR",
    box: "none",
    gachaWeight: 0,
    skillName: "少しの間2種類だけになるよ！",
    skillType: "chernabog",
    skillCharge: 20,
    baseScore: 150
  },

  // --- クリスマスセレボ（全12種） ---
  {
    id: "gaston",
    name: "ガストン",
    emoji: "💪",
    color: "#d62828",
    borderColor: "#ffb703",
    rarity: "SSR",
    box: "xmas",
    gachaWeight: 6,
    skillName: "少しの間マイツムだけが出るよ！",
    skillType: "gaston",
    skillCharge: 20,
    baseScore: 140
  },
  {
    id: "namine",
    name: "ナミネ",
    emoji: "🌸",
    color: "#fefae0",
    borderColor: "#f28482",
    rarity: "SSR",
    box: "xmas",
    gachaWeight: 6,
    skillName: "一緒に消せるツムが出て周囲を消すよ！",
    skillType: "namine",
    skillCharge: 14,
    baseScore: 145
  },
  {
    id: "cabbage_mickey",
    name: "キャベツミッキー",
    emoji: "🥬",
    color: "#52b788",
    borderColor: "#1b4332",
    rarity: "SSR",
    box: "xmas",
    gachaWeight: 6,
    skillName: "キャベツを発生させてまとめて消すよ！",
    skillType: "cabbage",
    skillCharge: 14,
    baseScore: 140
  },
  {
    id: "jaku_maleficent",
    name: "邪悪な妖精マレフィセント",
    emoji: "🖤",
    color: "#1d3557",
    borderColor: "#9d4edd",
    rarity: "SSR",
    box: "xmas",
    gachaWeight: 6,
    skillName: "つなげたツムのまわりも消すよ！",
    skillType: "maleficent",
    skillCharge: 21,
    baseScore: 150
  },
  {
    id: "santa_jack",
    name: "サンタジャック",
    emoji: "🎅",
    color: "#e63946",
    borderColor: "#f1faee",
    rarity: "SR",
    box: "xmas",
    gachaWeight: 8,
    skillName: "少しの間タップだけで消えるよ！",
    skillType: "santa_jack",
    skillCharge: 12,
    baseScore: 125
  },
  {
    id: "surprise_elsa",
    name: "サプライズエルサ",
    emoji: "❄️",
    color: "#90e0ef",
    borderColor: "#0077b6",
    rarity: "SR",
    box: "xmas",
    gachaWeight: 8,
    skillName: "雪だるまを出して周囲を消すよ！",
    skillType: "snowman",
    skillCharge: 13,
    baseScore: 130
  },
  {
    id: "mickey",
    name: "ミッキー",
    emoji: "🐭",
    color: "#333333",
    borderColor: "#e63946",
    rarity: "N",
    box: "xmas",
    gachaWeight: 10,
    skillName: "画面中央のツムをまとめて消すよ！",
    skillType: "center",
    skillCharge: 14,
    baseScore: 100
  },
  {
    id: "pluto",
    name: "プルート",
    emoji: "🐶",
    color: "#f4a261",
    borderColor: "#2a9d8f",
    rarity: "N",
    box: "xmas",
    gachaWeight: 10,
    skillName: "横ライン状にツムを消すよ！",
    skillType: "horizontal",
    skillCharge: 12,
    baseScore: 100
  },
  {
    id: "goofy",
    name: "グーフィー",
    emoji: "🐕",
    color: "#457b9d",
    borderColor: "#2a9d8f",
    rarity: "N",
    box: "xmas",
    gachaWeight: 10,
    skillName: "ランダムでツムを消すよ！",
    skillType: "random",
    skillCharge: 12,
    baseScore: 100
  },
  {
    id: "donald",
    name: "ドナルド",
    emoji: "🦆",
    color: "#ffffff",
    borderColor: "#1d3557",
    rarity: "N",
    box: "xmas",
    gachaWeight: 10,
    skillName: "ランダムで数個ツムを消すよ！",
    skillType: "random",
    skillCharge: 12,
    baseScore: 100
  },
  {
    id: "daisy",
    name: "デイジー",
    emoji: "🎀",
    color: "#ffccd5",
    borderColor: "#ff4d6d",
    rarity: "N",
    box: "xmas",
    gachaWeight: 10,
    skillName: "少しの間サブツムをドナルドにするよ！",
    skillType: "daisy",
    skillCharge: 12,
    baseScore: 100
  },
  {
    id: "tinkerbell",
    name: "ティンカー・ベル",
    emoji: "🧚",
    color: "#c7f9cc",
    borderColor: "#57cc99",
    rarity: "R",
    box: "xmas",
    gachaWeight: 10,
    skillName: "横ライン状にツムを消すよ！",
    skillType: "horizontal",
    skillCharge: 14,
    baseScore: 115
  },

  // --- プレミアムBOX（大当たり枠＋常駐10種） ---
  {
    id: "jack_sally",
    name: "ジャック＆サリー",
    emoji: "💀",
    subEmoji: "🪡",
    color: "#1a1a2e",
    borderColor: "#e94560",
    rarity: "PAIR",
    isPair: true,
    box: "premium",
    gachaWeight: 4, // 大当たり枠！
    skillName: "ジャック:ランダム消去 / サリー:離れてもつながり周囲消去",
    skillType: "jack_sally",
    skillCharge: 18, // ジャック側
    subSkillCharge: 20, // サリー側
    baseScore: 160
  },
  {
    id: "stitch",
    name: "スティッチ",
    emoji: "👽",
    color: "#0096c7",
    borderColor: "#023e8a",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "縦ライン状にツムを消すよ！",
    skillType: "vertical",
    skillCharge: 14,
    baseScore: 115
  },
  {
    id: "mike",
    name: "マイク",
    emoji: "🟢",
    color: "#80ed99",
    borderColor: "#38a3a5",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "縦ライン状にツムを消すよ！",
    skillType: "vertical",
    skillCharge: 15,
    baseScore: 115
  },
  {
    id: "woody",
    name: "ウッディ",
    emoji: "🤠",
    color: "#ffd166",
    borderColor: "#b5651d",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "画面中央のツムをまとめて消すよ！",
    skillType: "center",
    skillCharge: 16,
    baseScore: 115
  },
  {
    id: "buzz",
    name: "バズ・ライトイヤー",
    emoji: "🚀",
    color: "#e9ecef",
    borderColor: "#7209b7",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "十字状にツムを消すよ！",
    skillType: "cross",
    skillCharge: 14,
    baseScore: 115
  },
  {
    id: "ariel",
    name: "アリエル",
    emoji: "🧜‍♀️",
    color: "#ff758f",
    borderColor: "#2ec4b6",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "サークル状にツムを消すよ！",
    skillType: "center",
    skillCharge: 14,
    baseScore: 120
  },
  {
    id: "belle",
    name: "ベル",
    emoji: "🌹",
    color: "#ffe66d",
    borderColor: "#f77f00",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "ハート状にツムを消すよ！",
    skillType: "center",
    skillCharge: 15,
    baseScore: 120
  },
  {
    id: "beast",
    name: "野獣",
    emoji: "🦁",
    color: "#9c6644",
    borderColor: "#ffb703",
    rarity: "SR",
    box: "premium",
    gachaWeight: 8,
    skillName: "斜めライン状にツムを消すよ！",
    skillType: "diagonal",
    skillCharge: 22,
    baseScore: 135
  },
  {
    id: "elsa",
    name: "エルサ",
    emoji: "🧊",
    color: "#caf0f8",
    borderColor: "#00b4d8",
    rarity: "SR",
    box: "premium",
    gachaWeight: 8,
    skillName: "下部のツムを凍らせて消すよ！",
    skillType: "bottom",
    skillCharge: 13,
    baseScore: 125
  },
  {
    id: "anna",
    name: "アナ",
    emoji: "🌻",
    color: "#ffccd5",
    borderColor: "#0077b6",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "一緒に消せるエルサを出すよ！",
    skillType: "namine",
    skillCharge: 15,
    baseScore: 115
  },
  {
    id: "peter_pan",
    name: "ピーター・パン",
    emoji: "🍃",
    color: "#70e000",
    borderColor: "#008000",
    rarity: "R",
    box: "premium",
    gachaWeight: 10,
    skillName: "縦ライン状にツムを消すよ！",
    skillType: "vertical",
    skillCharge: 14,
    baseScore: 120
  }
];

// 特殊変化用キャラ
const SPIRIT_CHAR = {
  id: "spirit",
  name: "悪霊",
  emoji: "👻",
  color: "#e0f2fe",
  borderColor: "#38bdf8",
  rarity: "SPECIAL"
};

const SORA_CHAR = {
  id: "sora",
  name: "ソラ",
  emoji: "🗝️",
  color: "#ffe66d",
  borderColor: "#3a86ff",
  rarity: "SPECIAL"
};

const GACHA_COST = 3000;
const ITEM_5TO4_COST = 1800;
const SAVE_KEY = "cck_tsum_save_v3";

// 原作準拠のスキルレベルアップ必要累計体数
const SKILL_TOTAL_REQ = [0, 1, 2, 4, 8, 16, 32];

function calcSkillInfo(totalCopies) {
  if (!totalCopies || totalCopies <= 0) return { lv: 0, pct: 0, nextNeed: 1 };
  let lv = 1;
  for (let i = 1; i <= 6; i++) {
    if (totalCopies >= SKILL_TOTAL_REQ[i]) lv = i;
  }
  if (lv >= 6) return { lv: 6, pct: 100, nextNeed: 0 };
  const curBase = SKILL_TOTAL_REQ[lv];
  const nextBase = SKILL_TOTAL_REQ[lv + 1];
  const pct = Math.floor(((totalCopies - curBase) / (nextBase - curBase)) * 100);
  return { lv, pct, nextNeed: nextBase - totalCopies };
}

// =========================================================
// セーブデータ管理
// =========================================================
function loadSave() {
  const defaultSave = {
    coins: 30000,
    gems: 10,
    myTsumId: "chernabog",
    copies: { chernabog: 1 },
    use5to4: false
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
let currentGachaBox = "xmas"; // "xmas" or "premium"

function persistSave() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateHeaderUI();
  update5to4ButtonUI();
}

function getCharById(id) {
  return TSUM_CHARACTERS.find((c) => c.id === id) || TSUM_CHARACTERS[0];
}

function getMyTsumSkillLevel() {
  const copies = saveData.copies[saveData.myTsumId] || 1;
  return calcSkillInfo(copies).lv;
}

function getRequiredCharge(charData, sl) {
  if (charData.skillType === "chernabog") return Math.max(15, 21 - sl);
  if (charData.skillType === "maleficent") return Math.max(19, 22 - Math.ceil(sl / 2));
  if (charData.skillType === "diagonal") return Math.max(14, 22 - sl); // 野獣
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
  if (name === "home") {
    renderHomeMyTsum();
    ensure5to4Button();
    ensureChristmasHomeBanner();
  }
  if (name === "gacha") {
    ensureGachaBoxTabs();
    renderGachaBanner();
  }
  if (name === "select") renderSelectGrid();
  updateHeaderUI();
}

function updateHeaderUI() {
  document.getElementById("coin-count").textContent = saveData.coins.toLocaleString();
  document.getElementById("gem-count").textContent = saveData.gems.toLocaleString();
}

function ensure5to4Button() {
  let btn = document.getElementById("btn-toggle-5to4");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "btn-toggle-5to4";
    btn.style.cssText =
      "display:block;margin:10px auto 0;padding:10px 18px;border-radius:20px;font-weight:900;font-size:14px;cursor:pointer;border:2px solid #ffd166;transition:0.2s;";
    btn.addEventListener("click", () => {
      saveData.use5to4 = !saveData.use5to4;
      persistSave();
    });
    const playBtn = document.getElementById("btn-play");
    if (playBtn && playBtn.parentNode) playBtn.parentNode.insertBefore(btn, playBtn.nextSibling);
  }
  update5to4ButtonUI();
}

function update5to4ButtonUI() {
  const btn = document.getElementById("btn-toggle-5to4");
  if (!btn) return;
  if (saveData.use5to4) {
    btn.style.background = "linear-gradient(135deg, #ff9f1c, #ff006e)";
    btn.style.color = "#fff";
    btn.textContent = `🎫 5→4アイテム：ON (${ITEM_5TO4_COST.toLocaleString()}コイン)`;
  } else {
    btn.style.background = "rgba(0,0,0,0.45)";
    btn.style.color = "#ffd166";
    btn.textContent = `🎫 5→4アイテム：OFF (${ITEM_5TO4_COST.toLocaleString()}コイン)`;
  }
}

function ensureChristmasHomeBanner() {
  let banner = document.getElementById("xmas-home-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "xmas-home-banner";
    banner.style.cssText =
      "text-align:center;background:linear-gradient(90deg,#c1121f,#2b9348);color:#fff;font-weight:900;font-size:13px;padding:6px 12px;border-radius:12px;margin:8px auto 12px;max-width:290px;border:2px solid #ffd166;box-shadow:0 2px 8px rgba(0,0,0,0.3);";
    banner.textContent = "🎄 クリスマスセレボ / 🎁 プレミアムBOX開催中";
    const gachaBtn = document.getElementById("btn-open-gacha");
    if (gachaBtn && gachaBtn.parentNode) gachaBtn.parentNode.insertBefore(banner, gachaBtn);
  }
}

function ensureGachaBoxTabs() {
  if (document.getElementById("gacha-box-tabs")) return;
  const wrap = document.createElement("div");
  wrap.id = "gacha-box-tabs";
  wrap.style.cssText = "display:flex;gap:8px;justify-content:center;margin:8px auto 6px;max-width:340px;";
  wrap.innerHTML = `
    <button id="tab-xmas" style="flex:1;padding:8px;border-radius:12px;font-weight:900;cursor:pointer;border:2px solid #ffd166;">🎄 クリスマスセレボ</button>
    <button id="tab-premium" style="flex:1;padding:8px;border-radius:12px;font-weight:900;cursor:pointer;border:2px solid #90e0ef;">🎁 プレミアムBOX</button>
  `;
  const drawBtn = document.getElementById("btn-draw-gacha");
  if (drawBtn && drawBtn.parentNode) drawBtn.parentNode.insertBefore(wrap, drawBtn);

  document.getElementById("tab-xmas").addEventListener("click", () => {
    currentGachaBox = "xmas";
    document.getElementById("gacha-result").classList.add("hidden");
    renderGachaBanner();
  });
  document.getElementById("tab-premium").addEventListener("click", () => {
    currentGachaBox = "premium";
    document.getElementById("gacha-result").classList.add("hidden");
    renderGachaBanner();
  });
}

function renderGachaBanner() {
  let banner = document.getElementById("xmas-gacha-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "xmas-gacha-banner";
    banner.style.cssText =
      "text-align:center;color:#fff;padding:10px 14px;border-radius:14px;margin:8px auto 12px;max-width:330px;border:2px solid #ffd166;";
    const drawBtn = document.getElementById("btn-draw-gacha");
    if (drawBtn && drawBtn.parentNode) drawBtn.parentNode.insertBefore(banner, drawBtn);
  }

  const tabXmas = document.getElementById("tab-xmas");
  const tabPremium = document.getElementById("tab-premium");
  if (currentGachaBox === "xmas") {
    if (tabXmas) { tabXmas.style.background = "#c1121f"; tabXmas.style.color = "#fff"; }
    if (tabPremium) { tabPremium.style.background = "rgba(0,0,0,0.4)"; tabPremium.style.color = "#ccc"; }
    banner.style.background = "linear-gradient(135deg,#c1121f,#1b4332)";
    banner.innerHTML = `
      <div style="font-weight:900;font-size:15px;color:#ffd166;">🎄 クリスマスセレボ（全12種）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">目玉：ガストン / ナミネ / キャベツミッキー / 邪悪な妖精マレフィセント</div>
    `;
  } else {
    if (tabXmas) { tabXmas.style.background = "rgba(0,0,0,0.4)"; tabXmas.style.color = "#ccc"; }
    if (tabPremium) { tabPremium.style.background = "#0077b6"; tabPremium.style.color = "#fff"; }
    banner.style.background = "linear-gradient(135deg,#1a1a2e,#0f3460)";
    banner.innerHTML = `
      <div style="font-weight:900;font-size:15px;color:#90e0ef;">🎁 プレミアムBOX（全11種）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">大当たり：<b>ジャック＆サリー（ペアツム）</b><br>常駐10種：スティッチ / 野獣 / エルサ / アナ ほか</div>
    `;
  }
}

function renderHomeMyTsum() {
  const c = getCharById(saveData.myTsumId);
  const el = document.getElementById("home-my-tsum");
  el.style.background = c.color;
  el.style.borderColor = c.borderColor;
  const darkBg = ["chernabog", "gaston", "jaku_maleficent", "mickey", "goofy", "santa_jack", "jack_sally", "stitch", "beast"].includes(c.id);
  const emojiHtml = c.isPair ? `${c.emoji}${c.subEmoji}` : c.emoji;
  el.innerHTML = `<div>${emojiHtml}</div><span class="name" style="color:${darkBg ? "#fff" : "#333"};text-align:center;padding:0 6px;">${c.name}</span>`;
}

function renderSelectGrid() {
  const grid = document.getElementById("tsum-grid");
  grid.innerHTML = "";
  TSUM_CHARACTERS.forEach((c) => {
    const copies = saveData.copies[c.id] || 0;
    const info = calcSkillInfo(copies);
    const card = document.createElement("div");
    card.className = "tsum-card" + (copies === 0 ? " locked" : "") + (saveData.myTsumId === c.id ? " selected" : "");
    const statusText = copies === 0 ? "未所持" : info.lv >= 6 ? `SL.MAX / ${c.rarity}` : `SL.${info.lv} (${info.pct}%)`;
    card.innerHTML = `
      <div class="emoji">${c.isPair ? c.emoji + c.subEmoji : c.emoji}</div>
      <div class="name">${c.name}</div>
      <div class="lv">${statusText}</div>
    `;
    if (copies > 0) {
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
// ガチャ処理（セレボ / プレミアムBOX切り替え）
// =========================================================
function drawGacha() {
  if (saveData.coins < GACHA_COST) {
    alert("コインが足りないよ！");
    return;
  }
  saveData.coins -= GACHA_COST;

  const pool = TSUM_CHARACTERS.filter((c) => c.box === currentGachaBox);
  const totalWeight = pool.reduce((sum, c) => sum + c.gachaWeight, 0);
  let r = Math.random() * totalWeight;
  let picked = pool[0];
  for (const c of pool) {
    r -= c.gachaWeight;
    if (r <= 0) {
      picked = c;
      break;
    }
  }

  const prevCopies = saveData.copies[picked.id] || 0;
  const prevInfo = calcSkillInfo(prevCopies);
  const newCopies = prevCopies + 1;
  saveData.copies[picked.id] = newCopies;
  const newInfo = calcSkillInfo(newCopies);
  persistSave();

  let badge = "GET!";
  if (prevCopies === 0) badge = "NEW!";
  else if (newInfo.lv > prevInfo.lv) badge = `SKILL UP! (SL.${newInfo.lv})`;
  else badge = `あと${newInfo.nextNeed}体でUP`;

  const resEl = document.getElementById("gacha-result");
  resEl.classList.remove("hidden");
  resEl.innerHTML = `
    <div style="font-size:12px;font-weight:bold;color:${currentGachaBox === "xmas" ? "#c1121f" : "#0077b6"};">${currentGachaBox === "xmas" ? "🎄 クリスマスセレボ" : "🎁 プレミアムBOX"}</div>
    <div style="font-size:14px;font-weight:bold;color:#e76f51;">${badge} [${picked.rarity}]</div>
    <div class="gacha-emoji">${picked.isPair ? picked.emoji + picked.subEmoji : picked.emoji}</div>
    <div style="font-size:20px;font-weight:900;">${picked.name}</div>
    <div style="font-size:12px;color:#555;margin-top:4px;">${picked.skillName}</div>
    <div style="font-size:12px;color:#888;margin-top:2px;">SL.${newInfo.lv} (${newInfo.lv >= 6 ? "MAX" : newInfo.pct + "%"})</div>
  `;
}

// =========================================================
// ゲーム画面HUD自動生成（コイン数＋ペアツムの2つ目のスキルボタン）
// =========================================================
function ensureGameCoinHUD() {
  let el = document.getElementById("hud-game-coins");
  if (!el) {
    el = document.createElement("div");
    el.id = "hud-game-coins";
    el.style.cssText =
      "position:absolute;top:10px;right:12px;background:rgba(0,0,0,0.55);color:#ffd166;font-weight:900;font-size:15px;padding:4px 10px;border-radius:14px;z-index:20;pointer-events:none;border:1px solid rgba(255,209,102,0.5);";
    const gameScreen = document.getElementById("screen-game");
    if (gameScreen) {
      if (getComputedStyle(gameScreen).position === "static") gameScreen.style.position = "relative";
      gameScreen.appendChild(el);
    }
  }
  return el;
}

function ensureSubSkillButton() {
  let btn = document.getElementById("btn-sub-skill");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "btn-sub-skill";
    btn.style.cssText =
      "display:none;position:absolute;bottom:78px;left:12px;width:72px;height:72px;border-radius:50%;font-weight:900;font-size:12px;border:3px solid #64dfdf;background:#16213e;color:#fff;z-index:20;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.5);";
    btn.addEventListener("click", triggerSallySkill);
    const gameScreen = document.getElementById("screen-game");
    if (gameScreen) gameScreen.appendChild(btn);
  }
  const myTsum = getCharById(saveData.myTsumId);
  btn.style.display = myTsum.isPair ? "block" : "none";
}

// =========================================================
// 演出エフェクト & 時間停止フラグ
// =========================================================
let effects = [];
let skillBannerTimer = 0;
let skillBannerText = "";
let isSkillAnimating = false; // 演出中は時間が止まる！

function spawnRingEffect(x, y, maxR, color = "#ffbe0b") {
  effects.push({ type: "ring", x, y, r: 10, maxR, alpha: 1, color });
}

function spawnTextEffect(x, y, text, color = "#fff") {
  effects.push({ type: "text", x, y, text, alpha: 1, color, vy: -1.4 });
}

function triggerSkillCutin(text, durationSec = 1.1) {
  skillBannerText = text;
  skillBannerTimer = durationSec;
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
let subSkillGauge = 0; // サリー側ゲージ
let earnedCoins = 0;

// 各種スキル状態
let chernabogActive = false;
let chernabogTimeLeft = 0;
let gastonActive = false;
let gastonTimeLeft = 0;
let namineActive = false;
let namineTimeLeft = 0;
let maleficentActive = false;
let maleficentTimeLeft = 0;
let santaJackActive = false;
let santaJackTimeLeft = 0;
let sallyActive = false; // サリー：全種類が離れてもつながる＋周囲巻き込み
let sallyTimeLeft = 0;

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
  const subCount = saveData.use5to4 ? 3 : 4;
  activePool = [myTsum, ...shuffled.slice(0, subCount)];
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
    const myTsum = getCharById(saveData.myTsumId);
    const sl = getMyTsumSkillLevel();
    if (chernabogActive) {
      charData = Math.random() < 0.65 ? SPIRIT_CHAR : myTsum;
    } else if (gastonActive) {
      const rate = sl >= 6 ? 1.0 : 0.4 + (sl - 1) * 0.12;
      charData = Math.random() < rate ? myTsum : activePool[1 + Math.floor(Math.random() * (activePool.length - 1))];
    } else if (namineActive) {
      charData = Math.random() < 0.5 ? SORA_CHAR : myTsum;
    } else {
      charData = activePool[Math.floor(Math.random() * activePool.length)];
    }
  }

  const body = Bodies.circle(x, y, radius, {
    restitution: 0.02,
    friction: 0.4,
    frictionAir: 0.03,
    density: 0.003
  });

  body.tsumData = { isBomb, isFlame, char: charData, radius };
  tsums.push(body);
  World.add(world, body);
  return body;
}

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

function refillTsums() {
  const missing = MAX_TSUMS - getNormalTsumCount();
  for (let i = 0; i < missing; i++) {
    spawnTsum("normal", null, -TSUM_RADIUS - i * (TSUM_RADIUS * 1.6));
  }
}

function startGame() {
  if (saveData.use5to4) {
    if (saveData.coins >= ITEM_5TO4_COST) {
      saveData.coins -= ITEM_5TO4_COST;
      persistSave();
    } else {
      alert("コインが足りないため、5→4アイテムはOFFでスタートするよ！");
      saveData.use5to4 = false;
      persistSave();
    }
  }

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
  isSkillAnimating = false;

  chernabogActive = false; chernabogTimeLeft = 0;
  gastonActive = false; gastonTimeLeft = 0;
  namineActive = false; namineTimeLeft = 0;
  maleficentActive = false; maleficentTimeLeft = 0;
  santaJackActive = false; santaJackTimeLeft = 0;
  sallyActive = false; sallyTimeLeft = 0;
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
  subSkillGauge = 0;
  earnedCoins = 0;

  chooseActivePool();
  buildWalls();
  populateInitialTsums();
  ensureGameCoinHUD();
  ensureSubSkillButton();
  updateGameHUD();

  if (saveData.use5to4) triggerSkillCutin("5→4 アイテム発動！", 0.9);

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(gameTick, 100);
  requestAnimationFrame(loop);
}

function gameTick() {
  if (!gameRunning || gamePaused) return;

  if (skillBannerTimer > 0) skillBannerTimer = Math.max(0, skillBannerTimer - 0.1);

  // スキル演出中は時間を完全に止める！
  if (isSkillAnimating) {
    updateGameHUD();
    return;
  }

  timeLeft = Math.max(0, timeLeft - 0.1);

  if (chernabogActive) {
    chernabogTimeLeft = Math.max(0, chernabogTimeLeft - 0.1);
    if (chernabogTimeLeft <= 0) {
      chernabogActive = false;
      tsums.forEach((t) => {
        if (t.tsumData.char && t.tsumData.char.id === "spirit") {
          const subs = activePool.slice(1);
          t.tsumData.char = subs[Math.floor(Math.random() * subs.length)];
        }
      });
    }
  }
  if (gastonActive) { gastonTimeLeft = Math.max(0, gastonTimeLeft - 0.1); if (gastonTimeLeft <= 0) gastonActive = false; }
  if (namineActive) {
    namineTimeLeft = Math.max(0, namineTimeLeft - 0.1);
    if (namineTimeLeft <= 0) {
      namineActive = false;
      tsums.forEach((t) => {
        if (t.tsumData.char && t.tsumData.char.id === "sora") {
          const subs = activePool.slice(1);
          t.tsumData.char = subs[Math.floor(Math.random() * subs.length)];
        }
      });
    }
  }
  if (maleficentActive) { maleficentTimeLeft = Math.max(0, maleficentTimeLeft - 0.1); if (maleficentTimeLeft <= 0) maleficentActive = false; }
  if (santaJackActive) { santaJackTimeLeft = Math.max(0, santaJackTimeLeft - 0.1); if (santaJackTimeLeft <= 0) santaJackActive = false; }
  if (sallyActive) { sallyTimeLeft = Math.max(0, sallyTimeLeft - 0.1); if (sallyTimeLeft <= 0) sallyActive = false; }

  if (comboTimer > 0) {
    comboTimer -= 0.1;
    if (comboTimer <= 0 && !isFever) combo = 0;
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
  if (timeLeft <= 0) endGame();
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

  const coinHud = document.getElementById("hud-game-coins");
  if (coinHud) coinHud.textContent = `🪙 ${earnedCoins.toLocaleString()}`;

  const myTsum = getCharById(saveData.myTsumId);
  const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
  const pct = Math.min(100, (skillGauge / req) * 100);
  document.getElementById("skill-gauge-fill").style.width = `${pct}%`;
  const skillBtn = document.getElementById("btn-skill");
  skillBtn.disabled = skillGauge < req || isSkillAnimating;

  if (myTsum.isPair) {
    document.getElementById("skill-btn-label").textContent = skillGauge >= req ? "💀 JACK READY!" : `💀 ${Math.floor(pct)}%`;
    const subBtn = document.getElementById("btn-sub-skill");
    if (subBtn) {
      const subReq = myTsum.subSkillCharge || 20;
      const subPct = Math.min(100, (subSkillGauge / subReq) * 100);
      subBtn.disabled = subSkillGauge < subReq || isSkillAnimating;
      subBtn.style.background = sallyActive
        ? "linear-gradient(135deg,#00b4d8,#9d4edd)"
        : subSkillGauge >= subReq
          ? "linear-gradient(135deg,#00b4d8,#e94560)"
          : "#16213e";
      subBtn.innerHTML = sallyActive
        ? `🪡<br>${sallyTimeLeft.toFixed(1)}s`
        : subSkillGauge >= subReq
          ? `🪡<br>READY!`
          : `🪡<br>${Math.floor(subPct)}%`;
    }
  } else if (chernabogActive) {
    document.getElementById("skill-btn-label").textContent = `😈 ${chernabogTimeLeft.toFixed(1)}s`;
  } else if (gastonActive) {
    document.getElementById("skill-btn-label").textContent = `💪 ${gastonTimeLeft.toFixed(1)}s`;
  } else if (namineActive) {
    document.getElementById("skill-btn-label").textContent = `🌸 ${namineTimeLeft.toFixed(1)}s`;
  } else if (maleficentActive) {
    document.getElementById("skill-btn-label").textContent = `🖤 ${maleficentTimeLeft.toFixed(1)}s`;
  } else if (santaJackActive) {
    document.getElementById("skill-btn-label").textContent = `🎅 ${santaJackTimeLeft.toFixed(1)}s`;
  } else {
    document.getElementById("skill-btn-label").textContent =
      skillGauge >= req ? `${myTsum.emoji} SKILL READY!` : `SKILL ${Math.floor(pct)}%`;
  }
}

// =========================================================
// コイン計算（渋め本家準拠）
// =========================================================
function calcCoinsEarned(clearedCount) {
  if (clearedCount <= 3) return 0;
  if (clearedCount === 4) return 1;
  if (clearedCount === 5) return 3;
  if (clearedCount === 6) return 5;
  if (clearedCount === 7) return 7;
  if (clearedCount === 8) return 10;
  if (clearedCount === 9) return 13;
  if (clearedCount === 10) return 16;
  return 16 + (clearedCount - 10) * 5;
}

function collectConnectedFlames(startFlames) {
  const visited = new Set();
  const queue = [...startFlames];
  startFlames.forEach((f) => visited.add(f));
  const connectDist = TSUM_RADIUS * 3.8;

  while (queue.length > 0) {
    const current = queue.shift();
    tsums.forEach((t) => {
      if (!t.tsumData.isFlame || visited.has(t)) return;
      if (Math.hypot(t.position.x - current.position.x, t.position.y - current.position.y) <= connectDist) {
        visited.add(t);
        queue.push(t);
      }
    });
  }
  return Array.from(visited);
}

// =========================================================
// 消去・スキル処理
// =========================================================
function removeBodies(bodiesToRemove, isChainBonus = false, flameBonusCount = 0) {
  if (bodiesToRemove.length === 0) return;

  const unique = Array.from(new Set(bodiesToRemove));
  const myTsum = getCharById(saveData.myTsumId);
  let myTsumCleared = 0;

  unique.forEach((b) => {
    if (b.tsumData && b.tsumData.char && b.tsumData.char.id === myTsum.id) myTsumCleared++;
    spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 1.9, b.tsumData.isFlame ? "#ff4d6d" : "#ffd166");
    World.remove(world, b);
    tsums = tsums.filter((t) => t !== b);
  });

  const count = unique.length;
  combo++;
  if (combo > maxCombo) maxCombo = combo;
  comboTimer = 3.0;

  const feverMult = isFever ? 3 : 1;
  const chainMult = 1 + Math.max(0, count - 3) * 0.25;
  const gainedScore = Math.floor(count * 120 * (1 + combo * 0.05) * feverMult * chainMult);
  score += gainedScore;

  const baseCoin = calcCoinsEarned(count);
  const flameBonus = flameBonusCount > 0 ? Math.min(20, flameBonusCount * 3) : 0;
  earnedCoins += baseCoin + flameBonus;

  const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
  const inTimeSkill = chernabogActive || gastonActive || namineActive || maleficentActive || santaJackActive || sallyActive;
  const chargeAdd = inTimeSkill ? Math.floor(myTsumCleared * 0.4) : myTsumCleared;
  skillGauge = Math.min(req, skillGauge + chargeAdd);

  if (myTsum.isPair) {
    const subReq = myTsum.subSkillCharge || 20;
    subSkillGauge = Math.min(subReq, subSkillGauge + Math.max(1, Math.floor(count * 0.35)));
  }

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

  if (isChainBonus && count >= 7) spawnTsum("bomb", last.position.x, last.position.y);

  refillTsums();
  updateGameHUD();
}

function explodeBomb(bombBody) {
  const bx = bombBody.position.x;
  const by = bombBody.position.y;
  spawnRingEffect(bx, by, TSUM_RADIUS * 3.9, "#ffdd57");
  const targets = tsums.filter((t) => {
    if (t === bombBody) return true;
    if (t.tsumData.isBomb) return false;
    return Math.hypot(t.position.x - bx, t.position.y - by) <= TSUM_RADIUS * 3.6;
  });
  removeBodies(targets, false);
}

function popFlameTap(flameBody) {
  const connectedFlames = collectConnectedFlames([flameBody]);
  connectedFlames.forEach((f) => spawnRingEffect(f.position.x, f.position.y, TSUM_RADIUS * 2.5, "#ff4d6d"));
  removeBodies(connectedFlames, false, connectedFlames.length);
}

function executeChernabogChain(chainBodies) {
  let targets = new Set(chainBodies);
  let startFlames = [];
  chainBodies.forEach((b) => {
    spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 3.4, "#c77dff");
    tsums.forEach((t) => {
      if (t.tsumData.isBomb) return;
      if (Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= TSUM_RADIUS * 2.9) {
        targets.add(t);
        if (t.tsumData.isFlame) startFlames.push(t);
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
        if (Math.hypot(t2.position.x - f.position.x, t2.position.y - f.position.y) <= TSUM_RADIUS * 3.2) targets.add(t2);
      });
    });
  }
  removeBodies(Array.from(targets), true, allConnectedFlames.length);
}

function executeAroundChain(chainBodies, radiusMult = 2.6, color = "#ffbe0b") {
  let targets = new Set(chainBodies);
  chainBodies.forEach((b) => {
    spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * radiusMult, color);
    tsums.forEach((t) => {
      if (t.tsumData.isBomb) return;
      if (Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= TSUM_RADIUS * radiusMult) targets.add(t);
    });
  });
  removeBodies(Array.from(targets), true);
}

// =========================================================
// ジャック＆サリー：サリー側スキル（離れてもつながる＋周囲巻き込み）
// =========================================================
function triggerSallySkill() {
  const myTsum = getCharById(saveData.myTsumId);
  if (!myTsum.isPair || !gameRunning || isSkillAnimating) return;
  const subReq = myTsum.subSkillCharge || 20;
  if (subSkillGauge < subReq) return;

  const sl = getMyTsumSkillLevel();
  subSkillGauge = 0;
  isSkillAnimating = true; // 演出中は時間が止まる！
  triggerSkillCutin("🪡 サリーの魔法！", 1.0);
  spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.75, "#64dfdf");
  updateGameHUD();

  setTimeout(() => {
    isSkillAnimating = false;
    sallyActive = true;
    sallyTimeLeft = 4.5 + (sl - 1) * 0.7; // SL1:4.5s -> SL6:8.0s
    updateGameHUD();
  }, 1000);
}

// =========================================================
// メインスキル発動（ジャック＆サリーの重ねがけ＋時間停止演出含む）
// =========================================================
function triggerSkill() {
  const myTsum = getCharById(saveData.myTsumId);
  const sl = getMyTsumSkillLevel();
  const req = getRequiredCharge(myTsum, sl);
  if (skillGauge < req || !gameRunning || isSkillAnimating) return;
  skillGauge = 0;

  const w = canvas.width;
  const h = canvas.height;

  // --- ジャック＆サリー：ジャック側スキル（ランダム消去 / サリー中はランダム＋特大消去！） ---
  if (myTsum.skillType === "jack_sally") {
    isSkillAnimating = true; // 演出中は時間が止まる！
    const isCombo = sallyActive;
    triggerSkillCutin(isCombo ? "💀🪡 クロススキル発動！" : "💀 ジャックのサプライズ！", isCombo ? 2.0 : 1.3);
    updateGameHUD();

    // ステップ1：ランダム消去
    setTimeout(() => {
      const pool = tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5);
      removeBodies(pool.slice(0, 10 + sl * 2), false);

      if (isCombo) {
        // ステップ2（サリースキル中のみ）：特大消去！！
        setTimeout(() => {
          spawnRingEffect(w / 2, h / 2, w * 0.9, "#e94560");
          spawnTextEffect(w / 2, h * 0.42, "💥 特大消去！！", "#ffd166");
          const hugeTargets = tsums.filter((t) => !t.tsumData.isBomb);
          removeBodies(hugeTargets.slice(0, Math.floor(hugeTargets.length * 0.85)), false);

          setTimeout(() => {
            isSkillAnimating = false;
            updateGameHUD();
          }, 600);
        }, 550);
      } else {
        setTimeout(() => {
          isSkillAnimating = false;
          updateGameHUD();
        }, 400);
      }
    }, 550);
    return;
  }

  // --- その他のツムのスキル ---
  if (myTsum.skillType === "chernabog") {
    chernabogActive = true;
    chernabogTimeLeft = 4.0 + (sl - 1) * 0.8;
    triggerSkillCutin("闇夜の魔人！");
    spawnRingEffect(w / 2, h / 2, w * 0.8, "#9d4edd");
    tsums.forEach((t) => {
      if (t.tsumData.isBomb || t.tsumData.isFlame) return;
      t.tsumData.char = Math.random() < 0.65 ? SPIRIT_CHAR : myTsum;
    });
  } else if (myTsum.skillType === "gaston") {
    gastonActive = true;
    gastonTimeLeft = 5.0 + (sl - 1) * 0.7;
    triggerSkillCutin("ガストン発動！");
    spawnRingEffect(w / 2, h / 2, w * 0.7, "#ffb703");
  } else if (myTsum.skillType === "namine") {
    namineActive = true;
    namineTimeLeft = 4.5 + (sl - 1) * 0.7;
    triggerSkillCutin("ナミネ発動！");
    tsums.forEach((t) => {
      if (t.tsumData.isBomb || t.tsumData.isFlame) return;
      t.tsumData.char = Math.random() < 0.5 ? SORA_CHAR : myTsum;
    });
  } else if (myTsum.skillType === "maleficent") {
    maleficentActive = true;
    maleficentTimeLeft = 4.0 + (sl - 1) * 0.6;
    triggerSkillCutin("邪悪な妖精！");
    spawnRingEffect(w / 2, h / 2, w * 0.7, "#9d4edd");
  } else if (myTsum.skillType === "santa_jack") {
    santaJackActive = true;
    santaJackTimeLeft = 4.0 + (sl - 1) * 0.6;
    triggerSkillCutin("メリークリスマス！");
  } else if (myTsum.skillType === "cabbage") {
    triggerSkillCutin("キャベツ消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb).slice(0, 14 + sl * 2), false);
  } else if (myTsum.skillType === "snowman") {
    triggerSkillCutin("雪だるま出現！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < TSUM_RADIUS * (3.2 + sl * 0.4)), false);
  } else if (myTsum.skillType === "daisy") {
    triggerSkillCutin("ドナルド変化！");
    const donald = getCharById("donald");
    tsums.filter((t) => !t.tsumData.isBomb && t.tsumData.char && t.tsumData.char.id !== myTsum.id).slice(0, 5 + sl).forEach((t) => {
      t.tsumData.char = donald;
      spawnRingEffect(t.position.x, t.position.y, TSUM_RADIUS * 1.8, "#ffccd5");
    });
  } else if (myTsum.skillType === "horizontal") {
    triggerSkillCutin("横ライン消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && Math.abs(t.position.y - h * 0.55) < TSUM_RADIUS * (1.8 + sl * 0.3)), false);
  } else if (myTsum.skillType === "vertical") {
    triggerSkillCutin("縦ライン消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && Math.abs(t.position.x - w * 0.5) < TSUM_RADIUS * (1.8 + sl * 0.3)), false);
  } else if (myTsum.skillType === "cross") {
    triggerSkillCutin("十字消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && (Math.abs(t.position.x - w * 0.5) < TSUM_RADIUS * 1.6 || Math.abs(t.position.y - h * 0.55) < TSUM_RADIUS * 1.6)), false);
  } else if (myTsum.skillType === "diagonal") {
    triggerSkillCutin("斜め消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && Math.abs((t.position.x / w) - (1 - t.position.y / h)) < 0.22 + sl * 0.02), false);
  } else if (myTsum.skillType === "bottom") {
    triggerSkillCutin("フリーズ消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && t.position.y > h * (0.72 - sl * 0.03)), false);
  } else if (myTsum.skillType === "center") {
    triggerSkillCutin("中央消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.58) < TSUM_RADIUS * (3.0 + sl * 0.35)), false);
  } else if (myTsum.skillType === "random") {
    triggerSkillCutin("ランダム消去！");
    removeBodies(tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5).slice(0, 7 + sl * 2), false);
  }

  updateGameHUD();
}

function shuffleTsums() {
  if (!gameRunning || isSkillAnimating) return;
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
  return { x: clientX - rect.left, y: clientY - rect.top };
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

function isSameChainGroup(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (namineActive) {
    const ok = ["namine", "sora"];
    if (ok.includes(a) && ok.includes(b)) return true;
  }
  return false;
}

function tryAddToChain(hit) {
  if (!hit || hit.tsumData.isBomb || hit.tsumData.isFlame) return;
  const first = chain[0];
  if (!isSameChainGroup(hit.tsumData.char.id, first.tsumData.char.id)) return;

  if (chain.length >= 2 && hit === chain[chain.length - 2]) {
    chain.pop();
    return;
  }
  if (chain.includes(hit)) return;

  const last = chain[chain.length - 1];
  // サリースキル中は「同じツム同士ならどんなに離れていてもつながる！」
  const maxDist = sallyActive ? 9999 : TSUM_RADIUS * 3.8;
  if (Math.hypot(hit.position.x - last.position.x, hit.position.y - last.position.y) <= maxDist) {
    chain.push(hit);
  }
}

function onPointerDown(e) {
  if (!gameRunning || gamePaused || isSkillAnimating) return;
  const pos = getPointerPos(e);
  lastPointerPos = pos;
  const hit = findTsumAt(pos.x, pos.y, 1.35);
  if (!hit) return;

  if (hit.tsumData.isBomb) { explodeBomb(hit); return; }
  if (hit.tsumData.isFlame) { popFlameTap(hit); return; }

  if (santaJackActive && hit.tsumData.char) {
    const cid = hit.tsumData.char.id;
    const same = tsums.filter((t) => !t.tsumData.isBomb && !t.tsumData.isFlame && t.tsumData.char && t.tsumData.char.id === cid).slice(0, 6);
    if (same.length > 0) removeBodies(same, false);
    return;
  }

  isDragging = true;
  chain = [hit];
}

function onPointerMove(e) {
  if (!isDragging || !gameRunning || gamePaused || isSkillAnimating) return;
  e.preventDefault();
  const pos = getPointerPos(e);

  if (lastPointerPos) {
    const dx = pos.x - lastPointerPos.x;
    const dy = pos.y - lastPointerPos.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10));
    for (let i = 1; i <= steps; i++) {
      const hit = findTsumAt(lastPointerPos.x + (dx * i) / steps, lastPointerPos.y + (dy * i) / steps, 1.45);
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
    } else if (sallyActive) {
      // サリースキル中：つなげた周りも巻き込んで消す！
      executeAroundChain(chain, 2.5, "#64dfdf");
    } else if (namineActive && (charId === "namine" || charId === "sora")) {
      executeAroundChain(chain, 2.7, "#f28482");
    } else if (maleficentActive) {
      executeAroundChain(chain, 2.5, "#9d4edd");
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
  if (!gamePaused) Engine.update(engine, 1000 / 60);
  render();
  requestAnimationFrame(loop);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (chernabogActive) {
    ctx.fillStyle = "rgba(43, 16, 85, 0.45)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (sallyActive) {
    ctx.fillStyle = "rgba(100, 223, 223, 0.22)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (namineActive) {
    ctx.fillStyle = "rgba(242, 132, 130, 0.25)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (maleficentActive) {
    ctx.fillStyle = "rgba(157, 78, 221, 0.28)";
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
      ctx.font = `${Math.floor(radius * (char.isPair ? 0.8 : 1.15))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(char.isPair ? `${char.emoji}${char.subEmoji}` : char.emoji, 0, 2);
    }
    ctx.restore();
  });

  if (chain.length >= 2) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(chain[0].position.x, chain[0].position.y);
    for (let i = 1; i < chain.length; i++) ctx.lineTo(chain[i].position.x, chain[i].position.y);
    ctx.strokeStyle = sallyActive ? "rgba(100, 223, 223, 0.95)" : chernabogActive ? "rgba(199, 125, 255, 0.9)" : "rgba(255, 255, 255, 0.9)";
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
      if (ef.alpha <= 0) { effects.splice(i, 1); continue; }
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
      if (ef.alpha <= 0) { effects.splice(i, 1); continue; }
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
    ctx.fillStyle = `rgba(20, 0, 40, ${Math.min(0.75, skillBannerTimer)})`;
    ctx.fillRect(0, canvas.height * 0.35, canvas.width, 96);
    ctx.font = "900 28px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.shadowColor = sallyActive ? "#64dfdf" : "#c77dff";
    ctx.shadowBlur = 18;
    ctx.fillText(skillBannerText, canvas.width / 2, canvas.height * 0.35 + 48);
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

showScreen("home");
