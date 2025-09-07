import config from '../data/config'
import cards, { CARD_TYPES } from '../data/cards'
import Box from './Box'

export default class DeckFormation {
  constructor (scene) {
    this.scene = scene
    this.storage = scene.storage
    
    // 現在選択中のカード
    this.selectedCard = null
    
    // デッキの最大枚数
    this.MAX_DECK_SIZE = 10
    
    this.init()
  }

  init () {
    this.create()
    this.showCards()
    this.showDeck()
    this.showCardDetail()
  }

  create () {
    // メインコンテナ
    this.container = this.scene.add.container(0, 0)
    
    // 背景
    const background = this.scene.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x000000, 0.8)
      .setOrigin(0, 0)
      .setInteractive()
    this.container.add(background)
    
    // タイトル
    const title = this.scene.add.text(config.WIDTH / 2, 20, 'DECK FORMATION', {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.container.add(title)
    
    // 左パネル：カード詳細
    const leftPanel = new Box(this.scene, 20, 60, 200, 300).setOrigin(0, 0)
    this.container.add(leftPanel)
    
    // 中央パネル：所持カード一覧
    const centerPanel = new Box(this.scene, 240, 60, 280, 300).setOrigin(0, 0)
    this.container.add(centerPanel)
    
    // 右パネル：デッキ
    const rightPanel = new Box(this.scene, 540, 60, 200, 300).setOrigin(0, 0)
    this.container.add(rightPanel)
    
    // パネルタイトル
    this.container.add(this.scene.add.text(120, 75, 'CARD DETAIL', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0))
    
    this.container.add(this.scene.add.text(380, 75, 'OWNED CARDS', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0))
    
    this.container.add(this.scene.add.text(640, 75, 'DECK (10)', {
      fontSize: 14,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0))
    
    // カード詳細エリア
    this.cardDetailContainer = this.scene.add.container(120, 100)
    this.container.add(this.cardDetailContainer)
    
    // 所持カード一覧エリア
    this.ownedCardsContainer = this.scene.add.container(250, 100)
    this.container.add(this.ownedCardsContainer)
    
    // デッキエリア
    this.deckContainer = this.scene.add.container(550, 100)
    this.container.add(this.deckContainer)
    
    // 戻るボタン
    this.backButton = this.createButton(config.WIDTH / 2, config.HEIGHT - 40, 'BACK (K)', () => {
      this.close()
    })
    this.container.add(this.backButton)
  }

  showCards () {
    // 所持カード一覧をクリア
    this.ownedCardsContainer.removeAll(true)
    
    // 主人公が使えるカード（アーティファクト・ブレイヴ）のみを表示
    const playerCards = this.getPlayerCards()
    const cardGroups = this.groupCardsByType(playerCards)
    
    let yOffset = 0
    
    Object.keys(cardGroups).forEach(cardId => {
      const cardData = cards.find(c => c.id === parseInt(cardId))
      const count = cardGroups[cardId].length
      
      if (cardData) {
        const cardItem = this.createCardItem(cardData, count, 0, yOffset)
        this.ownedCardsContainer.add(cardItem)
        yOffset += 25
      }
    })
  }

  showDeck () {
    // デッキをクリア
    this.deckContainer.removeAll(true)
    
    const deck = this.storage.state.playerDeck || []
    const deckGroups = this.groupDeckCards(deck)
    
    let yOffset = 0
    
    Object.keys(deckGroups).forEach(cardId => {
      const cardData = cards.find(c => c.id === parseInt(cardId))
      const count = deckGroups[cardId]
      
      if (cardData) {
        const deckItem = this.createDeckItem(cardData, count, 0, yOffset)
        this.deckContainer.add(deckItem)
        yOffset += 25
      }
    })
    
    // デッキ枚数表示を更新
    const deckTitle = this.container.list.find(item => 
      item.text && item.text.includes('DECK')
    )
    if (deckTitle) {
      deckTitle.setText(`DECK (${deck.length}/10)`)
    }
  }

  showCardDetail () {
    // カード詳細をクリア
    this.cardDetailContainer.removeAll(true)
    
    if (!this.selectedCard) {
      const noSelection = this.scene.add.text(0, 0, 'Select a card\nto view details', {
        fontSize: 12,
        fontFamily: config.FONTS.TEXT,
        color: config.COLORS.white.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0)
      this.cardDetailContainer.add(noSelection)
      return
    }
    
    const card = this.selectedCard
    
    // カード名
    const name = this.scene.add.text(0, 0, card.name, {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.cardDetailContainer.add(name)
    
    // カードタイプ
    const type = this.scene.add.text(0, 25, `Type: ${card.type}`, {
      fontSize: 12,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.cardDetailContainer.add(type)
    
    // 属性
    const element = this.scene.add.text(0, 45, `Element: ${card.element}`, {
      fontSize: 12,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.cardDetailContainer.add(element)
    
    // コスト
    const cost = this.scene.add.text(0, 65, `Cost: ${card.cost}`, {
      fontSize: 12,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0)
    this.cardDetailContainer.add(cost)
    
    // ダメージ
    if (card.damage > 0) {
      const damage = this.scene.add.text(0, 85, `Damage: ${card.damage}`, {
        fontSize: 12,
        fontFamily: config.FONTS.TEXT,
        color: config.COLORS.white.toColorString
      }).setOrigin(0.5, 0)
      this.cardDetailContainer.add(damage)
    }
    
    // 説明文
    const description = this.scene.add.text(0, 120, card.description, {
      fontSize: 10,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString,
      wordWrap: { width: 160 },
      align: 'center'
    }).setOrigin(0.5, 0)
    this.cardDetailContainer.add(description)
  }

  createCardItem (cardData, count, x, y) {
    const container = this.scene.add.container(x, y)
    
    // カード背景
    const bg = this.scene.add.rectangle(0, 0, 260, 20, 0x333333, 0.5)
      .setInteractive()
      .on('pointerdown', () => {
        this.selectCard(cardData)
      })
      .on('pointerover', () => {
        bg.setFillStyle(0x555555, 0.7)
      })
      .on('pointerout', () => {
        bg.setFillStyle(0x333333, 0.5)
      })
    
    container.add(bg)
    
    // カード名とタイプ
    const nameText = this.scene.add.text(-120, 0, `${cardData.name} [${cardData.type}]`, {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(0, 0.5)
    container.add(nameText)
    
    // 所持枚数
    const countText = this.scene.add.text(120, 0, `x${count}`, {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(1, 0.5)
    container.add(countText)
    
    // 追加ボタン
    const addButton = this.scene.add.text(90, 0, '[+]', {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.theme.toColorString
    }).setOrigin(0.5, 0.5)
      .setInteractive()
      .on('pointerdown', () => {
        this.addCardToDeck(cardData.id)
      })
    container.add(addButton)
    
    return container
  }

  createDeckItem (cardData, count, x, y) {
    const container = this.scene.add.container(x, y)
    
    // カード背景
    const bg = this.scene.add.rectangle(0, 0, 180, 20, 0x444444, 0.5)
    container.add(bg)
    
    // カード名
    const nameText = this.scene.add.text(-80, 0, cardData.name, {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(0, 0.5)
    container.add(nameText)
    
    // デッキ内枚数
    const countText = this.scene.add.text(60, 0, `x${count}`, {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.white.toColorString
    }).setOrigin(1, 0.5)
    container.add(countText)
    
    // 削除ボタン
    const removeButton = this.scene.add.text(75, 0, '[-]', {
      fontSize: 11,
      fontFamily: config.FONTS.TEXT,
      color: config.COLORS.theme.toColorString
    }).setOrigin(0.5, 0.5)
      .setInteractive()
      .on('pointerdown', () => {
        this.removeCardFromDeck(cardData.id)
      })
    container.add(removeButton)
    
    return container
  }

  createButton (x, y, text, callback) {
    const button = this.scene.add.container(x, y)
    
    const bg = this.scene.add.rectangle(0, 0, 120, 30, 0x666666)
      .setInteractive()
      .on('pointerdown', callback)
      .on('pointerover', () => {
        bg.setFillStyle(0x888888)
      })
      .on('pointerout', () => {
        bg.setFillStyle(0x666666)
      })
    
    const buttonText = this.scene.add.text(0, 0, text, {
      fontSize: 12,
      fontFamily: config.FONTS.UI,
      color: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    button.add([bg, buttonText])
    return button
  }

  selectCard (cardData) {
    this.selectedCard = cardData
    this.showCardDetail()
  }

  addCardToDeck (cardId) {
    const deck = [...(this.storage.state.playerDeck || [])]
    
    // デッキが10枚の場合は追加不可
    if (deck.length >= this.MAX_DECK_SIZE) {
      return
    }
    
    // 同名カードが既に2枚の場合は追加不可
    const sameCardCount = deck.filter(id => id === cardId).length
    if (sameCardCount >= 2) {
      return
    }
    
    deck.push(cardId)
    this.storage.state.playerDeck = deck
    this.showDeck()
  }

  removeCardFromDeck (cardId) {
    const deck = [...(this.storage.state.playerDeck || [])]
    const index = deck.indexOf(cardId)
    
    if (index !== -1) {
      deck.splice(index, 1)
      this.storage.state.playerDeck = deck
      this.showDeck()
    }
  }

  getPlayerCards () {
    // 主人公が所持しているカード（アーティファクト・ブレイヴのみ）
    const playerCards = this.storage.state.playerCards || []
    return playerCards.filter(playerCard => {
      const cardData = cards.find(c => c.id === playerCard.card_id)
      return cardData && (cardData.type === CARD_TYPES.ARTIFACT || cardData.type === CARD_TYPES.BRAVE)
    })
  }

  groupCardsByType (playerCards) {
    const groups = {}
    playerCards.forEach(playerCard => {
      const cardId = playerCard.card_id
      if (!groups[cardId]) {
        groups[cardId] = []
      }
      groups[cardId].push(playerCard)
    })
    return groups
  }

  groupDeckCards (deck) {
    const groups = {}
    deck.forEach(cardId => {
      if (!groups[cardId]) {
        groups[cardId] = 0
      }
      groups[cardId]++
    })
    return groups
  }

  close () {
    if (this.container) {
      this.container.destroy()
    }
  }
}