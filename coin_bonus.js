// =========================================================
// コイン倍率（+Coin）アイテム機能
// ・ONにするとプレイ開始時に500コイン消費して倍率抽選
// ・終了時に獲得コインへ倍率を適用（差額を加算）
// =========================================================
const COIN_BONUS_COST = 500;
let useCoinBonus = false;
let currentCoinMult = 1.0;

// 本家ツムツム風の倍率テーブル
const COIN_MULT_TABLE = [
  { mult: 1.1, weight: 300 },
  { mult: 1.3, weight: 300 },
  { mult: 1.5, weight: 200 },
  { mult: 2,   weight: 100 },
  { mult: 3,   weight: 50 },
  { mult: 5,   weight: 30 },
  { mult: 11,  weight: 15 },
  { mult: 51,  weight: 5 }
];

function rollCoinMultiplier() {
  const total = COIN_MULT_TABLE.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of COIN_MULT_TABLE) {
    r -= item.weight;
    if (r <= 0) return item.mult;
  }
  return 1.1;
}

// ホーム画面に「+Coin」ON/OFFボタンを追加
function ensureCoinBonusButton() {
  if (document.getElementById("btn-toggle-coin-bonus")) return;
  const anchor = document.getElementById("btn-open-event") || document.getElementById("btn-open-gacha");
  if (!anchor || !anchor.parentNode) return;

  const btn = document.createElement("button");
  btn.id = "btn-toggle-coin-bonus";
  btn.style.cssText =
    "display:block;margin:8px auto 0;padding:8px 18px;border-radius:20px;font-weight:900;font-size:13px;cursor:pointer;border:2px solid #ffd166;transition:all 0.15s;";
  btn.addEventListener("click", () => {
    useCoinBonus = !useCoinBonus;
    updateCoinBonusButton();
  });
  anchor.parentNode.insertBefore(btn, anchor.nextSibling);
  updateCoinBonusButton();
}

function updateCoinBonusButton() {
  const btn = document.getElementById("btn-toggle-coin-bonus");
  if (!btn) return;
  if (useCoinBonus) {
    btn.textContent = `🪙 +Coin アイテム：ON (${COIN_BONUS_COST}コイン)`;
    btn.style.background = "linear-gradient(135deg,#f77f00,#fcbf49)";
    btn.style.color = "#000";
    btn.style.boxShadow = "0 0 10px #ffd166";
  } else {
    btn.textContent = `🪙 +Coin アイテム：OFF (${COIN_BONUS_COST}コイン)`;
    btn.style.background = "#1e293b";
    btn.style.color = "#cbd5e1";
    btn.style.boxShadow = "none";
  }
}

// ゲーム開始時に500コイン消費＆倍率決定
const origStartCB = window.startGame;
if (typeof origStartCB === "function") {
  window.startGame = function () {
    currentCoinMult = 1.0;
    if (useCoinBonus) {
      if (saveData.coins >= COIN_BONUS_COST) {
        saveData.coins -= COIN_BONUS_COST;
        persistSave();
        currentCoinMult = rollCoinMultiplier();
      } else {
        useCoinBonus = false;
        updateCoinBonusButton();
        alert(`コインが足りないため、+CoinアイテムはOFFで開始します（必要：${COIN_BONUS_COST}コイン）`);
      }
    }
    return origStartCB.apply(this, arguments);
  };
}

// ゲーム終了時に倍率を適用
const origEndCB = window.endGame;
if (typeof origEndCB === "function") {
  window.endGame = function () {
    if (currentCoinMult > 1.0 && typeof earnedCoins !== "undefined" && earnedCoins > 0) {
      const baseCoins = earnedCoins;
      const finalCoins = Math.floor(baseCoins * currentCoinMult);
      const bonusDiff = finalCoins - baseCoins;
      // 差額を earnedCoins に上乗せ（origEndCB 側で saveData.coins に加算される）
      earnedCoins = finalCoins;

      setTimeout(() => {
        const msg =
          `🪙 +Coin ボーナス結果！\n\n` +
          `獲得コイン：${baseCoins.toLocaleString()}\n` +
          `倍率：× ${currentCoinMult} 倍！\n` +
          `ボーナス：+${bonusDiff.toLocaleString()}\n` +
          `━━━━━━━━━━━━━━\n` +
          `最終獲得：${finalCoins.toLocaleString()} コイン！`;
        alert(msg);
      }, 150);
    }
    const res = origEndCB.apply(this, arguments);
    currentCoinMult = 1.0;
    return res;
  };
}

// 画面切り替え時にボタンを更新
const origShowScreenCB = window.showScreen;
if (typeof origShowScreenCB === "function") {
  window.showScreen = function (name) {
    const res = origShowScreenCB.apply(this, arguments);
    if (name === "home") {
      ensureCoinBonusButton();
      updateCoinBonusButton();
    }
    return res;
  };
}

// 初回表示用
setTimeout(() => {
  ensureCoinBonusButton();
  updateCoinBonusButton();
}, 150);
