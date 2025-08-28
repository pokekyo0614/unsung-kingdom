// アイテムタイプ
//   1: 消耗品 (回復系)
//   2: 素材 (クラフト用)
//   3: キーアイテム (ストーリー進行用)
//   4: 宝物 (売却専用)
//   5: その他

export default [
  // 消耗品
  { id: 1, name: t('item.healthPotion'), type: 1, description: t('item.healthPotionDesc'), icon: 'potion_red', effect: 'heal', value: 50, sellPrice: 25 },
  { id: 2, name: t('item.manaPotion'), type: 1, description: t('item.manaPotionDesc'), icon: 'potion_blue', effect: 'mana', value: 30, sellPrice: 15 },
  { id: 3, name: t('item.antidote'), type: 1, description: t('item.antidoteDesc'), icon: 'potion_green', effect: 'cure_poison', value: 1, sellPrice: 1 },

  // 素材
  { id: 11, name: t('item.mandrakeRoot'), type: 2, description: t('item.mandrakeRootDesc'), icon: 'herb_root', effect: null, value: 0, sellPrice: 10 },
  { id: 12, name: t('item.magicStone'), type: 2, description: t('item.magicStoneDesc'), icon: 'crystal_blue', effect: null, value: 0, sellPrice: 20 },
  { id: 13, name: t('item.waterVial'), type: 2, description: t('item.waterVialDesc'), icon: 'vial_water', effect: null, value: 0, sellPrice: 5 },
  { id: 14, name: t('item.kelunneFeather'), type: 2, description: t('item.kelunneFeatherDesc'), icon: 'feather', effect: null, value: 0, sellPrice: 30 },
  { id: 15, name: t('item.dragonScale'), type: 2, description: t('item.dragonScaleDesc'), icon: 'scale_red', effect: null, value: 0, sellPrice: 50 },

  // キーアイテム
  { id: 21, name: t('item.mysteriousKey'), type: 3, description: t('item.mysteriousKeyDesc'), icon: 'key_gold', effect: null, value: 0, sellPrice: 0 },
  { id: 22, name: t('item.dariosDagger'), type: 3, description: t('item.dariosDaggerDesc'), icon: 'dagger_cursed', effect: null, value: 0, sellPrice: 0 },
  { id: 23, name: t('item.mariannesCharm'), type: 3, description: t('item.mariannesCharmDesc'), icon: 'charm_holy', effect: null, value: 0, sellPrice: 0 },

  // 宝物
  { id: 31, name: t('item.ancientCoin'), type: 4, description: t('item.ancientCoinDesc'), icon: 'coin_gold', effect: null, value: 100, sellPrice: 100 },
  { id: 32, name: t('item.silverChalice'), type: 4, description: t('item.silverChaliceDesc'), icon: 'chalice_silver', effect: null, value: 250, sellPrice: 250 },
  { id: 33, name: t('item.jeweledRing'), type: 4, description: t('item.jeweledRingDesc'), icon: 'ring_ruby', effect: null, value: 500, sellPrice: 500 },

  // その他
  { id: 41, name: t('item.apple'), type: 5, description: t('item.appleDesc'), icon: 'apple_red', effect: null, value: 0, sellPrice: 2 },
  { id: 42, name: t('item.bread'), type: 5, description: t('item.breadDesc'), icon: 'bread_brown', effect: null, value: 0, sellPrice: 3 },
  { id: 43, name: t('item.wine'), type: 5, description: t('item.wineDesc'), icon: 'bottle_wine', effect: null, value: 0, sellPrice: 8 }
]