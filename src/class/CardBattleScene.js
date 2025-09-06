import config from '../data/config'
import Gauge from './Gauge'
import monsters from '../data/monsters'
import storage from '../data/storage'
import cards from '../data/cards'
import dungeonFloors from '../data/dungeonFloors'
import CardManager from './CardManager'
import EnemyManager from './EnemyManager'
import PassiveSkills from './PassiveSkills'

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
    this.passiveSkills = new PassiveSkills(this)
    
    // 毒マーカーシステムを初期化
    this.poisonMarkers = new Map() // enemyId -> boolean
    
    // デッキを作成
    this.playerDeck = this.cardManager.createMixedDeck(battleData.party || [], battleData.playerDeck || [])

    // 受信したデータをコンソールに表示（デバッグ用）
    if (window.debugMode) {
      console.log('CardBattleScene received data:', {
        selectedDungeon: this.selectedDungeon,
        party: this.party,
        playerDeck: this.playerDeck,
        availableMonsters: this.availableMonsters
      })
    }

    // Background
    this.bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0xf0f0f0, 1).setOrigin(0, 0)
    
    // Card slots at bottom of screen
    this.cardSlots = []
    const slotWidth = 80
    const slotHeight = 120
    const slotSpacing = 10
    const totalWidth = (slotWidth * 7) + (slotSpacing * 6)
    const startX = (config.WIDTH - totalWidth) / 2 + slotWidth / 2
    const slotY = config.HEIGHT - slotHeight / 2 - 20
    
    for (let i = 0; i < 7; i++) {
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
    
    // バトル専用のHP管理（合算HP）
    this.battleCurrentHP = currentHP
    this.battleMaxHP = maxHP
    
    this.hpGauge = new Gauge(this, gaugeWidth, gaugeHeight, {
      value: this.battleCurrentHP,
      valueMax: this.battleMaxHP,
      color: config.COLORS.theme
    })
    this.hpGauge.setPosition(gaugeX, gaugeY)
    
    // HP display text
    this.hpText = this.add.text(gaugeX, gaugeY, `${this.battleCurrentHP}/${this.battleMaxHP}`, {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF',
      stroke: '#151515',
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
    
    // Initialize block values
    this.playerBlock = 0
    
    // Initialize damage draw tracking
    this.damageDrawUsedThisTurn = false
    
    // Energy text display
    this.energyText = this.add.text(energyAreaX, energyAreaY, `${this.currentEnergy}/${this.maxEnergy}`, {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)
    
    // Energy label
    this.energyLabel = this.add.text(energyAreaX, energyAreaY - 30, 'エナジー', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)
    
    // Block display area (right side of card slots)
    const blockAreaX = startX + totalWidth + 120
    const blockAreaY = slotY
    
    this.blockArea = this.add.rectangle(blockAreaX, blockAreaY, 80, 100, 0x2266cc, 1)
    this.blockArea.setStrokeStyle(2, 0x4488ee)
    
    // Block text display
    this.blockText = this.add.text(blockAreaX, blockAreaY, `${this.playerBlock}`, {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)
    
    // Block label
    this.blockLabel = this.add.text(blockAreaX, blockAreaY - 30, 'ブロック', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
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
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)
    
    // Discard pile display
    this.discardArea = this.add.rectangle(deckAreaX + deckAreaSpacing, deckAreaY, 60, 80, 0x444444, 1)
    this.discardArea.setStrokeStyle(2, 0x888888)
    this.discardArea.setInteractive()
    this.discardCountText = this.add.text(deckAreaX + deckAreaSpacing, deckAreaY, '0', {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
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
    
    // ドロップアイテムの配列を初期化
    this.droppedItems = []
    
    // EnemyManagerで敵を初期化
    this.enemyManager.initializeEnemies(this.selectedDungeon)
    
    // Dungeon info UI at top
    const dungeonInfoY = 30
    const dungeonName = this.selectedDungeon ? this.selectedDungeon.name : 'Unknown Dungeon'
    this.dungeonNameText = this.add.text(config.WIDTH / 2, dungeonInfoY, dungeonName, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: '#151515',
      stroke: '#FFFFFF',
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
      fill: '#151515',
      stroke: '#FFFFFF',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // Success message with data info
    const dataInfo = `遷移成功！\nDungeon: ${dungeonName}\nParty: ${this.party.length} members\nDeck: ${this.playerDeck.length} cards (Mixed)\nAvailable Monsters: ${this.availableMonsters.length}`
    this.successText = this.add.text(config.WIDTH / 2, config.HEIGHT / 2, dataInfo, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5, 0.5)

    // Close button functionality (ESC or Z key)
    this.input.keyboard.on('keydown_Z', () => this.exitToGame())
    this.input.keyboard.on('keydown_ESC', () => this.exitToGame())
    
    // ターンシステムを初期化
    this.initializeTurnSystem()
    
    // ターン表示更新フラグを初期化
    this.isUpdatingTurnDisplay = false
    
    // 選択された攻撃対象を初期化
    this.selectedTarget = null
    this.targetIndicators = [] // 選択インジケーターの表示要素を管理
    
    // デッキをシャッフルする
    this.cardManager.shuffleDeck(this.playerDeck)
    
    // 初期手札として5枚ドロー
    this.cardManager.drawCards(5)
    
    // ターン終了ボタンを作成
    this.createEndTurnButton()
    
    // 初回のプレイヤーターンを開始（パッシブスキル適用のため）
    this.startPlayerTurn()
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
        // 所有しているモンスター（レベル付き）から情報を取得
        const ownedMonster = storage.state.monsters.find(m => m.monster_id === monsterId)
        const baseMonster = monsters.find(m => m.id === monsterId)
        if (ownedMonster && baseMonster) {
          currentHP += baseMonster.hp
          maxHP += baseMonster.hp // モンスターの最大HPは初期HPと同じとする
          // レベル情報は将来的にHP計算に使用予定
        }
      })
    }
    
    return { currentHP, maxHP }
  }

  // エナジー表示を更新
  updateEnergyDisplay () {
    if (this.energyText) {
      try {
        this.energyText.setText(`${this.currentEnergy}/${this.maxEnergy}`)
      } catch (error) {
        console.warn('Error updating energy display, recreating:', error)
        // エラーが発生した場合は新しいオブジェクトを作成
        if (this.energyText.destroy) {
          this.energyText.destroy()
        }
        const energyAreaX = this.energyArea ? this.energyArea.x : config.WIDTH / 4
        const energyAreaY = this.energyArea ? this.energyArea.y : config.HEIGHT - 150
        this.energyText = this.add.text(energyAreaX, energyAreaY, `${this.currentEnergy}/${this.maxEnergy}`, {
          fontSize: 20,
          fontFamily: config.FONTS.UI,
          fill: '#FFFFFF'
        }).setOrigin(0.5, 0.5)
      }
    }
  }

  // プレイヤーのHPにダメージを与える（ブロック対応）
  takeDamage (damage) {
    // パッシブスキルによるダメージ軽減を適用
    const damageReduction = this.passiveSkills.getDamageReduction()
    const reducedDamage = Math.floor(damage * damageReduction)
    
    if (window.debugMode) {
      console.log(`Taking ${damage} damage, reduced to ${reducedDamage} (reduction: ${damageReduction}), current block: ${this.playerBlock}`)
    }
    
    let remainingDamage = reducedDamage
    
    // まずブロックからダメージを減らす
    if (this.playerBlock > 0) {
      const blockDamage = Math.min(this.playerBlock, remainingDamage)
      this.playerBlock -= blockDamage
      remainingDamage -= blockDamage
      if (window.debugMode) {
        console.log(`Block absorbed ${blockDamage} damage, remaining block: ${this.playerBlock}`)
      }
    }
    
    // ブロック表示を更新
    this.updateBlockDisplay()
    
    // 残りダメージがあればHPから減らす（合算HPシステム用）
    if (remainingDamage > 0) {
      if (window.debugMode) {
        console.log(`Remaining ${remainingDamage} damage to HP`)
      }
      
      // 合算HPから直接ダメージを減らす
      this.battleCurrentHP = Math.max(0, this.battleCurrentHP - remainingDamage)
      
      if (window.debugMode) {
        console.log(`Battle HP reduced to ${this.battleCurrentHP}/${this.battleMaxHP}`)
      }
    }
    
    // HP表示を更新
    this.updateHPDisplay()
    
    // ダメージを受けた時のカードドロー効果（HPが減った場合のみ）
    if (remainingDamage < reducedDamage && this.passiveSkills.shouldDrawOnDamage() && !this.damageDrawUsedThisTurn) {
      const currentHandSize = this.cardManager.hand.filter(card => card !== null).length
      if (currentHandSize < 7) {
        console.log('Drawing card from damage passive skill')
        this.cardManager.drawCards(1)
      }
      this.damageDrawUsedThisTurn = true
    }
    
    // ゲームオーバー判定
    if (this.battleCurrentHP <= 0) {
      this.gameOver()
    }
  }

  // ゲームオーバー処理
  gameOver () {
    console.log('Game Over! Transitioning to result screen...')
    
    // リザルト画面に遷移するためのデータを準備（敗北時）
    const resultData = {
      selectedDungeon: this.selectedDungeon,
      returnData: this.returnData,
      completedFloors: this.battleData.currentFloor || 1,
      droppedItems: this.droppedItems || [], // それまでに獲得したアイテムも含める
      isGameOver: true // ゲームオーバーフラグを追加
    }
    
    // CardBattleResultシーンに遷移
    this.scene.start('CardBattleResult', resultData)
  }

  // HP表示を更新
  updateHPDisplay () {
    // バトル用のHPを使用
    const currentHP = this.battleCurrentHP
    const maxHP = this.battleMaxHP
    
    // HPゲージの最大値を更新してから値を設定
    if (this.hpGauge) {
      this.hpGauge.valueMax = maxHP
      this.hpGauge.value = currentHP
    }
    
    if (this.hpText) {
      try {
        this.hpText.setText(`${currentHP}/${maxHP}`)
      } catch (error) {
        console.warn('Error updating HP display, recreating:', error)
        // エラーが発生した場合は新しいオブジェクトを作成
        if (this.hpText.destroy) {
          this.hpText.destroy()
        }
        const gaugeX = this.hpGauge ? this.hpGauge.x : config.WIDTH / 2
        const gaugeY = this.hpGauge ? this.hpGauge.y : config.HEIGHT - 200
        this.hpText = this.add.text(gaugeX, gaugeY, `${currentHP}/${maxHP}`, {
          fontSize: 16,
          fontFamily: config.FONTS.UI,
          fill: '#FFFFFF',
          stroke: '#151515',
          strokeThickness: 2
        }).setOrigin(0.5, 0.5)
      }
    }
  }

  // パーティ全体のHPを回復（合算HPシステム用）
  healParty(healAmount) {
    if (healAmount <= 0) return
    
    // 現在のHPがmaxHPと同じ場合は何もしない
    if (this.battleCurrentHP >= this.battleMaxHP) {
      console.log(`Party HP is already at maximum (${this.battleMaxHP})`)
      return
    }
    
    // 実際の回復量を計算（最大HPを超えないように）
    const actualHealAmount = Math.min(healAmount, this.battleMaxHP - this.battleCurrentHP)
    
    console.log(`Healing party for ${actualHealAmount} HP (${this.battleCurrentHP} -> ${this.battleCurrentHP + actualHealAmount})`)
    
    // 合算HPを直接回復
    this.battleCurrentHP += actualHealAmount
    
    // HP表示を更新
    this.updateHPDisplay()
    
    return actualHealAmount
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
      fill: '#FFFFFF'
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
    
    if (window.debugMode) {
      console.log('Player turn ended')
    }
    
    // マナの踊りなどによる一時的なコスト軽減効果をリセット
    if (this.cardManager && this.cardManager.resetTemporaryCostReductions) {
      this.cardManager.resetTemporaryCostReductions()
    }
    
    this.currentTurn = 'enemy'
    this.updateTurnDisplay()
    
    // 敵のターンを開始
    this.startEnemyTurn()
  }

  // 敵のターンを開始
  startEnemyTurn () {
    if (window.debugMode) {
      console.log('Enemy turn started')
    }
    // 生きている敵モンスターが順番に攻撃
    this.enemyManager.performEnemyAttacks(() => {
      if (window.debugMode) {
        console.log('All enemy attacks completed')
      }
      // 全ての敵の攻撃が完了したらプレイヤーターンに戻る
      this.endEnemyTurn()
    })
  }

  // 敵のターンを終了
  endEnemyTurn () {
    // 敵ターン終了時にプレイヤーのブロックをクリア
    this.clearPlayerBlockAtTurnEnd()
    
    // 毒ダメージを適用
    this.applyPoisonDamage()
    
    this.currentTurn = 'player'
    this.updateTurnDisplay()
    
    // プレイヤーターン開始処理
    this.startPlayerTurn()
  }

  // プレイヤーターンを開始
  startPlayerTurn () {
    // エナジーを最大値まで回復
    this.currentEnergy = this.maxEnergy
    
    // パッシブスキルによるエナジーボーナスを適用
    const energyBonus = this.passiveSkills.getTurnStartEnergyBonus()
    this.currentEnergy += energyBonus
    
    // パッシブスキルによるターン開始時ブロック付与を適用
    const turnStartBlock = this.passiveSkills.getTurnStartBlock()
    if (turnStartBlock > 0) {
      this.addPlayerBlock(turnStartBlock)
    }
    
    // ダメージドロー使用フラグをリセット
    this.damageDrawUsedThisTurn = false
    
    this.updateEnergyDisplay()
    
    // 手札が5枚になるまでカードを引く
    this.cardManager.drawToFiveCards()
  }

  // ターン表示を更新
  updateTurnDisplay () {
    // 重複実行を防ぐためのフラグチェック
    if (this.isUpdatingTurnDisplay) {
      return
    }
    this.isUpdatingTurnDisplay = true
    
    try {
      // 既存のテキストオブジェクトを安全に非表示化（destroy()は使わない）
      if (this.turnDisplayText) {
        try {
          // destroy()を呼ばずに、単純に非表示にして参照を切る
          this.turnDisplayText.visible = false
          this.turnDisplayText = null
        } catch (error) {
          // エラーが発生してもログのみ、処理は継続
          console.warn('Error hiding turn display text:', error)
          this.turnDisplayText = null
        }
      }
      
      // 新しいテキストオブジェクトを作成
      const turnText = this.currentTurn === 'player' ? 'プレイヤーターン' : 'エネミーターン'
      
      // シーンが有効かチェック（Phaser 3.22.0対応）
      if (this.add && this.sys) {
        this.turnDisplayText = this.add.text(config.WIDTH / 2, 100, turnText, {
          fontSize: 20,
          fontFamily: config.FONTS.UI,
          fill: '#FFFFFF',
          stroke: '#151515',
          strokeThickness: 2
        }).setOrigin(0.5, 0.5)
        
        if (window.debugMode) {
          console.log('Turn display updated:', turnText)
        }
      } else {
        console.warn('Scene is not available for turn display update')
        this.turnDisplayText = null
      }
      
    } catch (error) {
      console.error('Error in updateTurnDisplay:', error)
      this.turnDisplayText = null
    } finally {
      // フラグを必ずリセット
      this.isUpdatingTurnDisplay = false
    }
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
      completedFloors: this.battleData.currentFloor || 1,
      droppedItems: this.droppedItems || [] // ドロップしたアイテムも含める
    }
    
    // CardBattleResultシーンに遷移
    this.scene.start('CardBattleResult', resultData)
  }

  // 攻撃対象を選択するメソッド
  selectTarget (enemy) {
    // 生きている敵のみ選択可能
    if (enemy && enemy.currentHP > 0) {
      // 既に同じ敵が選択されている場合は選択をクリア（ニュートラル状態に戻す）
      if (this.selectedTarget === enemy) {
        this.clearTargetSelection()
        if (window.debugMode) {
          console.log('Target selection cleared')
        }
        return
      }
      
      // 前の選択をクリア
      this.clearTargetSelection()
      
      // 新しい選択を設定
      this.selectedTarget = enemy
      enemy.sprite.setTint(0xff6666) // 赤い色合いで選択状態を表示
      
      // 選択インジケーターを作成
      this.createTargetIndicators(enemy)
      
      // カード表示を更新（ダメージ値が変わるため）
      if (this.cardManager) {
        this.cardManager.refreshAllCardSlots()
      }
      
      if (window.debugMode) {
        console.log(`Selected target: ${enemy.data.name}`)
      }
    }
  }
  
  // 選択インジケーターを作成
  createTargetIndicators (enemy) {
    const x = enemy.sprite.x
    const y = enemy.sprite.y
    
    // 選択枠（赤い実線の四角形）
    const selectionBox = this.add.graphics()
    selectionBox.lineStyle(4, 0xff0000, 1)
    selectionBox.strokeRect(x - 50, y - 50, 100, 100)
    
    // 四隅にマーカーを追加してより目立つようにする
    const cornerSize = 15
    const corners = this.add.graphics()
    corners.lineStyle(6, 0xffff00, 1) // 黄色で目立つように
    
    // 左上
    corners.moveTo(x - 50, y - 50 + cornerSize)
    corners.lineTo(x - 50, y - 50)
    corners.lineTo(x - 50 + cornerSize, y - 50)
    
    // 右上
    corners.moveTo(x + 50 - cornerSize, y - 50)
    corners.lineTo(x + 50, y - 50)
    corners.lineTo(x + 50, y - 50 + cornerSize)
    
    // 右下
    corners.moveTo(x + 50, y + 50 - cornerSize)
    corners.lineTo(x + 50, y + 50)
    corners.lineTo(x + 50 - cornerSize, y + 50)
    
    // 左下
    corners.moveTo(x - 50 + cornerSize, y + 50)
    corners.lineTo(x - 50, y + 50)
    corners.lineTo(x - 50, y + 50 - cornerSize)
    
    corners.strokePath()
    
    // 上向き矢印（敵の上部）
    const arrow = this.add.graphics()
    arrow.fillStyle(0xff0000, 1)
    arrow.fillTriangle(x, y - 70, x - 10, y - 85, x + 10, y - 85)
    
    // 選択テキスト
    const selectionText = this.add.text(x, y - 95, 'TARGET', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      fill: '#ff0000',
      stroke: '#ffffff',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // インジケーター要素を配列に保存
    this.targetIndicators = [selectionBox, corners, arrow, selectionText]
  }
  
  // ターゲット選択をクリア
  clearTargetSelection () {
    if (this.selectedTarget) {
      this.selectedTarget.sprite.clearTint()
      this.selectedTarget = null
    }
    
    // 選択インジケーターを削除
    if (this.targetIndicators && this.targetIndicators.length > 0) {
      this.targetIndicators.forEach(indicator => {
        if (indicator) {
          indicator.destroy()
        }
      })
      this.targetIndicators = []
    }
    
    // カード表示を更新（ダメージ値が変わるため）
    if (this.cardManager) {
      this.cardManager.refreshAllCardSlots()
    }
  }

  // ブロック管理メソッド群
  
  // プレイヤーにブロックを追加
  addPlayerBlock (amount) {
    this.playerBlock += amount
    this.updateBlockDisplay()
    if (window.debugMode) {
      console.log(`Added ${amount} block to player, total: ${this.playerBlock}`)
    }
  }
  
  // ブロック表示を更新
  updateBlockDisplay () {
    if (this.blockText) {
      try {
        this.blockText.setText(`${this.playerBlock}`)
      } catch (error) {
        console.warn('Error updating block display, recreating:', error)
        // エラーが発生した場合は新しいオブジェクトを作成
        if (this.blockText.destroy) {
          this.blockText.destroy()
        }
        const blockAreaX = this.blockArea ? this.blockArea.x : config.WIDTH * 0.75
        const blockAreaY = this.blockArea ? this.blockArea.y : config.HEIGHT - 150
        this.blockText = this.add.text(blockAreaX, blockAreaY, `${this.playerBlock}`, {
          fontSize: 20,
          fontFamily: config.FONTS.UI,
          fill: '#FFFFFF'
        }).setOrigin(0.5, 0.5)
      }
    }
  }
  
  // ターン終了時にプレイヤーのブロックをクリア
  clearPlayerBlockAtTurnEnd () {
    if (this.playerBlock > 0) {
      if (window.debugMode) {
        console.log(`Clearing ${this.playerBlock} block at turn end`)
      }
      this.playerBlock = 0
      this.updateBlockDisplay()
    }
  }

  exitToGame () {
    // 元のデータを返してGameSceneに戻る
    this.scene.start('Game', this.returnData)
  }

  // 毒マーカー関連メソッド
  applyPoisonMarker (enemyId) {
    this.poisonMarkers.set(enemyId, true)
    if (window.debugMode) {
      console.log(`Applied poison marker to enemy ${enemyId}`)
    }
    
    // 敵に毒アイコンを表示（UI更新）
    this.updatePoisonDisplay(enemyId)
  }

  removePoisonMarker (enemyId) {
    this.poisonMarkers.delete(enemyId)
    if (window.debugMode) {
      console.log(`Removed poison marker from enemy ${enemyId}`)
    }
    this.updatePoisonDisplay(enemyId)
  }

  hasPoisonMarker (enemyId) {
    return this.poisonMarkers.has(enemyId)
  }

  updatePoisonDisplay (enemyId) {
    // 毒アイコンの表示更新
    const enemy = this.enemyManager.getEnemyById(enemyId)
    if (!enemy) return
    
    // 既存の毒アイコンを削除
    if (enemy.poisonIcon) {
      enemy.poisonIcon.destroy()
      enemy.poisonIcon = null
    }
    
    // 毒マーカーがある場合は毒アイコンを表示
    if (this.hasPoisonMarker(enemyId)) {
      enemy.poisonIcon = this.add.text(enemy.sprite.x + 30, enemy.sprite.y - 40, '☠️', {
        fontSize: 20,
        fontFamily: 'Arial'
      }).setOrigin(0.5, 0.5)
      
      // 毒アイコンのアニメーション
      this.tweens.add({
        targets: enemy.poisonIcon,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })
    }
    
    if (window.debugMode) {
      console.log(`Poison display updated for enemy ${enemyId}: ${this.hasPoisonMarker(enemyId)}`)
    }
  }

  applyPoisonDamage () {
    // すべての毒マーカーが付いた敵に10ダメージ
    for (const [enemyId, _] of this.poisonMarkers) {
      const enemy = this.enemyManager.getEnemyById(enemyId)
      if (enemy && enemy.currentHP > 0) {
        console.log(`Applying poison damage (10) to enemy ${enemyId}`)
        
        // 毒ダメージの視覚エフェクト
        this.showPoisonDamageEffect(enemy)
        
        enemy.currentHP = Math.max(0, enemy.currentHP - 10)
        
        // 敵のHP表示を更新
        this.enemyManager.updateEnemyDisplay(enemyId)
        
        // 敵が死亡した場合の処理
        if (enemy.currentHP <= 0) {
          this.removePoisonMarker(enemyId)
        }
      } else {
        // 敵が存在しない場合は毒マーカーを削除
        this.removePoisonMarker(enemyId)
      }
    }
  }

  // 毒ダメージのビジュアルエフェクト
  showPoisonDamageEffect (enemy) {
    // 毒ダメージテキスト
    const damageText = this.add.text(enemy.sprite.x, enemy.sprite.y - 60, '💀 10', {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: '#00ff00',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // 敵スプライトの緑色点滅
    enemy.sprite.setTint(0x00ff00)
    
    // ダメージテキストのアニメーション
    this.tweens.add({
      targets: damageText,
      y: enemy.sprite.y - 100,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => {
        damageText.destroy()
      }
    })
    
    // 敵の色合いを戻す
    this.time.delayedCall(300, () => {
      if (enemy.sprite) {
        enemy.sprite.clearTint()
      }
    })
  }
}