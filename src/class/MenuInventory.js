import config from '../data/config'
import Box from './Box'
import Pager from './Pager'
import items from '../data/items'
import { slideOut, slideIn } from '../util/animations'
import storage from '../data/storage'

const PER_PAGE = 10
const ITEM_TYPES = {
  1: { name: t('itemType.consumable'), color: config.COLORS.theme },
  2: { name: t('itemType.material'), color: config.COLORS.gray },
  3: { name: t('itemType.keyItem'), color: config.COLORS.yellow || 0xFFDD44 },
  4: { name: t('itemType.treasure'), color: config.COLORS.green || 0x44DD44 },
  5: { name: t('itemType.other'), color: config.COLORS.white }
}

export default class MenuInventory extends Phaser.GameObjects.Container {
  constructor (scene) {
    super(scene)
    this.scene = scene
    
    const title = scene.add.text(20, 15, 'INVENTORY', { align: 'center', fill: config.COLORS.theme.toColorString, fontSize: 21, fontStyle: 'bold', fontFamily: config.FONTS.UI })
    const sub = scene.add.text(20, 41, t('ui.sub.inventory'), { align: 'center', fill: config.COLORS.gray.toColorString, fontSize: 10, fontStyle: 'bold', fontFamily: config.FONTS.TEXT })
    this.add([title, sub])
    
    this.page = 1
    this.selectedItem = null
    this.setItemList(true)
    this.setItemDetail(null)
  }

  get inventoryItems () {
    const itemIds = []
    storage.state.items.forEach(item => {
      if (!itemIds.includes(item.item_id)) itemIds.push(item.item_id)
    })
    itemIds.sort((a, b) => a - b)
    const list = itemIds.map(id => {
      const data = items.find(v => v.id === id)
      const count = storage.state.items.filter(v => v.item_id === id).length
      return Object.assign({ count }, data)
    })
    return list
  }

  get pageMax () {
    return Math.ceil(this.inventoryItems.length / PER_PAGE)
  }

  setItemList (anim) {
    this.page = Math.fix(this.page, 1, Math.max(this.pageMax, 1))
    if (this.itemList) this.itemList.destroy()
    this.itemList = this.scene.add.container(560, 100)
    
    const offset = PER_PAGE * (this.page - 1)
    const itemsToShow = this.inventoryItems.slice(offset, offset + PER_PAGE)
    
    if (itemsToShow.length === 0) {
      // アイテムがない場合の表示
      const emptyText = this.scene.add.text(0, 150, t('ui.noItems'), { 
        fontSize: 16, 
        fontFamily: config.FONTS.TEXT, 
        fill: config.COLORS.gray.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.itemList.add(emptyText)
    } else {
      this.itemList.add(itemsToShow.map((item, i) => this.getItemRow(item, 0, i * 35)))
    }
    
    this.add(this.itemList)
    if (anim) slideIn(this.scene, this.itemList.list, { x: -100 })
    
    if (!this.pager && this.pageMax > 1) {
      this.pager = new Pager(this.scene, 380, 425, 360).on('prev', this.movePage.bind(this, -1)).on('next', this.movePage.bind(this, 1))
      this.add(this.pager)
    }
    if (this.pager) {
      this.pager.set(this.page > 1, this.page < this.pageMax)
      this.pager.setVisible(this.pageMax > 1)
    }
  }

  movePage (add) {
    this.page += add
    this.setItemList(true)
  }

  setItemDetail (item) {
    if (this.detail) {
      slideOut(this.scene, [this.detail], { x: -50 })
      this.detail.destroy()
    }
    
    this.selectedItem = item
    this.detail = this.getItemDetail(item, 280, 200)
    this.add(this.detail)
    slideIn(this.scene, [this.detail], { x: -50 })
  }

  getItemRow (item, x, y) {
    const container = this.scene.add.container(x, y).setSize(360, 32)
    const box = new Box(this.scene, 0, 0, 360, 32).setOrigin(0.5, 0.5)
    
    // アイテムタイプによる色分け
    const typeInfo = ITEM_TYPES[item.type] || ITEM_TYPES[5]
    const typeColor = typeInfo.color
    
    const icon = this.scene.add.sprite(-168, 0).setScale(0.2).setOrigin(0, 0.5).setTint(config.COLORS.ghost)
    const name = this.scene.add.text(-138, 0, item.name, { fontSize: 14, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setOrigin(0, 0.5)
    const count = this.scene.add.text(137, 0, `x${item.count}`, { fontSize: 12, fontFamily: config.FONTS.UI, fill: config.COLORS.gray.toColorString }).setOrigin(1, 0.5)
    const typeLabel = this.scene.add.text(-138, 12, typeInfo.name, { fontSize: 9, fontFamily: config.FONTS.UI, fill: typeColor.toColorString }).setOrigin(0, 0.5)
    
    // アイコンの設定（実際のアイコンがあれば使用）
    if (item.icon) {
      try {
        icon.setTexture(`icon/${item.icon}`)
        icon.setTint(0xFFFFFF) // 通常の色に戻す
      } catch (e) {
        // アイコンが見つからない場合はデフォルトのアイコンを使用
        icon.setFrame(0)
      }
    }
    
    container.add([box, icon, name, count, typeLabel])
    
    container.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.setItemDetail(item)
    })
    
    return container
  }

  getItemDetail (item, x, y) {
    const container = this.scene.add.container(x - 50, y).setAlpha(0)
    
    if (!item) {
      // アイテムが選択されていない場合の表示
      const noSelectionText = this.scene.add.text(0, 0, t('ui.selectItemToView'), { 
        fontSize: 14, 
        fontFamily: config.FONTS.TEXT, 
        fill: config.COLORS.gray.toColorString,
        align: 'center',
        wordWrap: { width: 300, useAdvancedWrap: true }
      }).setOrigin(0.5, 0.5)
      container.add(noSelectionText)
      return container
    }
    
    const typeInfo = ITEM_TYPES[item.type] || ITEM_TYPES[5]
    
    // アイテム詳細表示
    const itemBox = new Box(this.scene, -150, -100, 300, 200).setOrigin(0, 0)
    
    // アイコン（大きめ）
    const icon = this.scene.add.sprite(-100, -50, 'default').setScale(0.5).setOrigin(0.5, 0.5).setTint(config.COLORS.ghost)
    if (item.icon) {
      try {
        icon.setTexture(`icon/${item.icon}`)
        icon.setTint(0xFFFFFF)
      } catch (e) {
        icon.setFrame(0)
      }
    }
    
    // アイテム名
    const itemName = this.scene.add.text(-140, -80, item.name, { 
      fill: config.COLORS.theme.toColorString, 
      stroke: config.COLORS.dark.toColorString, 
      strokeThickness: 2, 
      fontSize: 18, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    
    // タイプラベル
    const itemType = this.scene.add.text(-140, -55, typeInfo.name, { 
      fill: typeInfo.color.toColorString,
      fontSize: 12, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0, 0)
    
    // 個数表示
    const itemCount = this.scene.add.text(130, -80, `x${item.count}`, { 
      fill: config.COLORS.gray.toColorString,
      fontSize: 14, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    }).setOrigin(1, 0)
    
    // 説明文
    const description = this.scene.add.text(-140, -20, item.description || t('ui.noDescription'), { 
      fill: config.COLORS.white.toColorString,
      fontSize: 12, 
      fontFamily: config.FONTS.TEXT,
      wordWrap: { width: 260, useAdvancedWrap: true }
    }).setOrigin(0, 0)
    description.setLineSpacing(5)
    
    container.add([itemBox, icon, itemName, itemType, itemCount, description])
    
    return container
  }
}