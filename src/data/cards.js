import t from '../locales/t'
import { ELEMENTS, CARD_ELEMENTS, CARD_EFFECTS } from './elements'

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
    name: t('card.slimeAttack'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.slimeAttackDesc'),
    icon: 'card_slime_attack'
  },
  {
    id: 2,
    name: t('card.slimeBounce'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 2,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.slimeBounceDesc'),
    icon: 'card_slime_bounce'
  },
  {
    id: 3,
    name: t('card.slimeHeal'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 2,
    damage: 5,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.slimeHealDesc'),
    icon: 'card_slime_heal'
  },
  {
    id: 4,
    name: t('card.slimeSplit'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 3,
    damage: 8,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.slimeSplitDesc'),
    icon: 'card_slime_split'
  },
  {
    id: 5,
    name: t('card.slimeShield'),
    element: CARD_ELEMENTS.COLORLESS,
    cost: 1,
    damage: 5,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.slimeShieldDesc'),
    icon: 'card_slime_shield'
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
    effect: CARD_EFFECTS.AREA_ATTACK,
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
    effect: CARD_EFFECTS.AREA_ATTACK,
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
    effect: CARD_EFFECTS.AREA_ATTACK,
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
    effect: CARD_EFFECTS.AREA_ATTACK,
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
    effect: CARD_EFFECTS.AREA_ATTACK,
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
    effect: CARD_EFFECTS.AREA_ATTACK,
    description: '電撃の場で全体攻撃',
    icon: 'card_biriketu_lightning_field'
  }
]