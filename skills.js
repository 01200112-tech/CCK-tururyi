// =========================================================
// 特殊スキル保管庫（skills.js）
// ・オリーハン＆ブレード・ゼロ（状態リセット完全対応＋強補正済み）
// ・少年探偵団セット（#set-effect-timer 対応）
// ・アイアンマン(変身)（案C：3段階アーマー装着 → 永続フルアーマー＆特大消去）
// ・将来、特殊ギミックの新ツムを追加するときはここに1ブロック足すだけでOK
// =========================================================

// =========================================================
// 1. オリーハン＆ブレード・ゼロ（pair_orihan_blade）
// =========================================================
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

function hideDefaultSkillBar(hide) {
  const btn = document.getElementById("btn-skill");
  if (btn) btn.style.display = hide ? "none" : "";
}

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
    if (t.tsumData.isMiniBomb) return isCombo;
    const nx = t.position.x / w;
    const ny = t.position.y / h;
    return Math.abs(nx - ny) < lineWidth || Math.abs(nx - (1 - ny)) < lineWidth;
  });

  if (isCombo) {
    tsums.forEach((t) => {
      if (t && t.tsumData && t.tsumData.isMiniBomb && !targets.includes(t)) targets.push(t);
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
      const bonusCoins = count * 35 + miniBombCount * 60;
      const bonusScore = count * 1400 + miniBombCount * 3000;
      if (typeof earnedCoins !== "undefined") earnedCoins += bonusCoins;
      if (typeof score !== "undefined") score += bonusScore;
      if (typeof spawnTextEffect === "function") {
        spawnTextEffect(w / 2, h * 0.42, `🪙+${bonusCoins} / +${bonusScore.toLocaleString()}`, "#fde047");
      }
    } else {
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
    if (savedFullPool && typeof activePool !== "undefined") activePool = [...savedFullPool];
    savedFullPool = null;
    removedSubId = null;
  }
  updateOrihanBladeHUD();
}, 100);

// =========================================================
// 2. 少年探偵団セット（detective_boys）
// =========================================================
const CONAN_TSUM = { id: "conan", name: "コナン", emoji: "👓", color: "#1d3557", borderColor: "#e63946", rarity: "SET" };
const GENTA_TSUM = { id: "genta", name: "元太", emoji: "🍚", color: "#d62828", borderColor: "#ffb703", rarity: "SET" };
const MITSUHIKO_TSUM = { id: "mitsuhiko", name: "光彦", emoji: "💡", color: "#f4a261", borderColor: "#2a9d8f", rarity: "SET" };
const AYUMI_TSUM = { id: "ayumi", name: "歩美", emoji: "🎀", color: "#ff758f", borderColor: "#fff", rarity: "SET" };
const HAIBARA_TSUM = { id: "haibara", name: "灰原", emoji: "🧪", color: "#7209b7", borderColor: "#c77dff", rarity: "SET" };

let dbComboActive = false;
let dbComboTimeLeft = 0;
let dbComboMaxTime = 7.0;
let dbGentaTimeLeft = 0;
let dbMitsuhikoTimeLeft = 0;
let dbAyumiTimeLeft = 0;
let dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };

function resetDetectiveState() {
  dbComboActive = false;
  dbComboTimeLeft = 0;
  dbComboMaxTime = 7.0;
  dbGentaTimeLeft = 0;
  dbMitsuhikoTimeLeft = 0;
  dbAyumiTimeLeft = 0;
  dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
}

function updateDetectiveHUD() {
  const el = document.getElementById("set-effect-timer");
  if (!el) return;
  const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
  if (!myTsum || myTsum.id !== "detective_boys" || !isGameScreenActive()) {
    el.classList.remove("active");
    el.innerHTML = "";
    return;
  }

  el.classList.add("active");
  const badge = (key, label, color) => {
    const on = dbReceivers[key];
    return `<span style="padding:1px 5px;border-radius:8px;font-size:10px;font-weight:900;border:1.5px solid ${on ? color : "#555"};background:${on ? color : "#111"};color:${on ? "#000" : "#777"};">${label}</span>`;
  };
  const pct = dbComboActive && dbComboMaxTime > 0
    ? Math.max(0, Math.min(100, (dbComboTimeLeft / dbComboMaxTime) * 100))
    : 0;
  const barHtml = dbComboActive
    ? `<div style="width:100%;height:6px;background:#222;border-radius:4px;overflow:hidden;border:1px solid #ffd166;margin-top:2px;">
         <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ff006e,#ffd166);transition:width 0.1s linear;"></div>
       </div>`
    : "";

  el.innerHTML =
    `<div style="width:100%;display:flex;flex-direction:column;align-items:center;">
       <div style="display:flex;gap:4px;align-items:center;justify-content:center;">
         ${badge("genta", "元", "#ffb703")}
         ${badge("mitsuhiko", "光", "#80ed99")}
         ${badge("conan", "コ", "#90e0ef")}
         ${badge("ayumi", "歩", "#ff758f")}
         ${dbComboActive ? `<span style="color:#ffd166;font-size:11px;font-weight:900;margin-left:3px;">${dbComboTimeLeft.toFixed(1)}s</span>` : ""}
       </div>
       ${barHtml}
     </div>`;
}

function triggerDetectiveMember(member, sl) {
  const w = canvas.width;
  const h = canvas.height;
  const isNewReceiver = !dbReceivers[member];
  isSkillAnimating = true;

  let labelName = "";
  let color = "#ffd166";
  let emoji = "📻";

  if (member === "genta") {
    labelName = "元太"; color = "#ffb703"; emoji = "🍚";
    const dur = 3.0 + (sl - 1) * 0.5;
    dbGentaTimeLeft = Math.max(dbGentaTimeLeft, dur);
    triggerSkillCutin(`🍚 元太！ドデカ化 (${dur.toFixed(1)}s)`, 1.0);
    flashColor = color; flashAlpha = 0.5; screenShakeTimer = 0.35;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  } else if (member === "mitsuhiko") {
    labelName = "光彦"; color = "#80ed99"; emoji = "💡";
    const dur = 3.0 + (sl - 1) * 0.5;
    dbMitsuhikoTimeLeft = Math.max(dbMitsuhikoTimeLeft, dur);
    triggerSkillCutin(`💡 光彦！発光＆周囲消去 (${dur.toFixed(1)}s)`, 1.0);
    flashColor = color; flashAlpha = 0.5;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  } else if (member === "conan") {
    labelName = "コナン"; color = "#90e0ef"; emoji = "⚽";
    triggerSkillCutin("⚽ コナン！サッカーボール消去！", 1.0);
    flashColor = color; flashAlpha = 0.55; screenShakeTimer = 0.4;
    spawnRingEffect(w / 2, h * 0.56, TSUM_RADIUS * (3.6 + sl * 0.5), color);
    spawnBurstParticles(w / 2, h * 0.56, 18, color, emoji);
    const r = TSUM_RADIUS * (3.2 + sl * 0.45);
    const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.56) < r);
    setTimeout(() => removeBodies(targets, false), 400);
  } else if (member === "ayumi") {
    labelName = "歩美"; color = "#ff758f"; emoji = "🎀";
    const dur = 3.0 + (sl - 1) * 0.25;
    dbAyumiTimeLeft = Math.max(dbAyumiTimeLeft, dur);
    triggerSkillCutin(`🎀 歩美！スキルUP (${dur.toFixed(2)}s)`, 1.0);
    flashColor = color; flashAlpha = 0.5;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  }

  setTimeout(() => {
    if (isNewReceiver) {
      dbReceivers[member] = true;
      dbComboTimeLeft = dbComboMaxTime;
      triggerSkillCutin(`📻 ${labelName}のレシーバー獲得！時間リセット！`, 1.0);
      flashColor = "#ffd166"; flashAlpha = 0.45;
      spawnRingEffect(w / 2, h * 0.78, w * 0.75, color);
      spawnBurstParticles(w / 2, h * 0.78, 12, color, "📻");
      spawnTextEffect(w / 2, h * 0.44, "🔄 コンボ時間 MAX！", "#ffd166");
      updateDetectiveHUD();
      setTimeout(() => {
        isSkillAnimating = false;
        updateDetectiveHUD();
        updateGameHUD();
      }, 1000);
    } else {
      spawnTextEffect(w / 2, h * 0.44, `${labelName}（ダブり）`, "#ccc");
      isSkillAnimating = false;
      updateDetectiveHUD();
      updateGameHUD();
    }
  }, 1000);
}

function triggerHaibaraFinish() {
  const sl = getMyTsumSkillLevel();
  const w = canvas.width;
  const h = canvas.height;
  isSkillAnimating = true;
  triggerSkillCutin("🧪 灰原哀！全消去！！", 1.8);
  flashColor = "#c77dff"; flashAlpha = 0.7; screenShakeTimer = 0.55;
  spawnRingEffect(w / 2, h / 2, w * 1.2, "#c77dff");
  spawnBurstParticles(w / 2, h / 2, 22, "#c77dff", "🧪");

  setTimeout(() => {
    const allTargets = tsums.filter((t) => !t.tsumData.isBomb);
    const cnt = allTargets.length;
    const bonusCoins = Math.floor(cnt * (14 + sl * 4) * 2);
    const bonusScore = Math.floor(cnt * (800 + sl * 250) * 2 * (isFever ? 3 : 1));
    earnedCoins += bonusCoins;
    score += bonusScore;
    removeBodies(allTargets, false);
    spawnTextEffect(w / 2, h * 0.4, "🧪 全消去！補正2倍！", "#e0aaff");
    spawnTextEffect(w / 2, h * 0.47, `🪙 +${bonusCoins.toLocaleString()} / +${bonusScore.toLocaleString()}`, "#ffd166");
    dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
    setTimeout(() => {
      isSkillAnimating = false;
      updateDetectiveHUD();
      updateGameHUD();
    }, 600);
  }, 450);
}

// =========================================================
// 3. アイアンマン（アーマー変身 / 案C：3段階装着 → 永続フルアーマー）
// ・1〜2回目：パーツ装着＋中〜大範囲リパルサー消去
// ・3回目：フルアーマー完成（以降プレイ終了まで永続変身！）
// ・変身後：特大リパルサー消去＋コインプラス補正
// =========================================================
let ironmanStage = 0; // 0: 通常, 1: 装着1/3, 2: 装着2/3, 3: フルアーマー(永続)
const IRONMAN_MAX_STAGE = 3;

function resetIronmanState() {
  ironmanStage = 0;
}

function isIronmanTransformed() {
  return ironmanStage >= IRONMAN_MAX_STAGE;
}

function executeIronmanSkill(sl) {
  const w = typeof canvas !== "undefined" ? canvas.width : 360;
  const h = typeof canvas !== "undefined" ? canvas.height : 500;
  const cx = w / 2;
  const cy = h * 0.52;
  const baseR = typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28;

  // 段階を進める（最大3で永続）
  if (ironmanStage < IRONMAN_MAX_STAGE) {
    ironmanStage++;
  }
  const transformed = isIronmanTransformed();

  if (transformed) {
    // フルアーマー（永続変身中）：広範囲＆高威力＋コイン補正
    const hitRadius = baseR * (4.1 + sl * 0.2);
    const targets = tsums.filter((t) => {
      if (!t || !t.tsumData || t.tsumData.isBomb) return false;
      return Math.hypot(t.position.x - cx, t.position.y - cy) <= hitRadius;
    });

    if (typeof triggerSkillCutin === "function") {
      triggerSkillCutin("🤖 フルアーマー・ユニビーム！", 1.2);
    }
    if (typeof spawnRingEffect === "function") {
      spawnRingEffect(cx, cy, hitRadius, "#ff4d6d");
      spawnRingEffect(cx, cy, hitRadius * 0.7, "#ffd166");
    }
    if (typeof spawnBurstParticles === "function") {
      spawnBurstParticles(cx, cy, 18, "#ffd166", "⚡");
    }
    if (typeof screenShakeTimer !== "undefined") screenShakeTimer = 0.4;
    if (typeof flashColor !== "undefined") flashColor = "#ff4d6d";
    if (typeof flashAlpha !== "undefined") flashAlpha = 0.5;

    if (targets.length > 0 && typeof removeBodies === "function") {
      const bonusCoins = Math.floor(targets.length * (10 + sl * 1.5));
      if (bonusCoins > 0 && typeof earnedCoins !== "undefined") {
        earnedCoins += bonusCoins;
      }
      removeBodies(targets, false);
      if (typeof spawnTextEffect === "function") {
        spawnTextEffect(cx, cy - 26, `⚡ 特大消去 +${bonusCoins}コイン`, "#ffd166");
      }
    }
  } else {
    // パーツ装着フェーズ（1/3, 2/3）
    const mult = ironmanStage === 1 ? 2.4 + sl * 0.1 : 3.0 + sl * 0.12;
    const hitRadius = baseR * mult;
    const targets = tsums.filter((t) => {
      if (!t || !t.tsumData || t.tsumData.isBomb) return false;
      return Math.hypot(t.position.x - cx, t.position.y - cy) <= hitRadius;
    });

    if (typeof triggerSkillCutin === "function") {
      triggerSkillCutin(`🧑‍🔧 アーマー装着 ${ironmanStage}/${IRONMAN_MAX_STAGE}！`, 1.0);
    }
    if (typeof spawnRingEffect === "function") {
      spawnRingEffect(cx, cy, hitRadius, "#ffd166");
    }
    if (typeof spawnBurstParticles === "function") {
      spawnBurstParticles(cx, cy, 10, "#ffd166", "🔧");
    }
    if (typeof flashColor !== "undefined") flashColor = "#ffd166";
    if (typeof flashAlpha !== "undefined") flashAlpha = 0.35;

    if (targets.length > 0 && typeof removeBodies === "function") {
      removeBodies(targets, false);
    }
  }

  if (typeof updateGameHUD === "function") updateGameHUD();
}

// =========================================================
// 4. 共通フック（スッキリ1か所に集約！）
// =========================================================
const origChoosePoolSK = window.chooseActivePool;
if (typeof origChoosePoolSK === "function") {
  window.chooseActivePool = function () {
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && myTsum.id === "detective_boys") {
      activePool = saveData.use5to4
        ? [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM]
        : [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM, HAIBARA_TSUM];
      return;
    }
    const res = origChoosePoolSK.apply(this, arguments);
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

const origGetReqSK = window.getRequiredCharge;
if (typeof origGetReqSK === "function") {
  window.getRequiredCharge = function (charData, sl) {
    if (charData && charData.id === "detective_boys") {
      return dbComboActive ? Math.max(7, 10 - Math.floor((sl - 1) * 0.6)) : Math.max(13, 18 - (sl - 1));
    }
    return origGetReqSK.apply(this, arguments);
  };
}

const origStartSK = window.startGame;
if (typeof origStartSK === "function") {
  window.startGame = function () {
    resetOrihanBladeState();
    resetDetectiveState();
    resetIronmanState();
    const res = origStartSK.apply(this, arguments);
    updateOrihanBladeHUD();
    updateDetectiveHUD();
    return res;
  };
}

const origTriggerSK = window.triggerSkill;
window.triggerSkill = function () {
  const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;

  // --- アイアンマン(変身) ---
  if (myTsum && myTsum.skillType === "ironman_transform") {
    const sl = getMyTsumSkillLevel();
    const req = getRequiredCharge(myTsum, sl);
    if (skillGauge < req || !gameRunning || isSkillAnimating) return;
    skillGauge = 0;
    executeIronmanSkill(sl);
    return;
  }

  // --- 少年探偵団セット ---
  if (myTsum && myTsum.id === "detective_boys") {
    const sl = getMyTsumSkillLevel();
    const req = getRequiredCharge(myTsum, sl);
    if (skillGauge < req || !gameRunning || isSkillAnimating) return;
    skillGauge = 0;

    if (!dbComboActive) {
      dbComboActive = true;
      dbComboMaxTime = 7.0 + (sl - 1) * 1.0;
      dbComboTimeLeft = dbComboMaxTime;
      dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
      isSkillAnimating = true;
      triggerSkillCutin(`🕵️ コンボ時間スタート！(${dbComboTimeLeft.toFixed(0)}秒)`, 1.0);
      flashColor = "#ffd166"; flashAlpha = 0.45;
      spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.9, "#ffd166");
      setTimeout(() => {
        isSkillAnimating = false;
        updateDetectiveHUD();
        updateGameHUD();
      }, 1000);
    } else {
      const members = ["genta", "mitsuhiko", "conan", "ayumi"];
      triggerDetectiveMember(members[Math.floor(Math.random() * members.length)], sl);
    }
    updateDetectiveHUD();
    updateGameHUD();
    return;
  }
  return typeof origTriggerSK === "function" ? origTriggerSK.apply(this, arguments) : undefined;
};

const origTickSK = window.gameTick;
if (typeof origTickSK === "function") {
  window.gameTick = function () {
    const res = origTickSK.apply(this, arguments);
    if (!gameRunning || gamePaused || isSkillAnimating) return res;

    if (dbGentaTimeLeft > 0) dbGentaTimeLeft = Math.max(0, dbGentaTimeLeft - 0.1);
    if (dbMitsuhikoTimeLeft > 0) dbMitsuhikoTimeLeft = Math.max(0, dbMitsuhikoTimeLeft - 0.1);
    if (dbAyumiTimeLeft > 0) dbAyumiTimeLeft = Math.max(0, dbAyumiTimeLeft - 0.1);

    if (dbComboActive) {
      dbComboTimeLeft = Math.max(0, dbComboTimeLeft - 0.1);
      if (dbComboTimeLeft <= 0) {
        dbComboActive = false;
        const allReady = dbReceivers.genta && dbReceivers.mitsuhiko && dbReceivers.conan && dbReceivers.ayumi;
        if (allReady) triggerHaibaraFinish();
        else {
          dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
          spawnTextEffect(canvas.width / 2, canvas.height * 0.45, "コンボ終了…", "#ccc");
        }
      }
      updateDetectiveHUD();
    }
    return res;
  };
}

const origRemoveSK = window.removeBodies;
if (typeof origRemoveSK === "function") {
  window.removeBodies = function (bodiesToRemove, isChainBonus = false, flameBonusCount = 0) {
    // 1. オリーハン＆ブレード・ゼロ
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
      const res = origRemoveSK.apply(this, arguments);
      if (!orihanActive) {
        if (oCount > 0) orihanGauge = Math.min(ORIHAN_REQ, orihanGauge + oCount);
        if (bCount > 0) bladeGauge = Math.min(BLADE_REQ, bladeGauge + bCount);
      }
      if (orihanActive && miniBombPositions.length > 0 && typeof Bodies !== "undefined" && typeof World !== "undefined") {
        const miniR = Math.max(12, Math.floor((typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28) * 0.58));
        miniBombPositions.forEach((pos) => {
          const mb = Bodies.circle(pos.x, pos.y, miniR, { restitution: 0.05, friction: 0.4, frictionAir: 0.03, density: 0.0025 });
          mb.tsumData = { isBomb: false, isFlame: false, isMiniBomb: true, char: MINI_BOMB_CHAR, radius: miniR };
          tsums.push(mb);
          World.add(world, mb);
        });
      }
      updateOrihanBladeHUD();
      return res;
    }

    // 2. 少年探偵団セット
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && myTsum.id === "detective_boys") {
      let extra = [];
      if (dbMitsuhikoTimeLeft > 0 && isChainBonus) {
        bodiesToRemove.forEach((b) => {
          if (b.tsumData && b.tsumData.char && b.tsumData.char.id === "mitsuhiko") {
            spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 2.5, "#80ed99");
            tsums.forEach((t) => {
              if (!t.tsumData.isBomb && Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= TSUM_RADIUS * 2.5) extra.push(t);
            });
          }
        });
      }
      const finalList = extra.length > 0 ? Array.from(new Set([...bodiesToRemove, ...extra])) : bodiesToRemove;
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
      const res = origRemoveSK.call(this, finalList, isChainBonus, flameBonusCount);
      skillGauge = Math.min(req, skillGauge + Math.ceil(finalList.length * (dbComboActive ? 1.3 : 1.0) * (dbAyumiTimeLeft > 0 ? 2.0 : 1.0)));
      updateGameHUD();
      return res;
    }

    return origRemoveSK.apply(this, arguments);
  };
}

const origRenderSK = window.render;
if (typeof origRenderSK === "function") {
  window.render = function () {
    const res = origRenderSK.apply(this, arguments);
    if (!gameRunning) return res;

    // 少年探偵団セットの描画
    if (dbGentaTimeLeft > 0 || dbMitsuhikoTimeLeft > 0) {
      tsums.forEach((b) => {
        const cid = b.tsumData && b.tsumData.char ? b.tsumData.char.id : null;
        if (cid === "genta" && dbGentaTimeLeft > 0) {
          ctx.save(); ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(b.position.x, b.position.y, b.tsumData.radius * 1.25, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        if (cid === "mitsuhiko" && dbMitsuhikoTimeLeft > 0) {
          ctx.save(); ctx.strokeStyle = "#80ed99"; ctx.lineWidth = 5; ctx.shadowColor = "#80ed99"; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(b.position.x, b.position.y, b.tsumData.radius + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      });
    }

    // アイアンマン変身中の見た目変化（永続フルアーマー姿 🤖 に上書き描画＋発光オーラ）
    if (isIronmanTransformed() && typeof ctx !== "undefined" && typeof tsums !== "undefined") {
      tsums.forEach((b) => {
        const cid = b && b.tsumData && b.tsumData.char ? b.tsumData.char.id : null;
        if (cid === "ironman_transform") {
          const r = b.tsumData.radius || (typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28);
          ctx.save();
          ctx.translate(b.position.x, b.position.y);
          ctx.rotate(b.angle || 0);

          ctx.shadowColor = "#ffd166";
          ctx.shadowBlur = 12;
          ctx.fillStyle = "#b11226";
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.font = `${Math.floor(r * 1.25)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🤖", 0, 2);

          ctx.restore();
        }
      });
    }

    return res;
  };
}

const origHUDSK = window.updateGameHUD;
if (typeof origHUDSK === "function") {
  window.updateGameHUD = function () {
    const res = origHUDSK.apply(this, arguments);
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && myTsum.id === "detective_boys") {
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
      const pct = Math.min(100, (skillGauge / req) * 100);
      const label = document.getElementById("skill-btn-label");
      if (label) {
        label.textContent = skillGauge >= req
          ? (dbComboActive ? "🎲 抽選!" : "🕵️ 開始!")
          : (dbComboActive ? `抽選 ${Math.floor(pct)}%` : `SKILL ${Math.floor(pct)}%`);
      }
    } else if (myTsum && myTsum.skillType === "ironman_transform") {
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
      const pct = Math.min(100, Math.floor((skillGauge / req) * 100));
      const label = document.getElementById("skill-btn-label");
      if (label) {
        if (isIronmanTransformed()) {
          label.textContent = skillGauge >= req ? "🤖 ビーム!" : `🤖 ${pct}%`;
        } else {
          label.textContent = skillGauge >= req ? `装着 ${ironmanStage + 1}/${IRONMAN_MAX_STAGE}` : `装着${ironmanStage}/3 (${pct}%)`;
        }
      }
    }
    return res;
  };
}

// スキルボタンを横取り（少年探偵団セット ＋ アイアンマン変身）
(function bindSpecialSkillButton() {
  const skillBtn = document.getElementById("btn-skill");
  if (!skillBtn) return;
  skillBtn.addEventListener("click", (e) => {
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && (myTsum.id === "detective_boys" || myTsum.skillType === "ironman_transform")) {
      e.stopImmediatePropagation();
      e.preventDefault();
      window.triggerSkill();
    }
  }, true);
})();
