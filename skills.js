// =========================================================
// 特殊スキル保管庫（skills.js）
// ・オリーハン＆ブレード・ゼロ
// ・少年探偵団セット
// ・アイアンマン(変身)（変身前-3・変身後-2／円形消去×4＋最終全消去・強化バランス版）
// =========================================================

// --- 共通ヘルパー ---
function isGameScreenActive() {
  return typeof gameRunning !== "undefined" && gameRunning;
}

// =========================================================
// 1. オリーハン＆ブレード・ゼロ（pair_orihan_blade）
// =========================================================
let orihanGauge = 0, bladeGauge = 0, orihanActive = false, orihanTimeLeft = 0;
let isBladeRemoving = false, savedFullPool = null, removedSubId = null;
const ORIHAN_REQ = 14, BLADE_REQ = 14, ORIHAN_DURATION = 6.0;
const MINI_BOMB_CHAR = { id: "orihan_mini_bomb", name: "小ボム", emoji: "🔹", color: "#1e293b", borderColor: "#facc15", rarity: "SPECIAL" };

function isOrihanBladeSelected() {
  return typeof saveData !== "undefined" && saveData.myTsumId === "pair_orihan_blade";
}
function resetOrihanBladeState() {
  orihanGauge = 0; bladeGauge = 0; orihanActive = false; orihanTimeLeft = 0; isBladeRemoving = false;
  if (savedFullPool && typeof activePool !== "undefined") activePool = [...savedFullPool];
  savedFullPool = null; removedSubId = null;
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
  if (!active) { el.style.display = "none"; return; }
  el.style.display = "block";
  const oPct = Math.min(100, Math.floor((orihanGauge / ORIHAN_REQ) * 100));
  const bPct = Math.min(100, Math.floor((bladeGauge / BLADE_REQ) * 100));
  const oReady = orihanGauge >= ORIHAN_REQ, bReady = bladeGauge >= BLADE_REQ;
  el.style.borderColor = orihanActive ? "#fde047" : (oReady || bReady ? "#fff" : "#94a3b8");
  el.style.boxShadow = (oReady || bReady || orihanActive) ? "0 0 16px " + (orihanActive ? "#facc15" : "#06b6d4") : "0 4px 12px rgba(0,0,0,0.45)";
  el.innerHTML = `
    <button id="btn-ob-orihan" class="pair-skill-half top-left" style="background:${orihanActive ? "linear-gradient(135deg,#854d0e,#facc15)" : oReady ? "#ca8a04" : "#1e1b4b"};">
      <span style="font-size:13px;">⏳</span><span>${orihanActive ? orihanTimeLeft.toFixed(1) + "s" : oReady ? "発動" : oPct + "%"}</span>
    </button>
    <button id="btn-ob-blade" class="pair-skill-half bottom-right" style="background:${bReady ? (orihanActive ? "linear-gradient(135deg,#06b6d4,#ec4899)" : "#0891b2") : "#0f172a"};">
      <span style="font-size:13px;">⚔️</span><span>${bReady ? (orihanActive ? "重ね!" : "発動") : bPct + "%"}</span>
    </button>
    <div class="pair-skill-divider"></div>`;
  const bo = document.getElementById("btn-ob-orihan"), bb = document.getElementById("btn-ob-blade");
  if (bo) bo.onclick = triggerOrihanSkill;
  if (bb) bb.onclick = triggerBladeSkill;
}
function triggerOrihanSkill() {
  if (!isOrihanBladeSelected() || !isGameScreenActive() || gamePaused || isSkillAnimating || orihanGauge < ORIHAN_REQ) return;
  orihanGauge = 0; orihanActive = true; orihanTimeLeft = ORIHAN_DURATION;
  if (typeof triggerSkillCutin === "function") triggerSkillCutin("⏳ オリーハン発動！サブ1体減", 0.9);
  if (typeof spawnRingEffect === "function" && typeof canvas !== "undefined") spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.75, "#facc15");
  if (typeof activePool !== "undefined" && typeof tsums !== "undefined") {
    if (!savedFullPool) savedFullPool = [...activePool];
    const subs = savedFullPool.filter((c) => c && c.id !== "orihan_single" && c.id !== "blade_single");
    if (subs.length >= 2) {
      removedSubId = subs[Math.floor(Math.random() * subs.length)].id;
      const keepSubs = subs.filter((c) => c.id !== removedSubId);
      activePool = savedFullPool.filter((c) => c.id !== removedSubId);
      tsums.forEach((t) => { if (t?.tsumData?.char?.id === removedSubId) t.tsumData.char = keepSubs[Math.floor(Math.random() * keepSubs.length)]; });
    }
  }
  updateOrihanBladeHUD();
}
function triggerBladeSkill() {
  if (!isOrihanBladeSelected() || !isGameScreenActive() || gamePaused || isSkillAnimating || bladeGauge < BLADE_REQ) return;
  bladeGauge = 0;
  const w = typeof canvas !== "undefined" ? canvas.width : 360, h = typeof canvas !== "undefined" ? canvas.height : 500;
  const isCombo = orihanActive, lineWidth = isCombo ? 0.36 : 0.21;
  const targets = tsums.filter((t) => {
    if (!t?.tsumData || t.tsumData.isBomb) return false;
    if (t.tsumData.isMiniBomb) return isCombo;
    const nx = t.position.x / w, ny = t.position.y / h;
    return Math.abs(nx - ny) < lineWidth || Math.abs(nx - (1 - ny)) < lineWidth;
  });
  if (isCombo) tsums.forEach((t) => { if (t?.tsumData?.isMiniBomb && !targets.includes(t)) targets.push(t); });
  const miniBombCount = targets.filter((t) => t.tsumData.isMiniBomb).length;
  if (typeof triggerSkillCutin === "function") triggerSkillCutin(isCombo ? `⚔️ 重ねがけ特大X字！（小ボム${miniBombCount}個）` : "⚔️ ブレード・ゼロ！X字斬撃！", isCombo ? 1.1 : 0.9);
  if (typeof spawnStitchSlash === "function") { spawnStitchSlash(0, 0, w, h, isCombo ? "#facc15" : "#06b6d4"); spawnStitchSlash(w, 0, 0, h, isCombo ? "#ec4899" : "#06b6d4"); }
  if (typeof screenShakeTimer !== "undefined") screenShakeTimer = isCombo ? 0.45 : 0.25;
  if (typeof flashColor !== "undefined") flashColor = isCombo ? "#facc15" : "#06b6d4";
  if (typeof flashAlpha !== "undefined") flashAlpha = isCombo ? 0.5 : 0.3;
  if (targets.length > 0 && typeof removeBodies === "function") {
    isBladeRemoving = true;
    try { removeBodies(targets, false); } finally { isBladeRemoving = false; }
    const count = targets.length;
    const bonusCoins = isCombo ? count * 35 + miniBombCount * 60 : count * 22;
    const bonusScore = isCombo ? count * 1400 + miniBombCount * 3000 : count * 900;
    if (typeof earnedCoins !== "undefined") earnedCoins += bonusCoins;
    if (typeof score !== "undefined") score += bonusScore;
    if (typeof spawnTextEffect === "function") spawnTextEffect(w / 2, h * 0.42, `🪙+${bonusCoins} / +${bonusScore.toLocaleString()}`, isCombo ? "#fde047" : "#67e8f9");
    if (!isCombo) {
      orihanGauge = Math.min(ORIHAN_REQ, orihanGauge + Math.floor(count * 0.35));
      bladeGauge = Math.min(BLADE_REQ, bladeGauge + Math.floor(count * 0.35));
    }
  }
  updateOrihanBladeHUD();
  if (typeof updateGameHUD === "function") updateGameHUD();
}

// =========================================================
// 2. 少年探偵団セット（detective_boys）
// =========================================================
const CONAN_TSUM = { id: "conan", name: "コナン", emoji: "👓", color: "#1d3557", borderColor: "#e63946", rarity: "SET" };
const GENTA_TSUM = { id: "genta", name: "元太", emoji: "🍚", color: "#d62828", borderColor: "#ffb703", rarity: "SET" };
const MITSUHIKO_TSUM = { id: "mitsuhiko", name: "光彦", emoji: "💡", color: "#f4a261", borderColor: "#2a9d8f", rarity: "SET" };
const AYUMI_TSUM = { id: "ayumi", name: "歩美", emoji: "🎀", color: "#ff758f", borderColor: "#fff", rarity: "SET" };
const HAIBARA_TSUM = { id: "haibara", name: "灰原", emoji: "🧪", color: "#7209b7", borderColor: "#c77dff", rarity: "SET" };

let dbComboActive = false, dbComboTimeLeft = 0, dbComboMaxTime = 7.0;
let dbGentaTimeLeft = 0, dbMitsuhikoTimeLeft = 0, dbAyumiTimeLeft = 0;
let dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };

function resetDetectiveState() {
  dbComboActive = false; dbComboTimeLeft = 0; dbComboMaxTime = 7.0;
  dbGentaTimeLeft = 0; dbMitsuhikoTimeLeft = 0; dbAyumiTimeLeft = 0;
  dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
}
function updateDetectiveHUD() {
  const el = document.getElementById("set-effect-timer");
  if (!el) return;
  const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
  if (!myTsum || myTsum.id !== "detective_boys" || !isGameScreenActive()) { el.classList.remove("active"); el.innerHTML = ""; return; }
  el.classList.add("active");
  const badge = (k, l, c) => `<span style="padding:1px 5px;border-radius:8px;font-size:10px;font-weight:900;border:1.5px solid ${dbReceivers[k] ? c : "#555"};background:${dbReceivers[k] ? c : "#111"};color:${dbReceivers[k] ? "#000" : "#777"};">${l}</span>`;
  const pct = dbComboActive && dbComboMaxTime > 0 ? Math.max(0, Math.min(100, (dbComboTimeLeft / dbComboMaxTime) * 100)) : 0;
  el.innerHTML = `<div style="width:100%;display:flex;flex-direction:column;align-items:center;"><div style="display:flex;gap:4px;align-items:center;">${badge("genta","元","#ffb703")}${badge("mitsuhiko","光","#80ed99")}${badge("conan","コ","#90e0ef")}${badge("ayumi","歩","#ff758f")}${dbComboActive ? `<span style="color:#ffd166;font-size:11px;font-weight:900;margin-left:3px;">${dbComboTimeLeft.toFixed(1)}s</span>` : ""}</div>${dbComboActive ? `<div style="width:100%;height:6px;background:#222;border-radius:4px;overflow:hidden;border:1px solid #ffd166;margin-top:2px;"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ff006e,#ffd166);"></div></div>` : ""}</div>`;
}
function triggerDetectiveMember(member, sl) {
  const w = canvas.width, h = canvas.height, isNew = !dbReceivers[member];
  isSkillAnimating = true;
  let labelName = "", color = "#ffd166";
  if (member === "genta") { labelName = "元太"; color = "#ffb703"; dbGentaTimeLeft = Math.max(dbGentaTimeLeft, 3.0 + (sl - 1) * 0.5); triggerSkillCutin(`🍚 元太！ドデカ化`, 1.0); spawnBurstParticles(w / 2, h / 2, 16, color, "🍚"); }
  else if (member === "mitsuhiko") { labelName = "光彦"; color = "#80ed99"; dbMitsuhikoTimeLeft = Math.max(dbMitsuhikoTimeLeft, 3.0 + (sl - 1) * 0.5); triggerSkillCutin(`💡 光彦！発光＆周囲消去`, 1.0); spawnBurstParticles(w / 2, h / 2, 16, color, "💡"); }
  else if (member === "conan") { labelName = "コナン"; color = "#90e0ef"; triggerSkillCutin("⚽ コナン！サッカーボール消去！", 1.0); spawnBurstParticles(w / 2, h * 0.56, 18, color, "⚽"); const r = TSUM_RADIUS * (3.2 + sl * 0.45); const targets = tsums.filter((t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.56) < r); setTimeout(() => removeBodies(targets, false), 400); }
  else if (member === "ayumi") { labelName = "歩美"; color = "#ff758f"; dbAyumiTimeLeft = Math.max(dbAyumiTimeLeft, 3.0 + (sl - 1) * 0.25); triggerSkillCutin(`🎀 歩美！スキルUP`, 1.0); spawnBurstParticles(w / 2, h / 2, 16, color, "🎀"); }
  flashColor = color; flashAlpha = 0.5;
  setTimeout(() => {
    if (isNew) { dbReceivers[member] = true; dbComboTimeLeft = dbComboMaxTime; triggerSkillCutin(`📻 ${labelName}獲得！時間リセット！`, 1.0); setTimeout(() => { isSkillAnimating = false; updateDetectiveHUD(); updateGameHUD(); }, 900); }
    else { spawnTextEffect(w / 2, h * 0.44, `${labelName}（ダブり）`, "#ccc"); isSkillAnimating = false; updateDetectiveHUD(); updateGameHUD(); }
  }, 900);
}
function triggerHaibaraFinish() {
  const sl = getMyTsumSkillLevel(), w = canvas.width, h = canvas.height;
  isSkillAnimating = true; triggerSkillCutin("🧪 灰原哀！全消去！！", 1.6); flashColor = "#c77dff"; flashAlpha = 0.7; screenShakeTimer = 0.55;
  setTimeout(() => {
    const allTargets = tsums.filter((t) => !t.tsumData.isBomb), cnt = allTargets.length;
    earnedCoins += Math.floor(cnt * (14 + sl * 4) * 2); score += Math.floor(cnt * (800 + sl * 250) * 2 * (isFever ? 3 : 1));
    removeBodies(allTargets, false); dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
    setTimeout(() => { isSkillAnimating = false; updateDetectiveHUD(); updateGameHUD(); }, 600);
  }, 450);
}

// =========================================================
// 3. アイアンマン（変身）
// ・1〜2回目：パーツ装着（中範囲消去／変身前は必要ツム数 -3 軽量化）
// ・3回目：永続フルアーマー完成（🤖姿のままプレイ終了まで継続）
// ・変身後（必要ツム数 -2）：タップ4回（大きめの円形消去＋コイン補正）＋最終特大タップ（全消去＋大コイン補正）
// =========================================================
let ironmanStage = 0;         // 0〜3（3で永続変身）
const IRONMAN_MAX_STAGE = 3;
let ironmanTapMode = false;   // 変身後のタップ連射モード中か
let ironmanTapsLeft = 0;      // 残りタップ回数（5→4→3→2→1[全消去]）

function resetIronmanState() {
  ironmanStage = 0;
  ironmanTapMode = false;
  ironmanTapsLeft = 0;
}
function isIronmanTransformed() {
  return ironmanStage >= IRONMAN_MAX_STAGE;
}

function fireIronmanTap(x, y) {
  if (!ironmanTapMode || ironmanTapsLeft <= 0 || !isGameScreenActive() || gamePaused || isSkillAnimating) return;
  const sl = typeof getMyTsumSkillLevel === "function" ? getMyTsumSkillLevel() : 1;
  const isFinal = ironmanTapsLeft === 1;

  if (isFinal) {
    // 最終5発目：特大タップで盤面全消去！
    const allTargets = tsums.filter((t) => t && t.tsumData && !t.tsumData.isBomb);
    const w = typeof canvas !== "undefined" ? canvas.width : 360;
    const h = typeof canvas !== "undefined" ? canvas.height : 500;
    if (typeof spawnRingEffect === "function") {
      spawnRingEffect(x, y, Math.max(w, h) * 1.1, "#ff4d6d");
      spawnRingEffect(x, y, Math.max(w, h) * 0.75, "#ffd166");
    }
    if (typeof spawnBurstParticles === "function") spawnBurstParticles(x, y, 24, "#ffd166", "💥");
    if (typeof screenShakeTimer !== "undefined") screenShakeTimer = 0.5;
    if (typeof flashColor !== "undefined") flashColor = "#ff4d6d";
    if (typeof flashAlpha !== "undefined") flashAlpha = 0.6;
    if (typeof triggerSkillCutin === "function") triggerSkillCutin("💥 最終弾・全消去！！", 1.0);

    const bonusCoins = Math.floor(allTargets.length * (14 + sl * 2.0));
    if (bonusCoins > 0 && typeof earnedCoins !== "undefined") earnedCoins += bonusCoins;
    if (allTargets.length > 0 && typeof removeBodies === "function") removeBodies(allTargets, false);
    if (typeof spawnTextEffect === "function") spawnTextEffect(w / 2, h * 0.42, `💥 全消去 +${bonusCoins}コイン`, "#ffd166");
  } else {
    // 1〜4発目：タップ位置から大きめの円形消去＋マイルドなコイン補正
    const hitR = (typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28) * (3.8 + sl * 0.12);
    const targets = tsums.filter((t) => {
      if (!t || !t.tsumData || t.tsumData.isBomb) return false;
      return Math.hypot(t.position.x - x, t.position.y - y) <= hitR;
    });
    if (typeof spawnRingEffect === "function") spawnRingEffect(x, y, hitR, "#ffd166");
    if (typeof spawnBurstParticles === "function") spawnBurstParticles(x, y, 8, "#ffd166", "⚡");
    if (typeof flashColor !== "undefined") { flashColor = "#ffd166"; flashAlpha = 0.22; }
    if (targets.length > 0 && typeof removeBodies === "function") {
      const tapCoins = Math.floor(targets.length * (4 + sl * 0.8));
      if (tapCoins > 0 && typeof earnedCoins !== "undefined") earnedCoins += tapCoins;
      removeBodies(targets, false);
    }
  }

  ironmanTapsLeft--;
  // タップ連射中に勝手にスキルゲージが溜まらないよう常に0に保つ
  skillGauge = 0;
  if (ironmanTapsLeft <= 0) {
    ironmanTapMode = false;
  }
  if (typeof updateGameHUD === "function") updateGameHUD();
}

if (typeof canvas !== "undefined" && canvas) {
  canvas.addEventListener("pointerdown", (e) => {
    if (!ironmanTapMode || !isGameScreenActive() || gamePaused || isSkillAnimating) return;
    const rect = canvas.getBoundingClientRect();
    fireIronmanTap(e.clientX - rect.left, e.clientY - rect.top);
  });
}

// 非プレイ中・終了・中断時に確実に全状態をリセット！
setInterval(() => {
  if (!isGameScreenActive()) {
    if (orihanActive || orihanTimeLeft > 0 || orihanGauge > 0 || bladeGauge > 0 || savedFullPool) {
      resetOrihanBladeState(); updateOrihanBladeHUD();
    }
    if (ironmanStage !== 0 || ironmanTapMode || ironmanTapsLeft !== 0) {
      resetIronmanState();
    }
    return;
  }
  if (orihanActive && !gamePaused && !isSkillAnimating) {
    orihanTimeLeft = Math.max(0, orihanTimeLeft - 0.1);
    if (orihanTimeLeft <= 0) {
      orihanActive = false; orihanTimeLeft = 0;
      if (savedFullPool && typeof activePool !== "undefined") activePool = [...savedFullPool];
      savedFullPool = null; removedSubId = null;
    }
    updateOrihanBladeHUD();
  }
}, 100);

// =========================================================
// 4. 共通フック
// =========================================================
const origChoosePoolSK = window.chooseActivePool;
if (typeof origChoosePoolSK === "function") {
  window.chooseActivePool = function () {
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && myTsum.id === "detective_boys") {
      activePool = saveData.use5to4 ? [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM] : [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM, HAIBARA_TSUM];
      return;
    }
    const res = origChoosePoolSK.apply(this, arguments);
    if (isOrihanBladeSelected() && typeof activePool !== "undefined" && typeof TSUM_CHARACTERS !== "undefined") {
      const others = TSUM_CHARACTERS.filter((c) => c.id !== "pair_orihan_blade" && !c.isPair && !c.isCustomPair).sort(() => Math.random() - 0.5);
      activePool = [ORIHAN_TSUM, BLADE_TSUM, ...others.slice(0, saveData.use5to4 ? 2 : 3)];
      savedFullPool = [...activePool]; removedSubId = null;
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
    const baseReq = origGetReqSK.apply(this, arguments);
    // アイアンマン：変身前は -3、変身後は -2 軽くしてテンポ良く！
    if (charData && charData.skillType === "ironman_transform") {
      return Math.max(8, baseReq - (isIronmanTransformed() ? 2 : 3));
    }
    return baseReq;
  };
}

const origStartSK = window.startGame;
if (typeof origStartSK === "function") {
  window.startGame = function () {
    resetOrihanBladeState(); resetDetectiveState(); resetIronmanState();
    const res = origStartSK.apply(this, arguments);
    updateOrihanBladeHUD(); updateDetectiveHUD();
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
    if (ironmanTapMode || skillGauge < req || !gameRunning || isSkillAnimating) return;
    skillGauge = 0;

    if (!isIronmanTransformed()) {
      ironmanStage++;
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h * 0.52;
      const r = TSUM_RADIUS * (2.5 + ironmanStage * 0.35);
      const targets = tsums.filter((t) => t && !t.tsumData.isBomb && Math.hypot(t.position.x - cx, t.position.y - cy) <= r);
      if (isIronmanTransformed()) {
        triggerSkillCutin("🤖 フルアーマー完成！永続変身！", 1.2);
        flashColor = "#ffd166"; flashAlpha = 0.55;
      } else {
        triggerSkillCutin(`🧑‍🔧 アーマー装着 ${ironmanStage}/${IRONMAN_MAX_STAGE}`, 1.0);
        flashColor = "#ffd166"; flashAlpha = 0.35;
      }
      spawnRingEffect(cx, cy, r, "#ffd166");
      if (targets.length > 0) removeBodies(targets, false);
    } else {
      ironmanTapMode = true;
      ironmanTapsLeft = 5;
      triggerSkillCutin("⚡ タップ4回＋最後は全消去！", 1.0);
      flashColor = "#ff4d6d"; flashAlpha = 0.35;
    }
    updateGameHUD();
    return;
  }

  // --- 少年探偵団セット ---
  if (myTsum && myTsum.id === "detective_boys") {
    const sl = getMyTsumSkillLevel(), req = getRequiredCharge(myTsum, sl);
    if (skillGauge < req || !gameRunning || isSkillAnimating) return;
    skillGauge = 0;
    if (!dbComboActive) {
      dbComboActive = true; dbComboMaxTime = 7.0 + (sl - 1) * 1.0; dbComboTimeLeft = dbComboMaxTime;
      dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false }; isSkillAnimating = true;
      triggerSkillCutin(`🕵️ コンボ開始！(${dbComboTimeLeft.toFixed(0)}秒)`, 1.0);
      setTimeout(() => { isSkillAnimating = false; updateDetectiveHUD(); updateGameHUD(); }, 900);
    } else {
      const m = ["genta", "mitsuhiko", "conan", "ayumi"];
      triggerDetectiveMember(m[Math.floor(Math.random() * m.length)], sl);
    }
    updateDetectiveHUD(); updateGameHUD();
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
        if (dbReceivers.genta && dbReceivers.mitsuhiko && dbReceivers.conan && dbReceivers.ayumi) triggerHaibaraFinish();
        else { dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false }; }
      }
      updateDetectiveHUD();
    }
    return res;
  };
}

const origRemoveSK = window.removeBodies;
if (typeof origRemoveSK === "function") {
  window.removeBodies = function (bodiesToRemove, isChainBonus = false, flameBonusCount = 0) {
    if (isOrihanBladeSelected() && bodiesToRemove?.length > 0 && !isBladeRemoving) {
      let oCount = 0, bCount = 0; const miniPos = [];
      bodiesToRemove.forEach((b) => {
        const cid = b?.tsumData?.char?.id;
        if (cid === "orihan_single") { oCount++; if (orihanActive) miniPos.push({ x: b.position.x, y: b.position.y }); }
        else if (cid === "blade_single") { bCount++; if (orihanActive) miniPos.push({ x: b.position.x, y: b.position.y }); }
      });
      const res = origRemoveSK.apply(this, arguments);
      if (!orihanActive) {
        if (oCount > 0) orihanGauge = Math.min(ORIHAN_REQ, orihanGauge + oCount);
        if (bCount > 0) bladeGauge = Math.min(BLADE_REQ, bladeGauge + bCount);
      }
      if (orihanActive && miniPos.length > 0 && typeof Bodies !== "undefined" && typeof World !== "undefined") {
        const miniR = Math.max(12, Math.floor((typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28) * 0.58));
        miniPos.forEach((p) => {
          const mb = Bodies.circle(p.x, p.y, miniR, { restitution: 0.05, friction: 0.4, frictionAir: 0.03, density: 0.0025 });
          mb.tsumData = { isBomb: false, isFlame: false, isMiniBomb: true, char: MINI_BOMB_CHAR, radius: miniR };
          tsums.push(mb); World.add(world, mb);
        });
      }
      updateOrihanBladeHUD();
      return res;
    }
    const myTsum = typeof getCharById === "function" ? getCharById(saveData.myTsumId) : null;
    if (myTsum && myTsum.id === "detective_boys") {
      let extra = [];
      if (dbMitsuhikoTimeLeft > 0 && isChainBonus) {
        bodiesToRemove.forEach((b) => {
          if (b?.tsumData?.char?.id === "mitsuhiko") {
            tsums.forEach((t) => { if (!t.tsumData.isBomb && Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= TSUM_RADIUS * 2.5) extra.push(t); });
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
    const res = origRemoveSK.apply(this, arguments);
    // タップ連射モード中はスキルゲージを絶対に溜めない（無限ループ防止）
    if (myTsum && myTsum.skillType === "ironman_transform" && ironmanTapMode) {
      skillGauge = 0;
    }
    return res;
  };
}

const origRenderSK = window.render;
if (typeof origRenderSK === "function") {
  window.render = function () {
    const res = origRenderSK.apply(this, arguments);
    if (!gameRunning) return res;
    if (dbGentaTimeLeft > 0 || dbMitsuhikoTimeLeft > 0) {
      tsums.forEach((b) => {
        const cid = b?.tsumData?.char?.id;
        if (cid === "genta" && dbGentaTimeLeft > 0) { ctx.save(); ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, b.tsumData.radius * 1.25, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (cid === "mitsuhiko" && dbMitsuhikoTimeLeft > 0) { ctx.save(); ctx.strokeStyle = "#80ed99"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, b.tsumData.radius + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      });
    }
    // 永続フルアーマー変身中の見た目変化（🤖）
    if (isIronmanTransformed() && typeof ctx !== "undefined" && typeof tsums !== "undefined") {
      tsums.forEach((b) => {
        if (b?.tsumData?.char?.id === "ironman_transform") {
          const r = b.tsumData.radius || (typeof TSUM_RADIUS !== "undefined" ? TSUM_RADIUS : 28);
          ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle || 0);
          ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 12;
          ctx.fillStyle = "#b11226"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0; ctx.font = `${Math.floor(r * 1.25)}px sans-serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🤖", 0, 2);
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
    const label = document.getElementById("skill-btn-label");
    if (!myTsum || !label) return res;
    if (myTsum.id === "detective_boys") {
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel()), pct = Math.min(100, (skillGauge / req) * 100);
      label.textContent = skillGauge >= req ? (dbComboActive ? "🎲 抽選!" : "🕵️ 開始!") : (dbComboActive ? `抽選 ${Math.floor(pct)}%` : `SKILL ${Math.floor(pct)}%`);
    } else if (myTsum.skillType === "ironman_transform") {
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel()), pct = Math.min(100, Math.floor((skillGauge / req) * 100));
      if (ironmanTapMode) {
        label.textContent = ironmanTapsLeft === 1 ? "💥 特大タップ(全消去)!" : `⚡ 残${ironmanTapsLeft - 1}回＋特大`;
      } else if (isIronmanTransformed()) {
        label.textContent = skillGauge >= req ? "🤖 タップ連射!" : `🤖 ${pct}%`;
      } else {
        label.textContent = skillGauge >= req ? `装着 ${ironmanStage + 1}/${IRONMAN_MAX_STAGE}` : `装着${ironmanStage}/3 (${pct}%)`;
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
      e.stopImmediatePropagation(); e.preventDefault(); window.triggerSkill();
    }
  }, true);
})();
