import config from '../data/config'
import dungeonFloors from '../data/dungeonFloors'

export default class EnemyManager {
  constructor (scene) {
    this.scene = scene
    this.enemies = []
  }

  // 敵を初期化
  initializeEnemies (selectedDungeon) {
    this.enemies = []
    
    // 選択されたダンジョンの階層データを取得（モンスター用）
    const dungeonDataForMonster = selectedDungeon && dungeonFloors[selectedDungeon.id] 
      ? dungeonFloors[selectedDungeon.id] 
      : null
    
    if (dungeonDataForMonster && dungeonDataForMonster.floors[0] && dungeonDataForMonster.floors[0].monsters.length > 0) {
      const firstFloorMonsters = dungeonDataForMonster.floors[0].monsters
      const monsterCount = firstFloorMonsters.length
      
      // 画面幅960pxに対してバランス良く配置
      let spacing
      let startX
      
      if (monsterCount === 1) {
        startX = config.WIDTH / 2 // 中央に配置
      } else if (monsterCount === 2) {
        spacing = 300
        startX = config.WIDTH / 2 - spacing / 2
      } else if (monsterCount === 3) {
        spacing = 200
        startX = config.WIDTH / 2 - spacing
      } else {
        spacing = 150
        startX = config.WIDTH / 2 - ((monsterCount - 1) * spacing / 2)
      }
      
      firstFloorMonsters.forEach((monster, index) => {
        const enemySprite = `enemy/${monster.sprite.replace('.png', '')}`
        const xPos = monsterCount === 1 ? startX : startX + (index * spacing)
        this.createEnemy(xPos, config.HEIGHT / 2 - 50, enemySprite, monster)
      })
    } else {
      // デフォルト
      const defaultMonster = { key: 'goblin', name: 'ゴブリン', hp: 20, atk: 3 }
      this.createEnemy(config.WIDTH / 2, config.HEIGHT / 2 - 50, 'enemy/goblin', defaultMonster)
    }
  }

  // 個別の敵を作成
  createEnemy (x, y, sprite, monsterData) {
    const enemy = this.scene.add.sprite(x, y, sprite)
    enemy.setScale(1)
    enemy.setInteractive()
    
    // 敵スプライトクリック時の処理
    enemy.on('pointerdown', () => {
      this.scene.selectTarget(this.enemies.find(e => e.sprite === enemy))
    })
    
    // ホバーエフェクト
    enemy.on('pointerover', () => {
      enemy.setTint(0xaaaaaa)
    })
    
    enemy.on('pointerout', () => {
      enemy.clearTint()
    })
    
    // モンスターのHPバーを追加
    const hpBarWidth = 80
    const hpBarHeight = 8
    const hpBarY = enemy.y + 60
    
    // HPバーの背景
    const hpBarBg = this.scene.add.rectangle(x, hpBarY, hpBarWidth, hpBarHeight, 0x333333, 1)
    hpBarBg.setStrokeStyle(1, 0x666666)
    
    // HPバー本体
    const hpBar = this.scene.add.rectangle(x, hpBarY, hpBarWidth, hpBarHeight, 0x00ff00, 1)
    
    // HP数値表示
    const hpText = this.scene.add.text(x, hpBarY + 15, `${monsterData.hp}/${monsterData.hp}`, {
      fontSize: 12,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString,
      stroke: config.COLORS.dark.toColorString,
      strokeThickness: 1
    }).setOrigin(0.5, 0.5)
    
    // モンスター名表示
    const nameText = this.scene.add.text(x, enemy.y - 50, monsterData.name, {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString,
      stroke: config.COLORS.dark.toColorString,
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    this.enemies.push({
      sprite: enemy,
      hpBar: hpBar,
      hpBarBg: hpBarBg,
      hpText: hpText,
      nameText: nameText,
      currentHP: monsterData.hp,
      maxHP: monsterData.hp,
      currentBlock: 0, // 敵のブロック値を初期化
      nextDamageBonus: 0, // 次のダメージボーナスを初期化
      poisonStacks: 0, // 毒スタック数を初期化
      data: monsterData
    })
  }

  // 指定された敵にダメージを与える（ブロック対応）
  dealDamageToEnemy (enemy, damage) {
    if (enemy && enemy.currentHP > 0) {
      // 次のダメージボーナスを適用
      let totalDamage = damage
      if (enemy.nextDamageBonus > 0) {
        totalDamage += enemy.nextDamageBonus

        enemy.nextDamageBonus = 0 // ボーナスを消費
      }
      
      // ちびドワーフの毒マーカー対象への追加ダメージを適用
      if (this.scene.passiveSkills) {
        const poisonBonus = this.scene.passiveSkills.getPoisonBonusDamage(enemy.id)
        const poisonAttackBonus = this.scene.passiveSkills.getPoisonAttackBonus(enemy.id)
        const totalPoisonBonus = poisonBonus + poisonAttackBonus
        
        if (totalPoisonBonus > 0) {
          totalDamage += totalPoisonBonus

        }
      }
      
      let remainingDamage = totalDamage
      
      // まずブロックからダメージを減らす
      if (enemy.currentBlock > 0) {
        const blockDamage = Math.min(enemy.currentBlock, remainingDamage)
        enemy.currentBlock -= blockDamage
        remainingDamage -= blockDamage

      }
      
      // 残りダメージをHPから減らす
      if (remainingDamage > 0) {
        enemy.currentHP -= remainingDamage
        if (enemy.currentHP < 0) enemy.currentHP = 0

      }
      
      this.updateEnemyHP(enemy)
      
      // デバフ表示を更新
      this.updateEnemyDebuffDisplay(enemy)
      
      // 敵が倒された場合の処理
      if (enemy.currentHP <= 0) {
        this.removeDefeatedEnemy(enemy)
        
        // 全ての敵が倒されたかチェック
        this.checkAllEnemiesDefeated()
      }
      
      return true
    }
    return false
  }

  // 最もHPの少ない敵にダメージを与える
  dealDamageToLowestHPEnemy (damage) {
    const target = this.findLowestHPEnemy()
    if (target) {
      this.dealDamageToEnemy(target, damage)
      return target
    }
    return null
  }

  // 全体攻撃：生きている全ての敵にダメージを与える
  dealAreaDamage (damage) {
    const aliveEnemies = this.enemies.filter(enemy => enemy.currentHP > 0)
    
    if (aliveEnemies.length === 0) {
      return
    }
    

    
    // 画面震動エフェクト
    this.scene.cameras.main.shake(300, 0.01)
    
    // 全体フラッシュエフェクト
    const flash = this.scene.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0xffffff, 0.3)
    flash.setOrigin(0, 0)
    flash.setAlpha(0)
    
    // フラッシュアニメーション
    this.scene.tweens.add({
      targets: flash,
      alpha: 0.8,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        flash.destroy()
      }
    })
    
    // 各敵にダメージを順次適用（視覚効果のため）
    let damageIndex = 0
    const applyDamageSequentially = () => {
      if (damageIndex >= aliveEnemies.length) {
        return
      }
      
      const enemy = aliveEnemies[damageIndex]
      if (enemy.currentHP > 0) {
        // 敵にダメージエフェクト
        enemy.sprite.setTint(0xff6666)
        
        // ダメージを適用
        this.dealDamageToEnemy(enemy, damage)
        
        // 色合いを戻す
        this.scene.time.delayedCall(200, () => {
          enemy.sprite.clearTint()
        })
      }
      
      damageIndex++
      
      // 次の敵へのダメージは少し遅らせる
      this.scene.time.delayedCall(100, applyDamageSequentially)
    }
    
    // ダメージ適用開始
    applyDamageSequentially()
  }

  // 最もHPの少ない敵を見つける
  findLowestHPEnemy () {
    let lowestHPEnemy = null
    let lowestHP = Infinity
    
    this.enemies.forEach(enemy => {
      if (enemy.currentHP > 0 && enemy.currentHP < lowestHP) {
        lowestHP = enemy.currentHP
        lowestHPEnemy = enemy
      }
    })
    
    return lowestHPEnemy
  }

  // 敵のHP表示を更新
  updateEnemyHP (enemy) {
    // HPバーの幅を更新
    const hpPercentage = enemy.currentHP / enemy.maxHP
    const maxBarWidth = 80
    const currentBarWidth = maxBarWidth * hpPercentage
    enemy.hpBar.width = currentBarWidth
    
    // HPバーの色を更新
    if (hpPercentage > 0.6) {
      enemy.hpBar.fillColor = 0x00ff00 // 緑
    } else if (hpPercentage > 0.3) {
      enemy.hpBar.fillColor = 0xffff00 // 黄
    } else {
      enemy.hpBar.fillColor = 0xff0000 // 赤
    }
    
    // HPテキストを更新
    enemy.hpText.setText(`${enemy.currentHP}/${enemy.maxHP}`)
  }

  // 敵のデバフ表示を更新
  updateEnemyDebuffDisplay (enemy) {
    // 既存の全てのアイコンを削除
    this.destroyAllIcons(enemy)
    
    let iconXOffset = 25
    
    // 次のダメージボーナス（酸状態異常）がある場合、デバフアイコンを表示
    if (enemy.nextDamageBonus > 0) {
      enemy.debuffIcon = this.scene.add.text(enemy.sprite.x + iconXOffset, enemy.sprite.y - 25, `酸+${enemy.nextDamageBonus}`, {
        fontSize: 12,
        fontFamily: config.FONTS.UI,
        fill: '#ffff00', // 酸は黄色で表示
        stroke: '#000000',
        strokeThickness: 1
      }).setOrigin(0.5, 0.5)
      iconXOffset += 40 // 次のアイコンのために位置をずらす
    }
    
    // 毒状態異常がある場合、毒アイコンを表示
    if (enemy.poisonStacks > 0) {
      enemy.poisonIcon = this.scene.add.text(enemy.sprite.x + iconXOffset, enemy.sprite.y - 25, `毒${enemy.poisonStacks}`, {
        fontSize: 12,
        fontFamily: config.FONTS.UI,
        fill: '#00ff00', // 毒は緑色で表示
        stroke: '#000000',
        strokeThickness: 1
      }).setOrigin(0.5, 0.5)
    }
  }

  // 倒された敵を削除
  removeDefeatedEnemy (defeatedEnemy) {
    // アイテムドロップ処理
    this.processItemDrop(defeatedEnemy)
    
    // 倒された敵が選択中だった場合、選択をクリア
    if (this.scene.selectedTarget === defeatedEnemy) {
      this.scene.clearTargetSelection()
    }
    
    // 敵の表示を削除
    defeatedEnemy.sprite.setVisible(false)
    defeatedEnemy.hpBar.setVisible(false)
    defeatedEnemy.hpBarBg.setVisible(false)
    defeatedEnemy.hpText.setVisible(false)
    defeatedEnemy.nameText.setVisible(false)
    
    // 全てのアイコンを削除
    this.destroyAllIcons(defeatedEnemy)
  }

  processItemDrop (defeatedEnemy) {
    // ドロップアイテムの処理
    if (defeatedEnemy.data && defeatedEnemy.data.dropItems) {
      for (let dropItem of defeatedEnemy.data.dropItems) {
        // ドロップ率判定
        if (Math.random() <= dropItem.chance) {
          // バトルシーンにドロップアイテムを記録
          if (!this.scene.droppedItems) {
            this.scene.droppedItems = []
          }
          this.scene.droppedItems.push({
            itemId: dropItem.itemId,
            enemyName: defeatedEnemy.data.name
          })
          

        }
      }
    }
  }

  // 生きている敵モンスターが攻撃を行う
  performEnemyAttacks (callback) {
    const aliveEnemies = this.enemies.filter(enemy => enemy.currentHP > 0)

    
    if (aliveEnemies.length === 0) {

      callback()
      return
    }
    
    let attackIndex = 0
    
    const performNextAttack = () => {
      if (attackIndex >= aliveEnemies.length) {
        callback()
        return
      }
      
      const enemy = aliveEnemies[attackIndex]
      const baseAtk = enemy.data.atk || 1
      const atkMultiplier = enemy.data.atkMultiplier || 1
      const atkSubtraction = enemy.data.atkSubtraction || 0
      
      // atk * 乗算値 - 減算値でダメージを計算
      const damage = Math.max(0, (baseAtk * atkMultiplier) - atkSubtraction)

      
      // プレイヤーにダメージを与える
      this.scene.takeDamage(damage)
      
      // 攻撃エフェクト（簡単な点滅）
      enemy.sprite.setTint(0xff0000)
      this.scene.time.delayedCall(300, () => {
        enemy.sprite.clearTint()
        attackIndex++
        this.scene.time.delayedCall(500, performNextAttack)
      })
    }
    
    performNextAttack()
  }

  // 全ての敵が倒されたかチェック
  checkAllEnemiesDefeated () {
    const aliveEnemies = this.enemies.filter(enemy => enemy.currentHP > 0)
    if (aliveEnemies.length === 0) {

      // CardBattleSceneに次の階層への進行を通知
      this.scene.advanceToNextFloor()
    }
  }

  // 指定された階層の敵を初期化
  initializeEnemiesForFloor (selectedDungeon, floorIndex) {
    // 既存の敵を削除
    this.clearAllEnemies()
    
    this.enemies = []
    
    // 選択されたダンジョンの階層データを取得
    const dungeonDataForMonster = selectedDungeon && dungeonFloors[selectedDungeon.id] 
      ? dungeonFloors[selectedDungeon.id] 
      : null
    
    if (dungeonDataForMonster && dungeonDataForMonster.floors[floorIndex] && dungeonDataForMonster.floors[floorIndex].monsters.length > 0) {
      const floorMonsters = dungeonDataForMonster.floors[floorIndex].monsters
      const monsterCount = floorMonsters.length
      
      // 画面幅960pxに対してバランス良く配置
      let spacing
      let startX
      
      if (monsterCount === 1) {
        startX = config.WIDTH / 2 // 中央に配置
      } else if (monsterCount === 2) {
        spacing = 300
        startX = config.WIDTH / 2 - spacing / 2
      } else if (monsterCount === 3) {
        spacing = 200
        startX = config.WIDTH / 2 - spacing
      } else {
        spacing = 150
        startX = config.WIDTH / 2 - ((monsterCount - 1) * spacing / 2)
      }
      
      floorMonsters.forEach((monster, index) => {
        const enemySprite = `enemy/${monster.sprite.replace('.png', '')}`
        const xPos = monsterCount === 1 ? startX : startX + (index * spacing)
        this.createEnemy(xPos, config.HEIGHT / 2 - 50, enemySprite, monster)
      })
    } else {
      // デフォルト
      const defaultMonster = { key: 'goblin', name: 'ゴブリン', hp: 20, atk: 3 }
      this.createEnemy(config.WIDTH / 2, config.HEIGHT / 2 - 50, 'enemy/goblin', defaultMonster)
    }
  }
  
  // 全ての敵を削除
  clearAllEnemies () {
    this.enemies.forEach(enemy => {
      if (enemy.sprite) enemy.sprite.destroy()
      if (enemy.hpBar) enemy.hpBar.destroy()
      if (enemy.hpBarBg) enemy.hpBarBg.destroy()
      if (enemy.hpText) enemy.hpText.destroy()
      if (enemy.nameText) enemy.nameText.destroy()
      // 全てのアイコンを削除
      this.destroyAllIcons(enemy)
    })
    this.enemies = []
  }

  // IDで敵を取得
  getEnemyById (enemyId) {
    return this.enemies.find(enemy => enemy.id === enemyId)
  }

  // 敵の表示を更新（HP表示など）
  updateEnemyDisplay (enemyId) {
    const enemy = this.getEnemyById(enemyId)
    if (!enemy) return
    
    // HPバーとテキストの更新
    if (enemy.hpBar && enemy.hpText) {
      const hpPercent = enemy.currentHP / enemy.maxHP
      enemy.hpBar.scaleX = Math.max(0, hpPercent)
      enemy.hpText.setText(`${enemy.currentHP}/${enemy.maxHP}`)
    }
  }

  // 敵に酸状態異常を付与するメソッド
  applyAcidStatus (enemy, acidValue) {
    if (enemy && enemy.currentHP > 0 && acidValue > 0) {
      enemy.nextDamageBonus = acidValue
      this.updateEnemyDebuffDisplay(enemy)
    }
  }

  applyPoison (enemy, poisonStacks) {
    if (enemy && enemy.currentHP > 0 && poisonStacks > 0) {
      enemy.poisonStacks = poisonStacks
      this.updateEnemyDebuffDisplay(enemy)
    }
  }

  processPoisonDamage () {
    this.enemies.forEach(enemy => {
      if (enemy && enemy.currentHP > 0 && enemy.poisonStacks > 0) {
        if (window.debugMode) {
          console.log(`Applying poison damage: ${enemy.poisonStacks} to ${enemy.data.name}`)
        }
        this.dealDamageToEnemy(enemy, enemy.poisonStacks)
      }
    })
    
    // 毒ダメージで全ての敵が倒された可能性があるので再度チェック
    this.checkAllEnemiesDefeated()
  }

  destroyAllIcons (enemy) {
    if (!enemy) return
    
    // 敵オブジェクトの全プロパティをチェック
    Object.keys(enemy).forEach(key => {
      // プロパティ名が'Icon'で終わる場合
      if (key.endsWith('Icon') && enemy[key]) {
        // destroyメソッドがある場合は呼び出し
        if (enemy[key].destroy) {
          enemy[key].destroy()
        }
        enemy[key] = null
      }
    })
  }
}