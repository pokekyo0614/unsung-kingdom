// ダンジョンの階層とモンスターデータ
export default {
  1: { // ゴブリンの洞窟
    name: 'ゴブリンの洞窟',
    floors: [
      {
        floor: 1,
        monsters: [
          { key: 'goblin_weak', name: 'ゴブリン', sprite: 'goblin.png', hp: 20, atk: 3 },
          { key: 'slime_green', name: '緑スライム', sprite: 'slime.png', hp: 15, atk: 2 }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'goblin_warrior', name: 'ゴブリン戦士', sprite: 'goblin2.png', hp: 25, atk: 4 },
          { key: 'wolf_young', name: '若いオオカミ', sprite: 'wolf.png', hp: 22, atk: 3 }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'goblin_chief', name: 'ゴブリンの族長', sprite: 'goblin2.png', hp: 35, atk: 5 },
          { key: 'bear_small', name: '小熊', sprite: 'bear.png', hp: 30, atk: 4 }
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
          { key: 'mandrake_small', name: '小さなマンドレイク', sprite: 'mandrake.png', hp: 18, atk: 3 },
          { key: 'bee_worker', name: 'ワーカービー', sprite: 'bee.png', hp: 14, atk: 3 }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'flower_poison', name: '毒花', sprite: 'flower.png', hp: 28, atk: 4 },
          { key: 'bee_guard', name: 'ガードビー', sprite: 'bee2.png', hp: 20, atk: 4 }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'tree_ancient', name: '古代樹', sprite: 'tree.png', hp: 45, atk: 5 },
          { key: 'carbuncle_forest', name: 'フォレストカーバンクル', sprite: 'carbuncle.png', hp: 25, atk: 4 }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'orthrus_alpha', name: 'オルトロスα', sprite: 'orthrus.png', hp: 55, atk: 6 }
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
          { key: 'gargoyle_stone', name: 'ストーンガーゴイル', sprite: 'gargoyle.png', hp: 35, atk: 4 },
          { key: 'phantom_lost', name: '迷いし幻霊', sprite: 'phantom.png', hp: 18, atk: 3 }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'skull_ancient', name: '古代のスカル', sprite: 'skull.png', hp: 25, atk: 4 },
          { key: 'ghost_guardian', name: '守護霊', sprite: 'ghost.png', hp: 28, atk: 4 }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'spectre_ruins', name: '遺跡のスペクター', sprite: 'spectre.png', hp: 40, atk: 5 },
          { key: 'succubus_tempt', name: '誘惑のサキュバス', sprite: 'succubus.png', hp: 32, atk: 5 }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'wraith_keeper', name: '遺跡の番人レイス', sprite: 'wraith.png', hp: 60, atk: 6 }
        ]
      },
      {
        floor: 5,
        monsters: [
          { key: 'knight_fallen', name: '堕落した騎士', sprite: 'knight.png', hp: 80, atk: 7 }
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
          { key: 'thief_bandit', name: '盗賊', sprite: 'thief.png', hp: 40, atk: 5 },
          { key: 'lizard_guard', name: 'リザードガード', sprite: 'lizard.png', hp: 35, atk: 5 }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'knight_corrupt', name: '腐敗した騎士', sprite: 'knight.png', hp: 65, atk: 6 },
          { key: 'dullahan_headless', name: 'ヘッドレス・デュラハン', sprite: 'dullahan.png', hp: 70, atk: 6 }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'aragnie_queen', name: 'アラグネクイーン', sprite: 'aragnie.png', hp: 85, atk: 7 },
          { key: 'nikke_assassin', name: '暗殺者ニッケ', sprite: 'nikke.png', hp: 60, atk: 6 }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'queen_spider', name: 'スパイダークイーン', sprite: 'queen.png', hp: 100, atk: 8 }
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
          { key: 'lizard_fire', name: 'ファイアリザード', sprite: 'lizard.png', hp: 50, atk: 6 },
          { key: 'gargoyle_flame', name: 'フレイムガーゴイル', sprite: 'gargoyle.png', hp: 55, atk: 6 }
        ]
      },
      {
        floor: 2,
        monsters: [
          { key: 'knight_dragon', name: 'ドラゴンナイト', sprite: 'knight.png', hp: 75, atk: 7 },
          { key: 'wraith_flame', name: 'フレイムレイス', sprite: 'wraith.png', hp: 65, atk: 7 }
        ]
      },
      {
        floor: 3,
        monsters: [
          { key: 'dullahan_fire', name: 'ファイアデュラハン', sprite: 'dullahan.png', hp: 90, atk: 8 },
          { key: 'succubus_flame', name: 'フレイムサキュバス', sprite: 'succubus.png', hp: 70, atk: 7 }
        ]
      },
      {
        floor: 4,
        monsters: [
          { key: 'dragon_young', name: 'ヤングドラゴン', sprite: 'dragon.png', hp: 120, atk: 9 }
        ]
      },
      {
        floor: 5,
        monsters: [
          { key: 'dragon_ancient', name: 'エンシェントドラゴン', sprite: 'dragon.png', hp: 180, atk: 12 }
        ]
      }
    ]
  }
}