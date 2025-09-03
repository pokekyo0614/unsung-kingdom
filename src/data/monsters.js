// モンスターデータ
// 各モンスターは1種類につき1体のみ所持可能
// cardPack: そのモンスターが持つ5枚のカードのID配列
// passiveSkill: パッシブスキル（現在はモック用に空文字）
// element: モンスターの属性

import { ELEMENTS } from './elements'

// レベル別カードパック取得関数
export function getMonsterCardPack(monsterId, level) {
  // スライム(ID: 1)のレベル別カードパック
  if (monsterId === 1) {
    if (level >= 10) {
      // レベル10: 全カード最終進化
      return [60, 60, 61, 62, 58] // 超粘液×2、アシッドボム、メルトダウン、弱者の一撃
    } else if (level >= 9) {
      // レベル9: 弱酸→濃硫酸、強酸→溶解液、たいあたり→弱者の一撃
      return [59, 59, 61, 62, 58] // ねばねば×2、アシッドボム、メルトダウン、弱者の一撃
    } else if (level >= 6) {
      // レベル6: ぬめぬめ→ねばねば
      return [59, 59, 2, 3, 4] // ねばねば×2、弱酸、強酸、たいあたり
    } else {
      // レベル1-5: 基本カード
      return [1, 1, 2, 3, 4] // ぬめぬめ×2、弱酸、強酸、たいあたり
    }
  }
  
  // ビリケツ(ID: 7)のレベル別カードパック
  if (monsterId === 7) {
    if (level >= 10) {
      // レベル10: 全カード最終進化
      return [53, 53, 54, 55, 56] // チェインライトニング×2、サンダーストーム、ボルトストライク、ライトニングフィールド
    } else if (level >= 9) {
      // レベル9: サンダー→ライトニング、バチバチ→エレクトリック
      return [50, 50, 51, 52, 56] // スパーク×2、ライトニング、エレクトリック、ライトニングフィールド
    } else if (level >= 6) {
      // レベル6: ビリビリ→スパーク
      return [50, 50, 47, 48, 49] // スパーク×2、サンダー、バチバチ、サンダーブレス
    } else {
      // レベル1-5: 基本カード
      return [46, 46, 47, 48, 49] // ビリビリ×2、サンダー、バチバチ、サンダーブレス
    }
  }
  
  // ちびドワーフ(ID: 8)のレベル別カードパック
  if (monsterId === 8) {
    if (level >= 10) {
      // レベル10: 全カード最終進化
      return [71, 71, 72, 69, 70] // ルーンアックス×2、ポイズンブリンガー、名工の一振り、ドワーフの大斧
    } else if (level >= 9) {
      // レベル9: 毒斧→ベノムアックス、刀鍛冶→名工の一振り、身の丈に合わない大斧→ドワーフの大斧
      return [67, 67, 68, 69, 70] // ドワーフアックス×2、ベノムアックス、名工の一振り、ドワーフの大斧
    } else if (level >= 6) {
      // レベル6: 手斧→ドワーフアックス
      return [67, 67, 64, 65, 66] // ドワーフアックス×2、毒斧、刀鍛冶、身の丈に合わない大斧
    } else {
      // レベル1-5: 基本カード
      return [63, 63, 64, 65, 66] // 手斧×2、毒斧、刀鍛冶、身の丈に合わない大斧
    }
  }
  
  // 他のモンスターは従来通り固定カードパック
  const monster = monstersData.find(m => m.id === monsterId)
  return monster ? monster.cardPack : []
}

// レベル別ステータス取得関数
export function getMonsterStats(monsterId, level) {
  // スライム(ID: 1)のレベル別ステータス
  if (monsterId === 1) {
    const hpByLevel = {
      1: 60, 2: 70, 3: 80, 4: 90, 5: 100,
      6: 110, 7: 120, 8: 130, 9: 140, 10: 150
    }
    
    return {
      hp: hpByLevel[level] || 60,
      passiveSkill: '' // 将来実装予定
    }
  }
  
  // ビリケツ(ID: 7)のレベル別ステータス
  if (monsterId === 7) {
    const hpByLevel = {
      1: 60, 2: 70, 3: 80, 4: 90, 5: 100,
      6: 110, 7: 120, 8: 130, 9: 140, 10: 150
    }
    
    // レベル別パッシブスキル説明
    const passiveSkillsByLevel = {
      1: 'ボスフロアでカード威力+10',
      2: 'ボスフロアでカード威力+12',
      3: 'ボスフロアでカード威力+15',
      4: 'ボスフロアでカード威力+15、ターン開始時エナジー+1',
      5: 'ボスフロアでカード威力+18、ターン開始時エナジー+1',
      6: 'ボスフロアでカード威力+20、ターン開始時エナジー+1',
      7: 'ボスフロアでカード威力+20、ターン開始時エナジー+1、カードプレイ時カードドロー',
      8: 'ボスフロアでカード威力+25、ターン開始時エナジー+1、カードプレイ時カードドロー',
      9: 'ボスフロアでカード威力+25、ターン開始時エナジー+1、カードプレイ時カードドロー',
      10: '【覚醒】ボスフロアでカード威力+30、ターン開始時エナジー+2、カードプレイ時カードドロー'
    }
    
    return {
      hp: hpByLevel[level] || 60,
      passiveSkill: passiveSkillsByLevel[level] || passiveSkillsByLevel[1]
    }
  }
  
  // ちびドワーフ(ID: 8)のレベル別ステータス
  if (monsterId === 8) {
    const hpByLevel = {
      1: 60, 2: 70, 3: 80, 4: 90, 5: 100,
      6: 110, 7: 120, 8: 130, 9: 140, 10: 150
    }
    
    // レベル別パッシブスキル説明
    const passiveSkillsByLevel = {
      1: '自分のカードの威力が1.1倍になる。',
      2: '自分のカードの威力が1.1倍になる。',
      3: '自分のカードの威力が1.15倍になる。',
      4: '自分のカードの威力が1.15倍になる。毒マーカーのある敵に与えるダメージが+5される。',
      5: '自分のカードの威力が1.2倍になる。毒マーカーのある敵に与えるダメージが+7される。',
      6: '自分のカードの威力が1.2倍になる。毒マーカーのある敵に与えるダメージが+7される。',
      7: '自分のカードの威力が1.2倍になる。毒マーカーのある敵に与えるダメージが+7される。カードを3枚プレイするたび、手札のランダムなカード1枚の威力を+5する。',
      8: '自分のカードの威力が1.25倍になる。毒マーカーのある敵に与えるダメージが+10される。カードを3枚プレイするたび、手札のランダムなカード1枚の威力を+5する。',
      9: '自分のカードの威力が1.25倍になる。毒マーカーのある敵に与えるダメージが+10される。カードを3枚プレイするたび、手札のランダムなカード1枚の威力を+5する。',
      10: '【覚醒】自分のカードの威力が1.5倍になる。毒マーカーのある敵に攻撃した時、追加で10ダメージを与える。カードを2枚プレイするたび、手札にある全てのカードの威力を、そのバトル中永続で+5する。'
    }
    
    return {
      hp: hpByLevel[level] || 60,
      passiveSkill: passiveSkillsByLevel[level] || passiveSkillsByLevel[1]
    }
  }
  
  // 他のモンスターは従来通り
  const monster = monstersData.find(m => m.id === monsterId)
  return monster ? { hp: monster.hp, passiveSkill: monster.passiveSkill } : null
}

const monstersData = [
  {
    id: 1,
    name: 'スライム',
    level: 1, // デフォルトレベル
    hp: 60,
    icon: 'monster_slime',
    description: '敵から受けるダメージを軽減し、粘り強く戦う防御のスペシャリスト',
    cardPack: [1, 1, 2, 3, 4], // スライム専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'common',
    element: ELEMENTS.WATER
  },
  {
    id: 2,
    name: 'Goblin',
    level: 1, // デフォルトレベル
    hp: 120,
    icon: 'monster_goblin',
    description: 'A cunning small humanoid',
    cardPack: [6, 7, 8, 9, 10], // ゴブリン専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'common',
    element: ELEMENTS.WOOD
  },
  {
    id: 3,
    name: 'Orc',
    level: 1, // デフォルトレベル
    hp: 200,
    icon: 'monster_orc',
    description: 'A powerful warrior creature',
    cardPack: [11, 12, 13, 14, 15], // オーク専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'rare',
    element: ELEMENTS.FIRE
  },
  {
    id: 4,
    name: 'Skeleton',
    level: 1, // デフォルトレベル
    hp: 90,
    icon: 'monster_skeleton',
    description: 'An undead bone warrior',
    cardPack: [16, 17, 18, 19, 20], // スケルトン専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'common',
    element: ELEMENTS.DARK
  },
  {
    id: 5,
    name: 'Phoenix',
    level: 1, // デフォルトレベル
    hp: 300,
    icon: 'monster_phoenix',
    description: 'A legendary fire bird',
    cardPack: [21, 22, 23, 24, 25], // フェニックス専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'legendary',
    element: ELEMENTS.FIRE
  },
  {
    id: 6,
    name: 'Dragon',
    level: 1, // デフォルトレベル
    hp: 500,
    icon: 'monster_dragon',
    description: 'A mighty ancient dragon',
    cardPack: [26, 27, 28, 29, 30], // ドラゴン専用カードパック
    passiveSkill: '', // 将来実装予定
    rarity: 'legendary',
    element: ELEMENTS.FIRE
  },
  {
    id: 7,
    name: 'ビリケツ',
    level: 1, // デフォルトレベル
    hp: 60,
    icon: 'monster_biriketu',
    description: 'ボスフロアで真価を発揮する電撃モンスター',
    cardPack: [46, 46, 47, 48, 49], // 基本カードパック（レベル1用）
    passiveSkill: '', // 将来実装予定
    rarity: 'common',
    element: ELEMENTS.LIGHT
  },
  {
    id: 8,
    name: 'ちびドワーフ',
    level: 1, // デフォルトレベル
    hp: 60,
    icon: 'monster_chibidwarf',
    description: '毒と鍛冶と大技を撃てる器用なキャラ',
    cardPack: [63, 63, 64, 65, 66], // 基本カードパック（レベル1用）
    passiveSkill: '', // 将来実装予定
    rarity: 'common',
    element: ELEMENTS.NONE
  }
]

export default monstersData