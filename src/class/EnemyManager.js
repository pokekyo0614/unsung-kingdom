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
      data: monsterData
    })
  }

  // 最もHPの少ない敵にダメージを与える
  // 最もHPの少ない敵にダメージを与える
  dealDamageToLowestHPEnemy (damage) {
    const target = this.findLowestHPEnemy()
    if (target) {
      target.currentHP -= damage
      if (target.currentHP < 0) target.currentHP = 0
      this.updateEnemyHP(target)
      
      // 敵が倒された場合の処理
      if (target.currentHP <= 0) {
        this.removeDefeatedEnemy(target)
        
        // 全ての敵が倒されたかチェック
        this.checkAllEnemiesDefeated()
      }
    }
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

  // 倒された敵を削除
  removeDefeatedEnemy (defeatedEnemy) {
    // 敵の表示を削除
    defeatedEnemy.sprite.setVisible(false)
    defeatedEnemy.hpBar.setVisible(false)
    defeatedEnemy.hpBarBg.setVisible(false)
    defeatedEnemy.hpText.setVisible(false)
    defeatedEnemy.nameText.setVisible(false)
  }

  // 生きている敵モンスターが攻撃を行う
  performEnemyAttacks (callback) {
    const aliveEnemies = this.enemies.filter(enemy => enemy.currentHP > 0)
    console.log('Alive enemies:', aliveEnemies.length)
    
    if (aliveEnemies.length === 0) {
      console.log('No alive enemies, ending turn')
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
      const damage = enemy.data.atk || 1
      console.log(`Enemy ${enemy.data.name} attacking for ${damage} damage`)
      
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
      console.log('All enemies defeated! Advancing to next floor...')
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
    })
    this.enemies = []
  }
}