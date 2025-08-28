// カードデータ
// 各カードは名前、属性、コスト、ダメージ、特殊効果、分類、説明文で構成される
// 現在はモック用に特殊効果は空文字

// 属性タイプ
export const CARD_ELEMENTS = {
  FIRE: 'fire',
  WATER: 'water',
  EARTH: 'earth',
  AIR: 'air',
  LIGHT: 'light',
  DARK: 'dark',
  NEUTRAL: 'neutral'
}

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
    name: 'Slime Attack',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 1,
    damage: 15,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'A basic slime attack',
    icon: 'card_slime_attack'
  },
  {
    id: 2,
    name: 'Slime Bounce',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 2,
    damage: 10,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Bounce attack with recoil',
    icon: 'card_slime_bounce'
  },
  {
    id: 3,
    name: 'Slime Heal',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Restore health with slime',
    icon: 'card_slime_heal'
  },
  {
    id: 4,
    name: 'Slime Split',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 3,
    damage: 8,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Split into multiple attacks',
    icon: 'card_slime_split'
  },
  {
    id: 5,
    name: 'Slime Shield',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Create a protective barrier',
    icon: 'card_slime_shield'
  },

  // ゴブリン専用カードパック (ID: 6-10)
  {
    id: 6,
    name: 'Goblin Stab',
    element: CARD_ELEMENTS.EARTH,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Quick stabbing attack',
    icon: 'card_goblin_stab'
  },
  {
    id: 7,
    name: 'Goblin Sneak',
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 25,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Stealth attack from shadows',
    icon: 'card_goblin_sneak'
  },
  {
    id: 8,
    name: 'Goblin Throw',
    element: CARD_ELEMENTS.EARTH,
    cost: 1,
    damage: 12,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Throw a projectile',
    icon: 'card_goblin_throw'
  },
  {
    id: 9,
    name: 'Goblin Trap',
    element: CARD_ELEMENTS.DARK,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Set a cunning trap',
    icon: 'card_goblin_trap'
  },
  {
    id: 10,
    name: 'Goblin Rage',
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Increase attack power',
    icon: 'card_goblin_rage'
  },

  // オーク専用カードパック (ID: 11-15)
  {
    id: 11,
    name: 'Orc Smash',
    element: CARD_ELEMENTS.EARTH,
    cost: 3,
    damage: 35,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Powerful smashing attack',
    icon: 'card_orc_smash'
  },
  {
    id: 12,
    name: 'Orc Charge',
    element: CARD_ELEMENTS.FIRE,
    cost: 4,
    damage: 40,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Charging attack with momentum',
    icon: 'card_orc_charge'
  },
  {
    id: 13,
    name: 'Orc Roar',
    element: CARD_ELEMENTS.EARTH,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Intimidating battle cry',
    icon: 'card_orc_roar'
  },
  {
    id: 14,
    name: 'Orc Cleave',
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 30,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Wide sweeping attack',
    icon: 'card_orc_cleave'
  },
  {
    id: 15,
    name: 'Orc Defend',
    element: CARD_ELEMENTS.EARTH,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Defensive stance',
    icon: 'card_orc_defend'
  },

  // スケルトン専用カードパック (ID: 16-20)
  {
    id: 16,
    name: 'Skeleton Strike',
    element: CARD_ELEMENTS.DARK,
    cost: 2,
    damage: 18,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: 'Bone weapon attack',
    icon: 'card_skeleton_strike'
  },
  {
    id: 17,
    name: t('card.skeletonCurse'),
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 0,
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
    damage: 0,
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
    damage: 0,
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
    damage: 0,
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
    damage: 0,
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
    effect: '', // 将来実装予定
    description: t('card.phoenixInfernoDesc'),
    icon: 'card_phoenix_inferno'
  },
  {
    id: 25,
    name: t('card.phoenixBless'),
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 0,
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
    effect: '', // 将来実装予定
    description: t('card.dragonBreathDesc'),
    icon: 'card_dragon_breath'
  },
  {
    id: 27,
    name: t('card.dragonClaw'),
    element: CARD_ELEMENTS.EARTH,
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
    element: CARD_ELEMENTS.AIR,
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
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonRoarDesc'),
    icon: 'card_dragon_roar'
  },
  {
    id: 30,
    name: t('card.dragonScale'),
    element: CARD_ELEMENTS.EARTH,
    cost: 4,
    damage: 0,
    type: CARD_TYPES.MONSTER,
    effect: '', // 将来実装予定
    description: t('card.dragonScaleDesc'),
    icon: 'card_dragon_scale'
  },

  // 主人公専用カード - アーティファクト (ID: 31-40)
  {
    id: 31,
    name: 'Crystal Sword',
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 25,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: 'A sword made of pure crystal',
    icon: 'card_crystal_sword'
  },
  {
    id: 32,
    name: 'Fire Orb',
    element: CARD_ELEMENTS.FIRE,
    cost: 3,
    damage: 35,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: 'An orb containing fire magic',
    icon: 'card_fire_orb'
  },
  {
    id: 33,
    name: 'Shield of Light',
    element: CARD_ELEMENTS.LIGHT,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: 'A protective shield of light',
    icon: 'card_shield_light'
  },
  {
    id: 34,
    name: 'Magic Staff',
    element: CARD_ELEMENTS.NEUTRAL,
    cost: 4,
    damage: 40,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: 'A staff that amplifies magic power',
    icon: 'card_magic_staff'
  },
  {
    id: 35,
    name: 'Healing Potion',
    element: CARD_ELEMENTS.WATER,
    cost: 1,
    damage: 0,
    type: CARD_TYPES.ARTIFACT,
    effect: '',
    description: 'Restores health when used',
    icon: 'card_healing_potion'
  },

  // 主人公専用カード - ブレイヴ (ID: 41-45)
  {
    id: 41,
    name: 'Lightning Strike',
    element: CARD_ELEMENTS.AIR,
    cost: 3,
    damage: 30,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: 'A powerful lightning attack',
    icon: 'card_lightning_strike'
  },
  {
    id: 42,
    name: 'Earth Quake',
    element: CARD_ELEMENTS.EARTH,
    cost: 4,
    damage: 45,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: 'Shake the ground with great force',
    icon: 'card_earthquake'
  },
  {
    id: 43,
    name: 'Water Barrier',
    element: CARD_ELEMENTS.WATER,
    cost: 2,
    damage: 0,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: 'Create a protective water barrier',
    icon: 'card_water_barrier'
  },
  {
    id: 44,
    name: 'Wind Slash',
    element: CARD_ELEMENTS.AIR,
    cost: 2,
    damage: 20,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: 'A swift wind-based attack',
    icon: 'card_wind_slash'
  },
  {
    id: 45,
    name: 'Shadow Bind',
    element: CARD_ELEMENTS.DARK,
    cost: 3,
    damage: 0,
    type: CARD_TYPES.BRAVE,
    effect: '',
    description: 'Bind enemy with shadows',
    icon: 'card_shadow_bind'
  }
]