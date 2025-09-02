import config from '../data/config'

import items from '../data/items.js'

export default class CardBattleResult extends Phaser.Scene {
  constructor () {
    super({ key: 'CardBattleResult', active: false })
  }

  create (resultData = {}) {
    // 結果データを保存
    this.resultData = resultData
    this.selectedDungeon = resultData.selectedDungeon || null
    this.returnData = resultData.returnData || {}
    this.droppedItems = resultData.droppedItems || []
    this.isGameOver = resultData.isGameOver || false

    console.log('CardBattleResult received data:', this.resultData)

    // ドロップしたアイテムをセーブデータに保存
    this.saveDroppedItems()

    // Background
    this.bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x2a2a2a, 1).setOrigin(0, 0)
    
    // タイトル表示（勝利/敗北で分岐）
    const titleText = this.isGameOver ? 'ゲームオーバー...' : 'ダンジョンクリア！'
    const titleColor = this.isGameOver ? '#FF6666' : '#FFFFFF'
    this.title = this.add.text(config.WIDTH / 2, config.HEIGHT / 4, titleText, {
      fontSize: 36,
      fontFamily: config.FONTS.UI,
      fill: titleColor,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5, 0.5)

    // ダンジョン名表示
    const dungeonName = this.selectedDungeon ? this.selectedDungeon.name : 'Unknown Dungeon'
    const statusText = this.isGameOver ? `「${dungeonName}」で力尽きました` : `「${dungeonName}」制覇`
    this.dungeonNameText = this.add.text(config.WIDTH / 2, config.HEIGHT / 4 + 50, statusText, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)

    // ドロップアイテム表示
    let currentY = config.HEIGHT / 4 + 120
    if (this.droppedItems.length > 0) {
      // 獲得アイテムタイトル
      const itemsTitleText = this.isGameOver ? 'それまでに獲得したアイテム:' : '獲得アイテム:'
      this.itemsTitle = this.add.text(config.WIDTH / 2, currentY, itemsTitleText, {
        fontSize: 20,
        fontFamily: config.FONTS.UI,
        fill: '#FFFF00',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5, 0.5)
      
      currentY += 40
      
      // アイテムリストを表示
      for (let droppedItem of this.droppedItems) {
        const item = items.find(i => i.id === droppedItem.itemId)
        if (item) {
          const itemText = `${item.name} (from ${droppedItem.enemyName})`
          this.add.text(config.WIDTH / 2, currentY, itemText, {
            fontSize: 16,
            fontFamily: config.FONTS.UI,
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 1
          }).setOrigin(0.5, 0.5)
          
          currentY += 25
        }
      }
      
      currentY += 20
    } else {
      // アイテムドロップなしの場合
      const noItemsText = this.isGameOver ? 'アイテムは獲得できませんでした' : 'アイテムは入手できませんでした'
      this.noItemsText = this.add.text(config.WIDTH / 2, currentY, noItemsText, {
        fontSize: 16,
        fontFamily: config.FONTS.UI,
        fill: '#CCCCCC'
      }).setOrigin(0.5, 0.5)
      
      currentY += 50
    }

    // メッセージ（勝利/敗北で分岐）
    const messageText = this.isGameOver ? 'また挑戦してみてください' : 'おめでとうございます！'
    const messageColor = this.isGameOver ? '#FFAAAA' : '#FFFFFF'
    this.congratsText = this.add.text(config.WIDTH / 2, currentY, messageText, {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: messageColor
    }).setOrigin(0.5, 0.5)

    // 継続ボタンを作成
    this.createContinueButton()

    // キーボード入力設定
    this.input.keyboard.on('keydown-Z', () => this.returnToGame())
    this.input.keyboard.on('keydown-ENTER', () => this.returnToGame())
    this.input.keyboard.on('keydown-SPACE', () => this.returnToGame())
  }

  // ドロップしたアイテムをセーブデータに追加
  saveDroppedItems () {
    if (!this.droppedItems || this.droppedItems.length === 0) {
      return
    }

    // 現在のセーブデータのアイテムを取得
    if (!storage.state.items) {
      storage.state.items = []
    }

    // 次に使用するIDを計算
    let nextId = 1
    if (storage.state.items.length > 0) {
      nextId = Math.max(...storage.state.items.map(item => item.id)) + 1
    }

    // ドロップしたアイテムをセーブデータに追加
    for (let droppedItem of this.droppedItems) {
      storage.state.items.push({
        id: nextId,
        item_id: droppedItem.itemId
      })
      nextId++
    }

    console.log('Added dropped items to save data:', this.droppedItems)
    console.log('Current items in save data:', storage.state.items)
  }

  // 継続ボタンを作成
  // 継続ボタンを作成
  createContinueButton () {
    const buttonWidth = 200
    const buttonHeight = 50
    const buttonX = config.WIDTH / 2
    const buttonY = config.HEIGHT * 2 / 3

    // ボタンの背景
    this.continueButton = this.add.rectangle(buttonX, buttonY, buttonWidth, buttonHeight, 0x4a4a4a, 1)
    this.continueButton.setStrokeStyle(3, 0x888888)
    this.continueButton.setInteractive()

    // ボタンのテキスト
    this.continueButtonText = this.add.text(buttonX, buttonY, 'マップに戻る', {
      fontSize: 18,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)

    // ボタンクリックイベント
    this.continueButton.on('pointerdown', () => {
      this.returnToGame()
    })

    // ホバーエフェクト
    this.continueButton.on('pointerover', () => {
      this.continueButton.setFillStyle(0x6a6a6a)
      this.continueButton.setStrokeStyle(3, 0xaaaaaa)
    })

    this.continueButton.on('pointerout', () => {
      this.continueButton.setFillStyle(0x4a4a4a)
      this.continueButton.setStrokeStyle(3, 0x888888)
    })
  }

  // ゲームシーンに戻る
  returnToGame () {
    console.log('Returning to Game scene')
    
    // 元のゲームシーンに戻る
    this.scene.start('Game', this.returnData)
  }
}