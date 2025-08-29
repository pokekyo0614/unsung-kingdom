export default [
  {
    id: 1,
    name: t('dungeon.1'),
    description: t('dungeon.desc.1'),
    difficulty: 1,
    recommendedLevel: 3,
    rewards: ['Gold', 'Experience'],
    status: 'available',
    floors: 5,
    enemyTable: [
      { id: 'slime', weight: 40 },
      { id: 'bee', weight: 30 },
      { id: 'mandrake', weight: 20 },
      { id: 'wolf', weight: 10 }
    ],
    fixedBosses: {
      5: ['jack']
    },
    lotteryMethod: 'weighted_random',
    enemyCount: { min: 1, max: 2 }
  },
  {
    id: 2,
    name: t('dungeon.2'),
    description: t('dungeon.desc.2'),
    difficulty: 2,
    recommendedLevel: 5,
    rewards: ['Rare Weapon', 'Gold'],
    status: 'available',
    floors: 7,
    enemyTable: [
      { id: 'goblin', weight: 35 },
      { id: 'orc', weight: 25 },
      { id: 'skeleton', weight: 25 },
      { id: 'wolf', weight: 15 }
    ],
    fixedBosses: {
      4: ['orc'],
      7: ['dragon']
    },
    lotteryMethod: 'weighted_random',
    enemyCount: { min: 1, max: 3 }
  },
  {
    id: 3,
    name: t('dungeon.3'),
    description: t('dungeon.desc.3'),
    difficulty: 3,
    recommendedLevel: 8,
    rewards: ['Magic Artifact', 'Experience'],
    status: 'available',
    floors: 10,
    enemyTable: [
      { id: 'skeleton', weight: 30 },
      { id: 'phoenix', weight: 25 },
      { id: 'orc', weight: 25 },
      { id: 'dragon', weight: 20 }
    ],
    fixedBosses: {
      5: ['phoenix'],
      10: ['dragon', 'phoenix']
    },
    lotteryMethod: 'weighted_random',
    enemyCount: { min: 2, max: 3 }
  },
  {
    id: 4,
    name: t('dungeon.4'),
    description: t('dungeon.desc.4'),
    difficulty: 4,
    recommendedLevel: 12,
    rewards: ['Legendary Weapon', 'Rare Materials'],
    status: 'locked',
    floors: 12,
    enemyTable: [
      { id: 'dragon', weight: 40 },
      { id: 'phoenix', weight: 35 },
      { id: 'orc', weight: 25 }
    ],
    fixedBosses: {
      6: ['dragon'],
      12: ['dragon', 'dragon']
    },
    lotteryMethod: 'weighted_random',
    enemyCount: { min: 2, max: 3 }
  },
  {
    id: 5,
    name: t('dungeon.5'),
    description: t('dungeon.desc.5'),
    difficulty: 5,
    recommendedLevel: 15,
    rewards: ['Ultimate Treasure', 'Ancient Knowledge'],
    status: 'locked',
    floors: 15,
    enemyTable: [
      { id: 'dragon', weight: 50 },
      { id: 'phoenix', weight: 50 }
    ],
    fixedBosses: {
      7: ['dragon', 'phoenix'],
      15: ['dragon', 'phoenix', 'dragon']
    },
    lotteryMethod: 'weighted_random',
    enemyCount: { min: 2, max: 3 }
  }
]