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
    typeof currentGachaBox !== "undefined" &&
    currentGachaBox === "premium" &&
    !txt.includes("アンデスタンミク")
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
setInterval(forceUpdateBox40Banner, 250);

// --- アンデスタンミク専用状態管理 ---
let mikuActive = false;
let mikuGauge = 0;
let mikuTimeLeft = 0;
let mikuRemoving = false; // 無限ループ防止フラグ
const MIKU_GAUGE_MAX = 100;
const MIKU_DURATION_SEC = 6.5; // スキル効果時間（秒）
const MIKU_COIN_PENALTY = 0.72; // コイン補正（マレウスより大きめのマイナス補正）
const MIKU_SCORE_PENALTY = 0.80; // スコア補正

function isMikuSelected() {
  return typeof saveData !== "undefined" && saveData.myTsumId === "understand_miku";
}

// 専用ゲージHUD（発動中のみ左上に表示）
function ensureMikuHUD() {
  let el = document.getElementById("miku-gauge-hud");
  const gameScreen = document.getElementById("screen-game") || document.body;
  if (!el) {
    el = document.createElement("div");
    el.id = "miku-gauge-hud";
    el.style.cssText =
      "display:none;position:absolute;top:72px;left:12px;background:rgba(15,23,42,0.9);border:2px solid #2dd4bf;border-radius:10px;padding:6px 10px;color:#fff;font-weight:900;font-size:11px;z-index:40;min-width:146px;box-shadow:0 4px 12px rgba(0,0,0,0.45);pointer-events:none;";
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
      <span style="color:#5eead4;">🎤 ミク ${mikuTimeLeft.toFixed(1)}s</span>
      <span style="color:${ready ? "#f472b6" : "#fff"};">${mikuGauge} / ${MIKU_GAUGE_MAX}${ready ? " ★" : ""}</span>
    </div>
    <div style="width:100%;height:8px;background:#334155;border-radius:4px;overflow:hidden;">
      <div style="width:${pct}%;height:100%;background:${ready ? "linear-gradient(90deg,#2dd4bf,#f472b6)" : "#2dd4bf"};transition:width 0.1s;"></div>
    </div>
  `;
}

// 周囲を巻き込むマレフィセント系消去（無限ループ防止）
function mikuExplodeAround(centerBodies) {
  if (!centerBodies || centerBodies.length === 0 || typeof tsums === "undefined") return;
  const targets = new Set();
  const radius = (typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28) * 2.5;
  centerBodies.forEach((b) => {
    if (!b || !b.position) return;
    tsums.forEach((t) => {
      if (!t || !t.tsumData || t.tsumData.isBomb) return;
      if (centerBodies.includes(t)) return;
      if (Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= radius) {
        targets.add(t);
      }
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
  mikuTimeLeft = 0;

  const finalGauge = mikuGauge;
  mikuGauge = 0;
  updateMikuHUD();

  if (typeof gameRunning === "undefined" || !gameRunning) return;

  if (finalGauge >= MIKU_GAUGE_MAX) {
    const w = typeof canvas !== "undefined" ? canvas.width : 360;
    const h = typeof canvas !== "undefined" ? canvas.height : 500;
    if (typeof triggerSkillCutin === "function") {
      triggerSkillCutin(`🎤 蓄積${finalGauge}！中央特大消去！`, 1.1);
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
      triggerSkillCutin(`💨 蓄積${finalGauge}…100未満のため不発`, 0.9);
    }
  }

  if (typeof updateGameHUD === "function") updateGameHUD();
}

// スキルボタン押下をキャプチャフェーズで横取り（game.js の addEventListener より先に確実に動く）
const btnSkillEl = document.getElementById("btn-skill");
if (btnSkillEl) {
  btnSkillEl.addEventListener(
    "click",
    (e) => {
      if (!isMikuSelected()) return;
      if (typeof gameRunning === "undefined" || !gameRunning || gamePaused || isSkillAnimating) return;

      const myTsum = getCharById(saveData.myTsumId);
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
      if (typeof skillGauge === "undefined" || skillGauge < req) return;

      e.stopImmediatePropagation();
      skillGauge = 0;
      mikuActive = true;
      mikuGauge = 0;
      mikuTimeLeft = MIKU_DURATION_SEC;

      if (typeof triggerSkillCutin === "function") {
        triggerSkillCutin("🎤 アンデスタンミク！マレ系発動！", 0.9);
      }
      if (typeof spawnRingEffect === "function" && typeof canvas !== "undefined") {
        spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.7, "#2dd4bf");
      }
      updateMikuHUD();
      if (typeof updateGameHUD === "function") updateGameHUD();
    },
    true
  );
}

// 効果時間カウントダウン（ポーズ中は止まる）
setInterval(() => {
  if (!mikuActive || typeof gameRunning === "undefined" || !gameRunning || gamePaused || isSkillAnimating) {
    return;
  }
  mikuTimeLeft = Math.max(0, mikuTimeLeft - 0.1);
  if (mikuTimeLeft <= 0) {
    finishMikuSkill();
  } else {
    updateMikuHUD();
  }
}, 100);

// ツム消去フック（マイツム消去時にマレ系巻き込み＋ゲージ加算＋マイナス補正）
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
        (b) => b && b.tsumData && !b.tsumData.isBomb && b.tsumData.char && b.tsumData.char.id === saveData.myTsumId
      );

      if (myTsums.length > 0) {
        mikuGauge += myTsums.length;
        const beforeScore = typeof score !== "undefined" ? score : 0;
        const beforeCoins = typeof earnedCoins !== "undefined" ? earnedCoins : 0;

        const res = origRemovePB.apply(this, arguments);
        mikuExplodeAround(myTsums);

        if (typeof score !== "undefined") {
          const diffS = score - beforeScore;
          if (diffS > 0) score = beforeScore + Math.floor(diffS * MIKU_SCORE_PENALTY);
        }
        if (typeof earnedCoins !== "undefined") {
          const diffC = earnedCoins - beforeCoins;
          if (diffC > 0) earnedCoins = beforeCoins + Math.floor(diffC * MIKU_COIN_PENALTY);
        }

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
    mikuTimeLeft = 0;
    mikuRemoving = false;
    const res = origStartPB.apply(this, arguments);
    updateMikuHUD();
    return res;
  };
}
