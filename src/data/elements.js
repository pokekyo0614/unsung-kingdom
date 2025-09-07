// 属性タイプ定数
// カードとモンスターで共通使用する属性定義

export const ELEMENTS = {
  FIRE: 'fire',
  WATER: 'water',
  WOOD: 'wood',
  LIGHT: 'light',
  DARK: 'dark',
  COLORLESS: 'colorless'
}

// 後方互換性のため
export const CARD_ELEMENTS = ELEMENTS

// カードエフェクト定数
export const CARD_EFFECTS = {
  AREA_ATTACK: 'area_attack',
  POISON: 'poison',
  HEAL: 'heal',
  FORGE_RANDOM: 'forge_random',
  FORGE_ALL: 'forge_all',
  MANA_DANCE: 'mana_dance'
}

export default ELEMENTS