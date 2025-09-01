import config from '../data/config'

export default class CardBattleResult extends Phaser.Scene {
  constructor () {
    super({ key: 'CardBattleResult', active: false })
  }

  create (resultData = {}) {
    // 結果データを保存
    this.resultData = resultData
    this.selectedDungeon = resultData.selectedDungeon || null
    this.returnData = resultData.returnData || {}

    console.log('CardBattleResult received data:', this.resultData)

    // Background
    this.bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x2a2a2a, 1).setOrigin(0, 0)
    
    // タイトル表示
    const titleText = 'ダンジョンクリア！'
    this.title = this.add.text(config.WIDTH / 2, config.HEIGHT / 3, titleText, {
      fontSize: 36,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5, 0.5)

    // ダンジョン名表示
    const dungeonName = this.selectedDungeon ? this.selectedDungeon.name : 'Unknown Dungeon'
    this.dungeonNameText = this.add.text(config.WIDTH / 2, config.HEIGHT / 3 + 60, `「${dungeonName}」制覇`, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)

    // おめでとうメッセージ
    this.congratsText = this.add.text(config.WIDTH / 2, config.HEIGHT / 2, 'おめでとうございます！', {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: '#FFFFFF'
    }).setOrigin(0.5, 0.5)

    // 継続ボタンを作成
    this.createContinueButton()

    // キーボード入力設定
    this.input.keyboard.on('keydown-Z', () => this.returnToGame())
    this.input.keyboard.on('keydown-ENTER', () => this.returnToGame())
    this.input.keyboard.on('keydown-SPACE', () => this.returnToGame())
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