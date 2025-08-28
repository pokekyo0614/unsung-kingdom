import config from '../data/config'
import Box from './Box'
import cards, { CARD_ELEMENTS, CARD_TYPES } from '../data/cards'

// 属性に対応する色の定義
const ELEMENT_COLORS = {
  [CARD_ELEMENTS.FIRE]: 0xFF4444,
  [CARD_ELEMENTS.WATER]: 0x4444FF,
  [CARD_ELEMENTS.EARTH]: 0x44AA44,
  [CARD_ELEMENTS.AIR]: 0xAAAA44,
  [CARD_ELEMENTS.LIGHT]: 0xFFDD44,
  [CARD_ELEMENTS.DARK]: 0x8844AA,
  [CARD_ELEMENTS.NEUTRAL]: 0x888888
}

// カード分類に対応する色の定義
const TYPE_COLORS = {
  [CARD_TYPES.ATTACK]: 0xFF6666,
  [CARD_TYPES.SPELL]: 0x6666FF,
  [CARD_TYPES.SUPPORT]: 0x66AA66
}

export default class CardDisplay extends Phaser.GameObjects.Container {
  constructor (scene, x = 0, y = 0, cardId = null, isCompact = false) {
    super(scene, x, y)
    this.scene = scene
    this.cardData = null
    this.isCompact = isCompact
    
    if (cardId) {
      this.setCard(cardId)
    } else {
      this.createEmptyCard()
    }
    
    scene.add.existing(this)
  }

  setCard (cardId) {
    this.cardData = cards.find(card => card.id === cardId)
    this.removeAll(true)
    
    if (this.cardData) {
      this.createCard()
    } else {
      this.createEmptyCard()
    }
  }

  createCard () {
    const card = this.cardData
    const width = this.isCompact ? 120 : 180
    const height = this.isCompact ? 80 : 120
    
    // カード背景
    const bg = new Box(this.scene, 0, 0, width, height, { 
      color: config.COLORS.dark, 
      alpha: 0.9 
    }).setOrigin(0.5, 0.5)
    this.add(bg)
    
    // 属性による枠色
    const elementColor = ELEMENT_COLORS[card.element] || ELEMENT_COLORS[CARD_ELEMENTS.NEUTRAL]
    const border = new Box(this.scene, 0, 0, width - 4, height - 4, { 
      color: elementColor, 
      alpha: 0.3 
    }).setOrigin(0.5, 0.5)
    this.add(border)
    
    if (this.isCompact) {
      this.createCompactCard(card, width, height)
    } else {
      this.createFullCard(card, width, height)
    }
  }

  createCompactCard (card, width, height) {
    // コンパクトモード（カードパック表示用）
    
    // カード名（上部）
    const name = this.scene.add.text(0, -height/2 + 10, card.name, { 
      fontSize: 9, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.add(name)
    
    // コストとダメージ（中央）
    const costText = this.scene.add.text(-width/2 + 8, -5, card.cost.toString(), { 
      fontSize: 12, 
      fontFamily: config.FONTS.UI,
      fill: (0xFFDD44).toColorString,
      fontStyle: 'bold'
    }).setOrigin(0, 0.5)
    this.add(costText)
    
    const damageText = this.scene.add.text(width/2 - 8, -5, card.damage > 0 ? card.damage.toString() : '–', { 
      fontSize: 12, 
      fontFamily: config.FONTS.UI,
      fill: card.damage > 0 ? (0xFF6666).toColorString : config.COLORS.gray.toColorString,
      fontStyle: 'bold'
    }).setOrigin(1, 0.5)
    this.add(damageText)
    
    // 属性と分類（下部）
    const elementName = this.getElementName(card.element)
    const typeName = this.getTypeName(card.type)
    const info = this.scene.add.text(0, height/2 - 8, `${elementName} | ${typeName}`, { 
      fontSize: 7, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.gray.toColorString
    }).setOrigin(0.5, 1)
    this.add(info)
  }

  createFullCard (card, width, height) {
    // フルカード表示（詳細表示用）
    
    // カードアイコン（上部、現在は四角形で代用）
    const icon = this.scene.add.rectangle(0, -height/2 + 20, 20, 20, config.COLORS.ghost).setOrigin(0.5, 0.5)
    this.add(icon)
    
    // カード名
    const name = this.scene.add.text(0, -height/2 + 40, card.name, { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString,
      fontStyle: 'bold'
    }).setOrigin(0.5, 0)
    this.add(name)
    
    // コストとダメージ（横並び）
    const costLabel = this.scene.add.text(-30, -10, 'Cost', { 
      fontSize: 10, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.gray.toColorString
    }).setOrigin(0.5, 0.5)
    this.add(costLabel)
    
    const costValue = this.scene.add.text(-30, 5, card.cost.toString(), { 
      fontSize: 16, 
      fontFamily: config.FONTS.UI,
      fill: (0xFFDD44).toColorString,
      fontStyle: 'bold'
    }).setOrigin(0.5, 0.5)
    this.add(costValue)
    
    const damageLabel = this.scene.add.text(30, -10, 'Damage', { 
      fontSize: 10, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.gray.toColorString
    }).setOrigin(0.5, 0.5)
    this.add(damageLabel)
    
    const damageValue = this.scene.add.text(30, 5, card.damage > 0 ? card.damage.toString() : '–', { 
      fontSize: 16, 
      fontFamily: config.FONTS.UI,
      fill: card.damage > 0 ? (0xFF6666).toColorString : config.COLORS.gray.toColorString,
      fontStyle: 'bold'
    }).setOrigin(0.5, 0.5)
    this.add(damageValue)
    
    // 属性
    const elementColor = ELEMENT_COLORS[card.element] || ELEMENT_COLORS[CARD_ELEMENTS.NEUTRAL]
    const elementName = this.getElementName(card.element)
    const element = this.scene.add.text(-60, 25, elementName, { 
      fontSize: 11, 
      fontFamily: config.FONTS.UI,
      fill: elementColor.toColorString,
      fontStyle: 'bold'
    }).setOrigin(0, 0.5)
    this.add(element)
    
    // 分類
    const typeColor = TYPE_COLORS[card.type] || config.COLORS.white
    const typeName = this.getTypeName(card.type)
    const type = this.scene.add.text(60, 25, typeName, { 
      fontSize: 11, 
      fontFamily: config.FONTS.UI,
      fill: typeColor.toColorString,
      fontStyle: 'bold'
    }).setOrigin(1, 0.5)
    this.add(type)
    
    // 説明文
    const description = this.scene.add.text(0, height/2 - 15, card.description || 'No description', { 
      fontSize: 9, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.white.toColorString,
      wordWrap: { width: width - 20, useAdvancedWrap: true },
      align: 'center'
    }).setOrigin(0.5, 1)
    this.add(description)
  }

  createEmptyCard () {
    const width = this.isCompact ? 120 : 180
    const height = this.isCompact ? 80 : 120
    
    // 空のカード背景
    const bg = new Box(this.scene, 0, 0, width, height, { 
      color: config.COLORS.dark, 
      alpha: 0.3 
    }).setOrigin(0.5, 0.5)
    this.add(bg)
    
    // 空のカード表示
    const emptyText = this.scene.add.text(0, 0, 'Empty', { 
      fontSize: this.isCompact ? 10 : 14, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.gray.toColorString,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.add(emptyText)
  }

  getElementName (element) {
    const elementNames = {
      [CARD_ELEMENTS.FIRE]: 'Fire',
      [CARD_ELEMENTS.WATER]: 'Water',
      [CARD_ELEMENTS.EARTH]: 'Earth',
      [CARD_ELEMENTS.AIR]: 'Air',
      [CARD_ELEMENTS.LIGHT]: 'Light',
      [CARD_ELEMENTS.DARK]: 'Dark',
      [CARD_ELEMENTS.NEUTRAL]: 'Neutral'
    }
    return elementNames[element] || 'Neutral'
  }

  getTypeName (type) {
    const typeNames = {
      [CARD_TYPES.ATTACK]: 'Attack',
      [CARD_TYPES.SPELL]: 'Spell',
      [CARD_TYPES.SUPPORT]: 'Support'
    }
    return typeNames[type] || 'Attack'
  }

  setInteractable (callback) {
    this.setSize(this.isCompact ? 120 : 180, this.isCompact ? 80 : 120)
    this.setInteractive().on('pointerdown', callback)
    return this
  }
}