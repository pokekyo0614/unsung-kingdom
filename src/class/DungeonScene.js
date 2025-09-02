import config from '../data/config'
import dungeons from '../data/dungeons'
import Box from './Box'
import Button from './Button'
import { slideIn, slideOut, fadeIn, fadeOut } from '../util/animations'
import UICloseButton from './UICloseButton'

export default class DungeonScene extends Phaser.Scene {
  constructor () {
    super({ key: 'Dungeon', active: false })
  }

  create (payload = {}) {
    this.returnData = payload
    this.selectedDungeon = null
    
    // Background
    this.bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x222222, 0.9).setOrigin(0, 0)
    this.add.existing(this.bg)

    // Title
    this.title = this.add.text(config.WIDTH / 2, 30, t('ui.dungeonSelection'), {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)

    // Left panel for dungeon info
    this.createInfoPanel()
    
    // Right panel for dungeon list
    this.createDungeonList()

    // Depart button (bottom right)
    this.departButton = new Button(this, config.WIDTH - 120, config.HEIGHT - 60, t('ui.depart'), 140, 40)
      .setVisible(false)
      .on('click', () => {
        this.audio.se('click')
        this.startCardBattle()
      })
    this.add.existing(this.departButton)

    // Close button (ESC or Z key)
    this.closeButton = new UICloseButton(this, config.WIDTH - 40, 40)
      .on('click', () => this.exitToGame())
    this.add.existing(this.closeButton)

    // Keyboard input
    this.input.keyboard.on('keydown_Z', () => this.exitToGame())
    this.input.keyboard.on('keydown_ESC', () => this.exitToGame())

    // Animations
    fadeIn(this, this.bg)
    slideIn(this, [this.title, this.infoPanel, this.dungeonListContainer, this.departButton, this.closeButton])
  }

  get ui () {
    return this.scene.get('UI')
  }

  get audio () {
    return this.ui.audio
  }

  createInfoPanel () {
    // Left panel container
    this.infoPanel = this.add.container(40, 80)
    
    // Panel background
    const panelBg = new Box(this, 0, 0, config.WIDTH / 2 - 60, config.HEIGHT - 160, { 
      color: config.COLORS.black, 
      alpha: 0.7 
    }).setOrigin(0, 0)
    
    // Default info text
    this.infoTitle = this.add.text(20, 20, t('ui.selectDungeon'), {
      fontSize: 18,
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0, 0)

    this.infoDescription = this.add.text(20, 60, t('ui.selectDungeonDesc'), {
      fontSize: 14,
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.white.toColorString,
      wordWrap: { width: config.WIDTH / 2 - 100 }
    }).setOrigin(0, 0)

    this.infoPanel.add([panelBg, this.infoTitle, this.infoDescription])
    this.add.existing(this.infoPanel)
  }

  createDungeonList () {
    // Right panel container
    this.dungeonListContainer = this.add.container(config.WIDTH / 2 + 20, 80)
    
    // Panel background
    const listBg = new Box(this, 0, 0, config.WIDTH / 2 - 60, config.HEIGHT - 160, { 
      color: config.COLORS.black, 
      alpha: 0.7 
    }).setOrigin(0, 0)
    this.dungeonListContainer.add(listBg)

    // Create dungeon buttons
    this.dungeonButtons = dungeons.map((dungeon, index) => {
      const y = 30 + (index * 70)
      const button = new Button(
        this, 
        (config.WIDTH / 2 - 80) / 2, 
        y, 
        dungeon.name, 
        config.WIDTH / 2 - 100, 
        60,
        { align: 'left', fontSize: 16 }
      )

      // Disable locked dungeons
      if (dungeon.status === 'locked') {
        button.setAlpha(0.5)
        button.text.setTint(0x888888)
        button.disableInteractive()
      } else {
        button.on('click', () => this.selectDungeon(dungeon))
      }

      this.dungeonListContainer.add(button)
      return button
    })

    this.add.existing(this.dungeonListContainer)
  }

  selectDungeon (dungeon) {
    this.audio.se('click')
    this.selectedDungeon = dungeon
    
    // Update info panel
    this.infoTitle.setText(dungeon.name)
    this.infoDescription.setText(
      `${dungeon.description}\n\n` +
      `${t('ui.difficulty')}: ${dungeon.difficulty}/5\n` +
      `${t('ui.recommendedLevel')}: ${dungeon.recommendedLevel}\n\n` +
      `${t('ui.rewards')}: ${dungeon.rewards.join(', ')}`
    )

    // Show depart button
    this.departButton.setVisible(true)
    
    // Highlight selected button
    this.dungeonButtons.forEach(button => button.bgLight.setVisible(false))
    const selectedButton = this.dungeonButtons.find(button => 
      button.text.text === dungeon.name
    )
    if (selectedButton) {
      selectedButton.bgLight.setVisible(true)
    }
  }

  exitToGame () {
    this.audio.se('cancel')
    
    // Fade out and return to game
    Promise.all([
      fadeOut(this, this.bg),
      slideOut(this, [this.title, this.infoPanel, this.dungeonListContainer, this.departButton, this.closeButton])
    ]).then(() => {
      // Return to GameScene with original data
      this.scene.start('Game', this.returnData)
    })
  }

  startCardBattle () {
    if (!this.selectedDungeon) {
      return
    }

    // 編成中のモンスター（現在のパーティ）を取得
    const currentParty = this.storage.state.battlers || []

    // 主人公のデッキを取得
    const playerDeck = this.storage.state.playerDeck || []

    // 編成されたモンスター（所持モンスターから、パーティに含まれていないもの）を取得
    const ownedMonsters = this.storage.state.monsters || []
    const partyMonsterIds = currentParty.map(battler => battler.monster_id).filter(Boolean)
    const availableMonsters = ownedMonsters.filter(monster => 
      !partyMonsterIds.includes(monster.monster_id)
    )
    // availableMonsters は { id, monster_id, level } の形式

    // CardBattleSceneに送るデータを作成
    const battleData = {
      selectedDungeon: this.selectedDungeon,
      party: currentParty,
      playerDeck: playerDeck,
      availableMonsters: availableMonsters,
      returnData: this.returnData
    }

    // CardBattleSceneに遷移
    this.scene.start('CardBattle', battleData)
  }

  get storage () {
    return this.scene.get('Game').storage
  }
}