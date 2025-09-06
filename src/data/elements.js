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

// カードエフェクトタイプ定数
export const CARD_EFFECTS = {
  NONE: 'none',           // 効果なし
  AREA_ATTACK: 'area_attack',  // 全体攻撃
  HEAL: 'heal',          // 回復
  BUFF: 'buff',          // バフ効果
  DEBUFF: 'debuff',      // デバフ効果
  NEXT_DAMAGE_BOOST: 'next_damage_boost',  // 次のダメージ増加効果
  POISON: 'poison',      // 毒マーカー付与
  FORGE_RANDOM: 'forge_random',  // 手札ランダムカード威力アップ
  FORGE_ALL: 'forge_all',  // 手札全カード威力アップ
  MANA_DANCE: 'mana_dance'  // マナの踊り: HP回復 + コスト1カード全てのコストを0にする
}

export default ELEMENTS