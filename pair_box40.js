// =========================================================
// BOX40 新ツム2体：
// ・『マレウス・ドラゴニア』（malleus_draconia / 王道マレ系）
// ・『アンデスタンミク』（understand_miku / マレ系＋終了後100以上で中央特大消去）
// =========================================================

// プレミアムBOXのバナー表示を確実に「全40体」に書き換える
function forceUpdateBox40Banner() {
  const banner = document.getElementById("xmas-gacha-banner");
  if (!banner) return;
  const txt = banner.textContent || "";
  if (
    txt.includes("全20体") ||
    txt.includes("少年探偵団セット") ||
    (typeof currentGachaBox !== "undefined" && currentGachaBox === "premium" && !txt.includes("全40体"))
  ) {
    banner.innerHTML = `
      <div style="font-weight:900;font-size:15px;color:#ffd166;">🎁 プレミアムBOX（全40体）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">
        目玉新ツム2体(各3% / 合計6%)：<b>🐉マレウス・ドラゴニア</b>・<b>🎤アンデスタンミク</b><br>
        常駐38体(合計94%)：既存19体 ＋ 新規19体
      </div>
    `;
  }
}

const origRenderGachaBannerPB = window.renderGachaBanner;
if (typeof origRenderGachaBannerPB === "function") {
  window.renderGachaBanner = function () {
    const res = origRenderGachaBannerPB.apply(this, arguments);
    forceUpdateBox40Banner();
    return res;
  };
}
setInterval(forceUpdateBox40Banner, 200);

// --- アンデスタンミク専用状態管理 ---
let mikuActive = false;
let mikuGauge = 0;
let mikuTimer = null;
let mikuRemoving = false;
let prevMikuCharge = 0;
const MIKU_GAUGE_MAX = 100;
const MIKU_DURATION_MS = 6500; // スキル効果時間（6.5秒）
const MIKU_COIN_PENALTY = 0.72; // コイン補正（マレウスより大きめのマイナス補正）
const MIKU_SCORE_PENALTY = 0.80; // スコア補正

function isMikuSelected() {
  return typeof saveData !== "undefined" && saveData.myTsumId === "understand_miku";
}

// 専用ゲージHUD（発動中のみ表示）
function ensureMikuHUD() {
  let el = document.getElementById("miku-gauge-hud");
  const gameScreen = document.getElementById("screen-game") || document.body;
  if (!el) {
    el = document.createElement("div");
    el.id = "miku-gauge-hud";
    el.style.cssText =
      "display:none;position:absolute;top:64px;left:12px;background:rgba(15,23,42,0.88);border:2px solid #2dd4bf;border-radius:10px;padding:6px 10px;color:#fff;font-weight:900;font-size:11px;z-index:999;min-width:140px;box-shadow:0 4px 12px rgba(0,0,0,0.45);";
    gameScreen.appendChild(el);
  }
  return el;
}

function updateMikuHUD() {
  const el = ensureMikuHUD();
  if (!mikuActive || typeof gameRunning === "undefined" || !gameRunning) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";
  const pct = Math.min(100, Math.floor((mikuGauge / MIKU_GAUGE_MAX) * 100));
  const ready = mikuGauge >= MIKU_GAUGE_MAX;
  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
      <span style="color:#5eead4;">🎤 ミク蓄積</span>
      <span style="color:${ready ? "#f472b6" : "#fff"};">${mikuGauge} / ${MIKU_GAUGE_MAX}${ready ? " ★" : ""}</span>
    </div>
    <div style="width:100%;height:8px;background:#334155;border-radius:4px;overflow:hidden;">
      <div style="width:${pct}%;height:100%;background:${ready ? "linear-gradient(90deg,#2dd4bf,#f472b6)" : "#2dd4bf"};transition:width 0.1s;"></div>
    </div>
  `;
}

// アンデスタンミクのスキルを開始する共通関数
function startMikuSkill() {
  if (mikuActive) return;
  if (typeof gameRunning === "undefined" || !gameRunning) return;
  mikuActive = true;
  mikuGauge = 0;
  if (mikuTimer) clearTimeout(mikuTimer);
  if (typeof triggerSkillCutin === "function") {
    triggerSkillCutin("🎤 アンデスタンミク！マレ系発動！", 0.9);
  }
  updateMikuHUD();
  mikuTimer = setTimeout(finishMikuSkill, MIKU_DURATION_MS);
}

// 周囲を巻き込むマレフィセント系消去（無限ループ防止）
function mikuExplodeAround(centerBodies) {
  if (!centerBodies || centerBodies.length === 0 || typeof tsums === "undefined") return;
  const targets = new Set();
  const radius = 68;
  centerBodies.forEach((b) => {
    if (!b || !b.position) return;
    tsums.forEach((t) => {
      if (!t || !t.tsumData || t.tsumData.isBomb) return;
      if (centerBodies.includes(t)) return;
      const dist = Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y);
      if (dist <= radius) targets.add(t);
    });
  });

  if (targets.size > 0 && typeof removeBodies === "function") {
    const arr = Array.from(targets);
    mikuGauge += arr.length;
    mikuRemoving = true;
    try {
      removeBodies(arr, false);
    } finally {
      mikuRemoving = false;
    }
  }
}

// 効果時間終了後の判定（100以上で中央の特大消去）
function finishMikuSkill() {
  if (!mikuActive) return;
  mikuActive = false;
  if (mikuTimer) {
    clearTimeout(mikuTimer);
    mikuTimer = null;
  }

  const finalGauge = mikuGauge;
  mikuGauge = 0;
  updateMikuHUD();

  if (typeof gameRunning === "undefined" || !gameRunning) return;

  if (finalGauge >= MIKU_GAUGE_MAX) {
    const w = typeof canvas !== "undefined" ? canvas.width : 360;
    const h = typeof canvas !== "undefined" ? canvas.height : 500;
    if (typeof triggerSkillCutin === "function") {
      triggerSkillCutin(`🎤 蓄積${finalGauge}！中央特大消去！`, 1.0);
    }
    if (typeof flashColor !== "undefined") flashColor = "#2dd4bf";
    if (typeof flashAlpha !== "undefined") flashAlpha = 0.45;
    if (typeof screenShakeTimer !== "undefined") screenShakeTimer = 0.4;
    if (typeof spawnRingEffect === "function") spawnRingEffect(w / 2, h * 0.55, w * 0.85, "#f472b6");

    const targets = tsums.filter(
      (t) =>
        t &&
        t.tsumData &&
        !t.tsumData.isBomb &&
        Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < 165
    );

    if (targets.length > 0 && typeof removeBodies === "function") {
      const beforeScore = typeof score !== "undefined" ? score : 0;
      const beforeCoins = typeof earnedCoins !== "undefined" ? earnedCoins : 0;

      mikuRemoving = true;
      try {
        removeBodies(targets, false);
      } finally {
        mikuRemoving = false;
      }

      if (typeof score !== "undefined") {
        const diffS = score - beforeScore;
        if (diffS > 0) score = beforeScore + Math.floor(diffS * MIKU_SCORE_PENALTY);
      }
      if (typeof earnedCoins !== "undefined") {
        const diffC = earnedCoins - beforeCoins;
        if (diffC > 0) earnedCoins = beforeCoins + Math.floor(diffC * MIKU_COIN_PENALTY);
      }
    }
  } else {
    if (typeof triggerSkillCutin === "function") {
      triggerSkillCutin(`💨 蓄積${finalGauge}…100未満のため不発`, 0.8);
    }
  }

  if (typeof updateGameHUD === "function") updateGameHUD();
}

// スキルボタンのクリック / ゲージ消費（0へのリセット）を監視して確実に発動
setInterval(() => {
  if (!isMikuSelected() || typeof gameRunning === "undefined" || !gameRunning) {
    prevMikuCharge = 0;
    return;
  }
  const curCharge = typeof skillCharge !== "undefined" ? skillCharge : 0;
  // 直前まで15以上あったのに0に落ちた＝スキルが発動された
  if (prevMikuCharge >= 15 && curCharge === 0 && !mikuActive) {
    startMikuSkill();
  }
  prevMikuCharge = curCharge;
  updateMikuHUD();
}, 100);

// 念のため activateSkill 側もフックしておく
const origActivateSkillPB = window.activateSkill;
if (typeof origActivateSkillPB === "function") {
  window.activateSkill = function () {
    if (isMikuSelected()) {
      if (typeof gameRunning === "undefined" || !gameRunning) return;
      const req = (typeof getCharById === "function" && getCharById("understand_miku")?.skillCharge) || 20;
      if (typeof skillCharge === "undefined" || skillCharge < req) return;
      skillCharge = 0;
      prevMikuCharge = 0;
      if (typeof evSkillCount !== "undefined") evSkillCount++;
      startMikuSkill();
      if (typeof updateGameHUD === "function") updateGameHUD();
      return;
    }
    return origActivateSkillPB.apply(this, arguments);
  };
}

// ツム消去フック（マレ系巻き込み＋ゲージ加算）
const origRemovePB = window.removeBodies;
if (typeof origRemovePB === "function") {
  window.removeBodies = function (bodiesToRemove) {
    if (
      mikuActive &&
      !mikuRemoving &&
      bodiesToRemove &&
      bodiesToRemove.length > 0 &&
      isMikuSelected()
    ) {
      const myTsums = bodiesToRemove.filter(
        (b) => b && b.tsumData && !b.tsumData.isBomb && b.tsumData.id === saveData.myTsumId
      );

      if (myTsums.length > 0) {
        mikuGauge += myTsums.length;
        const res = origRemovePB.apply(this, arguments);
        mikuExplodeAround(myTsums);
        updateMikuHUD();
        return res;
      }
    }
    return origRemovePB.apply(this, arguments);
  };
}

// ゲーム開始時に状態をリセット
const origStartPB = window.startGame;
if (typeof origStartPB === "function") {
  window.startGame = function () {
    mikuActive = false;
    mikuGauge = 0;
    mikuRemoving = false;
    prevMikuCharge = 0;
    if (mikuTimer) {
      clearTimeout(mikuTimer);
      mikuTimer = null;
    }
    const res = origStartPB.apply(this, arguments);
    updateMikuHUD();
    return res;
  };
}
