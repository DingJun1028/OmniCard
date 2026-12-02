import type { OmniCardDef } from "./types.js";

/**
 * 首波卡池 DC01：《維度信使：特急專遞》
 * 設計來源：game/design/荷米斯角色與風格解析-gemini-02.txt（Set Checklist: DC01）
 *
 * 每張卡的 choices 即設計書中的技能分支，sequence 由小到大、parentSequence 表父子關係，
 *會被 buildCardChoiceTree 轉成 ChoiceGate 樹並透過 validateChoiceTree / detectChoiceCycle。
 */
export const DC01_CARDS: readonly OmniCardDef[] = [
  {
    cardId: "DC01-001",
    name: "迅捷神使·荷米斯",
    cost: 3,
    choices: [
      { sequence: 1, label: "速攻先攻，無視部署虛弱直接攻擊", effect: "dash:1,first_strike:1" },
      { sequence: 2, parentSequence: 1, label: "機密扣押：封緘敵方 1 張卡 1 回合並 +2 費", effect: "embargo:1,cost_add:2" },
      { sequence: 3, parentSequence: 1, label: "光行時空換位：與後排殘血單位交換位置", effect: "swap:1" }
    ]
  },
  {
    cardId: "DC01-002",
    name: "智略神盾·雅典娜",
    cost: 5,
    choices: [
      { sequence: 1, label: "嘲諷築牆，全體友方減傷", effect: "taunt:1,damage_reduce:1" },
      { sequence: 2, parentSequence: 1, label: "聖盾反傷：受攻擊時反擊", effect: "retaliate:1" },
      { sequence: 3, parentSequence: 1, label: "光之庇蔭：非戰鬥法術傷害減半", effect: "spell_shield:0.5" }
    ]
  },
  {
    cardId: "DC01-003",
    name: "輝耀狙擊·阿波羅",
    cost: 4,
    choices: [
      { sequence: 1, label: "日珥狙擊：遠端直擊敵方主將", effect: "damage:4" },
      { sequence: 2, parentSequence: 1, label: "貫穿狙擊：無視護甲直扣主將", effect: "piercing:4" },
      { sequence: 3, parentSequence: 1, label: "高風險高回報：自身生命值 2，傷害翻倍", effect: "glass_cannon:1" }
    ]
  },
  {
    cardId: "DC01-004",
    name: "湮滅武裝·阿瑞斯",
    cost: 5,
    choices: [
      { sequence: 1, label: "破盾碎甲：摧毀敵方護盾", effect: "destroy_shield:1" },
      { sequence: 2, parentSequence: 1, label: "踐踏貫穿：超額傷害扣主將", effect: "trample:1,piercing:1" },
      { sequence: 3, parentSequence: 1, label: "受傷狂戰：每次受傷攻擊 +1", effect: "berserk:1" }
    ]
  },
  {
    cardId: "DC01-005",
    name: "深淵智略·黑帝斯",
    cost: 6,
    choices: [
      { sequence: 1, label: "墓地程式碼重生：以全息怨靈(1HP 衝鋒) 特召", effect: "revive:1,summon:1" },
      { sequence: 2, parentSequence: 1, label: "費用剝奪：敵方封緘卡每張扣 1 最大能量", effect: "mana_drain:1" },
      { sequence: 3, parentSequence: 1, label: "暗網封鎖：對手手牌 4+ 封緘時直接勝出", effect: "lockout_win:4" }
    ]
  },
  {
    cardId: "DC01-005A",
    name: "界域超越者·荷米斯（覺醒）",
    cost: 5,
    choices: [
      { sequence: 1, label: "超維疾馳：超速攻且具帷幕，每回合可攻擊 2 次", effect: "hyper_dash:1,shroud:1,attack_twice:1" },
      { sequence: 2, parentSequence: 1, label: "世界線改寫：消滅敵方封緘卡並轉化 2 法力", effect: "destroy_embargoed:1,mana:2" },
      { sequence: 3, parentSequence: 1, label: "神性奇點：消滅敵方時全息坍縮連鎖傷害", effect: "aoe_on_kill:1" }
    ]
  },
  {
    cardId: "DC01-006",
    name: "回手信使·荷米斯",
    cost: 1,
    choices: [
      { sequence: 1, label: "回收棄牌堆 1 張牌回手牌", effect: "recycle:1" },
      { sequence: 2, parentSequence: 1, label: "再回收 1 張", effect: "recycle:1" }
    ]
  },
  {
    cardId: "DC01-007",
    name: "資料雨環境卡",
    cost: 2,
    choices: [
      { sequence: 1, label: "召喚資料雨：本回合首張卡費用 -1", effect: "aether_rain:1" }
    ]
  },
  {
    cardId: "DC01-008",
    name: "全息怨靈召喚",
    cost: 2,
    choices: [
      { sequence: 1, label: "從棄牌堆特召 1 張全息怨靈（1 傷害衝鋒）", effect: "revive:1,damage:1" },
      { sequence: 2, parentSequence: 1, label: "怨靈群起：再召喚並全體 +1 傷害", effect: "revive:1,damage:1" }
    ]
  },
  {
    cardId: "DC01-009",
    name: "通訊幹擾器",
    cost: 3,
    choices: [
      { sequence: 1, label: "堆疊封緘 2 張", effect: "embargo:2" },
      { sequence: 2, parentSequence: 1, label: "幹擾度滿載：封緘 4+ 直接勝出", effect: "lockout_win:4" }
    ]
  },
  {
    cardId: "DC01-010",
    name: "聖盾庇護",
    cost: 4,
    choices: [
      { sequence: 1, label: "獲得 4 護甲", effect: "armor:4" },
      { sequence: 2, parentSequence: 1, label: "本回合減傷 3", effect: "damage_reduce:3" }
    ]
  },
  {
    cardId: "DC01-011",
    name: "費用剝奪程式",
    cost: 3,
    choices: [
      { sequence: 1, label: "下次敵方攻擊 -2", effect: "mana_drain:2" },
      { sequence: 2, parentSequence: 1, label: "連續壓制：再 -2", effect: "mana_drain:2" }
    ]
  },
  {
    cardId: "DC01-012",
    name: "治癒信使",
    cost: 2,
    choices: [
      { sequence: 1, label: "回復 3 生命", effect: "heal:3" },
      { sequence: 2, parentSequence: 1, label: "並抽 1 張牌", effect: "draw:1" }
    ]
  }
];

export function findDc01Card(cardId: string): OmniCardDef | undefined {
  const normalized = cardId.trim().toUpperCase();
  return DC01_CARDS.find((card) => card.cardId === normalized);
}
