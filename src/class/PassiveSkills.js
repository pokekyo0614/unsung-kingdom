// パッシブスキルシステム
// ビリケツ専用のパッシブスキル効果を管理
import dungeonFloors from '../data/dungeonFloors'
import storage from '../data/storage'

export default class PassiveSkills {
  constructor(scene) {
    this.scene = scene
  }

  // ボスフロア判定
  // 各ダンジョンの最終フロアをボスフロアとして判定
  isBossFloor() {
    if (!this.scene.selectedDungeon || !this.scene.battleData) {
      return false
    }

    // dungeonFloorsから実際のダンジョンデータを取得
    const dungeonId = this.scene.selectedDungeon.id
    const dungeonData = dungeonFloors[dungeonId]
    
    if (!dungeonData || !dungeonData.floors) {
      return false
    }

    const currentFloor = this.scene.battleData.currentFloor || 1
    const totalFloors = dungeonData.floors.length
    
    // 最終フロアがボスフロア
    return currentFloor === totalFloors
  }

  // ビリケツのレベル別パッシブスキル効果を取得
  getBiriketzuPassiveEffects(level) {
    const effects = {
      cardPowerBonus: 0,
      energyBonus: 0,
      drawOnCardPlay: false
    }

    if (level >= 1) {
      // レベル1: カード威力+10
      effects.cardPowerBonus = 10
    }
    if (level >= 2) {
      // レベル2: カード威力+12
      effects.cardPowerBonus = 12
    }
    if (level >= 3) {
      // レベル3: カード威力+15
      effects.cardPowerBonus = 15
    }
    if (level >= 4) {
      // レベル4: エナジー+1追加
      effects.energyBonus = 1
    }
    if (level >= 5) {
      // レベル5: カード威力+18
      effects.cardPowerBonus = 18
    }
    if (level >= 6) {
      // レベル6: カード威力+20
      effects.cardPowerBonus = 20
    }
    if (level >= 7) {
      // レベル7: カードドロー追加
      effects.drawOnCardPlay = true
    }
    if (level >= 8) {
      // レベル8: カード威力+25
      effects.cardPowerBonus = 25
    }
    if (level >= 9) {
      // レベル9: 効果維持
      effects.cardPowerBonus = 25
    }
    if (level >= 10) {
      // レベル10: 覚醒 - カード威力+30、エナジー+2
      effects.cardPowerBonus = 30
      effects.energyBonus = 2
    }

    return effects
  }

  // パーティ内のビリケツのパッシブスキル効果を計算
  calculatePassiveEffects() {
    const isBoss = this.isBossFloor()
    
    if (!isBoss) {
      return {
        cardPowerBonus: 0,
        energyBonus: 0,
        drawOnCardPlay: false
      }
    }

    let totalCardPowerBonus = 0
    let totalEnergyBonus = 0
    let hasDrawOnCardPlay = false

    // ストレージから選択されたモンスターをチェック
    if (storage.state.selectedMonsters) {
      storage.state.selectedMonsters.forEach(monsterId => {
        if (monsterId === 7) { // ビリケツのID
          const effects = this.getBiriketzuPassiveEffects(1) // レベル1で実装
          totalCardPowerBonus = Math.max(totalCardPowerBonus, effects.cardPowerBonus)
          totalEnergyBonus = Math.max(totalEnergyBonus, effects.energyBonus)
          if (effects.drawOnCardPlay) {
            hasDrawOnCardPlay = true
          }
        }
      })
    }

    return {
      cardPowerBonus: totalCardPowerBonus,
      energyBonus: totalEnergyBonus,
      drawOnCardPlay: hasDrawOnCardPlay
    }
  }

  // カードの威力にパッシブスキルボーナスを適用
  applyCardPowerBonus(basePower) {
    const effects = this.calculatePassiveEffects()
    return basePower + effects.cardPowerBonus
  }

  // ターン開始時のエナジーボーナスを取得
  getTurnStartEnergyBonus() {
    const effects = this.calculatePassiveEffects()
    return effects.energyBonus
  }

  // カードプレイ時のドロー効果があるかチェック
  shouldDrawOnCardPlay() {
    const effects = this.calculatePassiveEffects()
    return effects.drawOnCardPlay
  }

  // パッシブスキルの説明テキストを取得（デバッグ用）
  getPassiveSkillDescription(monsterId, level) {
    if (monsterId !== 7) return '' // ビリケツ以外は空文字

    const effects = this.getBiriketzuPassiveEffects(level)
    let description = 'パッシブスキル（ボスフロア限定）: '
    
    if (effects.cardPowerBonus > 0) {
      description += `カード威力+${effects.cardPowerBonus} `
    }
    if (effects.energyBonus > 0) {
      description += `ターン開始時エナジー+${effects.energyBonus} `
    }
    if (effects.drawOnCardPlay) {
      description += 'カードプレイ時カードドロー '
    }

    if (level >= 10) {
      description = '【覚醒】' + description
    }

    return description.trim()
  }
}