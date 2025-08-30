// パッシブスキルデータ定義
// モンスターが持つパッシブスキルの効果

export default [
  {
    id: "slime_resilience",
    name: "スライムの回復力",
    effect: {
      type: "healing_bonus",
      value: 20
    },
    description: "HP回復量が20%アップする"
  },
  {
    id: "goblin_cunning", 
    name: "ゴブリンの狡猾",
    effect: {
      type: "draw_bonus",
      chance: 20
    },
    description: "カードドロー時に20%の確率で追加カードを1枚引く"
  },
  {
    id: "orc_strength",
    name: "オークの剛力", 
    effect: {
      type: "damage_bonus",
      value: 15
    },
    description: "攻撃ダメージが15%アップする"
  },
  {
    id: "skeleton_bone_shield",
    name: "骨の盾",
    effect: {
      type: "damage_reduction", 
      value: 10
    },
    description: "受けるダメージを10%軽減する"
  },
  {
    id: "phoenix_rebirth",
    name: "不死鳥の再生",
    effect: {
      type: "conditional_card_generation",
      condition: "hp_below_50",
      card_type: "fire",
      value: 1
    },
    description: "HP50%以下の時、炎属性カードを生成する"
  },
  {
    id: "dragon_majesty",
    name: "竜の威厳",
    effect: {
      type: "combat_start_energy",
      value: 2
    },
    description: "戦闘開始時にエナジーを2ポイント獲得する"
  }
]