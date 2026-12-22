// =========================================================
// 月イベント（5ミッションクリアでスキルチケット獲得）
// =========================================================
const MONTHLY_EVENT_KEY = "cck_tsum_event_v1";

const MONTHLY_MISSIONS = [
  { id: 1, title: "1プレイで 30コンボ しよう", type: "combo", target: 30, rewardText: "1,000 コイン", rewardCoins: 1000, rewardTicket: 0 },
  { id: 2, title: "1プレイで コインを 500枚 稼ごう", type: "coins", target: 500, rewardText: "1,500 コイン", rewardCoins: 1500, rewardTicket: 0 },
  { id: 3, title: "1プレイで 500,000点 出そう", type: "score", target: 500000, rewardText: "2,000 コイン", rewardCoins: 2000, rewardTicket: 0 },
  { id: 4, title: "1プレイで フィーバーを 2回 発動しよう", type: "fever", target: 2, rewardText: "2,500 コイン", rewardCoins: 2500, rewardTicket: 0 },
  { id: 5, title: "1プレイで スキルを 3回 使おう", type: "skill", target: 3, rewardText: "🎫 スキルチケット ×1", rewardCoins: 0, rewardTicket: 1 }
];

function getEventSave() {
  const def = { clearedIds: [], tickets: 0 };
  try {
    const raw = localStorage.getItem(MONTHLY_EVENT_KEY);
    if (!raw) return def;
    return { ...def, ...JSON.parse(raw) };
  } catch {
    return def;
  }
}

let eventData = getEventSave();

function persistEventSave() {
  localStorage.setItem(MONTHLY_EVENT_KEY, JSON.stringify(eventData));
}

// 1プレイ中の計測カウンター
let evFeverCount = 0;
let evSkillCount = 0;

// 既存の関数に安全にフックをかける
(function hookGameEvents() {
  const origStartGame = window.startGame;
  if (typeof origStartGame === "function") {
    window.startGame = function () {
      evFeverCount = 0;
      evSkillCount = 0;
      return origStartGame.apply(this, arguments);
    };
  }

  const origTriggerSkill = window.triggerSkill;
  if (typeof origTriggerSkill === "function") {
    window.triggerSkill = function () {
      const before = typeof skillGauge !== "undefined" ? skillGauge : 0;
      const res = origTriggerSkill.apply(this, arguments);
      const after = typeof skillGauge !== "undefined" ? skillGauge : 0;
      if (after < before) evSkillCount++;
      return res;
    };
  }

  const origTriggerSally = window.triggerSallySkill;
  if (typeof origTriggerSally === "function") {
    window.triggerSallySkill = function () {
      const before = typeof subSkillGauge !== "undefined" ? subSkillGauge : 0;
      const res = origTriggerSally.apply(this, arguments);
      const after = typeof subSkillGauge !== "undefined" ? subSkillGauge : 0;
      if (after < before) evSkillCount++;
      return res;
    };
  }

  const origCutin = window.triggerSkillCutin;
  if (typeof origCutin === "function") {
    window.triggerSkillCutin = function (text, dur) {
      if (text === "FEVER TIME!") evFeverCount++;
      return origCutin.apply(this, arguments);
    };
  }

  const origEndGame = window.endGame;
  if (typeof origEndGame === "function") {
    window.endGame = function () {
      checkMonthlyEventClear();
      return origEndGame.apply(this, arguments);
    };
  }
})();

function checkMonthlyEventClear() {
  const newlyCleared = [];
  MONTHLY_MISSIONS.forEach((m) => {
    if (eventData.clearedIds.includes(m.id)) return;
    let ok = false;
    if (m.type === "combo" && typeof maxCombo !== "undefined" && maxCombo >= m.target) ok = true;
    if (m.type === "coins" && typeof earnedCoins !== "undefined" && earnedCoins >= m.target) ok = true;
    if (m.type === "score" && typeof score !== "undefined" && score >= m.target) ok = true;
    if (m.type === "fever" && evFeverCount >= m.target) ok = true;
    if (m.type === "skill" && evSkillCount >= m.target) ok = true;

    if (ok) {
      eventData.clearedIds.push(m.id);
      if (m.rewardCoins > 0) saveData.coins += m.rewardCoins;
      if (m.rewardTicket > 0) eventData.tickets += m.rewardTicket;
      newlyCleared.push(m);
    }
  });

  if (newlyCleared.length > 0) {
    persistSave();
    persistEventSave();
    setTimeout(() => {
      const msg = newlyCleared.map((m) => `✅ ${m.title}\n   報酬：${m.rewardText}`).join("\n\n");
      alert(`🎉 月イベント クリア！\n\n${msg}`);
    }, 300);
  }
}

// =========================================================
// UI：ホームの「イベント」ボタン & ポップアップ画面
// =========================================================
function ensureEventButton() {
  if (document.getElementById("btn-open-event")) return;
  const gachaBtn = document.getElementById("btn-open-gacha");
  if (!gachaBtn || !gachaBtn.parentNode) return;

  const btn = document.createElement("button");
  btn.id = "btn-open-event";
  btn.style.cssText =
    "display:block;margin:10px auto 0;padding:10px 20px;border-radius:20px;font-weight:900;font-size:14px;cursor:pointer;border:2px solid #90e0ef;background:linear-gradient(135deg,#0077b6,#7209b7);color:#fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);";
  btn.addEventListener("click", openEventModal);
  gachaBtn.parentNode.insertBefore(btn, gachaBtn.nextSibling);
  updateEventButtonText();
}

function updateEventButtonText() {
  const btn = document.getElementById("btn-open-event");
  if (!btn) return;
  const cleared = eventData.clearedIds.length;
  btn.textContent = `📅 月イベント (${cleared}/5) / 🎫 ${eventData.tickets}`;
}

function openEventModal() {
  let modal = document.getElementById("event-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "event-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(modal);
  }

  const listHtml = MONTHLY_MISSIONS.map((m) => {
    const done = eventData.clearedIds.includes(m.id);
    return `
      <div style="background:${done ? "#1b4332" : "#16213e"};border:2px solid ${done ? "#52b788" : "#90e0ef"};border-radius:12px;padding:10px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="text-align:left;">
          <div style="font-size:13px;font-weight:900;color:#fff;">${done ? "✅" : "⬜"} ${m.id}. ${m.title}</div>
          <div style="font-size:11px;color:#ffd166;margin-top:2px;">報酬：${m.rewardText}</div>
        </div>
        <div style="font-size:11px;font-weight:900;color:${done ? "#95d5b2" : "#ccc"};white-space:nowrap;">${done ? "クリア済" : "挑戦中"}</div>
      </div>
    `;
  }).join("");

  modal.innerHTML = `
    <div style="background:#0f172a;border:3px solid #ffd166;border-radius:20px;padding:18px;width:100%;max-width:340px;max-height:85vh;overflow-y:auto;color:#fff;">
      <div style="font-size:20px;font-weight:900;text-align:center;color:#ffd166;">📅 今月のイベント</div>
      <div style="font-size:12px;text-align:center;color:#90e0ef;margin:4px 0 12px;">全5個クリアでスキルチケット獲得！<br>所持チケット：<b>🎫 ${eventData.tickets}枚</b></div>
      ${listHtml}
      <button id="btn-close-event" style="width:100%;margin-top:10px;padding:10px;border-radius:16px;font-weight:900;font-size:15px;background:#e63946;color:#fff;border:2px solid #fff;cursor:pointer;">とじる</button>
    </div>
  `;
  modal.style.display = "flex";
  document.getElementById("btn-close-event").addEventListener("click", () => {
    modal.style.display = "none";
  });
}

// =========================================================
// マイツム選択画面に「🎫 スキルチケットを使う」ボタンを追加
// =========================================================
function ensureSkillTicketButton() {
  const selectScreen = document.getElementById("screen-select");
  if (!selectScreen) return;
  let btn = document.getElementById("btn-use-skill-ticket");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "btn-use-skill-ticket";
    btn.style.cssText =
      "display:block;margin:46px auto 6px;padding:8px 16px;border-radius:18px;font-weight:900;font-size:13px;cursor:pointer;border:2px solid #ffd166;background:linear-gradient(135deg,#ff9f1c,#ff006e);color:#fff;";
    btn.addEventListener("click", useSkillTicketOnMyTsum);
    const grid = document.getElementById("tsum-grid");
    if (grid && grid.parentNode) grid.parentNode.insertBefore(btn, grid);
  }
  btn.textContent = `🎫 スキルチケットを使う（残り ${eventData.tickets}枚）`;
  btn.disabled = eventData.tickets <= 0;
  btn.style.opacity = eventData.tickets > 0 ? "1" : "0.5";
}

function useSkillTicketOnMyTsum() {
  if (eventData.tickets <= 0) return;
  const c = getCharById(saveData.myTsumId);
  const prevCopies = saveData.copies[c.id] || 1;
  const prevInfo = calcSkillInfo(prevCopies);
  if (prevInfo.lv >= 6) {
    alert(`${c.name} はすでにスキルMAXだよ！`);
    return;
  }
  if (!confirm(`🎫 スキルチケットを1枚使って\n「${c.name}」のスキルを上げますか？`)) return;

  eventData.tickets -= 1;
  saveData.copies[c.id] = prevCopies + 1;
  persistEventSave();
  persistSave();

  const newInfo = calcSkillInfo(saveData.copies[c.id]);
  alert(`🎉 ${c.name} にスキルチケットを使ったよ！\nSL.${prevInfo.lv} → SL.${newInfo.lv} (${newInfo.lv >= 6 ? "MAX" : newInfo.pct + "%"})`);
  renderSelectGrid();
  ensureSkillTicketButton();
  updateEventButtonText();
}

// 画面切り替え時にボタンを更新
const origShowScreen = window.showScreen;
if (typeof origShowScreen === "function") {
  window.showScreen = function (name) {
    const res = origShowScreen.apply(this, arguments);
    if (name === "home") {
      ensureEventButton();
      updateEventButtonText();
    }
    if (name === "select") {
      ensureSkillTicketButton();
    }
    return res;
  };
}

// 初回表示用
setTimeout(() => {
  ensureEventButton();
  updateEventButtonText();
}, 100);
