import config from '../data/config'
import Box from './Box'
import Pager from './Pager'
import items from '../data/items'
import shopItems from '../data/shopItems'
import { slideOut, slideIn } from '../util/animations'
import storage from '../data/storage'
import GoldManager from '../util/GoldManager'

const PER_PAGE = 8
const SHOP_MODES = {
  BUY: 'buy',
  SELL: 'sell'
}

export default class MenuShop extends Phaser.GameObjects.Container {
  constructor (scene) {
    super(scene, 0, 0)
    this.scene = scene
    this.storage = storage
    this.goldManager = new GoldManager(this.storage)
    this.mode = null
    this.selectedItem = null
    this.currentPage = 0

    this.create()
    scene.add.existing(this)
    
    // 最初にモード選択を表示
    this.showModeSelection()
  }

  create () {
    // 所持ゴールド表示（左上）
    this.goldDisplay = this.scene.add.text(20, 20, '', { 
      align: 'left', 
      fill: (0xFFDD44).toColorString, 
      fontSize: 16, 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    this.add(this.goldDisplay)

    // 左半分: アイテム詳細パネル（280x400）
    this.leftPanel = this.scene.add.container(140, 250)
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))
    this.add(this.leftPanel)

    // 右半分: アイテムリスト（320x400）
    this.rightPanel = this.scene.add.container(560, 100)
    this.add(this.rightPanel)

    this.updateGoldDisplay()
  }

  showModeSelection () {
    // モード選択画面
    this.clearPanels()
    
    const modeTitle = this.scene.add.text(config.WIDTH.half, 150, t('ui.shop.title'), {
      align: 'center',
      fontSize: 24,
      fontFamily: config.FONTS.UI
    }).setOrigin(0.5, 0.5)
    this.add(modeTitle)

    const modeSubtitle = this.scene.add.text(config.WIDTH.half, 180, t('ui.shop.selectItem'), {
      align: 'center',
      fontSize: 12,
      fontFamily: config.FONTS.TEXT
    }).setOrigin(0.5, 0.5)
    this.add(modeSubtitle)

    // 購入ボタン
    this.buyModeButton = this.scene.add.container(config.WIDTH.half - 80, 250).setSize(120, 50)
    this.buyModeButton.add(new Box(this.scene, 0, 0, 120, 50, { color: config.COLORS.theme }).setOrigin(0.5, 0.5))
    this.buyModeButton.add(this.scene.add.text(0, 0, t('ui.shop.buy'), {
      fontSize: 18,
      fontFamily: config.FONTS.UI
    }).setOrigin(0.5, 0.5))
    this.buyModeButton.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.setShopMode(SHOP_MODES.BUY)
    })
    this.add(this.buyModeButton)

    // 売却ボタン  
    this.sellModeButton = this.scene.add.container(config.WIDTH.half + 80, 250).setSize(120, 50)
    this.sellModeButton.add(new Box(this.scene, 0, 0, 120, 50, { color: config.COLORS.theme }).setOrigin(0.5, 0.5))
    this.sellModeButton.add(this.scene.add.text(0, 0, t('ui.shop.sell'), {
      fontSize: 18,
      fontFamily: config.FONTS.UI
    }).setOrigin(0.5, 0.5))
    this.sellModeButton.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.setShopMode(SHOP_MODES.SELL)
    })
    this.add(this.sellModeButton)
  }

  setShopMode (mode) {
    this.mode = mode
    this.currentPage = 0
    this.selectedItem = null

    // モード選択画面を非表示
    if (this.buyModeButton) this.buyModeButton.setVisible(false)
    if (this.sellModeButton) this.sellModeButton.setVisible(false)
    
    this.clearPanels()
    this.createShopInterface()
    this.setShopList()
    this.showDefaultDetail()
  }

  createShopInterface () {
    // 戻るボタン
    this.backButton = this.scene.add.container(50, 70).setSize(80, 30)
    this.backButton.add(new Box(this.scene, 0, 0, 80, 30, { color: config.COLORS.gray }).setOrigin(0.5, 0.5))
    this.backButton.add(this.scene.add.text(0, 0, '← ' + t('ui.sub.close'), {
      fontSize: 11,
      fontFamily: config.FONTS.UI
    }).setOrigin(0.5, 0.5))
    this.backButton.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.showModeSelection()
    })
    this.add(this.backButton)

    // モード表示
    const modeText = this.mode === SHOP_MODES.BUY ? t('ui.shop.buy') : t('ui.shop.sell')
    this.modeTitle = this.scene.add.text(200, 70, modeText, {
      fontSize: 18,
      fontFamily: config.FONTS.UI
    }).setOrigin(0, 0.5)
    this.add(this.modeTitle)
  }

  clearPanels () {
    this.leftPanel.removeAll(true)
    this.rightPanel.removeAll(true)
    
    // 背景を再追加
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))
  }

  get shopData () {
    if (this.mode === SHOP_MODES.BUY) {
      return shopItems.map(shopItem => {
        const itemData = items.find(item => item.id === shopItem.itemId)
        return Object.assign({}, itemData, { shopPrice: shopItem.price })
      })
    } else {
      // 売却モード: プレイヤーが所持しているアイテム（キーアイテム以外）
      const ownedItems = this.storage.state.items
      const groupedItems = {}
      
      ownedItems.forEach(ownedItem => {
        const itemData = items.find(item => item.id === ownedItem.item_id)
        if (!itemData || itemData.type === 3) return // キーアイテムは売却不可
        
        if (!groupedItems[itemData.id]) {
          groupedItems[itemData.id] = Object.assign({}, itemData, { count: 0 })
        }
        groupedItems[itemData.id].count++
      })
      
      return Object.values(groupedItems)
    }
  }

  get pageMax () {
    return Math.ceil(this.shopData.length / PER_PAGE)
  }

  setShopList () {
    this.rightPanel.removeAll(true)
    
    const data = this.shopData
    if (data.length === 0) {
      const noItemsText = this.mode === SHOP_MODES.SELL ? t('ui.shop.noSellableItems') : t('ui.noItems')
      const text = this.scene.add.text(0, 50, noItemsText, { 
        fontSize: 14,
        fontFamily: config.FONTS.TEXT
      }).setOrigin(0, 0)
      this.rightPanel.add(text)
      return
    }

    const offset = this.currentPage * PER_PAGE
    const pageData = data.slice(offset, offset + PER_PAGE)

    pageData.forEach((item, i) => {
      const y = i * 40
      const container = this.scene.add.container(0, y).setSize(300, 35)
      
      // アイテム背景
      const bg = new Box(this.scene, 0, 0, 300, 35, { alpha: 0.1 }).setOrigin(0, 0)
      container.add(bg)
      
      // アイテムアイコン
      const icon = this.scene.add.sprite(20, 17, item.icon).setOrigin(0.5, 0.5).setScale(0.7)
      container.add(icon)
      
      // アイテム名
      const name = this.scene.add.text(45, 10, item.name, { 
        fontSize: 12, 
        fontFamily: config.FONTS.TEXT 
      }).setOrigin(0, 0)
      container.add(name)
      
      // 価格または所持数と売値
      let priceText
      if (this.mode === SHOP_MODES.BUY) {
        priceText = `${item.shopPrice}G`
      } else {
        priceText = `${t('ui.shop.owned')}: ${item.count}\n${t('ui.shop.sellPrice')}: ${item.sellPrice}G`
      }
      const price = this.scene.add.text(280, 10, priceText, { 
        fontSize: 10, 
        fontFamily: config.FONTS.TEXT 
      }).setOrigin(1, 0)
      container.add(price)
      
      // 透明な背景矩形でクリック判定を設定（確実な方法）
      const clickArea = this.scene.add.rectangle(150, 17.5, 300, 35, 0x000000, 0).setOrigin(0.5, 0.5)
      container.add(clickArea)
      
      clickArea.setInteractive().on('pointerdown', () => {
        this.scene.audio.se('click')
        this.setItemDetail(item)
      })
      
      this.rightPanel.add(container)
    })

    // ページング
    if (this.pager) this.pager.destroy()
    if (this.pageMax > 1) {
      this.pager = new Pager(this.scene, 150, 400, this.pageMax, 300)
      this.pager.setPage(this.currentPage)
      this.pager.on('prev', () => {
        this.currentPage = Math.max(0, this.currentPage - 1)
        this.setShopList()
      })
      this.pager.on('next', () => {
        this.currentPage = Math.min(this.pageMax - 1, this.currentPage + 1)
        this.setShopList()
      })
      this.rightPanel.add(this.pager)
    }

    slideIn(this.scene, this.rightPanel, { x: 100 })
  }

  showDefaultDetail () {
    this.leftPanel.removeAll(true)
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))
    
    const defaultText = this.scene.add.text(0, 0, t('ui.shop.selectItem'), {
      fontSize: 14,
      fontFamily: config.FONTS.TEXT
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(defaultText)
    
    slideIn(this.scene, this.leftPanel, { x: -100 })
  }

  setItemDetail (item) {
    this.selectedItem = item
    this.leftPanel.removeAll(true)

    // 詳細パネル背景
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))

    // アイテムアイコン（大きめ）
    const icon = this.scene.add.sprite(0, -80, item.icon).setOrigin(0.5, 0.5).setScale(1.2)
    this.leftPanel.add(icon)

    // アイテム名
    const name = this.scene.add.text(0, -40, item.name, { 
      fontSize: 16, 
      fontFamily: config.FONTS.UI,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(name)

    // 説明
    const desc = this.scene.add.text(0, -10, item.description || t('ui.noDescription'), { 
      fontSize: 11, 
      fontFamily: config.FONTS.TEXT,
      wordWrap: { width: 240 },
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(desc)

    // 価格情報
    const priceLabel = this.mode === SHOP_MODES.BUY ? t('ui.shop.price') : t('ui.shop.sellPrice')
    const priceValue = this.mode === SHOP_MODES.BUY ? item.shopPrice : item.sellPrice
    const priceText = this.scene.add.text(0, 40, `${priceLabel}: ${priceValue}G`, { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(priceText)

    // 売却モードの場合は所持数も表示
    if (this.mode === SHOP_MODES.SELL) {
      const ownedText = this.scene.add.text(0, 20, `${t('ui.shop.owned')}: ${item.count}`, {
        fontSize: 12,
        fontFamily: config.FONTS.TEXT,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.leftPanel.add(ownedText)
    }

    // アクションボタン（画面中央下あたり）
    this.createActionButton(item)

    slideIn(this.scene, this.leftPanel, { x: -100 })
  }

  createActionButton (item) {
    const buttonText = this.mode === SHOP_MODES.BUY ? t('ui.shop.buy') : t('ui.shop.sell')
    
    const button = this.scene.add.container(0, 100).setSize(120, 40)
    button.add(new Box(this.scene, 0, 0, 120, 40, { color: config.COLORS.theme }).setOrigin(0.5, 0.5))
    button.add(this.scene.add.text(0, 0, buttonText, { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0.5, 0.5))

    button.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.showConfirmDialog(item)
    })

    this.leftPanel.add(button)
  }

  showConfirmDialog (item) {
    // 確認ダイアログ表示
    const confirmText = this.mode === SHOP_MODES.BUY ? t('ui.shop.confirmPurchase') : t('ui.shop.confirmSell')
    const price = this.mode === SHOP_MODES.BUY ? item.shopPrice : item.sellPrice
    const actionText = this.mode === SHOP_MODES.BUY ? t('ui.shop.buy') : t('ui.shop.sell')
    
    const options = [actionText, t('ui.sub.close')]

    this.scene.select(options).then(result => {
      if (result === 0) { // 最初の選択肢（購入/売却）
        if (this.mode === SHOP_MODES.BUY) {
          this.buyItem(item)
        } else {
          this.sellItem(item)
        }
      }
    })
  }

  buyItem (item) {
    if (!this.goldManager.canAfford(item.shopPrice)) {
      this.scene.announce(t('ui.shop.notEnoughGold'))
      return
    }

    this.goldManager.spend(item.shopPrice)
    this.scene.increaseItem(item.id, 1, false)
    this.scene.announce(t('ui.shop.purchaseComplete'))
    this.updateGoldDisplay()
  }

  sellItem (item) {
    if (item.count <= 0) return

    // 複数個の場合は数量選択
    if (item.count > 1) {
      this.showQuantitySelection(item)
      return
    }

    this.executeSell(item, 1)
  }

  showQuantitySelection (item) {
    // HTMLドロップダウン（プルダウン）で数量選択
    const maxCount = item.count
    
    // ドロップダウン要素を作成
    const selectElement = document.createElement('select')
    selectElement.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #333;
      color: white;
      border: 2px solid #AACC22;
      padding: 10px;
      font-size: 16px;
      min-width: 200px;
      z-index: 10000;
    `
    
    // オプションを追加
    for (let i = 1; i <= maxCount; i++) {
      const option = document.createElement('option')
      option.value = i
      option.textContent = `${i}${t('ui.shop.quantity')} (${item.sellPrice * i}G)`
      selectElement.appendChild(option)
    }
    
    // 背景オーバーレイ
    const overlay = document.createElement('div')
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      z-index: 9999;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    `
    
    // ラベル
    const label = document.createElement('div')
    label.style.cssText = `
      color: white;
      font-size: 18px;
      margin-bottom: 20px;
      text-align: center;
    `
    label.textContent = t('ui.shop.selectQuantity')
    
    // ボタンコンテナ
    const buttonContainer = document.createElement('div')
    buttonContainer.style.cssText = 'margin-top: 20px;'
    
    // 確定ボタン
    const confirmButton = document.createElement('button')
    confirmButton.style.cssText = `
      background: #AACC22;
      color: black;
      border: none;
      padding: 10px 20px;
      margin: 0 10px;
      font-size: 16px;
      cursor: pointer;
    `
    confirmButton.textContent = t('ui.shop.sell')
    
    // キャンセルボタン
    const cancelButton = document.createElement('button')
    cancelButton.style.cssText = `
      background: #666;
      color: white;
      border: none;
      padding: 10px 20px;
      margin: 0 10px;
      font-size: 16px;
      cursor: pointer;
    `
    cancelButton.textContent = t('ui.sub.close')
    
    // イベントリスナー
    confirmButton.onclick = () => {
      const selectedQuantity = parseInt(selectElement.value)
      document.body.removeChild(overlay)
      this.executeSell(item, selectedQuantity)
    }
    
    cancelButton.onclick = () => {
      document.body.removeChild(overlay)
    }
    
    // ESCキーでキャンセル
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        document.body.removeChild(overlay)
        document.removeEventListener('keydown', escHandler)
      }
    }
    document.addEventListener('keydown', escHandler)
    
    // DOM構築
    buttonContainer.appendChild(confirmButton)
    buttonContainer.appendChild(cancelButton)
    overlay.appendChild(label)
    overlay.appendChild(selectElement)
    overlay.appendChild(buttonContainer)
    document.body.appendChild(overlay)
    
    // フォーカスを当てる
    selectElement.focus()
  }

  executeSell (item, quantity) {
    const totalPrice = item.sellPrice * quantity
    this.goldManager.earn(totalPrice)
    
    // 指定数量のアイテムを削除
    for (let i = 0; i < quantity; i++) {
      const itemIndex = this.storage.state.items.findIndex(v => v.item_id === item.id)
      if (itemIndex !== -1) {
        this.storage.state.items.splice(itemIndex, 1)
      }
    }

    const message = quantity === 1 ? t('ui.shop.sellComplete') : `${quantity}${t('ui.shop.quantity')} ${t('ui.shop.sellComplete')}`
    this.scene.announce(message)
    this.updateGoldDisplay()
    this.setShopList()
    
    // アイテムがなくなった場合はデフォルト詳細を表示
    if (this.getItemCount(item.id) === 0) {
      this.showDefaultDetail()
    } else {
      // まだある場合は詳細を更新
      const updatedItem = Object.assign({}, item, { count: this.getItemCount(item.id) })
      this.setItemDetail(updatedItem)
    }
  }

  getItemCount (itemId) {
    return this.storage.state.items.filter(v => v.item_id === itemId).length
  }

  updateGoldDisplay () {
    this.goldDisplay.setText(`${t('ui.shop.gold')}: ${this.goldManager.current}G`)
  }

  destroy () {
    if (this.pager) this.pager.destroy()
    super.destroy()
  }
}