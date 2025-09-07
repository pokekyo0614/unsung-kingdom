import dungeonFloors from '../data/dungeonFloors'

export class PassiveSkills {
  constructor(scene) {
    this.scene = scene
    this.activeSkills = new Map()
    this.battleEffects = {
      energyRecoveryLimit: null
    }
  }

  // パッシブスキルを初期化（バトル開始時に呼び出し）
  initializePassiveSkills(playerMonsters) {
    this.activeSkills.clear()
    this.resetBattleEffects()

    for (const monster of playerMonsters) {
      if (monster.id === 7) { // ビリケツのみ
        const skillId = this.getPassiveSkillId(monster.id, monster.level)
        if (skillId) {
          this.activeSkills.set(monster.id, {
            skillId,
            level: monster.level,
            monsterId: monster.id
          })
        }
      }
    }

    console.log('Biriketu passive skills initialized:', Array.from(this.activeSkills.keys()))
  }

  // モンスターIDとレベルからパッシブスキルIDを取得（ビリケツのみ）
  getPassiveSkillId(monsterId, level) {
    if (monsterId === 7) { // ビリケツ
      if (level >= 10) return 'biriketsulv10'
      if (level >= 7) return 'biriketsulv7'
      if (level >= 4) return 'biriketsulv4'
      return 'biriketsulv1'
    }
    return null
  }

  // バトル効果をリセット
  resetBattleEffects() {
    this.battleEffects = {
      energyRecoveryLimit: null
    }
  }

  // ボスフロア判定（現在はダンジョンの最後の階層と仮定）
  isBossFloor() {
    // CardBattleSceneから現在のフロア情報を取得
    const currentFloor = this.scene.battleData && this.scene.battleData.currentFloor ? this.scene.battleData.currentFloor : 1
    const selectedDungeon = this.scene.selectedDungeon
    
    // ダンジョンデータから総フロア数を取得
    if (selectedDungeon && dungeonFloors[selectedDungeon.id]) {
      const dungeonData = dungeonFloors[selectedDungeon.id]
      const totalFloors = dungeonData.floors ? dungeonData.floors.length : 1
      
      // 最後のフロアがボスフロア
      return currentFloor === totalFloors
    }
    
    // ダンジョンデータが取得できない場合はボスフロアではないと判定
    return false
  }

  // カードダメージの加算値を計算（ビリケツのみ）
  calculateDamageBonus(monsterId, cardData) {
    if (!this.isBossFloor()) return 0

    let totalBonus = 0

    // 個別スキルボーナス（そのカードの所有者がビリケツの場合のみ）
    if (monsterId === 7) {
      const skill = this.activeSkills.get(monsterId)
      if (skill) {
        switch (skill.skillId) {
          case 'biriketsulv1':
            totalBonus += 10
            break
          case 'biriketsulv4':
            totalBonus += 30
            break
        }
      }
    }

    // パーティ全体ボーナス（パーティにビリケツがいれば全てのカードに適用）
    for (const [_, skillData] of this.activeSkills) {
      if (skillData.monsterId === 7) {
        switch (skillData.skillId) {
          case 'biriketsulv7':
            totalBonus += 40
            break
          case 'biriketsulv10':
            totalBonus += 70
            break
        }
      }
    }

    return totalBonus
  }

  // カードコストの減少値を計算（ビリケツのみ）
  calculateCostReduction(monsterId, cardData) {
    if (!this.isBossFloor()) return 0

    // パーティ全体のコスト減少効果（ビリケツlv10のみ）
    for (const [_, skillData] of this.activeSkills) {
      if (skillData.monsterId === 7 && skillData.skillId === 'biriketsulv10') {
        return 1
      }
    }

    return 0
  }

  // エナジー回復制限を適用
  applyEnergyRecoveryLimit(cardEffect, cardEffectValue) {
    if (cardEffect === 'energyLimit' && cardEffectValue) {
      this.battleEffects.energyRecoveryLimit = cardEffectValue
      console.log('Energy recovery limit applied:', cardEffectValue)
    }
  }

  // エナジー回復制限を取得
  getEnergyRecoveryLimit() {
    return this.battleEffects.energyRecoveryLimit
  }

  // エナジー回復制限をクリア（ターン終了時）
  clearEnergyRecoveryLimit() {
    this.battleEffects.energyRecoveryLimit = null
  }

  // 全体攻撃かどうかを判定
  isAreaOfEffect(cardData) {
    return cardData.effect === 'aoe'
  }

  // デバッグ用：アクティブなパッシブスキルを取得
  getActiveSkills() {
    return Array.from(this.activeSkills.entries()).map(([monsterId, skillData]) => ({
      monsterId,
      skillId: skillData.skillId,
      level: skillData.level
    }))
  }
}