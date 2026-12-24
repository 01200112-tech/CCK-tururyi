// =========================================================
// ガチャBOX設定ファイル（ラインナップ・確率・バナー・スキルMAX自動除外）
// ・新ツムを追加/変更するときは、ここの GACHA_BOXES を書き換えるだけでOK
// ・スキルMAX（Lv6）になったツムは自動で排出対象から除外され、残りで確率を再計算
// =========================================================
const GACHA_BOXES = {
  premium: {
    id: "premium",
    title: "🎁 プレミアムBOX（全21体）",
    cost: 3000,
    bannerHtml: `
      <div style="font-weight:900;font-size:15px;color:#ffd166;">🎁 プレミアムBOX（全21体）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">
        新ツム：<b>🧑‍🔧アイアンマン(変身)</b>(5%) / <b>⏳オリーハン＆⚔️ブレード・ゼロ</b>(5%)<br>
        常駐19体 ／ ※スキルMAXは自動除外
      </div>
    `,
    items: [
      { id: "ironman_transform", weight: 5 },
      { id: "pair_orihan_blade", weight: 5 },
      { id: "stitch", weight: 5 },
      { id: "mike", weight: 5 },
      { id: "woody", weight: 5 },
      { id: "buzz", weight: 5 },
      { id: "ariel", weight: 5 },
      { id: "belle", weight: 5 },
      { id: "beast", weight: 5 },
      { id: "elsa", weight: 5 },
      { id: "peter_pan", weight: 5 },
      { id: "tinkerbell", weight: 5 },
      { id: "pluto", weight: 5 },
      { id: "goofy", weight: 5 },
      { id: "donald", weight: 5 },
      { id: "mickey", weight: 5 },
      { id: "minnie", weight: 5 },
      { id: "simba", weight: 5 },
      { id: "jasmine", weight: 5 },
      { id: "rapunzel", weight: 5 },
      { id: "sulley", weight: 5 }
    ]
  },

  xmas: {
    id: "xmas",
    title: "🎄 12月末 セレクトBOX（全10種）",
    cost: 3000,
    bannerHtml: `
      <div style="font-weight:900;font-size:15px;color:#ffd166;">🎄 12月末 セレクトBOX（全10種）</div>
      <div style="font-size:11px;margin-top:4px;line-height:1.4;">
        ★目玉：<b>アンデスタンミク</b><br>
        マレウス / チェルナボーグ / 邪悪な妖精マレ ほか ／ ※スキルMAX自動除外
      </div>
    `,
    items: [
      { id: "understand_miku", weight: 5 },
      { id: "malleus_draconia", weight: 10 },
      { id: "chernabog", weight: 10 },
      { id: "jaku_maleficent", weight: 10 },
      { id: "beast", weight: 10 },
      { id: "elsa", weight: 10 },
      { id: "simba", weight: 10 },
      { id: "jasmine", weight: 10 },
      { id: "rapunzel", weight: 10 },
      { id: "sulley", weight: 10 }
    ]
  }
};

// スキルMAX（Lv6）を除外した現在の抽選可能リストを取得
function getAvailableBoxItems(boxId) {
  const box = GACHA_BOXES[boxId] || GACHA_BOXES.premium;
  if (!box) return [];
  return box.items.filter((entry) => {
    const copies = (typeof saveData !== "undefined" && saveData.copies) ? (saveData.copies[entry.id] || 0) : 0;
    const info = typeof calcSkillInfo === "function" ? calcSkillInfo(copies) : { lv: 0 };
    return info.lv < 6; // Lv6（スキルMAX）はBOXから除外！
  });
}

// スキルMAX除外＆確率再計算して1体抽選する関数
// 戻り値：当選した TSUM_CHARACTERS のオブジェクト（全員MAXなら null）
function drawFromGachaBox(boxId) {
  const available = getAvailableBoxItems(boxId);
  if (available.length === 0) return null;

  const totalWeight = available.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  let pickedId = available[available.length - 1].id;

  for (const item of available) {
    r -= item.weight;
    if (r <= 0) {
      pickedId = item.id;
      break;
    }
  }
  return TSUM_CHARACTERS.find((c) => c.id === pickedId) || null;
}

// バナー表示（setInterval不要！切り替わったときだけ更新）
function renderGachaBoxBanner(boxId) {
  const box = GACHA_BOXES[boxId] || GACHA_BOXES.premium;
  const banner = document.getElementById("xmas-gacha-banner");
  if (!banner || !box) return;
  const available = getAvailableBoxItems(box.id);
  const remainText = available.length === 0
    ? `<div style="color:#80ed99;font-weight:900;margin-top:4px;">🎉 このBOXはコンプリート済みです！</div>`
    : `<div style="font-size:10px;opacity:0.85;margin-top:3px;">残り排出対象：${available.length} / ${box.items.length}体</div>`;
  banner.innerHTML = box.bannerHtml + remainText;
}
