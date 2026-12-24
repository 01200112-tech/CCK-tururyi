// =========================================================
// ツム（キャラクター）データ一覧
// ・初期マイツム：闇夜の魔神チェルナボーグ
// ・プレミアムBOX：全20体（当たり枠5%：オリーハン＆ブレード・ゼロ ＋ 常駐19体 各5%）
// ・過去ツム（ジャック＆サリー / 少年探偵団セット / マレウス / ミク）：ガチャ排出終了（所持データは維持）
// =========================================================
const TSUM_CHARACTERS = [
  // --- 初期マイツム ---
  {
    id: "chernabog",
    name: "闇夜の魔神チェルナボーグ",
    emoji: "😈",
    color: "#2b1055",
    borderColor: "#b5179e",
    rarity: "SSR",
    box: "none",
    gachaWeight: 0,
    skillName: "少しの間2種類だけになるよ！",
    skillType: "chernabog",
    skillCharge: 20,
    baseScore: 150
  },

  // --- 排出終了（所持データは維持） ---
  {
    id: "jack_sally",
    name: "ジャック＆サリー",
    emoji: "💀",
    subEmoji: "👗",
    color: "#1a1a2e",
    borderColor: "#e94560",
    rarity: "PAIR",
    isPair: true,
    box: "none",
    gachaWeight: 0,
    skillName: "ジャック:ランダム消去 / サリー:離れてもつながり周囲消去",
    skillType: "jack_sally",
    skillCharge: 14,
    subSkillCharge: 14,
    baseScore: 160
  },
  {
    id: "detective_boys",
    name: "少年探偵団セット",
    emoji: "🕵️",
    subEmoji: "⚽",
    color: "#003049",
    borderColor: "#ffd166",
    rarity: "SET",
    isSet: true,
    box: "none",
    gachaWeight: 0,
    skillName: "コンボ中にスキルを使うたび4人を抽選！全員揃うと灰原が全消去",
    skillType: "detective_boys",
    skillCharge: 30,
    baseScore: 170
  },
  {
    id: "malleus_draconia",
    name: "マレウス・ドラゴニア",
    emoji: "🐉",
    color: "#0b132b",
    borderColor: "#2ec4b6",
    rarity: "SSR",
    box: "none",
    gachaWeight: 0,
    skillName: "少しの間つなげたツムのまわりも消すよ！",
    skillType: "maleficent",
    skillCharge: 19,
    baseScore: 170
  },
  {
    id: "understand_miku",
    name: "アンデスタンミク",
    emoji: "🎤",
    color: "#0d9488",
    borderColor: "#f472b6",
    rarity: "SSR",
    box: "none",
    gachaWeight: 0,
    skillName: "マレ系＋消去数でゲージ蓄積！終了後に100以上で中央特大消去（補正大きめ）",
    skillType: "understand_miku",
    skillCharge: 20,
    baseScore: 175
  },

  // --- プレミアムBOX（全20体）：当たり枠1体（5%） ---
  {
    id: "pair_orihan_blade",
    name: "オリーハン＆ブレード・ゼロ",
    emoji: "⏳",
    subEmoji: "⚔️",
    color: "#0f172a",
    borderColor: "#06b6d4",
    rarity: "PAIR",
    isCustomPair: true,
    box: "premium",
    gachaWeight: 5,
    skillName: "オリーハン:効果中サブツム1体減＋マイツムが特殊小ボム化(ゲージ蓄積不可) / ブレード:X字斬撃(重ねがけで範囲拡大＆小ボム全消去＋特大プラス補正)",
    skillType: "pair_orihan_blade",
    skillCharge: 14,
    subSkillCharge: 14,
    baseScore: 180
  },

  // --- プレミアムBOX（全20体）：常駐19体（各5% / 合計95%） ---
  { id: "stitch", name: "スティッチ", emoji: "👽", color: "#0096c7", borderColor: "#023e8a", rarity: "R", box: "premium", gachaWeight: 5, skillName: "縦ライン状にツムを消すよ！", skillType: "vertical", skillCharge: 14, baseScore: 115 },
  { id: "mike", name: "マイク", emoji: "🟢", color: "#80ed99", borderColor: "#38a3a5", rarity: "R", box: "premium", gachaWeight: 5, skillName: "縦ライン状にツムを消すよ！", skillType: "vertical", skillCharge: 15, baseScore: 115 },
  { id: "woody", name: "ウッディ", emoji: "🤠", color: "#ffd166", borderColor: "#b5651d", rarity: "R", box: "premium", gachaWeight: 5, skillName: "画面中央のツムをまとめて消すよ！", skillType: "center", skillCharge: 16, baseScore: 115 },
  { id: "buzz", name: "バズ・ライトイヤー", emoji: "🚀", color: "#e9ecef", borderColor: "#7209b7", rarity: "R", box: "premium", gachaWeight: 5, skillName: "十字状にツムを消すよ！", skillType: "cross", skillCharge: 14, baseScore: 115 },
  { id: "ariel", name: "アリエル", emoji: "🧜‍♀️", color: "#ff758f", borderColor: "#2ec4b6", rarity: "R", box: "premium", gachaWeight: 5, skillName: "サークル状にツムを消すよ！", skillType: "center", skillCharge: 14, baseScore: 120 },
  { id: "belle", name: "ベル", emoji: "🌹", color: "#ffe66d", borderColor: "#f77f00", rarity: "R", box: "premium", gachaWeight: 5, skillName: "ハート状にツムを消すよ！", skillType: "center", skillCharge: 15, baseScore: 120 },
  { id: "beast", name: "野獣", emoji: "🦁", color: "#9c6644", borderColor: "#ffb703", rarity: "SR", box: "premium", gachaWeight: 5, skillName: "斜めライン状にツムを消すよ！", skillType: "diagonal", skillCharge: 22, baseScore: 135 },
  { id: "elsa", name: "エルサ", emoji: "🧊", color: "#caf0f8", borderColor: "#00b4d8", rarity: "SR", box: "premium", gachaWeight: 5, skillName: "下部のツムを凍らせて消すよ！", skillType: "bottom", skillCharge: 13, baseScore: 125 },
  { id: "peter_pan", name: "ピーター・パン", emoji: "🍃", color: "#70e000", borderColor: "#008000", rarity: "R", box: "premium", gachaWeight: 5, skillName: "縦ライン状にツムを消すよ！", skillType: "vertical", skillCharge: 14, baseScore: 120 },
  { id: "tinkerbell", name: "ティンカー・ベル", emoji: "🧚", color: "#c7f9cc", borderColor: "#57cc99", rarity: "R", box: "premium", gachaWeight: 5, skillName: "横ライン状にツムを消すよ！", skillType: "horizontal", skillCharge: 14, baseScore: 115 },
  { id: "pluto", name: "プルート", emoji: "🐶", color: "#f4a261", borderColor: "#2a9d8f", rarity: "N", box: "premium", gachaWeight: 5, skillName: "横ライン状にツムを消すよ！", skillType: "horizontal", skillCharge: 12, baseScore: 100 },
  { id: "goofy", name: "グーフィー", emoji: "🐕", color: "#457b9d", borderColor: "#2a9d8f", rarity: "N", box: "premium", gachaWeight: 5, skillName: "ランダムでツムを消すよ！", skillType: "random", skillCharge: 12, baseScore: 100 },
  { id: "donald", name: "ドナルド", emoji: "🦆", color: "#ffffff", borderColor: "#1d3557", rarity: "N", box: "premium", gachaWeight: 5, skillName: "ランダムで数個ツムを消すよ！", skillType: "random", skillCharge: 12, baseScore: 100 },
  { id: "mickey", name: "ミッキー", emoji: "🐭", color: "#333333", borderColor: "#e63946", rarity: "N", box: "premium", gachaWeight: 5, skillName: "画面中央のツムをまとめて消すよ！", skillType: "center", skillCharge: 14, baseScore: 100 },
  { id: "minnie", name: "ミニー", emoji: "🎀", color: "#ffccd5", borderColor: "#d62828", rarity: "N", box: "premium", gachaWeight: 5, skillName: "横ライン状にツムを消すよ！", skillType: "horizontal", skillCharge: 12, baseScore: 100 },
  { id: "simba", name: "シンバ", emoji: "👑", color: "#f77f00", borderColor: "#fcbf49", rarity: "R", box: "premium", gachaWeight: 5, skillName: "画面中央のツムをまとめて消すよ！", skillType: "center", skillCharge: 14, baseScore: 115 },
  { id: "jasmine", name: "ジャスミン", emoji: "💎", color: "#2ec4b6", borderColor: "#0077b6", rarity: "R", box: "premium", gachaWeight: 5, skillName: "横ライン状にツムを消すよ！", skillType: "horizontal", skillCharge: 13, baseScore: 120 },
  { id: "rapunzel", name: "ラプンツェル", emoji: "🌼", color: "#e0aaff", borderColor: "#7209b7", rarity: "R", box: "premium", gachaWeight: 5, skillName: "ランダムでツムを消すよ！", skillType: "random", skillCharge: 14, baseScore: 120 },
  { id: "sulley", name: "サリー(モンスターズ)", emoji: "💙", color: "#48cae4", borderColor: "#7209b7", rarity: "R", box: "premium", gachaWeight: 5, skillName: "縦ライン状にツムを消すよ！", skillType: "vertical", skillCharge: 15, baseScore: 120 },

  // --- クリスマスセレボ用 ---
  { id: "gaston", name: "ガストン", emoji: "💪", color: "#d62828", borderColor: "#ffb703", rarity: "SSR", box: "xmas", gachaWeight: 6, skillName: "少しの間マイツムだけが出るよ！", skillType: "gaston", skillCharge: 20, baseScore: 140 },
  { id: "namine", name: "ナミネ", emoji: "🌸", color: "#fefae0", borderColor: "#f28482", rarity: "SSR", box: "xmas", gachaWeight: 6, skillName: "一緒に消せるツムが出て周囲を消すよ！", skillType: "namine", skillCharge: 14, baseScore: 145 },
  { id: "cabbage_mickey", name: "キャベツミッキー", emoji: "🥬", color: "#52b788", borderColor: "#1b4332", rarity: "SSR", box: "xmas", gachaWeight: 6, skillName: "キャベツを発生させてまとめて消すよ！", skillType: "cabbage", skillCharge: 14, baseScore: 140 },
  { id: "jaku_maleficent", name: "邪悪な妖精マレフィセント", emoji: "🖤", color: "#1d3557", borderColor: "#9d4edd", rarity: "SSR", box: "xmas", gachaWeight: 6, skillName: "つなげたツムのまわりも消すよ！", skillType: "maleficent", skillCharge: 21, baseScore: 150 },
  { id: "santa_jack", name: "サンタジャック", emoji: "🎅", color: "#e63946", borderColor: "#f1faee", rarity: "SR", box: "xmas", gachaWeight: 8, skillName: "少しの間タップだけで消えるよ！", skillType: "santa_jack", skillCharge: 12, baseScore: 125 },
  { id: "surprise_elsa", name: "サプライズエルサ", emoji: "❄️", color: "#90e0ef", borderColor: "#0077b6", rarity: "SR", box: "xmas", gachaWeight: 8, skillName: "雪だるまを出して周囲を消すよ！", skillType: "snowman", skillCharge: 13, baseScore: 130 }
];

const JACK_TSUM = { id: "jack_single", name: "ジャック", customDraw: "jack", color: "#f8f9fa", borderColor: "#212529", rarity: "PAIR" };
const SALLY_TSUM = { id: "sally_single", name: "サリー", customDraw: "sally", color: "#8ecae6", borderColor: "#c1121f", rarity: "PAIR" };
const ORIHAN_TSUM = { id: "orihan_single", name: "オリーハン", emoji: "⏳", color: "#1e1b4b", borderColor: "#facc15", rarity: "PAIR" };
const BLADE_TSUM = { id: "blade_single", name: "ブレード・ゼロ", emoji: "⚔️", color: "#0f172a", borderColor: "#06b6d4", rarity: "PAIR" };
const SPIRIT_CHAR = { id: "spirit", name: "悪霊", emoji: "👻", color: "#e0f2fe", borderColor: "#38bdf8", rarity: "SPECIAL" };
const SORA_CHAR = { id: "sora", name: "ソラ", emoji: "🗝️", color: "#ffe66d", borderColor: "#3a86ff", rarity: "SPECIAL" };

const SKILL_TOTAL_REQ = [0, 1, 2, 4, 8, 16, 32];

function calcSkillInfo(totalCopies) {
  if (!totalCopies || totalCopies <= 0) return { lv: 0, pct: 0, nextNeed: 1 };
  let lv = 1;
  for (let i = 1; i <= 6; i++) {
    if (totalCopies >= SKILL_TOTAL_REQ[i]) lv = i;
  }
  if (lv >= 6) return { lv: 6, pct: 100, nextNeed: 0 };
  const curBase = SKILL_TOTAL_REQ[lv];
  const nextBase = SKILL_TOTAL_REQ[lv + 1];
  const pct = Math.floor(((totalCopies - curBase) / (nextBase - curBase)) * 100);
  return { lv, pct, nextNeed: nextBase - totalCopies };
}
