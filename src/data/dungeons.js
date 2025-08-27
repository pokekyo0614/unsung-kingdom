export default [
  {
    id: 1,
    name: t('dungeon.1'),
    description: t('dungeon.desc.1'),
    difficulty: 1,
    recommendedLevel: 3,
    rewards: ['Gold', 'Experience'],
    status: 'available'
  },
  {
    id: 2,
    name: t('dungeon.2'),
    description: t('dungeon.desc.2'),
    difficulty: 2,
    recommendedLevel: 5,
    rewards: ['Rare Weapon', 'Gold'],
    status: 'available'
  },
  {
    id: 3,
    name: t('dungeon.3'),
    description: t('dungeon.desc.3'),
    difficulty: 3,
    recommendedLevel: 8,
    rewards: ['Magic Artifact', 'Experience'],
    status: 'available'
  },
  {
    id: 4,
    name: t('dungeon.4'),
    description: t('dungeon.desc.4'),
    difficulty: 4,
    recommendedLevel: 12,
    rewards: ['Legendary Weapon', 'Rare Materials'],
    status: 'locked'
  },
  {
    id: 5,
    name: t('dungeon.5'),
    description: t('dungeon.desc.5'),
    difficulty: 5,
    recommendedLevel: 15,
    rewards: ['Ultimate Treasure', 'Ancient Knowledge'],
    status: 'locked'
  }
]