// =========================================================
// 新ペアツム2体：
// ・『ダイス＆ストライク』（pair_dice_strike）
// ・『？？？ → エヴォル＆コア』（pair_secret_q / ID維持でSL.3引き継ぎ）
// ・修正1：マイツムを消した分だけゲージが貯まるように修正
// ・修正2：左「🧬進化」・右「💥消去」のボタン表示を正しく統一
// ・修正3：進化成功率を大幅UP＆失敗時は1段階ダウンのみに変更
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
let pairLastDice = 3;            // ダイスの出目（1〜6）
let pairEvolLv = 1;              // エヴォル＆コアの進化段階（1〜4）
let isPairSkillRemoving = false; // 無限ループ防止フラグ

const PAIR_LEFT_REQ = 12;        // マイツム消去数ベース
const PAIR_RIGHT_REQ = 14;

function ensurePairHUD() {
  let el = document.getElementById("pair-skill-hud");
  if (!el) {
    el = document.createElement("div");
    el.id = "pair-skill-hud";
    el.style.cssText =
      "display:none;position:absolute;bottom:78px;left:12px;gap:8px;z-index:30;align-items:center;";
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
  const lLabel = isDice ? `🎲` : `🧬`;
  const lSub = isDice ? `ダイス(${pairLastDice})` : `進化 Lv.${pairEvolLv}`;
  const rLabel = isDice ? `⚔️` : `💥`;
  const rSub = isDice ? `${pairLastDice}連撃` : `消去`;

  const lColor = isDice ? "#f59e0b" : "#06b6d4";
  const rColor = isDice ? "#ef4444" : "#a855f7";

  const lPct = Math.min(100, Math.floor((pairLeftGauge / PAIR_LEFT_REQ) * 100));
  const rPct = Math.min(100, Math.floor((pairRightGauge / PAIR_RIGHT_REQ) * 100));
  const lReady = pairLeftGauge >= PAIR_LEFT_REQ;
  const rReady = pairRightGauge >= PAIR_RIGHT_REQ;

  el.innerHTML = `
    <button id="btn-pair-left" style="width:62px;height:62px;border-radius:50%;border:3px solid ${lReady ? "#fff" : lColor};background:${lReady ? lColor : "#1e293b"};color:#fff;font-weight:900;font-size:10px;line-height:1.15;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:${lReady ? "0 0 14px " + lColor : "0 2px 6px rgba(0,0,0,0.4)"};">
      <span style="font-size:18px;">${lLabel}</span>
      <span>${lReady ? "発動" : lPct + "%"}</span>
      <span style="font-size:8px;opacity:0.95;">${lSub}</span>
    </button>
    <button id="btn-pair-right" style="width:62px;height:62px;border-radius:50%;border:3px solid ${rReady ? "#fff" : rColor};background:${rReady ? rColor : "#1e293b"};color:#fff;font-weight:900;font-size:10px;line-height:1.15;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:${rReady ? "0 0 14px " + rColor : "0 2px 6px rgba(0,0,0,0.4)"};">
      <span style="font-size:18px;">${rLabel}</span>
      <span>${rReady ? "発動" : rPct + "%"}</span>
      <span style="font-size:8px;opacity:0.95;">${rSub}</span>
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
      // 進化確率を大幅に引き上げ（失敗時は1段階下がるだけ）
      const successRates = { 1: 0.95, 2: 0.85, 3: 0.75, 4: 0.80 };
      const rate = successRates[pairEvolLv] || 0.75;
      const ok = Math.random() < rate;

      if (ok && pairEvolLv < 4) {
        pairEvolLv++;
        triggerSkillCutin(`🧬 進化成功！Lv.${pairEvolLv}！`, 0.9);
        flashColor = "#06b6d4";
        flashAlpha = 0.35;
        const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < 85 + pairEvolLv * 18);
        removeByPairSkill(targets);
        spawnRingEffect(w / 2, h * 0.55, 90 + pairEvolLv * 20, "#06b6d4");
      } else if (ok && pairEvolLv >= 4) {
        triggerSkillCutin(`🧬 最終形態維持！中消去`, 0.9);
        const shuffled = tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5);
        removeByPairSkill(shuffled.slice(0, 14));
        spawnRingEffect(w / 2, h * 0.55, 140, "#38bdf8");
      } else {
        pairEvolLv = Math.max(1, pairEvolLv - 1);
        triggerSkillCutin(`💨 進化失敗…Lv.${pairEvolLv}にダウン`, 1.0);
        flashColor = "#64748b";
        flashAlpha = 0.3;
        const shuffled = tsums.filter((t) => !t.tsumData.isBomb).sort(() => Math.random() - 0.5);
        removeByPairSkill(shuffled.slice(0, 6));
      }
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
      removeByPairSkill(shuffled.slice(0, Math.min(shuffled.length, hits * 5)));
      spawnRingEffect(w / 2, h * 0.55, w * 0.85, "#ef4444");
    } else {
      if (pairEvolLv === 1) {
        triggerSkillCutin(`💥 エヴォル Lv.1 小消去`, 0.9);
        const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < 95);
        removeByPairSkill(targets);
      } else if (pairEvolLv === 2) {
        triggerSkillCutin(`💥 エヴォル Lv.2 横2本消去`, 0.9);
        const targets = tsums.filter((t) => !t.tsumData.isBomb && (Math.abs(t.position.y - h * 0.42) < 36 || Math.abs(t.position.y - h * 0.68) < 36));
        removeByPairSkill(targets);
      } else if (pairEvolLv === 3) {
        triggerSkillCutin(`💥 エヴォル Lv.3 十字＋中央消去！`, 1.0);
        const targets = tsums.filter((t) => !t.tsumData.isBomb && (Math.abs(t.position.x - w / 2) < 44 || Math.abs(t.position.y - h * 0.55) < 44 || Math.hypot(t.position.x - w / 2, t.position.y - h * 0.55) < 115));
        removeByPairSkill(targets);
      } else {
        triggerSkillCutin(`🌟 最終形態エヴォル！全消去！`, 1.1);
        flashColor = "#a855f7";
        flashAlpha = 0.55;
        screenShakeTimer = 0.45;
        const targets = tsums.filter((t) => !t.tsumData.isBomb);
        removeByPairSkill(targets);
        pairLeftGauge = Math.min(PAIR_LEFT_REQ, pairLeftGauge + 5);
        pairEvolLv = 1;
      }
      spawnRingEffect(w / 2, h * 0.55, w * 0.8, "#a855f7");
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
    pairEvolLv = 1;
    isPairSkillRemoving = false;
    const res = origStartPB.apply(this, arguments);
    updatePairHUD();
    return res;
  };
}

// マイツムだけをカウントしてスキルゲージを貯める
const origRemovePB = window.removeBodies;
if (typeof origRemovePB === "function") {
  window.removeBodies = function (bodiesToRemove) {
    if (!isPairSkillRemoving && bodiesToRemove && bodiesToRemove.length > 0 && typeof getCharById === "function" && typeof saveData !== "undefined") {
      const myTsum = getCharById(saveData.myTsumId);
      if (myTsum && myTsum.isCustomPair) {
        const myTsumCount = bodiesToRemove.filter(
          (b) => b && b.tsumData && !b.tsumData.isBomb && b.tsumData.id === saveData.myTsumId
        ).length;
        if (myTsumCount > 0) {
          pairLeftGauge = Math.min(PAIR_LEFT_REQ, pairLeftGauge + myTsumCount);
          pairRightGauge = Math.min(PAIR_RIGHT_REQ, pairRightGauge + myTsumCount);
          updatePairHUD();
        }
      }
    }
    return origRemovePB.apply(this, arguments);
  };
}
