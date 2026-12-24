// =========================================================
// プレミアムBOX（全20体）：
// ・当たり枠（5%）：『オリーハン＆ブレード・ゼロ』（pair_orihan_blade）
// ・オリーハン：効果時間中サブツム1体減＋マイツム(2人)を消すと特殊小ボム(消去不可)に変化
//   ※オリーハン効果中は、どちらのスキルゲージも溜まらない
// ・ブレード・ゼロ：X字斬撃消去（単体消去でもゲージが溜まる・補正強化済み）
// ・重ねがけ（オリーハン中にブレード・ゼロ）：
//   斬撃範囲拡大＋特殊小ボムをすべて巻き込み消去＋特大プラス補正
// =========================================================

// プレミアムBOXバナーを「全20体 / 当たり枠5%：オリーハン＆ブレード・ゼロ」に更新
function forceUpdateBox20Banner() {
  const banner = document.getElementById("xmas-gacha-banner");
  if (!banner) return;
  const txt = banner.textContent || "";
  if (
    typeof currentGachaBox !== "undefined" &&
    currentGachaBox === "premium" &&
    !txt.includes("オリーハン")
  ) {
    banner.innerHTML = `
      <div style="font-weight:900;font-size:15px;color:#ffd166;">🎁 プレミアムBOX（全20体）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">
        当たり枠(5%)：<b>⏳オリーハン＆⚔️ブレード・ゼロ</b><br>
        常駐19体(合計95%)：各5%
      </div>
    `;
  }
}

const origRenderGachaBannerPB = window.renderGachaBanner;
if (typeof origRenderGachaBannerPB === "function") {
  window.renderGachaBanner = function () {
    const res = origRenderGachaBannerPB.apply(this, arguments);
    forceUpdateBox20Banner();
    return res;
  };
}
setInterval(forceUpdateBox20Banner, 250);

// --- 状態管理 ---
let orihanGauge = 0;
let bladeGauge = 0;
let orihanActive = false;
let orihanTimeLeft = 0;
let isBladeRemoving = false;
let savedFullPool = null;
let removedSubId = null;

const ORIHAN_REQ = 14;
const BLADE_REQ = 14;
const ORIHAN_DURATION = 6.0;

const MINI_BOMB_CHAR = {
  id: "orihan_mini_bomb",
  name: "小ボム",
  emoji: "🔹",
  color: "#1e293b",
  borderColor: "#facc15",
  rarity: "SPECIAL"
};

function isOrihanBladeSelected() {
  return typeof saveData !== "undefined" && saveData.myTsumId === "pair_orihan_blade";
}

function isGameScreenActive() {
  return typeof gameRunning !== "undefined" && gameRunning;
}

// 状態を完全リセット（ゲーム開始時・終了時の両方で確実に呼ぶ）
function resetOrihanBladeState() {
  orihanGauge = 0;
  bladeGauge = 0;
  orihanActive = false;
  orihanTimeLeft = 0;
  isBladeRemoving = false;
  if (savedFullPool && typeof activePool !== "undefined") {
    activePool = [...savedFullPool];
  }
  savedFullPool = null;
  removedSubId = null;
}

// 元の丸1個スキルボタンをペアツム使用中だけ隠す
function hideDefaultSkillBar(hide) {
  const btn = document.getElementById("btn-skill");
  if (btn) {
    btn.style.display = hide ? "none" : "";
  }
}

// 手書き図の「斜め線で2分割された丸ボタン」を #game-controls の左側に配置
function ensureOrihanBladeHUD() {
  let el = document.getElementById("pair-ob-hud");
  const controls = document.getElementById("game-controls");
  if (!el && controls) {
    el = document.createElement("div");
    el.id = "pair-ob-hud";
    el.className = "pair-skill-circle";
    el.style.display = "none";
    controls.insertBefore(el, controls.firstChild);
  }
  return el;
}

function updateOrihanBladeHUD() {
  const el = ensureOrihanBladeHUD();
  if (!el) return;
  const active = isOrihanBladeSelected() && isGameScreenActive();
  hideDefaultSkillBar(active);

  if (!active) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";

  const oPct = Math.min(100, Math.floor((orihanGauge / ORIHAN_REQ) * 100));
  const bPct = Math.min(100, Math.floor((bladeGauge / BLADE_REQ) * 100));
  const oReady = orihanGauge >= ORIHAN_REQ;
  const bReady = bladeGauge >= BLADE_REQ;

  el.style.borderColor = orihanActive ? "#fde047" : (oReady || bReady ? "#fff" : "#94a3b8");
  el.style.boxShadow = (oReady || bReady || orihanActive)
    ? "0 0 16px " + (orihanActive ? "#facc15" : "#06b6d4")
    : "0 4px 12px rgba(0,0,0,0.45)";

  el.innerHTML = `
    <button id="btn-ob-orihan" class="pair-skill-half top-left" style="background:${orihanActive ? "linear-gradient(135deg,#854d0e,#facc15)" : oReady ? "#ca8a04" : "#1e1b4b"};">
      <span style="font-size:13px;">⏳</span>
      <span>${orihanActive ? orihanTimeLeft.toFixed(1) + "s" : oReady ? "発動" : oPct + "%"}</span>
    </button>
    <button id="btn-ob-blade" class="pair-skill-half bottom-right" style="background:${bReady ? (orihanActive ? "linear-gradient(135deg,#06b6d4,#ec4899)" : "#0891b2") : "#0f172a"};">
      <span style="font-size:13px;">⚔️</span>
      <span>${bReady ? (orihanActive ? "重ね!" : "発動") : bPct + "%"}</span>
    </button>
    <div class="pair-skill-divider"></div>
  `;

  const bo = document.getElementById("btn-ob-orihan");
  const bb = document.getElementById("btn-ob-blade");
  if (bo) bo.onclick = triggerOrihanSkill;
  if (bb) bb.onclick = triggerBladeSkill;
}

// オリーハン発動（効果時間中サブツムが1体減る＋マイツムが特殊小ボム化）
function triggerOrihanSkill() {
  if (!isOrihanBladeSelected() || !isGameScreenActive() || gamePaused || isSkillAnimating) return;
  if (orihanGauge < ORIHAN_REQ) return;

  orihanGauge = 0;
  orihanActive = true;
  orihanTimeLeft = ORIHAN_DURATION;

  if (typeof triggerSkillCutin === "function") {
    triggerSkillCutin("⏳ オリーハン発動！サブ1体減", 0.9);
  }
  if (typeof spawnRingEffect === "function" && typeof canvas !== "undefined") {
    spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.75, "#facc15");
  }

  // サブツムを1種類選んでプールから外し、盤面のそのサブツムを別サブツムへ変換
  if (typeof activePool !== "undefined" && typeof tsums !== "undefined") {
    if (!savedFullPool) savedFullPool = [...activePool];
    const subs = savedFullPool.filter((c) => c && c.id !== "orihan_single" && c.id !== "blade_single");
    if (subs.length >= 2) {
      const drop = subs[Math.floor(Math.random() * subs.length)];
      removedSubId = drop.id;
      const keepSubs = subs.filter((c) => c.id !== removedSubId);
      activePool = savedFullPool.filter((c) => c.id !== removedSubId);

      tsums.forEach((t) => {
        if (t && t.tsumData && t.tsumData.char && t.tsumData.char.id === removedSubId) {
          t.tsumData.char = keepSubs[Math.floor(Math.random() * keepSubs.length)];
        }
      });
    }
  }

  updateOrihanBladeHUD();
}

// ブレード・ゼロ発動（通常はX字斬撃／重ねがけで拡大＋特殊小ボム一括消去＋特大プラス補正）
function triggerBladeSkill() {
  if (!isOrihanBladeSelected() || !isGameScreenActive() || gamePaused || isSkillAnimating) return;
  if (bladeGauge < BLADE_REQ) return;

  bladeGauge = 0;
  const w = typeof canvas !== "undefined" ? canvas.width : 360;
  const h = typeof canvas !== "undefined" ? canvas.height : 500;
  const isCombo = orihanActive;

  const lineWidth = isCombo ? 0.36 : 0.21;
  const targets = tsums.filter((t) => {
    if (!t || !t.tsumData || t.tsumData.isBomb) return false;
    const isMiniBomb = t.tsumData.isMiniBomb;
    if (isMiniBomb) return isCombo; // 通常時は小ボムを消さない、重ねがけ時は全巻き込み！
    const nx = t.position.x / w;
    const ny = t.position.y / h;
    const d1 = Math.abs(nx - ny);
    const d2 = Math.abs(nx - (1 - ny));
    return d1 < lineWidth || d2 < lineWidth;
  });

  // 重ねがけ時は盤面の残り小ボムもすべて巻き込む
  if (isCombo) {
    tsums.forEach((t) => {
      if (t && t.tsumData && t.tsumData.isMiniBomb && !targets.includes(t)) {
        targets.push(t);
      }
    });
  }

  const miniBombCount = targets.filter((t) => t.tsumData.isMiniBomb).length;

  if (typeof triggerSkillCutin === "function") {
    triggerSkillCutin(
      isCombo ? `⚔️ 重ねがけ特大X字！（小ボム${miniBombCount}個）` : "⚔️ ブレード・ゼロ！X字斬撃！",
      isCombo ? 1.1 : 0.9
    );
  }
  if (typeof spawnStitchSlash === "function") {
    spawnStitchSlash(0, 0, w, h, isCombo ? "#facc15" : "#06b6d4");
    spawnStitchSlash(w, 0, 0, h, isCombo ? "#ec4899" : "#06b6d4");
  }
  if (typeof screenShakeTimer !== "undefined") screenShakeTimer = isCombo ? 0.45 : 0.25;
  if (typeof flashColor !== "undefined") flashColor = isCombo ? "#facc15" : "#06b6d4";
  if (typeof flashAlpha !== "undefined") flashAlpha = isCombo ? 0.5 : 0.3;

  if (targets.length > 0 && typeof removeBodies === "function") {
    isBladeRemoving = true;
    try {
      removeBodies(targets, false);
    } finally {
      isBladeRemoving = false;
    }

    const count = targets.length;
    if (isCombo) {
      // 重ねがけの特大プラス補正（ジャクサリ超えの稼ぎ量！）
      const bonusCoins = count * 35 + miniBombCount * 60;
      const bonusScore = count * 1400 + miniBombCount * 3000;
      if (typeof earnedCoins !== "undefined") earnedCoins += bonusCoins;
      if (typeof score !== "undefined") score += bonusScore;
      if (typeof spawnTextEffect === "function") {
        spawnTextEffect(w / 2, h * 0.42, `🪙+${bonusCoins} / +${bonusScore.toLocaleString()}`, "#fde047");
      }
    } else {
      // ブレード・ゼロ単体でも強めの補正＋通常通りゲージ蓄積
      const bonusCoins = count * 22;
      const bonusScore = count * 900;
      if (typeof earnedCoins !== "undefined") earnedCoins += bonusCoins;
      if (typeof score !== "undefined") score += bonusScore;
      if (typeof spawnTextEffect === "function") {
        spawnTextEffect(w / 2, h * 0.42, `🪙+${bonusCoins} / +${bonusScore.toLocaleString()}`, "#67e8f9");
      }
      orihanGauge = Math.min(ORIHAN_REQ, orihanGauge + Math.floor(count * 0.35));
      bladeGauge = Math.min(BLADE_REQ, bladeGauge + Math.floor(count * 0.35));
    }
  }

  updateOrihanBladeHUD();
  if (typeof updateGameHUD === "function") updateGameHUD();
}

// オリーハン効果時間のカウントダウン（プレイ外になった瞬間も即リセットして持ち越しを完全に防ぐ）
setInterval(() => {
  if (!isGameScreenActive()) {
    if (orihanActive || orihanTimeLeft > 0 || orihanGauge > 0 || bladeGauge > 0 || savedFullPool) {
      resetOrihanBladeState();
      updateOrihanBladeHUD();
    }
    return;
  }
  if (!orihanActive || gamePaused || isSkillAnimating) return;
  orihanTimeLeft = Math.max(0, orihanTimeLeft - 0.1);
  if (orihanTimeLeft <= 0) {
    orihanActive = false;
    orihanTimeLeft = 0;
    if (savedFullPool && typeof activePool !== "undefined") {
      activePool = [...savedFullPool];
    }
    savedFullPool = null;
    removedSubId = null;
  }
  updateOrihanBladeHUD();
}, 100);

// 盤面のペアツムプールをオリーハン＆ブレード・ゼロ用に調整
const origChoosePoolPB = window.chooseActivePool;
if (typeof origChoosePoolPB === "function") {
  window.chooseActivePool = function () {
    const res = origChoosePoolPB.apply(this, arguments);
    if (isOrihanBladeSelected() && typeof activePool !== "undefined" && typeof TSUM_CHARACTERS !== "undefined") {
      const others = TSUM_CHARACTERS.filter(
        (c) => c.id !== "pair_orihan_blade" && !c.isPair && !c.isCustomPair
      ).sort(() => Math.random() - 0.5);
      const subCount = saveData.use5to4 ? 2 : 3;
      activePool = [ORIHAN_TSUM, BLADE_TSUM, ...others.slice(0, subCount)];
      savedFullPool = [...activePool];
      removedSubId = null;
    }
    return res;
  };
}

// ツム消去フック（マイツム消去でゲージ加算＆オリーハン中は特殊小ボム生成）
const origRemovePB = window.removeBodies;
if (typeof origRemovePB === "function") {
  window.removeBodies = function (bodiesToRemove) {
    if (isOrihanBladeSelected() && bodiesToRemove && bodiesToRemove.length > 0 && !isBladeRemoving) {
      let oCount = 0;
      let bCount = 0;
      const miniBombPositions = [];

      bodiesToRemove.forEach((b) => {
        const cid = b && b.tsumData && b.tsumData.char ? b.tsumData.char.id : null;
        if (cid === "orihan_single") {
          oCount++;
          if (orihanActive) miniBombPositions.push({ x: b.position.x, y: b.position.y });
        } else if (cid === "blade_single") {
          bCount++;
          if (orihanActive) miniBombPositions.push({ x: b.position.x, y: b.position.y });
        }
      });

      const res = origRemovePB.apply(this, arguments);

      // オリーハン中はどちらのスキルゲージも溜まらない
      if (!orihanActive) {
        if (oCount > 0) orihanGauge = Math.min(ORIHAN_REQ, orihanGauge + oCount);
        if (bCount > 0) bladeGauge = Math.min(BLADE_REQ, bladeGauge + bCount);
      }

      // オリーハン効果中に消えたマイツムを特殊小ボム（消去不可）として盤面に残す
      if (orihanActive && miniBombPositions.length > 0 && typeof Bodies !== "undefined" && typeof World !== "undefined") {
        const miniR = Math.max(12, Math.floor((typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28) * 0.58));
        miniBombPositions.forEach((pos) => {
          const mb = Bodies.circle(pos.x, pos.y, miniR, {
            restitution: 0.05,
            friction: 0.4,
            frictionAir: 0.03,
            density: 0.0025
          });
          mb.tsumData = {
            isBomb: false,
            isFlame: false,
            isMiniBomb: true,
            char: MINI_BOMB_CHAR,
            radius: miniR
          };
          tsums.push(mb);
          World.add(world, mb);
        });
      }

      updateOrihanBladeHUD();
      return res;
    }
    return origRemovePB.apply(this, arguments);
  };
}

// ゲーム開始時に完全リセット
const origStartPB = window.startGame;
if (typeof origStartPB === "function") {
  window.startGame = function () {
    resetOrihanBladeState();
    const res = origStartPB.apply(this, arguments);
    updateOrihanBladeHUD();
    return res;
  };
}
