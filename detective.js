// =========================================================
// セットツム：少年探偵団セット（新UI #set-effect-timer 対応版）
// ・1回目（コンボ開始）：SL.1=18個 / -1ずつ（SL.6=13個）
// ・2回目以降（コンボ中の抽選）：SL.1=10個 / 1消去あたり1.3倍チャージ
// ・ダブらずにレシーバーを獲得 → コンボ時間が最初から（MAX）にリセット！
// ・各キャラ専用演出（約1秒・時間停止）＋新規レシーバー獲得演出（約1秒・時間停止）
// ・4人全員のレシーバーが揃ってコンボ終了 → 灰原が登場して全消去＋補正2倍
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

// 必要ツム数：コンボ開始(SL.1=18→SL.6=13) / コンボ中の抽選(SL.1=10→SL.6=7)
const origGetReqDB = window.getRequiredCharge;
if (typeof origGetReqDB === "function") {
  window.getRequiredCharge = function (charData, sl) {
    if (charData && charData.id === "detective_boys") {
      if (dbComboActive) {
        return Math.max(7, 10 - Math.floor((sl - 1) * 0.6));
      }
      return Math.max(13, 18 - (sl - 1));
    }
    return origGetReqDB.apply(this, arguments);
  };
}

// 盤面ツムプール
const origChoosePoolDB = window.chooseActivePool;
if (typeof origChoosePoolDB === "function") {
  window.chooseActivePool = function () {
    const myTsum = getCharById(saveData.myTsumId);
    if (myTsum && myTsum.id === "detective_boys") {
      activePool = saveData.use5to4
        ? [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM]
        : [CONAN_TSUM, GENTA_TSUM, MITSUHIKO_TSUM, AYUMI_TSUM, HAIBARA_TSUM];
      return;
    }
    return origChoosePoolDB.apply(this, arguments);
  };
}

// 新UIの #set-effect-timer（下部中央〜右）にレシーバー＋残り時間を表示
function updateDetectiveHUD() {
  const el = document.getElementById("set-effect-timer");
  if (!el) return;
  const myTsum = getCharById(saveData.myTsumId);
  if (!myTsum || myTsum.id !== "detective_boys" || !gameRunning) {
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
         ${dbComboActive
           ? `<span style="color:#ffd166;font-size:11px;font-weight:900;margin-left:3px;">${dbComboTimeLeft.toFixed(1)}s</span>`
           : ""}
       </div>
       ${barHtml}
     </div>`;
}

const origStartDB = window.startGame;
if (typeof origStartDB === "function") {
  window.startGame = function () {
    dbComboActive = false;
    dbComboTimeLeft = 0;
    dbComboMaxTime = 7.0;
    dbGentaTimeLeft = 0;
    dbMitsuhikoTimeLeft = 0;
    dbAyumiTimeLeft = 0;
    dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
    const res = origStartDB.apply(this, arguments);
    updateDetectiveHUD();
    return res;
  };
}

// スキル発動
const origTriggerDB = window.triggerSkill;
window.triggerSkill = function () {
  const myTsum = getCharById(saveData.myTsumId);
  if (!myTsum || myTsum.id !== "detective_boys") {
    return typeof origTriggerDB === "function" ? origTriggerDB.apply(this, arguments) : undefined;
  }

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
    flashColor = "#ffd166";
    flashAlpha = 0.45;
    spawnRingEffect(canvas.width / 2, canvas.height / 2, canvas.width * 0.9, "#ffd166");
    setTimeout(() => {
      isSkillAnimating = false;
      updateDetectiveHUD();
      updateGameHUD();
    }, 1000);
  } else {
    const members = ["genta", "mitsuhiko", "conan", "ayumi"];
    const picked = members[Math.floor(Math.random() * members.length)];
    triggerDetectiveMember(picked, sl);
  }

  updateDetectiveHUD();
  updateGameHUD();
};

// 各キャラ演出（約1秒・時間停止）＋ 新規レシーバー獲得演出（約1秒・時間停止・時間リセット）
function triggerDetectiveMember(member, sl) {
  const w = canvas.width;
  const h = canvas.height;
  const isNewReceiver = !dbReceivers[member];

  isSkillAnimating = true;

  let labelName = "";
  let color = "#ffd166";
  let emoji = "📻";

  if (member === "genta") {
    labelName = "元太";
    color = "#ffb703";
    emoji = "🍚";
    const dur = 3.0 + (sl - 1) * 0.5;
    dbGentaTimeLeft = Math.max(dbGentaTimeLeft, dur);
    triggerSkillCutin(`🍚 元太！ドデカ化 (${dur.toFixed(1)}s)`, 1.0);
    flashColor = color;
    flashAlpha = 0.5;
    screenShakeTimer = 0.35;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  } else if (member === "mitsuhiko") {
    labelName = "光彦";
    color = "#80ed99";
    emoji = "💡";
    const dur = 3.0 + (sl - 1) * 0.5;
    dbMitsuhikoTimeLeft = Math.max(dbMitsuhikoTimeLeft, dur);
    triggerSkillCutin(`💡 光彦！発光＆周囲消去 (${dur.toFixed(1)}s)`, 1.0);
    flashColor = color;
    flashAlpha = 0.5;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  } else if (member === "conan") {
    labelName = "コナン";
    color = "#90e0ef";
    emoji = "⚽";
    triggerSkillCutin("⚽ コナン！サッカーボール消去！", 1.0);
    flashColor = color;
    flashAlpha = 0.55;
    screenShakeTimer = 0.4;
    spawnRingEffect(w / 2, h * 0.56, TSUM_RADIUS * (3.6 + sl * 0.5), color);
    spawnBurstParticles(w / 2, h * 0.56, 18, color, emoji);
    const r = TSUM_RADIUS * (3.2 + sl * 0.45);
    const targets = tsums.filter(
      (t) => !t.tsumData.isBomb && Math.hypot(t.position.x - w / 2, t.position.y - h * 0.56) < r
    );
    setTimeout(() => removeBodies(targets, false), 400);
  } else if (member === "ayumi") {
    labelName = "歩美";
    color = "#ff758f";
    emoji = "🎀";
    const dur = 3.0 + (sl - 1) * 0.25;
    dbAyumiTimeLeft = Math.max(dbAyumiTimeLeft, dur);
    triggerSkillCutin(`🎀 歩美！スキルUP (${dur.toFixed(2)}s)`, 1.0);
    flashColor = color;
    flashAlpha = 0.5;
    spawnRingEffect(w / 2, h / 2, w * 0.9, color);
    spawnBurstParticles(w / 2, h / 2, 16, color, emoji);
  }

  setTimeout(() => {
    if (isNewReceiver) {
      dbReceivers[member] = true;
      dbComboTimeLeft = dbComboMaxTime;
      triggerSkillCutin(`📻 ${labelName}のレシーバー獲得！時間リセット！`, 1.0);
      flashColor = "#ffd166";
      flashAlpha = 0.45;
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
  flashColor = "#c77dff";
  flashAlpha = 0.7;
  screenShakeTimer = 0.55;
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

const origTickDB = window.gameTick;
if (typeof origTickDB === "function") {
  window.gameTick = function () {
    const res = origTickDB.apply(this, arguments);
    if (!gameRunning || gamePaused || isSkillAnimating) return res;

    if (dbGentaTimeLeft > 0) dbGentaTimeLeft = Math.max(0, dbGentaTimeLeft - 0.1);
    if (dbMitsuhikoTimeLeft > 0) dbMitsuhikoTimeLeft = Math.max(0, dbMitsuhikoTimeLeft - 0.1);
    if (dbAyumiTimeLeft > 0) dbAyumiTimeLeft = Math.max(0, dbAyumiTimeLeft - 0.1);

    if (dbComboActive) {
      dbComboTimeLeft = Math.max(0, dbComboTimeLeft - 0.1);
      if (dbComboTimeLeft <= 0) {
        dbComboActive = false;
        const allReady = dbReceivers.genta && dbReceivers.mitsuhiko && dbReceivers.conan && dbReceivers.ayumi;
        if (allReady) {
          triggerHaibaraFinish();
        } else {
          dbReceivers = { genta: false, mitsuhiko: false, conan: false, ayumi: false };
          spawnTextEffect(canvas.width / 2, canvas.height * 0.45, "コンボ終了…", "#ccc");
        }
      }
      updateDetectiveHUD();
    }
    return res;
  };
}

const origRemoveDB = window.removeBodies;
if (typeof origRemoveDB === "function") {
  window.removeBodies = function (bodiesToRemove, isChainBonus = false, flameBonusCount = 0) {
    const myTsum = getCharById(saveData.myTsumId);
    if (!myTsum || myTsum.id !== "detective_boys") {
      return origRemoveDB.apply(this, arguments);
    }

    let extra = [];
    if (dbMitsuhikoTimeLeft > 0 && isChainBonus) {
      bodiesToRemove.forEach((b) => {
        if (b.tsumData && b.tsumData.char && b.tsumData.char.id === "mitsuhiko") {
          spawnRingEffect(b.position.x, b.position.y, TSUM_RADIUS * 2.5, "#80ed99");
          tsums.forEach((t) => {
            if (!t.tsumData.isBomb && Math.hypot(t.position.x - b.position.x, t.position.y - b.position.y) <= TSUM_RADIUS * 2.5) {
              extra.push(t);
            }
          });
        }
      });
    }

    const finalList = extra.length > 0 ? Array.from(new Set([...bodiesToRemove, ...extra])) : bodiesToRemove;
    const count = finalList.length;

    const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
    const baseRate = dbComboActive ? 1.3 : 1.0;
    const ayumiMult = dbAyumiTimeLeft > 0 ? 2.0 : 1.0;
    const res = origRemoveDB.call(this, finalList, isChainBonus, flameBonusCount);
    skillGauge = Math.min(req, skillGauge + Math.ceil(count * baseRate * ayumiMult));
    updateGameHUD();
    return res;
  };
}

const origRenderDB = window.render;
if (typeof origRenderDB === "function") {
  window.render = function () {
    const res = origRenderDB.apply(this, arguments);
    if (!gameRunning) return res;
    if (dbGentaTimeLeft > 0 || dbMitsuhikoTimeLeft > 0) {
      tsums.forEach((b) => {
        const cid = b.tsumData && b.tsumData.char ? b.tsumData.char.id : null;
        if (cid === "genta" && dbGentaTimeLeft > 0) {
          ctx.save();
          ctx.strokeStyle = "#ffb703";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(b.position.x, b.position.y, b.tsumData.radius * 1.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (cid === "mitsuhiko" && dbMitsuhikoTimeLeft > 0) {
          ctx.save();
          ctx.strokeStyle = "#80ed99";
          ctx.lineWidth = 5;
          ctx.shadowColor = "#80ed99";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(b.position.x, b.position.y, b.tsumData.radius + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      });
    }
    return res;
  };
}

const origHUDDB = window.updateGameHUD;
if (typeof origHUDDB === "function") {
  window.updateGameHUD = function () {
    const res = origHUDDB.apply(this, arguments);
    const myTsum = getCharById(saveData.myTsumId);
    if (myTsum && myTsum.id === "detective_boys") {
      const req = getRequiredCharge(myTsum, getMyTsumSkillLevel());
      const pct = Math.min(100, (skillGauge / req) * 100);
      const label = document.getElementById("skill-btn-label");
      if (label) {
        if (skillGauge >= req) {
          label.textContent = dbComboActive ? "🎲 抽選!" : "🕵️ 開始!";
        } else {
          label.textContent = dbComboActive ? `抽選 ${Math.floor(pct)}%` : `SKILL ${Math.floor(pct)}%`;
        }
      }
    }
    return res;
  };
}

// スキルボタンのクリックを確実に detective.js 側で受け取る
(function bindDetectiveSkillButton() {
  const skillBtn = document.getElementById("btn-skill");
  if (!skillBtn) return;
  skillBtn.addEventListener(
    "click",
    (e) => {
      const myTsum = getCharById(saveData.myTsumId);
      if (myTsum && myTsum.id === "detective_boys") {
        e.stopImmediatePropagation();
        e.preventDefault();
        window.triggerSkill();
      }
    },
    true
  );
})();
