// モンスターデータ
// 各モンスターは1種類につき1体のみ所持可能
// cardPack: そのモンスターが持つ5枚のカードのID配列
// passiveSkill: パッシブスキル（現在はモック用に空文字）

export default [
  {
    id: 1,
    name: 'Slime',
    hp: 100,
    icon: 'monster_slime',
    description: 'A basic gelatinous creature',
    cardPack: [1, 2, 3, 4, 5], // スライム専用カードパック
    passiveSkill: 'slime_resilience', // HP回復量+20%
    rarity: 'common'
  },
  {
    id: 2,
    name: 'Goblin',
    hp: 120,
    icon: 'monster_goblin',
    description: 'A cunning small humanoid',
    cardPack: [6, 7, 8, 9, 10], // ゴブリン専用カードパック
    passiveSkill: 'goblin_cunning', // カードドロー時に追加で1枚引く確率20%
    rarity: 'common'
  },
  {
    id: 3,
    name: 'Orc',
    hp: 200,
    icon: 'monster_orc',
    description: 'A powerful warrior creature',
    cardPack: [11, 12, 13, 14, 15], // オーク専用カードパック
    passiveSkill: 'orc_strength', // 攻撃ダメージ+15%
    rarity: 'rare'
  },
  {
    id: 4,
    name: 'Skeleton',
    hp: 90,
    icon: 'monster_skeleton',
    description: 'An undead bone warrior',
    cardPack: [16, 17, 18, 19, 20], // スケルトン専用カードパック
    passiveSkill: 'skeleton_bone_shield', // 受けるダメージ-10%
    rarity: 'common'
  },
  {
    id: 5,
    name: 'Phoenix',
    hp: 300,
    icon: 'monster_phoenix',
    description: 'A legendary fire bird',
    cardPack: [21, 22, 23, 24, 25], // フェニックス専用カードパック
    passiveSkill: 'phoenix_rebirth', // HP50%以下で炎属性カード生成
    rarity: 'legendary'
  },
  {
    id: 6,
    name: 'Dragon',
    hp: 500,
    icon: 'monster_dragon',
    description: 'A mighty ancient dragon',
    cardPack: [26, 27, 28, 29, 30], // ドラゴン専用カードパック
    passiveSkill: 'dragon_majesty', // 戦闘開始時エナジー+2
    rarity: 'legendary'
  }
]