// =========================================================
// 新ペアツム2体：『ダイス＆ストライク』 & 『？(クロノ＆エコー)』
// ・プレミアムBOXのバナー表示を「全40体」に更新
// ・2ボタン式スキルゲージ（スキル中の消去で無限ループしないよう修正済）
// =========================================================

// プレミアムBOXのバナー表示を「全40体」に書き換える
const origRenderGachaBannerPB = window.renderGachaBanner;
if (typeof origRenderGachaBannerPB === "function") {
  window.renderGachaBanner = function () {
    const res = origRenderGachaBannerPB.apply(this, arguments);
    if (typeof currentGachaBox !== "undefined" && currentGachaBox === "premium") {
      const banner = document.getElementById("xmas-gacha-banner");
      if (banner) {
        banner.innerHTML = `
          <div style="font-weight:900;font-size:15px;color:#ffd166;">🎁 プレミアムBOX（全40体）</div>
          <div style="font-size:11px;margin-top:4px;line-height:1.4;">
            当たりペア2体(各3% / 合計6%)：<b>🎲ダイス＆ストライク</b>・<b>❓シークレット</b><br>
            常駐38体(合計94%)：既存19体 ＋ 新規19体
          </div>
        `;
      }
    }
    return res;
  };
}

let pairLeftGauge = 0;
let pairRightGauge = 0;
let pairLastDice = 3;          // ダイスの出目（1〜6）
let pairChronoTimeLeft = 0;    // クロノの時間停止残り秒数
let pairLastRemovedCount = 0;  // エコー用の直前消去数
let isPairSkillRemoving = false; // 無限ループ防止フラグ

const PAIR_LEFT_REQ = 12;
const PAIR_RIGHT_REQ = 14;

function ensurePairHUD() {
  let el = document.getElementById("pair-skill-hud");
  if (!el) {
    el = document.createElement("div");
    el.id = "pair-skill-hud";
    el.style.cssText =
      "display:none;position:absolute;bottom:18px;left:50%;transform:translateX(-50%);gap:12px;z-index:30;align-items:center;";
    const gameScreen = document.getElementById("screen-game");
    if (gameScreen) gameScreen.appendChild(el);
  }
  return el;
}

function updatePairHUD() {
  const el = ensurePairHUD();
  if (typeof getCharById !== "function" || typeof saveData === "undefined") return;
  const myTsum = getCharById(saveData.myTsumId);

  if (!myTsum || !myTsum.isCustomPair || typeof gameRunning === "undefined" || !gameRunning) {
    el.style.display = "none";
    return;
  }
  el.style.display = "flex";

  const isDice = myTsum.id === "pair_dice_strike";
  const lName = isDice ? `🎲 ダイス` : `⏳ クロノ`;
  const rName = isDice ? `⚔️ ストライク(${pairLastDice})` : `🔁 エコー`;
  const lColor = isDice ? "#f59e0b" : "#38bdf8";
  const rColor = isDice ? "#ef4444" : "#a855f7";

  const lPct = Math.min(100, Math.floor((pairLeftGauge / PAIR_LEFT_REQ) * 100));
  const rPct = Math.min(100, Math.floor((pairRightGauge / PAIR_RIGHT_REQ) * 100));
  const lReady = pairLeftGauge >= PAIR_LEFT_REQ;
  const rReady = pairRightGauge >= PAIR_RIGHT_REQ;

  el.innerHTML = `
    <button id="btn-pair-left" style="padding:10px 14px;border-radius:16px;border:3px solid ${lReady ? "#fff" : lColor};background:${lReady ? lColor : "#1e293b"};color:#fff;font-weight:900;font-size:12px;cursor:pointer;min-width:118px;box-shadow:${lReady ? "0 0 14px " + lColor : "none"};">
      ${lName}<br>${lReady ? "発動！" : lPct + "%"}
    </button>
    <button id="btn-pair-right" style="padding:10px 14px;border-radius:16px;border:3px solid ${rReady ? "#fff" : rColor};background:${rReady ? rColor : "#1e293b"};color:#fff;font-weight:900;font-size:12px;cursor:pointer;min-width:118px;box-shadow:${rReady ? "0 0 14px " + rColor : "none"};">
      ${rName}<br>${rReady ? "発動！" : rPct + "%"}
    </button>
  `;

  const bl = document.getElementById("btn-pair-left");
  const br = document.getElementById("btn-pair-right");
  if (bl) bl.onclick = () => triggerCustomPairSkill("left");
  if (br) br.onclick = () => triggerCustomPairSkill("right");
}

function removeByPairSkill(targets) {
  isPairSkillRemoving = true;
  try {
    removeBodies(targets, false);
  } finally {
    isPairSkillRemoving = false;
  }
}

function triggerCustomPairSkill(side) {
  const myTsum = getCharById(saveData.myTsumId);
  if (!myTsum || !myTsum.isCustomPair || !gameRunning || (typeof isSkillAnimating !== "undefined" && isSkillAnimating)) return;

  const w = canvas.width;
  const h = canvas.height;
  const isDice = myTsum.id === "pair_dice_strike";

  if (side === "left") {
    if (pairLeftGauge < PAIR_LEFT_REQ) return;
    pairLeftGauge = 0;
    if (typeof evSkillCount !== "undefined") evSkillCount++;

    if (isDice) {
      const roll = Math.floor(Math.random() * 6) + 1;
      pairLastDice = roll;
      if (roll <= 3) {
        triggerSkillCutin(`🎲 出目 ${roll}！下部横消去`, 0.9);
        const targets = tsums.filter((t) => !t.tsumData.isBomb && t.position.y > h * 0.65);
        removeByPairSkill(targets);
        spawnRingEffect(w / 2, h * 0.8, w * 0.7, "#f59e0b");
      } else if (roll <= 5) {
        triggerSkillCutin(`🎲 出目 ${roll}！中央広消去＋還元`, 0.9);
        const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < 130);
        removeByPairSkill(targets);
        pairRightGauge = Math.min(PAIR_RIGHT_REQ, pairRightGauge + 4);
        spawnRingEffect(w / 2, h * 0.55, 140, "#fbbf24");
      } else {
        triggerSkillCutin(`🎲 大当たり 6！！全消去！`, 1.1);
        const targets = tsums.filter((t) => !t.tsumData.isBomb);
        removeByPairSkill(targets);
        screenShakeTimer = 0.45;
        spawnRingEffect(w / 2, h / 2, w, "#fde047");
      }
    } else {
      pairChronoTimeLeft = 4.0;
      triggerSkillCutin("⏳ クロノ！時間停止(4秒)", 1.0);
      flashColor = "#38bdf8";
      flashAlpha = 0.45;
      spawnRingEffect(w / 2, h / 2, w * 0.9, "#38bdf8");
    }
  } else {
    if (pairRightGauge < PAIR_RIGHT_REQ) return;
    pairRightGauge = 0;
    if (typeof evSkillCount !== "undefined") evSkillCount++;

    if (isDice) {
      const hits = Math.max(1, pairLastDice);
      triggerSkillCutin(`⚔️ ストライク ${hits}連撃！`, 1.0);
      flashColor = "#ef4444";
      flashAlpha = 0.45;
      screenShakeTimer = 0.35;

      const shuffled = tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5);
      const totalCut = Math.min(shuffled.length, hits * 5);
      removeByPairSkill(shuffled.slice(0, totalCut));
      spawnRingEffect(w / 2, h * 0.55, w * 0.85, "#ef4444");
    } else {
      const baseCnt = Math.min(20, Math.max(10, pairLastRemovedCount));
      const boosted = pairChronoTimeLeft > 0;
      triggerSkillCutin(boosted ? "🔁 エコーMAX！時間停止連動！" : "🔁 エコー！直前消去を再現", 1.0);
      flashColor = "#a855f7";
      flashAlpha = 0.5;
      const shuffled = tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5);
      removeByPairSkill(shuffled.slice(0, boosted ? baseCnt * 2 : baseCnt));
      spawnRingEffect(w / 2, h / 2, w * 0.8, "#a855f7");
    }
  }

  updatePairHUD();
  if (typeof updateGameHUD === "function") updateGameHUD();
}

const origStartPB = window.startGame;
if (typeof origStartPB === "function") {
  window.startGame = function () {
    pairLeftGauge = 0;
    pairRightGauge = 0;
    pairLastDice = 3;
    pairChronoTimeLeft = 0;
    pairLastRemovedCount = 0;
    isPairSkillRemoving = false;
    const res = origStartPB.apply(this, arguments);
    updatePairHUD();
    return res;
  };
}

const origRemovePB = window.removeBodies;
if (typeof origRemovePB === "function") {
  window.removeBodies = function (bodiesToRemove) {
    const cnt = bodiesToRemove ? bodiesToRemove.length : 0;
    if (!isPairSkillRemoving && typeof getCharById === "function" && typeof saveData !== "undefined") {
      const myTsum = getCharById(saveData.myTsumId);
      if (myTsum && myTsum.isCustomPair && cnt > 0) {
        pairLastRemovedCount = cnt;
        pairLeftGauge = Math.min(PAIR_LEFT_REQ, pairLeftGauge + cnt);
        pairRightGauge = Math.min(PAIR_RIGHT_REQ, pairRightGauge + cnt);
        updatePairHUD();
      }
    }
    return origRemovePB.apply(this, arguments);
  };
}

const origTickPB = window.gameTick;
if (typeof origTickPB === "function") {
  window.gameTick = function () {
    if (pairChronoTimeLeft > 0) {
      pairChronoTimeLeft = Math.max(0, pairChronoTimeLeft - 0.1);
      if (typeof timeLeft !== "undefined") timeLeft += 0.1;
    }
    return origTickPB.apply(this, arguments);
  };
}
