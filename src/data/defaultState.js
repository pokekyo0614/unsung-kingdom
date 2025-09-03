import battlers from './battlers'
const getPlayerBattlers = () => {
  const players = JSON.parse(JSON.stringify(battlers.slice(0, 3)))
  players.forEach(v => Object.assign(v, { exp: 0, max_hp: v.hp, weapon: null }))
  return players
}
const getInitialItems = () => {
  // テスト用の初期アイテム
  return [
    { id: 1, item_id: 1 }, // ヘルスポーション
    { id: 2, item_id: 1 }, // ヘルスポーション x2
    { id: 3, item_id: 2 }, // マナポーション
    { id: 4, item_id: 11 }, // マンドレイクの根
    { id: 5, item_id: 11 }, // マンドレイクの根 x2
    { id: 6, item_id: 11 }, // マンドレイクの根 x3
    { id: 7, item_id: 12 }, // カーバンクルの魔石
    { id: 8, item_id: 21 }, // 謎の鍵
    { id: 9, item_id: 41 }, // リンゴ
    { id: 10, item_id: 41 } // リンゴ x2
  ]
}
const getInitialMonsters = () => {
  // テスト用の初期モンスター（1種類につき1体のみ）
  return [
    { id: 1, monster_id: 1, level: 1 }, // スライム
    { id: 2, monster_id: 2, level: 1 }, // ゴブリン
    { id: 3, monster_id: 4, level: 1 }, // スケルトン
    { id: 4, monster_id: 7, level: 1 }, // ビリケツ
    { id: 5, monster_id: 8, level: 1 }  // ちびドワーフ
  ]
}

const getInitialPlayerCards = () => {
  // テスト用の初期主人公カード
  return [
    { id: 1, card_id: 31 }, // Crystal Sword
    { id: 2, card_id: 32 }, // Fire Orb
    { id: 3, card_id: 33 }, // Shield of Light
    { id: 4, card_id: 35 }, // Healing Potion
    { id: 5, card_id: 35 }, // Healing Potion x2
    { id: 6, card_id: 41 }, // Lightning Strike
    { id: 7, card_id: 43 }, // Water Barrier
    { id: 8, card_id: 44 }, // Wind Slash
    { id: 9, card_id: 44 }, // Wind Slash x2
    { id: 10, card_id: 45 } // Shadow Bind
  ]
}

const getInitialPlayerDeck = () => {
  // デフォルトの15枚デッキ（カードIDの配列）
  return [31, 32, 33, 35, 35, 41, 43, 44, 44, 45, 31, 32, 33, 41, 43]
}
export default () => {
  return {
    map: 'room1',
    x: 500,
    y: 600,
    r: 90,
    chapter: 0,
    allowed_area: 0,
    visited: [],
    event: {
      chapter_begin: [false, false, false, false, false, false],
      m0_1: { started: true, completed: false, battled: false },
      m1_1: { started: false, completed: false, talked: false, d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 },
      m1_2: { started: false, completed: false, talked: false, solved: false },
      m1_3: { started: false, completed: false, count: 0 },
      m1_4: { started: false, completed: false, solved: false, area: false },
      m2_1: { started: false, completed: false, wine: [], talked: false, key: false, opened: false },
      m2_2: { started: false, completed: false, count: 0 },
      m2_3: { started: false, completed: false, solved: false, talked: false },
      m2_4: { started: false, completed: false, solved: false, jack: false, talked: false, search: false, found: false, boss: false },
      m3_1: { started: false, completed: false },
      m3_2: { started: false, completed: false, count: 0 },
      m3_3: { started: false, completed: false, solved: false },
      m3_4: { started: false, completed: false, ghosts: [] },
      m3_5: { started: false, completed: false },
      m4_1: { started: false, completed: false },
      m4_2: { started: false, completed: false, count: 0 },
      m4_3: { started: false, completed: false, talked: false },
      m4_4: { started: false, completed: false, apples: [] },
      m4_5: { started: false, completed: false, area1: false, area2: false },
      m5_1: { started: false, completed: false, soldiers: false },
      m0: { talked_matilda: false, talked_annabelle: false, talked_amber: false, area: false },
      m1: { talked_amber: false, talked_annabelle: false, talked_elliott: false },
      m2: { talked_amber1: false, talked_elliott: false, talked_annabelle: false, talked_amber2: false },
      m3: { talked_amber: false, talked_max: false, talked_matilda: false },
      m4: {
        talked_amber: false, talked_elliott: false, talked_max: false, talked_matilda: false, talked_annabelle: false,
        talked_mary: false, talked_loretta: false, talked_dario: false, talked_drystan: false, talked_ray: false
      },
      town: { amber: [], annabelle: [], matilda: [], elliott: [], max: [] }
    },
    tweets: [],
    gimmicks: [],
    treasures: [],
    battlers: getPlayerBattlers(),
    counter_delay: 1000,
    weapons: [],
    items: getInitialItems(),
    monsters: getInitialMonsters(),
    selectedMonsters: [7, 1, 8], // 編成中のモンスターID（最大3体） - ビリケツ、スライム、ちびドワーフ
    playerCards: getInitialPlayerCards(), // 主人公が所持しているカード
    playerDeck: getInitialPlayerDeck(), // 編成した15枚のデッキ
    gold: 500,
    saved: null,
    sec: 0
  }
}
