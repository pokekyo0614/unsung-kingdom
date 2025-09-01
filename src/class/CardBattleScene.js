import config from '../data/config'
import Gauge from './Gauge'
import monsters from '../data/monsters'
import storage from '../data/storage'
import cards from '../data/cards'
import dungeonFloors from '../data/dungeonFloors'
import CardManager from './CardManager'
import EnemyManager from './EnemyManager'

export default class CardBattleScene extends Phaser.Scene {
  constructor () {
    super({ key: 'CardBattle', active: false })
  }

  create (battleData = {}) {
    // DungeonSceneから送られてきたデータを保存
    this.battleData = battleData
    this.selectedDungeon = battleData.selectedDungeon || null
    this.party = battleData.party || []
    this.availableMonsters = battleData.availableMonsters || []
    this.returnData = battleData.returnData || {}

    // マネージャーを初期化
    this.cardManager = new CardManager(this)
    this.enemyManager = new EnemyManager(this)
    
    // デッキを作成
    this.playerDeck = this.cardManager.createMixedDeck(battleData.party || [], battleData.playerDeck || [])

    // 受信したデータをコンソールに表示（デバッグ用）
    console.log('CardBattleScene received data:', {
      selectedDungeon: this.selectedDungeon,
      party: this.party,
      playerDeck: this.playerDeck,
      availableMonsters: this.availableMonsters
    })

    // Background
    this.bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0xf0f0f0, 1).setOrigin(0, 0)
    
    // Card slots at bottom of screen
    this.cardSlots = []
    const slotWidth = 80
    const slotHeight = 120
    const slotSpacing = 10
    const totalWidth = (slotWidth * 6) + (slotSpacing * 5)
    const startX = (config.WIDTH - totalWidth) / 2 + slotWidth / 2
    const slotY = config.HEIGHT - slotHeight / 2 - 20
    
    for (let i = 0; i < 6; i++) {
      const x = startX + (slotWidth + slotSpacing) * i
      const slot = this.add.rectangle(x, slotY, slotWidth, slotHeight, 0x666666, 1)
      slot.setStrokeStyle(2, 0xaaaaaa)
      this.cardSlots.push(slot)
    }
    
    // CardManagerにカードスロットを渡す
    this.cardManager.initializeCardSlots(this.cardSlots)
    
    // HP Gauge above card slots
    const gaugeWidth = config.WIDTH
    const gaugeHeight = 20
    const gaugeX = config.WIDTH / 2
    const gaugeY = slotY - slotHeight / 2 - 10
    
    // Calculate combined HP from player battlers and party monsters
    const { currentHP, maxHP } = this.calculateCombinedHP()
    
    this.hpGauge = new Gauge(this, gaugeWidth, gaugeHeight, {
      value: currentHP,
      valueMax: maxHP,
      color: config.COLORS.theme
    })
    this.hpGauge.setPosition(gaugeX, gaugeY)
    
    // HP display text
    this.hpText = this.add.text(gaugeX, gaugeY, `${currentHP}/${maxHP}`, {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString,
      stroke: config.COLORS.dark.toColorString,
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // Energy display area (left side of card slots)
    const energyAreaX = startX - 120
    const energyAreaY = slotY
    
    this.energyArea = this.add.rectangle(energyAreaX, energyAreaY, 80, 100, 0x444444, 1)
    this.energyArea.setStrokeStyle(2, 0x888888)
    
    // Initialize energy values
    this.maxEnergy = 4
    this.currentEnergy = this.maxEnergy
    
    // Energy text display
    this.energyText = this.add.text(energyAreaX, energyAreaY, `${this.currentEnergy}/${this.maxEnergy}`, {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // Energy label
    this.energyLabel = this.add.text(energyAreaX, energyAreaY - 30, 'エナジー', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // Deck and discard pile areas
    const deckAreaSpacing = 70
    const deckAreaY = slotY
    const deckAreaX = startX + totalWidth + 50
    
    // Remaining deck display
    this.deckArea = this.add.rectangle(deckAreaX, deckAreaY, 60, 80, 0x444444, 1)
    this.deckArea.setStrokeStyle(2, 0x888888)
    this.deckCountText = this.add.text(deckAreaX, deckAreaY, this.playerDeck.length.toString(), {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // Discard pile display
    this.discardArea = this.add.rectangle(deckAreaX + deckAreaSpacing, deckAreaY, 60, 80, 0x444444, 1)
    this.discardArea.setStrokeStyle(2, 0x888888)
    this.discardArea.setInteractive()
    this.discardCountText = this.add.text(deckAreaX + deckAreaSpacing, deckAreaY, '0', {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // 捨て札エリアのクリックイベント
    this.discardArea.on('pointerdown', () => {
      this.cardManager.showDiscardPile()
    })
    
    // 捨て札エリアのホバーエフェクト
    this.discardArea.on('pointerover', () => {
      if (this.cardManager.discardPile.length > 0) {
        this.discardArea.setFillStyle(0xaaaaaa)
      }
    })
    
    this.discardArea.on('pointerout', () => {
      this.discardArea.setFillStyle(0x444444)
    })
    
    // EnemyManagerで敵を初期化
    this.enemyManager.initializeEnemies(this.selectedDungeon)
    
    // Dungeon info UI at top
    const dungeonInfoY = 30
    const dungeonName = this.selectedDungeon ? this.selectedDungeon.name : 'Unknown Dungeon'
    this.dungeonNameText = this.add.text(config.WIDTH / 2, dungeonInfoY, dungeonName, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.dark.toColorString,
      stroke: config.COLORS.white.toColorString,
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // 選択されたダンジョンの階層データを取得
    const dungeonData = this.selectedDungeon && dungeonFloors[this.selectedDungeon.id] 
      ? dungeonFloors[this.selectedDungeon.id] 
      : null
    const totalFloors = dungeonData ? dungeonData.floors.length : 10
    const currentFloor = this.battleData.currentFloor || 1
    
    this.floorText = this.add.text(config.WIDTH / 2, dungeonInfoY + 30, `${currentFloor}F / ${totalFloors}F`, {
      fontSize: 18,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.dark.toColorString,
      stroke: config.COLORS.white.toColorString,
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // Success message with data info
    const dataInfo = `遷移成功！\nDungeon: ${dungeonName}\nParty: ${this.party.length} members\nDeck: ${this.playerDeck.length} cards (Mixed)\nAvailable Monsters: ${this.availableMonsters.length}`
    this.successText = this.add.text(config.WIDTH / 2, config.HEIGHT / 2, dataInfo, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString,
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5, 0.5)

    // Close button functionality (ESC or Z key)
    this.input.keyboard.on('keydown_Z', () => this.exitToGame())
    this.input.keyboard.on('keydown_ESC', () => this.exitToGame())
    
    // ターンシステムを初期化
    this.initializeTurnSystem()
    
    // デッキをシャッフルする
    this.cardManager.shuffleDeck(this.playerDeck)
    
    // 初期手札として5枚ドロー
    this.cardManager.drawCards(5)
    
    // ターン終了ボタンを作成
    this.createEndTurnButton()
  }

  calculateCombinedHP () {
    let currentHP = 0
    let maxHP = 0
    
    // Add player battlers HP (主人公のパーティ)
    if (storage.state.battlers) {
      storage.state.battlers.forEach(battler => {
        currentHP += battler.hp
        maxHP += battler.max_hp
      })
    }
    
    // Add selected monsters HP (編成中のモンスター)
    if (storage.state.selectedMonsters && storage.state.monsters) {
      storage.state.selectedMonsters.forEach(monsterId => {
        const monster = monsters.find(m => m.id === monsterId)
        if (monster) {
          currentHP += monster.hp
          maxHP += monster.hp // モンスターの最大HPは初期HPと同じとする
        }
      })
    }
    
    return { currentHP, maxHP }
  }

  // エナジー表示を更新
  updateEnergyDisplay () {
    this.energyText.setText(`${this.currentEnergy}/${this.maxEnergy}`)
  }

  // プレイヤーのHPにダメージを与える
  takeDamage (damage) {
    // 現在のHPを計算
    const { currentHP, maxHP } = this.calculateCombinedHP()
    
    // ダメージを適用（実際の適用はstorageの値を変更）
    let remainingDamage = damage
    
    // まず主人公パーティのHPから減らす
    if (storage.state.battlers && remainingDamage > 0) {
      for (let battler of storage.state.battlers) {
        if (remainingDamage <= 0) break
        const damageToThisBattler = Math.min(battler.hp, remainingDamage)
        battler.hp -= damageToThisBattler
        remainingDamage -= damageToThisBattler
      }
    }
    
    // 残りダメージがあればモンスターのHPから減らす
    if (storage.state.selectedMonsters && remainingDamage > 0) {
      for (let monsterId of storage.state.selectedMonsters) {
        if (remainingDamage <= 0) break
        const monster = monsters.find(m => m.id === monsterId)
        if (monster) {
          const damageToThisMonster = Math.min(monster.hp, remainingDamage)
          monster.hp -= damageToThisMonster
          remainingDamage -= damageToThisMonster
        }
      }
    }
    
    // HP表示を更新
    this.updateHPDisplay()
  }

  // HP表示を更新
  updateHPDisplay () {
    const { currentHP, maxHP } = this.calculateCombinedHP()
    
    // HPゲージの最大値を更新してから値を設定
    this.hpGauge.valueMax = maxHP
    this.hpGauge.value = currentHP
    this.hpText.setText(`${currentHP}/${maxHP}`)
  }

  // ターン終了ボタンを作成
  createEndTurnButton () {
    const buttonWidth = 120
    const buttonHeight = 40
    const buttonX = config.WIDTH - buttonWidth / 2 - 20
    const buttonY = config.HEIGHT / 2
    
    // ボタンの背景
    this.endTurnButton = this.add.rectangle(buttonX, buttonY, buttonWidth, buttonHeight, 0x666666, 1)
    this.endTurnButton.setStrokeStyle(2, 0xaaaaaa)
    this.endTurnButton.setInteractive()
    
    // ボタンのテキスト
    this.endTurnButtonText = this.add.text(buttonX, buttonY, 'ターン終了', {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // ボタンクリックイベント
    this.endTurnButton.on('pointerdown', () => {
      this.endPlayerTurn()
    })
    
    // ホバーエフェクト
    this.endTurnButton.on('pointerover', () => {
      this.endTurnButton.setFillStyle(0xaaaaaa)
    })
    
    this.endTurnButton.on('pointerout', () => {
      this.endTurnButton.setFillStyle(0x666666)
    })
  }

  // プレイヤーターンを終了
  endPlayerTurn () {
    if (this.currentTurn !== 'player') return
    
    console.log('Player turn ended')
    this.currentTurn = 'enemy'
    this.updateTurnDisplay()
    
    // 敵のターンを開始
    this.startEnemyTurn()
  }

  // 敵のターンを開始
  startEnemyTurn () {
    console.log('Enemy turn started')
    // 生きている敵モンスターが順番に攻撃
    this.enemyManager.performEnemyAttacks(() => {
      console.log('All enemy attacks completed')
      // 全ての敵の攻撃が完了したらプレイヤーターンに戻る
      this.endEnemyTurn()
    })
  }

  // 敵のターンを終了
  endEnemyTurn () {
    this.currentTurn = 'player'
    this.updateTurnDisplay()
    
    // プレイヤーターン開始処理
    this.startPlayerTurn()
  }

  // プレイヤーターンを開始
  startPlayerTurn () {
    // エナジーを最大値まで回復
    this.currentEnergy = this.maxEnergy
    this.updateEnergyDisplay()
    
    // 手札が5枚になるまでカードを引く
    this.cardManager.drawToFiveCards()
  }

  // ターン表示を更新
  updateTurnDisplay () {
    if (!this.turnDisplayText) {
      // ターン表示テキストを作成
      this.turnDisplayText = this.add.text(config.WIDTH / 2, 100, '', {
        fontSize: 20,
        fontFamily: config.FONTS.UI,
        fill: config.COLORS.white.toColorString,
        stroke: config.COLORS.dark.toColorString,
        strokeThickness: 2
      }).setOrigin(0.5, 0.5)
    }
    
    const turnText = this.currentTurn === 'player' ? 'プレイヤーターン' : 'エネミーターン'
    this.turnDisplayText.setText(turnText)
  }

  // ターンシステムを初期化
  initializeTurnSystem () {
    this.currentTurn = 'player' // 'player' または 'enemy'
    this.turnCounter = 1
  }

  // 次の階層に進む処理
  // 次の階層に進む処理
  advanceToNextFloor () {
    // 現在の階層を取得
    const currentFloor = this.battleData.currentFloor || 1
    
    // ダンジョンの総階層数を取得
    const dungeonData = this.selectedDungeon && dungeonFloors[this.selectedDungeon.id] 
      ? dungeonFloors[this.selectedDungeon.id] 
      : null
    const totalFloors = dungeonData ? dungeonData.floors.length : 10
    
    // 次の階層に進む
    const nextFloor = currentFloor + 1
    
    // ダンジョンの最終階層に到達していないかチェック
    if (nextFloor > totalFloors) {
      console.log('Dungeon completed!')
      // ダンジョンクリア処理
      this.completeDungeon()
      return
    }
    
    // 次の階層の情報を更新
    this.battleData.currentFloor = nextFloor
    
    // 階層表示を更新
    this.updateFloorDisplay(nextFloor, totalFloors)
    
    // 新しい階層の敵を生成
    this.enemyManager.initializeEnemiesForFloor(this.selectedDungeon, nextFloor - 1)
    
    // 新しいプレイヤーターンを開始（手札は残す）
    this.startPlayerTurn()
    
    console.log(`Advanced to floor ${nextFloor}`)
  }
  
  // 階層表示を更新
  updateFloorDisplay (currentFloor, totalFloors) {
    if (this.floorText) {
      this.floorText.setText(`${currentFloor}F / ${totalFloors}F`)
    }
  }

  // ダンジョン完了処理
  completeDungeon () {
    console.log('Dungeon completed! Transitioning to result screen...')
    
    // リザルト画面に遷移するためのデータを準備
    const resultData = {
      selectedDungeon: this.selectedDungeon,
      returnData: this.returnData,
      completedFloors: this.battleData.currentFloor || 1
    }
    
    // CardBattleResultシーンに遷移
    this.scene.start('CardBattleResult', resultData)
  }

  exitToGame () {
    // 元のデータを返してGameSceneに戻る
    this.scene.start('Game', this.returnData)
  }
}