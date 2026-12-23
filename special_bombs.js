// =========================================================
// 本家ツムツム再現：特殊ボムシステム（完全版）
// ・通常ボム（7チェーン〜）
// ・タイムボム（9〜12チェーンでキッチリ20% / 8チェーンは5%）：制限時間+2秒
// ・スターボム（11〜18チェーンで20%）：Exp+10（ボーナススコアも付与）
// ・コインボム（12〜20チェーンで20%）：獲得コイン+10枚ボーナス
// ・スコアボム（15〜20チェーンで25% / 21チェーン以上は確定）：消去スコア2倍
// =========================================================

// 本家仕様のボム種類抽選（9〜12チェーンのタイムボムをキッチリ20%に調整）
function rollSpecialBombType(chainCount) {
  // 21チェーン以上：スコアボム確定
  if (chainCount >= 21) return "score";

  const r = Math.random() * 100; // 0〜100の乱数（%計算）

  // 9〜12チェーン：タイムボムがキッチリ20%！
  if (chainCount >= 9 && chainCount <= 12) {
    if (r < 20) return "time";                         // 20% タイムボム
    if (chainCount >= 11 && r < 40) return "star";     // 11〜12チェーンは20% スターボム
    if (chainCount === 12 && r < 60) return "coin";    // 12チェーンは20% コインボム
    return "normal";                                   // 残りは通常ボム
  }

  // 8チェーン：タイムボム低確率（5%）
  if (chainCount === 8) {
    return r < 5 ? "time" : "normal";
  }

  // 13〜14チェーン：スター・コイン
  if (chainCount >= 13 && chainCount <= 14) {
    if (r < 20) return "star";                         // 20% スターボム
    if (r < 40) return "coin";                         // 20% コインボム
    return "normal";
  }

  // 15〜20チェーン：スコア・コイン・スター
  if (chainCount >= 15 && chainCount <= 20) {
    if (r < 25) return "score";                        // 25% スコアボム
    if (r < 45) return "coin";                         // 20% コインボム
    if (chainCount <= 18 && r < 65) return "star";     // 15〜18チェーンは20% スターボム
    return "normal";
  }

  // 7チェーン
  return "normal";
}

const BOMB_META = {
  normal: { label: "", color: "#ffffff", ring: "#e2e8f0", emoji: "💣" },
  score:  { label: "★", color: "#fde047", ring: "#f59e0b", emoji: "⭐" },
  coin:   { label: "C", color: "#fbbf24", ring: "#b45309", emoji: "🪙" },
  time:   { label: "T", color: "#38bdf8", ring: "#0284c7", emoji: "⏰" },
  star:   { label: "E", color: "#f472b6", ring: "#db2777", emoji: "🌟" }
};

// ボム生成フック：7チェーン以上のときに特殊ボムの種類を割り当てる
const origSpawnBombSB = window.spawnBomb;
if (typeof origSpawnBombSB === "function") {
  window.spawnBomb = function (x, y, chainCount = 7) {
    const res = origSpawnBombSB.apply(this, arguments);
    if (typeof tsums !== "undefined" && tsums.length > 0) {
      for (let i = tsums.length - 1; i >= 0; i--) {
        const b = tsums[i];
        if (b && b.tsumData && b.tsumData.isBomb && !b.tsumData.bombType) {
          b.tsumData.bombType = rollSpecialBombType(chainCount);
          break;
        }
      }
    }
    return res;
  };
}

// ボム爆発フック：特殊ボムごとの効果を発動！
const origPopBombSB = window.popBomb;
if (typeof origPopBombSB === "function") {
  window.popBomb = function (bombBody) {
    if (!bombBody || !bombBody.tsumData || !bombBody.tsumData.isBomb) {
      return origPopBombSB.apply(this, arguments);
    }

    const bType = bombBody.tsumData.bombType || "normal";
    const bx = bombBody.position.x;
    const by = bombBody.position.y;
    const meta = BOMB_META[bType] || BOMB_META.normal;

    const beforeScore = typeof score !== "undefined" ? score : 0;
    const res = origPopBombSB.apply(this, arguments);

    if (bType === "score") {
      const gained = Math.max(0, (typeof score !== "undefined" ? score : 0) - beforeScore);
      const bonus = gained > 0 ? gained : 1500;
      if (typeof score !== "undefined") score += bonus;
      spawnRingEffect(bx, by, 130, meta.color);
      spawnTextEffect(bx, by - 10, `⭐ SCORE ×2 (+${bonus.toLocaleString()})`, meta.color);
    } else if (bType === "coin") {
      if (typeof earnedCoins !== "undefined") earnedCoins += 10;
      spawnRingEffect(bx, by, 130, meta.color);
      spawnTextEffect(bx, by - 10, "🪙 +10 COIN!", meta.color);
    } else if (bType === "time") {
      if (typeof timeLeft !== "undefined") timeLeft += 2;
      spawnRingEffect(bx, by, 130, meta.color);
      spawnTextEffect(bx, by - 10, "⏰ +2s!", meta.color);
    } else if (bType === "star") {
      if (typeof score !== "undefined") score += 1000;
      spawnRingEffect(bx, by, 130, meta.color);
      spawnTextEffect(bx, by - 10, "🌟 +10 Exp!", meta.color);
    }

    if (typeof updateGameHUD === "function") updateGameHUD();
    return res;
  };
}

// 描画フック：特殊ボムの上にマークと光のリングを重ねて表示
const origRenderSB = window.render;
if (typeof origRenderSB === "function") {
  window.render = function () {
    const res = origRenderSB.apply(this, arguments);
    if (typeof gameRunning !== "undefined" && !gameRunning) return res;
    if (typeof tsums === "undefined" || typeof ctx === "undefined") return res;

    tsums.forEach((b) => {
      if (!b || !b.tsumData || !b.tsumData.isBomb) return;
      const bType = b.tsumData.bombType;
      if (!bType || bType === "normal") return;
      const meta = BOMB_META[bType];
      if (!meta) return;

      const x = b.position.x;
      const y = b.position.y;
      const r = b.tsumData.radius || 22;

      ctx.save();
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 4;
      ctx.shadowColor = meta.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, r + 1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.font = `bold ${Math.floor(r * 0.95)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(meta.emoji, x, y + 1);
      ctx.restore();
    });

    return res;
  };
}
