import t from '../locales/t'
import { ELEMENTS, CARD_ELEMENTS } from './elements'

// カードデータ
// 各カードは名前、属性、コスト、ダメージ、特殊効果、分類、説明文で構成される
// 現在はモック用に特殊効果は空文字

// 後方互換性のため再エクスポート
export { CARD_ELEMENTS }

// カード分類
export const CARD_TYPES = {
  MONSTER: 'monster',
  ARTIFACT: 'artifact',
  BRAVE: 'brave'
}

export default [
  // スライム専用カードパック (ID: 1-5)
  {
    id: 1,
    name: 'ぬめぬめ',
    element: CARD_ELEMENTS.WATER,
    cost: 1,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '粘液で軽い攻撃',
    icon: 'card_slime_sticky'
  },
  {
    id: 2,
    name: '弱酸',
    element: CARD_ELEMENTS.WATER,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '弱い酸で溶かす',
    icon: 'card_slime_acid'
  },
  {
    id: 3,
    name: '強酸',
    element: CARD_ELEMENTS.WATER,
    cost: 3,
    damage: 50,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 10,
    description: '強い酸でダメージ、次に受けるダメージ+10',
    icon: 'card_slime_strong_acid'
  },
  {
    id: 4,
    name: 'たいあたり',
    element: CARD_ELEMENTS.WATER,
    cost: 3,
    damage: 60,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '体当たりで攻撃',
    icon: 'card_slime_tackle'
  },

  // ゴブリン専用カードパック (ID: 6-10)
  {
    id: 6,
    name: t('card.goblinStab'),
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.goblinStabDesc'),
    icon: 'card_goblin_stab'
  },
  {
    id: 7,
    name: t('card.goblinSneak'),
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 25,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.goblinSneakDesc'),
    icon: 'card_goblin_sneak'
  },
  {
    id: 8,
    name: t('card.goblinThrow'),
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.goblinThrowDesc'),
    icon: 'card_goblin_throw'
  },
  {
    id: 9,
    name: t('card.goblinTrap'),
    element: CARD_ELEMENTS.DARK,
    cost: 2,
    damage: 8,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.goblinTrapDesc'),
    icon: 'card_goblin_trap'
  },
  {
    id: 10,
    name: t('card.goblinRage'),
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.goblinRageDesc'),
    icon: 'card_goblin_rage'
  },

  // オーク専用カードパック (ID: 11-15)
  {
    id: 11,
    name: t('card.orcSmash'),
    element: CARD_ELEMENTS.WOOD,
    cost: 3,
    damage: 35,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.orcSmashDesc'),
    icon: 'card_orc_smash'
  },
  {
    id: 12,
    name: t('card.orcCharge'),
    element: CARD_ELEMENTS.FIRE,
    cost: 4,
    damage: 40,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.orcChargeDesc'),
    icon: 'card_orc_charge'
  },
  {
    id: 13,
    name: t('card.orcRoar'),
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.orcRoarDesc'),
    icon: 'card_orc_roar'
  },
  {
    id: 14,
    name: t('card.orcCleave'),
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 30,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: t('card.orcCleaveDesc'),
    icon: 'card_orc_cleave'
  },
  {
    id: 15,
    name: t('card.orcDefend'),
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 8,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.orcDefendDesc'),
    icon: 'card_orc_defend'
  },

  // スケルトン専用カードパック (ID: 16-20)
  {
    id: 16,
    name: t('card.skeletonStrike'),
    element: CARD_ELEMENTS.DARK,
    cost: 2,
    damage: 18,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.skeletonStrikeDesc'),
    icon: 'card_skeleton_strike'
  },
  {
    id: 17,
    name: t('card.skeletonCurse'),
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.skeletonCurseDesc'),
    icon: 'card_skeleton_curse'
  },
  {
    id: 18,
    name: t('card.skeletonArrow'),
    element: CARD_ELEMENTS.DARK,
    cost: 1,
    damage: 14,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.skeletonArrowDesc'),
    icon: 'card_skeleton_arrow'
  },
  {
    id: 19,
    name: t('card.skeletonRegenerate'),
    element: CARD_ELEMENTS.DARK,
    cost: 4,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.skeletonRegenerateDesc'),
    icon: 'card_skeleton_regenerate'
  },
  {
    id: 20,
    name: t('card.skeletonFear'),
    element: CARD_ELEMENTS.DARK,
    cost: 2,
    damage: 6,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.skeletonFearDesc'),
    icon: 'card_skeleton_fear'
  },

  // フェニックス専用カードパック (ID: 21-25)
  {
    id: 21,
    name: t('card.phoenixFlame'),
    element: CARD_ELEMENTS.FIRE,
    cost: 4,
    damage: 50,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.phoenixFlameDesc'),
    icon: 'card_phoenix_flame'
  },
  {
    id: 22,
    name: t('card.phoenixRebirth'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 5,
    damage: 25,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.phoenixRebirthDesc'),
    icon: 'card_phoenix_rebirth'
  },
  {
    id: 23,
    name: t('card.phoenixHeal'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.phoenixHealDesc'),
    icon: 'card_phoenix_heal'
  },
  {
    id: 24,
    name: t('card.phoenixInferno'),
    element: CARD_ELEMENTS.FIRE,
    cost: 5,
    damage: 60,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: t('card.phoenixInfernoDesc'),
    icon: 'card_phoenix_inferno'
  },
  {
    id: 25,
    name: t('card.phoenixBless'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 8,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.phoenixBlessDesc'),
    icon: 'card_phoenix_bless'
  },

  // ドラゴン専用カードパック (ID: 26-30)
  {
    id: 26,
    name: t('card.dragonBreath'),
    element: CARD_ELEMENTS.FIRE,
    cost: 5,
    damage: 80,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: t('card.dragonBreathDesc'),
    icon: 'card_dragon_breath'
  },
  {
    id: 27,
    name: t('card.dragonClaw'),
    element: CARD_ELEMENTS.WOOD,
    cost: 4,
    damage: 65,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonClawDesc'),
    icon: 'card_dragon_claw'
  },
  {
    id: 28,
    name: t('card.dragonWing'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 3,
    damage: 45,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonWingDesc'),
    icon: 'card_dragon_wing'
  },
  {
    id: 29,
    name: t('card.dragonRoar'),
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonRoarDesc'),
    icon: 'card_dragon_roar'
  },
  {
    id: 30,
    name: t('card.dragonScale'),
    element: CARD_ELEMENTS.WOOD,
    cost: 4,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonScaleDesc'),
    icon: 'card_dragon_scale'
  },

  // 主人公専用カード - アーティファクト (ID: 31-40)
  {
    id: 31,
    name: t('card.crystalSword'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 25,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: t('card.crystalSwordDesc'),
    icon: 'card_crystal_sword'
  },
  {
    id: 32,
    name: t('card.fireOrb'),
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 35,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: t('card.fireOrbDesc'),
    icon: 'card_fire_orb'
  },
  {
    id: 33,
    name: t('card.shieldOfLight'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 10,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: t('card.shieldOfLightDesc'),
    icon: 'card_shield_light'
  },
  {
    id: 34,
    name: t('card.magicStaff'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 4,
    damage: 40,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: t('card.magicStaffDesc'),
    icon: 'card_magic_staff'
  },
  {
    id: 35,
    name: t('card.healingPotion'),
    element: CARD_ELEMENTS.WATER,
    cost: 1,
    damage: 5,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: t('card.healingPotionDesc'),
    icon: 'card_healing_potion'
  },

  // 主人公専用カード - ブレイヴ (ID: 41-45)
  {
    id: 41,
    name: t('card.lightningStrike'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 3,
    damage: 30,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: t('card.lightningStrikeDesc'),
    icon: 'card_lightning_strike'
  },
  {
    id: 42,
    name: t('card.earthQuake'),
    element: CARD_ELEMENTS.WOOD,
    cost: 4,
    damage: 45,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: t('card.earthQuakeDesc'),
    icon: 'card_earthquake'
  },
  {
    id: 43,
    name: t('card.waterBarrier'),
    element: CARD_ELEMENTS.WATER,
    cost: 2,
    damage: 8,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: t('card.waterBarrierDesc'),
    icon: 'card_water_barrier'
  },
  {
    id: 44,
    name: t('card.windSlash'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: t('card.windSlashDesc'),
    icon: 'card_wind_slash'
  },
  {
    id: 45,
    name: t('card.shadowBind'),
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 12,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: t('card.shadowBindDesc'),
    icon: 'card_shadow_bind'
  },

  // ビリケツ専用カードパック (ID: 46-57)
  // レベル1-5用基本カード
  {
    id: 46,
    name: 'ビリビリ',
    element: CARD_ELEMENTS.LIGHT,
    cost: 1,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '小さな雷の一撃',
    icon: 'card_biriketu_spark'
  },
  {
    id: 47,
    name: 'サンダー',
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 60,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '雷撃で敵を貫く',
    icon: 'card_biriketu_thunder'
  },
  {
    id: 48,
    name: 'バチバチ',
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 30,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '電気でビリビリ攻撃',
    icon: 'card_biriketu_electric'
  },
  {
    id: 49,
    name: 'サンダーブレス',
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 50,
    type: CARD_TYPES.MONSTER,
    effect: 'aoe',
    description: '雷の息で全体攻撃',
    icon: 'card_biriketu_breath'
  },

  // レベル6以降の進化カード
  {
    id: 50,
    name: 'スパーク',
    element: CARD_ELEMENTS.LIGHT,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'より強い電気の一撃',
    icon: 'card_biriketu_spark_evolved'
  },
  {
    id: 51,
    name: 'ライトニング',
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 70,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '強化された雷撃',
    icon: 'card_biriketu_lightning'
  },
  {
    id: 52,
    name: 'エレクトリック',
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 35,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '進化した電撃攻撃',
    icon: 'card_biriketu_electric_evolved'
  },
  {
    id: 53,
    name: 'チェインライトニング',
    element: CARD_ELEMENTS.LIGHT,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '連鎖する稲妻',
    icon: 'card_biriketu_chain_lightning'
  },
  {
    id: 54,
    name: 'サンダーストーム',
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 80,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '雷雲による強烈な一撃',
    icon: 'card_biriketu_thunderstorm'
  },
  {
    id: 55,
    name: 'ボルトストライク',
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 40,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '電撃による強力な一撃',
    icon: 'card_biriketu_bolt_strike'
  },
  {
    id: 56,
    name: 'ライトニングフィールド',
    element: CARD_ELEMENTS.LIGHT,
    cost: 3,
    damage: 60,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '電撃の場で全体攻撃',
    icon: 'card_biriketu_lightning_field'
  },

  // スライム進化カード (ID: 58-62)
  {
    id: 58,
    name: '弱者の一撃',
    element: CARD_ELEMENTS.WATER,
    cost: 4,
    damage: 120,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '弱者による渾身の一撃',
    icon: 'card_slime_desperate_strike'
  },
  {
    id: 59,
    name: 'ねばねば',
    element: CARD_ELEMENTS.WATER,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'より粘り気のある粘液攻撃',
    icon: 'card_slime_sticky_enhanced'
  },
  {
    id: 60,
    name: '超粘液',
    element: CARD_ELEMENTS.WATER,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '最上級の粘液による攻撃',
    icon: 'card_slime_super_sticky'
  },
  {
    id: 61,
    name: 'アシッドボム',
    element: CARD_ELEMENTS.WATER,
    cost: 2,
    damage: 30,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '酸の爆弾で強力な攻撃',
    icon: 'card_slime_acid_bomb'
  },
  {
    id: 62,
    name: 'メルトダウン',
    element: CARD_ELEMENTS.WATER,
    cost: 3,
    damage: 70,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 20,
    description: '溶解液で強力攻撃、次に受けるダメージ+20',
    icon: 'card_slime_meltdown'
  },

  // ちびドワーフ専用カードパック (ID: 63-73)
  {
    id: 63,
    name: '手斧',
    element: CARD_ELEMENTS.NONE,
    cost: 1,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'シンプルな手斧での攻撃',
    icon: 'card_dwarf_handaxe'
  },
  {
    id: 64,
    name: '毒斧',
    element: CARD_ELEMENTS.NONE,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'ダメージを与えた敵に毒マーカーを付与。毒マーカーのある敵はターン終了時に10ダメージ、重複しない',
    icon: 'card_dwarf_poisonaxe'
  },
  {
    id: 65,
    name: '刀鍛冶',
    element: CARD_ELEMENTS.NONE,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 10,
    description: '手札のランダムなカード1枚の威力を+10する',
    icon: 'card_dwarf_forge'
  },
  {
    id: 66,
    name: '身の丈に合わない大斧',
    element: CARD_ELEMENTS.NONE,
    cost: 4,
    damage: 90,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '高コストだが強力な一撃',
    icon: 'card_dwarf_greataxe'
  },
  {
    id: 67,
    name: 'ドワーフアックス',
    element: CARD_ELEMENTS.NONE,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'ドワーフの技術で強化された手斧',
    icon: 'card_dwarf_dwarfaxe'
  },
  {
    id: 68,
    name: 'ベノムアックス',
    element: CARD_ELEMENTS.NONE,
    cost: 2,
    damage: 25,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'より強力な毒を含んだ斧、毒マーカーを付与',
    icon: 'card_dwarf_venomaxe'
  },
  {
    id: 69,
    name: '名工の一振り',
    element: CARD_ELEMENTS.NONE,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 10,
    description: '手札のカード全ての威力を+10する',
    icon: 'card_dwarf_masterforge'
  },
  {
    id: 70,
    name: 'ドワーフの大斧',
    element: CARD_ELEMENTS.NONE,
    cost: 4,
    damage: 100,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'ドワーフの力を活かした大斧攻撃',
    icon: 'card_dwarf_dwarfgreataxe'
  },
  {
    id: 71,
    name: 'ルーンアックス',
    element: CARD_ELEMENTS.NONE,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'ルーンを刻んだ最高級の手斧',
    icon: 'card_dwarf_runeaxe'
  },
  {
    id: 72,
    name: 'ポイズンブリンガー',
    element: CARD_ELEMENTS.NONE,
    cost: 2,
    damage: 30,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '究極の毒斧、毒マーカーを付与',
    icon: 'card_dwarf_poisonbringer'
  },
  // フェアリー進化カード（ID: 73-78）
  {
    id: 73,
    name: '妖精の粉塵',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '妖精が飛ばす強化された魔法の粉',
    icon: 'card_fairy_enhanced_dust'
  },
  {
    id: 74,
    name: '聖なる祈り',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 40,
    description: 'パーティ全体のHPを40回復する',
    icon: 'card_fairy_holy_prayer'
  },
  {
    id: 75,
    name: 'きらめく鱗粉',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '美しく輝く究極の妖精の粉',
    icon: 'card_fairy_shimmering_scales'
  },
  {
    id: 76,
    name: '奇跡の祈り',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 50,
    description: 'パーティ全体のHPを50回復する',
    icon: 'card_fairy_miracle_prayer'
  },
  {
    id: 77,
    name: 'サイクロン',
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 50,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '強力な竜巻を起こして敵を攻撃',
    icon: 'card_fairy_cyclone'
  },
  {
    id: 78,
    name: 'マナの踊り',
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 120,
    description: '神秘的な舞でパーティ全体のHPを120回復し、手札のコスト1カード全てのコストをそのターン中0にする',
    icon: 'card_fairy_mana_dance'
  },

  // フェアリー基本カード（ID: 79-83）
  {
    id: 79,
    name: '粉をとばす',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: 'フェアリーが飛ばす魔法の粉で攻撃',
    icon: 'card_fairy_dust'
  },
  {
    id: 80,
    name: 'いのる',
    element: CARD_ELEMENTS.WOOD,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 30,
    description: 'パーティ全体のHPを30回復する',
    icon: 'card_fairy_pray'
  },
  {
    id: 81,
    name: 'つよく風をおこす',
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 40,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '風の力で敵を攻撃',
    icon: 'card_fairy_wind'
  },
  {
    id: 82,
    name: '癒やしの舞',
    element: CARD_ELEMENTS.WOOD,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '',
    effectValue: 80,
    description: '優雅な舞でパーティ全体のHPを80回復する',
    icon: 'card_fairy_healing_dance'
  },

  // 新ビリケツ専用カード
  {
    id: 83,
    name: 'ギガサンダー',
    element: CARD_ELEMENTS.LIGHT,
    cost: 4,
    damage: 120,
    type: CARD_TYPES.MONSTER,
    effect: '',
    description: '強力な雷撃で大ダメージ',
    icon: 'card_biriketu_giga_thunder'
  },
  {
    id: 84,
    name: '全力ビリビリサンダー',
    element: CARD_ELEMENTS.LIGHT,
    cost: 4,
    damage: 200,
    type: CARD_TYPES.MONSTER,
    effect: 'energyLimit',
    effectValue: 2,
    description: '全力の雷撃。次のターン、エナジーが2までしか回復しない',
    icon: 'card_biriketu_full_power_thunder'
  }
]