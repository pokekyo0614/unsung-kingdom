// ダンジョンの階層とモンスターデータ
import { ELEMENTS } from './elements'

export default {
  1: { // ゴブリンの洞窟
    name: 'ゴブリンの洞窟',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'goblin_weak', name: 'ゴブリン', sprite: 'goblin.png', hp: 20, atk: 3, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD },
          { key: 'slime_green', name: '緑スライム', sprite: 'slime.png', hp: 15, atk: 2, dropItems: [{ itemId: 3, chance: 0.2 }], element: ELEMENTS.COLORLESS }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'goblin_warrior', name: 'ゴブリン戦士', sprite: 'goblin2.png', hp: 25, atk: 4, dropItems: [{ itemId: 42, chance: 0.25 }], element: ELEMENTS.WOOD },
          { key: 'wolf_young', name: '若いオオカミ', sprite: 'wolf.png', hp: 22, atk: 3, dropItems: [{ itemId: 14, chance: 0.2 }], element: ELEMENTS.WOOD }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'goblin_chief', name: 'ゴブリンの族長', sprite: 'goblin2.png', hp: 35, atk: 5, dropItems: [{ itemId: 31, chance: 0.5 }], element: ELEMENTS.WOOD },
          { key: 'bear_small', name: '小熊', sprite: 'bear.png', hp: 30, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD }
        ]
      }
    ]
  },
  2: { // 魔法の森
    name: '魔法の森',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'mandrake_small', name: '小さなマンドレイク', sprite: 'mandrake.png', hp: 18, atk: 3, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD },
          { key: 'bee_worker', name: 'ワーカービー', sprite: 'bee.png', hp: 14, atk: 3, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'flower_poison', name: '毒花', sprite: 'flower.png', hp: 28, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD },
          { key: 'bee_guard', name: 'ガードビー', sprite: 'bee2.png', hp: 20, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'tree_ancient', name: '古代樹', sprite: 'tree.png', hp: 45, atk: 5, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD },
          { key: 'carbuncle_forest', name: 'フォレストカーバンクル', sprite: 'carbuncle.png', hp: 25, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.LIGHT }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'orthrus_alpha', name: 'オルトロスα', sprite: 'orthrus.png', hp: 55, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      }
    ]
  },
  3: { // 古代遺跡
    name: '古代遺跡',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'gargoyle_stone', name: 'ストーンガーゴイル', sprite: 'gargoyle.png', hp: 35, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS },
          { key: 'phantom_lost', name: '迷いし幻霊', sprite: 'phantom.png', hp: 18, atk: 3, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'skull_ancient', name: '古代のスカル', sprite: 'skull.png', hp: 25, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK },
          { key: 'ghost_guardian', name: '守護霊', sprite: 'ghost.png', hp: 28, atk: 4, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'spectre_ruins', name: '遺跡のスペクター', sprite: 'spectre.png', hp: 40, atk: 5, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK },
          { key: 'succubus_tempt', name: '誘惑のサキュバス', sprite: 'succubus.png', hp: 32, atk: 5, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'wraith_keeper', name: '遺跡の番人レイス', sprite: 'wraith.png', hp: 60, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      },
      {
        floor: 5,
        monsters: [
          { key: 'knight_fallen', name: '堕落した騎士', sprite: 'knight.png', hp: 80, atk: 7, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS }
        ]
      }
    ]
  },
  4: { // 地下要塞
    name: '地下要塞',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'thief_bandit', name: '盗賊', sprite: 'thief.png', hp: 40, atk: 5, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS },
          { key: 'lizard_guard', name: 'リザードガード', sprite: 'lizard.png', hp: 35, atk: 5, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.WOOD }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'knight_corrupt', name: '腐敗した騎士', sprite: 'knight.png', hp: 65, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS },
          { key: 'dullahan_headless', name: 'ヘッドレス・デュラハン', sprite: 'dullahan.png', hp: 70, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'aragnie_queen', name: 'アラグネクイーン', sprite: 'aragnie.png', hp: 85, atk: 7, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK },
          { key: 'nikke_assassin', name: '暗殺者ニッケ', sprite: 'nikke.png', hp: 60, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.COLORLESS }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'queen_spider', name: 'スパイダークイーン', sprite: 'queen.png', hp: 100, atk: 8, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.DARK }
        ]
      }
    ]
  },
  5: { // 竜の巣窟
    name: '竜の巣窟',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'lizard_fire', name: 'ファイアリザード', sprite: 'lizard.png', hp: 50, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE },
          { key: 'gargoyle_flame', name: 'フレイムガーゴイル', sprite: 'gargoyle.png', hp: 55, atk: 6, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'knight_dragon', name: 'ドラゴンナイト', sprite: 'knight.png', hp: 75, atk: 7, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE },
          { key: 'wraith_flame', name: 'フレイムレイス', sprite: 'wraith.png', hp: 65, atk: 7, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'dullahan_fire', name: 'ファイアデュラハン', sprite: 'dullahan.png', hp: 90, atk: 8, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE },
          { key: 'succubus_flame', name: 'フレイムサキュバス', sprite: 'succubus.png', hp: 70, atk: 7, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'dragon_young', name: 'ヤングドラゴン', sprite: 'dragon.png', hp: 120, atk: 9, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      },
      {
        floor: 5,
        monsters: [
          { key: 'dragon_ancient', name: 'エンシェントドラゴン', sprite: 'dragon.png', hp: 180, atk: 12, dropItems: [{ itemId: 41, chance: 0.3 }], element: ELEMENTS.FIRE }
        ]
      }
    ]
  }
}