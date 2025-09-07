import config from '../data/config'
import Box from './Box'
import Pager from './Pager'
import CardDisplay from './CardDisplay'
import monsters, { getMonsterStats } from '../data/monsters'
import cards from '../data/cards'
import { slideOut, slideIn, fadeIn } from '../util/animations'
import storage from '../data/storage'

const PER_PAGE = 6
const RARITY_COLORS = {
  common: config.COLORS.gray,
  rare: (0x4488FF),
  legendary: (0xFF8844)
}

export default class MonsterFormation extends Phaser.GameObjects.Container {
  constructor (scene) {
    super(scene, 0, 0)
    this.scene = scene
    this.storage = storage
    
    this.page = 1
    this.selectedMonster = null
    this.selectedCardIndex = 0
    
    this.create()
    scene.add.existing(this)
    
    this.setMonsterList(true)
    this.setMonsterDetail(null)
    this.setSelectedMonstersDisplay()
  }

  create () {
    // タイトル
    const title = this.scene.add.text(20, 15, 'MONSTER FORMATION', { 
      align: 'center', 
      fill: config.COLORS.theme.toColorString, 
      fontSize: 21, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    })
    const sub = this.scene.add.text(20, 41, 'Select and manage your monsters', { 
      align: 'center', 
      fill: config.COLORS.gray.toColorString, 
      fontSize: 10, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.TEXT 
    })
    this.add([title, sub])
    
    // 左側：モンスター詳細パネル
    this.leftPanel = this.scene.add.container(200, 250)
    this.leftPanel.add(new Box(this.scene, 0, 0, 350, 320, { alpha: 0.3 }).setOrigin(0.5, 0.5))
    this.add(this.leftPanel)
    
    // 右側：モンスターリスト
    this.rightPanel = this.scene.add.container(600, 120)
    this.add(this.rightPanel)
    
    // 下部：選択中のモンスター表示
    this.selectedPanel = this.scene.add.container(config.WIDTH.half, 480)
    this.add(this.selectedPanel)
  }

  get ownedMonsters () {
    // モンスターデータにレベル情報を含めて返す
    return this.storage.state.monsters.map(ownedMonster => {
      const baseMonster = monsters.find(m => m.id === ownedMonster.monster_id)
      if (!baseMonster) return null
      
      // レベル別ステータスを取得
      const levelStats = getMonsterStats(ownedMonster.monster_id, ownedMonster.level)
      const hp = levelStats ? levelStats.hp : baseMonster.hp
      
      return Object.assign({}, baseMonster, { 
        level: ownedMonster.level,
        hp: hp
      })
    }).filter(Boolean)
  }

  get pageMax () {
    return Math.ceil(this.ownedMonsters.length / PER_PAGE)
  }

  setMonsterList (anim) {
    this.page = Math.fix(this.page, 1, Math.max(this.pageMax, 1))
    if (this.monsterList) this.monsterList.destroy()
    this.monsterList = this.scene.add.container(0, 0)
    
    const offset = PER_PAGE * (this.page - 1)
    const monstersToShow = this.ownedMonsters.slice(offset, offset + PER_PAGE)
    
    if (monstersToShow.length === 0) {
      const emptyText = this.scene.add.text(0, 100, 'No monsters available', { 
        fontSize: 16, 
        fontFamily: config.FONTS.TEXT, 
        fill: config.COLORS.gray.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.monsterList.add(emptyText)
    } else {
      const rows = []
      monstersToShow.forEach((monster, i) => {
        const row = Math.floor(i / 2)
        const col = i % 2
        const x = col * 160 - 80
        const y = row * 100
        rows.push(this.getMonsterRow(monster, x, y))
      })
      this.monsterList.add(rows)
    }
    
    this.rightPanel.add(this.monsterList)
    if (anim) slideIn(this.scene, this.monsterList.list, { x: 100 })
    
    if (!this.pager && this.pageMax > 1) {
      this.pager = new Pager(this.scene, 0, 280, 300).on('prev', this.movePage.bind(this, -1)).on('next', this.movePage.bind(this, 1))
      this.rightPanel.add(this.pager)
    }
    if (this.pager) {
      this.pager.set(this.page > 1, this.page < this.pageMax)
      this.pager.setVisible(this.pageMax > 1)
    }
  }

  movePage (add) {
    this.page += add
    this.setMonsterList(true)
  }

  getMonsterRow (monster, x, y) {
    const container = this.scene.add.container(x, y).setSize(140, 90)
    const isSelected = this.storage.state.selectedMonsters.includes(monster.id)
    
    // 背景
    const bgColor = isSelected ? config.COLORS.theme : config.COLORS.dark
    const bgAlpha = isSelected ? 0.3 : 0.1
    const bg = new Box(this.scene, 0, 0, 140, 90, { color: bgColor, alpha: bgAlpha }).setOrigin(0.5, 0.5)
    container.add(bg)
    
    // レアリティ枠
    const rarityColor = RARITY_COLORS[monster.rarity] || RARITY_COLORS.common
    const rarityBorder = new Box(this.scene, 0, 0, 136, 86, { color: rarityColor, alpha: 0.5 }).setOrigin(0.5, 0.5)
    container.add(rarityBorder)
    
    // モンスターアイコン（現在は四角形で代用）
    const icon = this.scene.add.rectangle(0, -15, 40, 40, config.COLORS.ghost).setOrigin(0.5, 0.5)
    container.add(icon)
    
    // モンスター名
    const name = this.scene.add.text(0, 20, monster.name, { 
      fontSize: 11, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.white.toColorString,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    container.add(name)
    
    // HP表示
    const hpText = this.scene.add.text(0, 35, `HP: ${monster.hp}`, { 
      fontSize: 9, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.gray.toColorString
    }).setOrigin(0.5, 0.5)
    container.add(hpText)
    
    // レベル表示
    const levelText = this.scene.add.text(-60, -35, `Lv.${monster.level}`, { 
      fontSize: 8, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.theme.toColorString,
      fontStyle: 'bold'
    }).setOrigin(0, 0)
    container.add(levelText)
    
    // 選択中マーク
    if (isSelected) {
      const selectedMark = this.scene.add.sprite(60, -35, 'default').setScale(0.3).setTint(config.COLORS.theme)
      container.add(selectedMark)
    }
    
    container.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.setMonsterDetail(monster)
    })
    
    return container
  }

  setMonsterDetail (monster) {
    if (this.detail) {
      slideOut(this.scene, [this.detail], { x: -50 })
      this.detail.destroy()
    }
    
    this.selectedMonster = monster
    this.selectedCardIndex = 0
    this.detail = this.getMonsterDetail(monster)
    this.leftPanel.add(this.detail)
    slideIn(this.scene, [this.detail], { x: -50 })
  }

  getMonsterDetail (monster) {
    const container = this.scene.add.container(0, 0).setAlpha(0)
    
    if (!monster) {
      const noSelectionText = this.scene.add.text(0, 0, t('ui.selectMonsterToView'), { 
        fontSize: 14, 
        fontFamily: config.FONTS.TEXT, 
        fill: config.COLORS.gray.toColorString,
        align: 'center',
        wordWrap: { width: 320, useAdvancedWrap: true }
      }).setOrigin(0.5, 0.5)
      container.add(noSelectionText)
      return container
    }
    
    // モンスター詳細表示
    const detailBox = new Box(this.scene, -170, -150, 340, 300).setOrigin(0, 0)
    container.add(detailBox)
    
    // モンスターアイコン（大きめ、現在は四角形で代用）
    const icon = this.scene.add.rectangle(-120, -120, 60, 60, config.COLORS.ghost).setOrigin(0.5, 0.5)
    container.add(icon)
    
    // モンスター名
    const name = this.scene.add.text(-160, -140, monster.name, { 
      fill: config.COLORS.theme.toColorString, 
      stroke: config.COLORS.dark.toColorString, 
      strokeThickness: 2, 
      fontSize: 18, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(name)
    
    // HP表示
    const hp = this.scene.add.text(-160, -115, `HP: ${monster.hp}`, { 
      fill: (0xFF6666).toColorString,
      fontSize: 14, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(hp)
    
    // レベル表示
    const level = this.scene.add.text(30, -140, `Level: ${monster.level}`, { 
      fill: config.COLORS.theme.toColorString,
      fontSize: 16, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(level)
    
    // レアリティ表示
    const rarityColor = RARITY_COLORS[monster.rarity] || RARITY_COLORS.common
    const rarityText = monster.rarity.charAt(0).toUpperCase() + monster.rarity.slice(1)
    const rarity = this.scene.add.text(-160, -95, rarityText, { 
      fill: rarityColor.toColorString,
      fontSize: 12, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(rarity)
    
    // 説明文
    const description = this.scene.add.text(-160, -70, monster.description || 'No description available', { 
      fill: config.COLORS.white.toColorString,
      fontSize: 11, 
      fontFamily: config.FONTS.TEXT,
      wordWrap: { width: 320, useAdvancedWrap: true }
    }).setOrigin(0, 0)
    description.setLineSpacing(5)
    container.add(description)
    
    // パッシブスキル表示
    const passiveTitle = this.scene.add.text(-160, -20, t('ui.passiveSkill'), { 
      fill: config.COLORS.gray.toColorString,
      fontSize: 10, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(passiveTitle)
    
    const passiveText = this.scene.add.text(-160, -5, monster.passiveSkill || t('ui.noPassiveSkill'), { 
      fill: config.COLORS.white.toColorString,
      fontSize: 10, 
      fontFamily: config.FONTS.TEXT,
      wordWrap: { width: 320, useAdvancedWrap: true }
    }).setOrigin(0, 0)
    container.add(passiveText)
    
    // カードパック表示
    const cardTitle = this.scene.add.text(-160, 30, 'Card Pack:', { 
      fill: config.COLORS.gray.toColorString,
      fontSize: 10, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    container.add(cardTitle)
    
    // 5枚のカードを横並びで表示（コンパクトモード）
    monster.cardPack.forEach((cardId, index) => {
      const x = -140 + index * 65
      const y = 80
      const cardDisplay = new CardDisplay(this.scene, x, y, cardId, true)
      cardDisplay.setInteractable(() => {
        this.scene.audio.se('click')
        this.selectedCardIndex = index
        this.showCardDetail(cardId)
      })
      container.add(cardDisplay)
    })
    
    // 編成ボタン
    const isSelected = this.storage.state.selectedMonsters.includes(monster.id)
    const buttonText = isSelected ? t('ui.removeFromFormation') : t('ui.addToFormation')
    const buttonColor = isSelected ? config.COLORS.gray : config.COLORS.theme
    
    const formationButton = this.scene.add.container(50, 120).setSize(140, 35)
    formationButton.add(new Box(this.scene, 0, 0, 140, 35, { color: buttonColor }).setOrigin(0.5, 0.5))
    formationButton.add(this.scene.add.text(0, 0, buttonText, { 
      fontSize: 12, 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0.5, 0.5))
    
    formationButton.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.toggleMonsterSelection(monster)
    })
    
    container.add(formationButton)
    
    return container
  }

  showCardDetail (cardId) {
    const cardData = cards.find(card => card.id === cardId)
    if (!cardData) {
      console.warn(`Card with ID ${cardId} not found`)
      return
    }
    
    // カード詳細をポップアップで表示
    if (this.cardDetailPopup) {
      this.cardDetailPopup.destroy()
    }
    
    this.cardDetailPopup = this.scene.add.container(config.WIDTH.half, config.HEIGHT.half)
    
    // 背景オーバーレイ
    const overlay = this.scene.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x000000, 0.7).setOrigin(0.5, 0.5)
    this.cardDetailPopup.add(overlay)
    
    // カード詳細表示
    const cardDetail = new CardDisplay(this.scene, 0, 0, cardId, false)
    this.cardDetailPopup.add(cardDetail)
    
    // 閉じるボタン
    const closeButton = this.scene.add.container(0, 100).setSize(100, 30)
    closeButton.add(new Box(this.scene, 0, 0, 100, 30, { color: config.COLORS.gray }).setOrigin(0.5, 0.5))
    closeButton.add(this.scene.add.text(0, 0, 'CLOSE', { fontSize: 12, fontFamily: config.FONTS.UI }).setOrigin(0.5, 0.5))
    closeButton.setInteractive().on('pointerdown', () => {
      if (this.scene.audio && this.scene.audio.se) this.scene.audio.se('click')
      this.cardDetailPopup.destroy()
      this.cardDetailPopup = null
    })
    this.cardDetailPopup.add(closeButton)
    
    // 深度を高く設定してポップアップが最前面に表示されるようにする
    this.cardDetailPopup.setDepth(10000)
    this.add(this.cardDetailPopup)
    
    // アニメーション（fadeInの代わりに透明度を直接操作）
    this.cardDetailPopup.setAlpha(0)
    this.scene.tweens.add({
      targets: this.cardDetailPopup,
      alpha: 1,
      duration: 300,
      ease: 'Power2'
    })
  }

  toggleMonsterSelection (monster) {
    const selectedMonsters = this.storage.state.selectedMonsters
    const index = selectedMonsters.indexOf(monster.id)
    
    if (index >= 0) {
      // 選択解除
      selectedMonsters.splice(index, 1)
    } else {
      // 選択追加（最大4体まで）
      if (selectedMonsters.length >= 4) {
        this.scene.announce(t('ui.maxMonstersSelected'))
        return
      }
      selectedMonsters.push(monster.id)
    }
    
    // 画面を更新
    this.setMonsterList(false)
    this.setMonsterDetail(monster)
    this.setSelectedMonstersDisplay()
  }

  setSelectedMonstersDisplay () {
    if (this.selectedDisplay) this.selectedDisplay.destroy()
    this.selectedDisplay = this.scene.add.container(0, 0)
    
    // 選択中モンスター表示タイトル
    const title = this.scene.add.text(0, -30, t('ui.selectedMonsters'), { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.theme.toColorString,
      fontStyle: 'bold',
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.selectedDisplay.add(title)
    
    // 選択中のモンスターを横並びで表示
    const selectedMonsters = this.storage.state.selectedMonsters
    if (selectedMonsters.length === 0) {
      const emptyText = this.scene.add.text(0, 0, t('ui.noMonstersSelected'), { 
        fontSize: 12, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.gray.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.selectedDisplay.add(emptyText)
    } else {
      selectedMonsters.forEach((monsterId, index) => {
        const monster = monsters.find(m => m.id === monsterId)
        if (!monster) return
        
        const x = (index - 1) * 120
        const container = this.scene.add.container(x, 0).setSize(100, 60)
        
        // 背景
        const bg = new Box(this.scene, 0, 0, 100, 60, { color: config.COLORS.theme, alpha: 0.2 }).setOrigin(0.5, 0.5)
        container.add(bg)
        
        // アイコン（現在は四角形で代用）
        const icon = this.scene.add.rectangle(0, -10, 30, 30, config.COLORS.ghost).setOrigin(0.5, 0.5)
        container.add(icon)
        
        // 名前
        const name = this.scene.add.text(0, 15, monster.name, { 
          fontSize: 9, 
          fontFamily: config.FONTS.TEXT,
          fill: config.COLORS.white.toColorString,
          align: 'center'
        }).setOrigin(0.5, 0.5)
        container.add(name)
        
        container.setInteractive().on('pointerdown', () => {
          this.scene.audio.se('click')
          this.setMonsterDetail(monster)
        })
        
        this.selectedDisplay.add(container)
      })
    }
    
    this.selectedPanel.add(this.selectedDisplay)
  }

  destroy () {
    if (this.pager) this.pager.destroy()
    if (this.cardDetailPopup) this.cardDetailPopup.destroy()
    super.destroy()
  }
}