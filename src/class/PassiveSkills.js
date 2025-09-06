// パッシブスキルシステム
// ビリケツ専用のパッシブスキル効果を管理
import dungeonFloors from '../data/dungeonFloors'
import storage from '../data/storage'

export default class PassiveSkills {
  constructor(scene) {
    this.scene = scene
    
    // ちびドワーフのパッシブスキル状態管理
    this.cardsPlayedThisBattle = 0  // このバトルでプレイしたカード数
    
    // フェアリーのパッシブスキル状態管理
    this.fairyCardsPlayed = 0       // フェアリーのカードプレイ回数（ドロー間隔用）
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

  // レベル取得メソッド
  getMonsterLevel(monsterId) {
    if (!storage.state.monsters) {
      return 1
    }
    
    const ownedMonster = storage.state.monsters.find(m => m.monster_id === monsterId)
    
    // levelプロパティが存在しない、またはundefinedの場合は1を返す
    const level = (ownedMonster && ownedMonster.level !== undefined) ? ownedMonster.level : 1
    
    return level
  }

  // スライムのレベル別パッシブスキル効果を取得
  getSlimePassiveEffects(level) {
    const effects = {
      damageReduction: 1.0, // 1.0 = 軽減なし
      turnStartBlock: 0,
      drawOnDamage: false
    }

    if (level >= 1) {
      // レベル1-2: ダメージ軽減0.9倍
      effects.damageReduction = 0.9
    }
    if (level >= 3) {
      // レベル3: ダメージ軽減0.88倍
      effects.damageReduction = 0.88
    }
    if (level >= 4) {
      // レベル4: ターン開始時ブロック20
      effects.turnStartBlock = 20
    }
    if (level >= 5) {
      // レベル5: ダメージ軽減0.85倍、ブロック30
      effects.damageReduction = 0.85
      effects.turnStartBlock = 30
    }
    if (level >= 6) {
      // レベル6: 効果維持
      effects.damageReduction = 0.85
      effects.turnStartBlock = 30
    }
    if (level >= 7) {
      // レベル7: ブロック50、ダメージ時カードドロー
      effects.turnStartBlock = 50
      effects.drawOnDamage = true
    }
    if (level >= 8) {
      // レベル8: ダメージ軽減0.82倍、ブロック70
      effects.damageReduction = 0.82
      effects.turnStartBlock = 70
    }
    if (level >= 9) {
      // レベル9: 効果維持
      effects.damageReduction = 0.82
      effects.turnStartBlock = 70
    }
    if (level >= 10) {
      // レベル10: 覚醒 - ダメージ軽減0.6倍、ブロック100
      effects.damageReduction = 0.6
      effects.turnStartBlock = 100
    }

    return effects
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

  // ちびドワーフのレベル別パッシブスキル効果を取得
  getChibiDwarfPassiveEffects(level) {
    const effects = {
      cardPowerMultiplier: 1.0,   // カード威力倍率
      poisonBonusDamage: 0,       // 毒マーカー対象への追加ダメージ
      forgeOnCardPlay: 0,         // カードプレイ時の鍛冶効果
      forgeInterval: 0,           // 鍛冶効果の発動間隔（プレイ回数）
      poisonAttackBonus: 0        // レベル10専用：毒マーカー対象への攻撃時追加ダメージ
    }

    if (level >= 1) {
      effects.cardPowerMultiplier = 1.1
    }
    if (level >= 3) {
      effects.cardPowerMultiplier = 1.15
    }
    if (level >= 4) {
      effects.poisonBonusDamage = 5
    }
    if (level >= 5) {
      effects.cardPowerMultiplier = 1.2
      effects.poisonBonusDamage = 7
    }
    if (level >= 7) {
      effects.forgeInterval = 3
      effects.forgeOnCardPlay = 5
    }
    if (level >= 8) {
      effects.cardPowerMultiplier = 1.25
      effects.poisonBonusDamage = 10
    }
    if (level >= 10) {
      // レベル10: 覚醒
      effects.cardPowerMultiplier = 1.5
      effects.forgeInterval = 2
      effects.forgeOnCardPlay = 5
      effects.poisonAttackBonus = 10
    }

    return effects
  }

  // フェアリーのレベル別パッシブスキル効果を取得
  getFairyPassiveEffects(level) {
    const effects = {
      costReductionChance: 0,     // コスト1カードのコスト0化確率
      blockGain: 0,               // コスト減少時のブロック獲得
      drawOnCostReduction: false, // コスト減少時のカードドロー（レベル10）
      cardPlayDrawInterval: 0     // カードプレイ回数ごとのドロー（レベル7+）
    }

    if (level >= 1) {
      effects.costReductionChance = 0.1 // 10%
    }
    if (level >= 2) {
      effects.costReductionChance = 0.12 // 12%
    }
    if (level >= 3) {
      effects.costReductionChance = 0.15 // 15%
    }
    if (level >= 4) {
      effects.costReductionChance = 0.15 // 15% (レベル3と同じ)
      effects.blockGain = 30
    }
    if (level >= 5) {
      effects.costReductionChance = 0.18 // 18%
      effects.blockGain = 50
    }
    if (level >= 6) {
      effects.costReductionChance = 0.18 // 18% (レベル5と同じ)
      effects.blockGain = 50
    }
    if (level >= 7) {
      effects.costReductionChance = 0.2 // 20%
      effects.blockGain = 70
      effects.cardPlayDrawInterval = 4 // 4枚プレイごとにドロー
    }
    if (level >= 8) {
      effects.costReductionChance = 0.22 // 22%
      effects.blockGain = 90
    }
    if (level >= 9) {
      // レベル9は効果維持
    }
    if (level >= 10) {
      // レベル10: 覚醒
      effects.costReductionChance = 0.3 // 30%
      effects.blockGain = 130
      effects.drawOnCostReduction = true
    }

    return effects
  }

  // パーティ内のビリケツのパッシブスキル効果を計算
  calculatePassiveEffects() {
    const isBoss = this.isBossFloor()
    
    let totalCardPowerBonus = 0
    let totalEnergyBonus = 0
    let hasDrawOnCardPlay = false
    
    // スライム用の効果
    let damageReduction = 1.0
    let turnStartBlock = 0
    let hasDrawOnDamage = false

    // ストレージから選択されたモンスターをチェック
    if (storage.state.selectedMonsters) {
      storage.state.selectedMonsters.forEach(monsterId => {
        // スライム（ID: 1）の処理
        if (monsterId === 1) {
          const level = this.getMonsterLevel(monsterId)
          const slimeEffects = this.getSlimePassiveEffects(level)
          
          // スライムの効果は常に有効
          damageReduction = Math.min(damageReduction, slimeEffects.damageReduction)
          turnStartBlock = Math.max(turnStartBlock, slimeEffects.turnStartBlock)
          if (slimeEffects.drawOnDamage) {
            hasDrawOnDamage = true
          }
        }
        
        // ビリケツ（ID: 7）の処理（ボスフロア限定）
        if (monsterId === 7 && isBoss) {
          const level = this.getMonsterLevel(monsterId)
          const biriketzuEffects = this.getBiriketzuPassiveEffects(level)
          totalCardPowerBonus = Math.max(totalCardPowerBonus, biriketzuEffects.cardPowerBonus)
          totalEnergyBonus = Math.max(totalEnergyBonus, biriketzuEffects.energyBonus)
          if (biriketzuEffects.drawOnCardPlay) {
            hasDrawOnCardPlay = true
          }
        }
        
        // ちびドワーフ（ID: 8）の処理（常に有効）
        if (monsterId === 8) {
          const level = this.getMonsterLevel(monsterId)
          this.chibidwarfEffects = this.getChibiDwarfPassiveEffects(level)
        }
        
        // フェアリー（ID: 9）の処理（常に有効）
        if (monsterId === 9) {
          const level = this.getMonsterLevel(monsterId)
          this.fairyEffects = this.getFairyPassiveEffects(level)
        }
      })
    }

    return {
      cardPowerBonus: totalCardPowerBonus,
      energyBonus: totalEnergyBonus,
      drawOnCardPlay: hasDrawOnCardPlay,
      damageReduction: damageReduction,
      turnStartBlock: turnStartBlock,
      drawOnDamage: hasDrawOnDamage
    }
  }

  // カードの威力にパッシブスキルボーナスを適用
  applyCardPowerBonus(basePower, cardInstance = null) {
    const effects = this.calculatePassiveEffects()
    let finalPower = basePower + effects.cardPowerBonus
    
    // ちびドワーフの倍率効果を適用（ちびドワーフのカードのみ）
    if (this.chibidwarfEffects && this.chibidwarfEffects.cardPowerMultiplier > 1.0 && cardInstance) {
      const isChibiDwarfCard = this.isChibiDwarfCard(cardInstance)
      if (isChibiDwarfCard) {
        finalPower = Math.floor(finalPower * this.chibidwarfEffects.cardPowerMultiplier)
        console.log(`Applied chibi dwarf card power multiplier ${this.chibidwarfEffects.cardPowerMultiplier}x to ${cardInstance.name}`)
      }
    }
    
    return finalPower
  }

  // ちびドワーフのカードかどうかを判定
  isChibiDwarfCard(cardInstance) {
    // ちびドワーフのカードID範囲: 63-72
    return cardInstance && cardInstance.id >= 63 && cardInstance.id <= 72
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

  // ダメージ軽減率を取得
  getDamageReduction() {
    const effects = this.calculatePassiveEffects()
    

    
    return effects.damageReduction
  }

  // ターン開始時ブロック量を取得
  getTurnStartBlock() {
    const effects = this.calculatePassiveEffects()
    return effects.turnStartBlock
  }

  // ダメージ時のドロー効果があるかチェック
  shouldDrawOnDamage() {
    const effects = this.calculatePassiveEffects()
    return effects.drawOnDamage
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

  // ちびドワーフ用メソッド
  // カードプレイ時の処理（鍛冶効果など）
  onCardPlayed() {
    this.cardsPlayedThisBattle++
    
    if (!this.chibidwarfEffects || this.chibidwarfEffects.forgeInterval === 0) {
      return
    }
    
    // 指定回数のカードをプレイした時に鍛冶効果を発動
    if (this.cardsPlayedThisBattle % this.chibidwarfEffects.forgeInterval === 0) {
      const powerBonus = this.chibidwarfEffects.forgeOnCardPlay
      if (powerBonus > 0) {
        // レベル10は全カード強化、それ以外はランダム
        const isLevel10 = this.chibidwarfEffects.forgeInterval === 2
        
        if (isLevel10) {
          this.scene.cardManager.enhanceAllCards(powerBonus, true) // バトル永続
          console.log(`Chibi dwarf passive: Enhanced all cards (+${powerBonus}) - awakened ability`)
        } else {
          this.scene.cardManager.enhanceRandomCard(powerBonus, false) // ターン限定
          console.log(`Chibi dwarf passive: Enhanced random card (+${powerBonus}) after ${this.cardsPlayedThisBattle} cards played`)
        }
      }
    }
  }

  // 毒マーカー対象への追加ダメージを取得
  getPoisonBonusDamage(targetEnemyId) {
    if (!this.chibidwarfEffects || this.chibidwarfEffects.poisonBonusDamage === 0) {
      return 0
    }
    
    // 対象が毒マーカーを持っているかチェック
    if (this.scene.hasPoisonMarker && this.scene.hasPoisonMarker(targetEnemyId)) {
      return this.chibidwarfEffects.poisonBonusDamage
    }
    
    return 0
  }

  // 毒マーカー対象への攻撃時追加ダメージ（レベル10専用）
  getPoisonAttackBonus(targetEnemyId) {
    if (!this.chibidwarfEffects || this.chibidwarfEffects.poisonAttackBonus === 0) {
      return 0
    }
    
    // 対象が毒マーカーを持っているかチェック
    if (this.scene.hasPoisonMarker && this.scene.hasPoisonMarker(targetEnemyId)) {
      return this.chibidwarfEffects.poisonAttackBonus
    }
    
    return 0
  }

  // フェアリー用メソッド
  // コスト1カードのコスト軽減をチェックする
  checkFairyCostReduction(originalCost) {
    if (!this.fairyEffects || originalCost !== 1) {
      return { newCost: originalCost, triggered: false }
    }
    
    const chance = this.fairyEffects.costReductionChance
    if (Math.random() < chance) {
      console.log(`Fairy passive triggered! Cost reduced from ${originalCost} to 0`)
      
      // ブロック獲得
      if (this.fairyEffects.blockGain > 0) {
        this.scene.playerBlock = (this.scene.playerBlock || 0) + this.fairyEffects.blockGain
        this.scene.updateBlockDisplay()
        console.log(`Fairy passive: Gained ${this.fairyEffects.blockGain} block`)
      }
      
      // レベル10のカードドロー
      if (this.fairyEffects.drawOnCostReduction && this.scene.cardManager) {
        const currentHandSize = this.scene.cardManager.hand.filter(card => card !== null).length
        if (currentHandSize < 7) {
          this.scene.cardManager.drawCards(1)
          console.log('Fairy passive: Drew 1 card (Level 10 awakened)')
        }
      }
      
      return { newCost: 0, triggered: true }
    }
    
    return { newCost: originalCost, triggered: false }
  }
  
  // フェアリーのカードプレイ時処理（ドロー間隔管理）
  onFairyCardPlayed() {
    if (!this.fairyEffects || this.fairyEffects.cardPlayDrawInterval === 0) {
      return
    }
    
    this.fairyCardsPlayed++
    
    // 指定回数プレイごとにカードドロー
    if (this.fairyCardsPlayed % this.fairyEffects.cardPlayDrawInterval === 0) {
      if (this.scene.cardManager) {
        const currentHandSize = this.scene.cardManager.hand.filter(card => card !== null).length
        if (currentHandSize < 7) {
          this.scene.cardManager.drawCards(1)
          console.log(`Fairy passive: Drew 1 card after ${this.fairyCardsPlayed} cards played`)
        }
      }
    }
  }
  
  // フェアリーのカードかどうか判定
  isFairyCard(cardInstance) {
    // フェアリーのカードID範囲: 79-82（基本）、73-78（進化）
    return cardInstance && ((cardInstance.id >= 79 && cardInstance.id <= 82) || 
                           (cardInstance.id >= 73 && cardInstance.id <= 78))
  }
}