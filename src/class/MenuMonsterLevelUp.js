import config from '../data/config'
import Box from './Box'
import Pager from './Pager'
import monsters, { getMonsterStats, getMonsterCardPack } from '../data/monsters'
import cards from '../data/cards'
import { slideOut, slideIn } from '../util/animations'
import storage from '../data/storage'

const PER_PAGE = 6
const MAX_LEVEL = 10
const RARITY_COLORS = {
  common: config.COLORS.gray,
  rare: (0x4488FF),
  legendary: (0xFF8844)
}

export default class MenuMonsterLevelUp extends Phaser.GameObjects.Container {
  constructor (scene) {
    super(scene, 0, 0)
    this.scene = scene
    this.storage = storage
    this.selectedMonster = null
    this.currentPage = 0

    this.create()
    scene.add.existing(this)
    
    this.setMonsterList()
    this.showDefaultDetail()
  }

  create () {
    // タイトル
    const title = this.scene.add.text(20, 15, t('ui.monsterLevelUp.title'), { 
      align: 'center', 
      fill: config.COLORS.theme.toColorString, 
      fontSize: 21, 
      fontStyle: 'bold', 
      fontFamily: config.FONTS.UI 
    })
    this.add(title)

    // 左半分: モンスター詳細パネル（280x400）
    this.leftPanel = this.scene.add.container(140, 250)
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))
    this.add(this.leftPanel)

    // 右半分: モンスターリスト（320x400）
    this.rightPanel = this.scene.add.container(560, 100)
    this.add(this.rightPanel)
  }

  get upgradeableMonsters () {
    return this.storage.state.monsters
      .map(ownedMonster => {
        const baseMonster = monsters.find(m => m.id === ownedMonster.monster_id)
        if (!baseMonster || ownedMonster.level >= MAX_LEVEL) return null
        
        const currentStats = getMonsterStats(ownedMonster.monster_id, ownedMonster.level)
        const nextStats = getMonsterStats(ownedMonster.monster_id, ownedMonster.level + 1)
        
        return Object.assign({}, baseMonster, {
          level: ownedMonster.level,
          currentStats: currentStats,
          nextStats: nextStats,
          storageIndex: this.storage.state.monsters.indexOf(ownedMonster)
        })
      })
      .filter(Boolean)
  }

  get pageMax () {
    return Math.ceil(this.upgradeableMonsters.length / PER_PAGE)
  }

  setMonsterList () {
    this.rightPanel.removeAll(true)
    
    const data = this.upgradeableMonsters
    if (data.length === 0) {
      const noMonstersText = this.scene.add.text(0, 50, t('ui.monsterLevelUp.noUpgradeableMonsters'), { 
        fontSize: 14,
        fontFamily: config.FONTS.TEXT
      }).setOrigin(0, 0)
      this.rightPanel.add(noMonstersText)
      return
    }

    const offset = this.currentPage * PER_PAGE
    const pageData = data.slice(offset, offset + PER_PAGE)

    pageData.forEach((monster, i) => {
      const row = Math.floor(i / 2)
      const col = i % 2
      const x = col * 150
      const y = row * 120
      
      const container = this.scene.add.container(x, y).setSize(140, 110)
      
      // 背景
      const bg = new Box(this.scene, 0, 0, 140, 110, { alpha: 0.1 }).setOrigin(0, 0)
      container.add(bg)
      
      // レアリティ枠
      const rarityColor = RARITY_COLORS[monster.rarity] || RARITY_COLORS.common
      const rarityBorder = new Box(this.scene, 2, 2, 136, 106, { color: rarityColor, alpha: 0.3 }).setOrigin(0, 0)
      container.add(rarityBorder)
      
      // モンスターアイコン（現在は四角形で代用）
      const icon = this.scene.add.rectangle(70, 35, 50, 50, config.COLORS.ghost).setOrigin(0.5, 0.5)
      container.add(icon)
      
      // モンスター名
      const name = this.scene.add.text(70, 65, monster.name, { 
        fontSize: 11, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.white.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      container.add(name)
      
      // 現在レベル
      const levelText = this.scene.add.text(10, 10, `Lv.${monster.level}`, { 
        fontSize: 10, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.theme.toColorString,
        fontStyle: 'bold'
      }).setOrigin(0, 0)
      container.add(levelText)
      
      // 次レベルの矢印
      const arrowText = this.scene.add.text(10, 25, `→ Lv.${monster.level + 1}`, { 
        fontSize: 9, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.gray.toColorString
      }).setOrigin(0, 0)
      container.add(arrowText)
      
      // HP表示
      const hpText = this.scene.add.text(70, 80, `HP: ${monster.currentStats.hp}`, { 
        fontSize: 9, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.gray.toColorString
      }).setOrigin(0.5, 0.5)
      container.add(hpText)
      
      // レベルアップマーク
      const upgradeIcon = this.scene.add.text(120, 10, '▲', { 
        fontSize: 12, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.theme.toColorString
      }).setOrigin(0.5, 0)
      container.add(upgradeIcon)
      
      // 透明な背景矩形でクリック判定を設定（確実な方法）
      const clickArea = this.scene.add.rectangle(70, 55, 140, 110, 0x000000, 0).setOrigin(0.5, 0.5)
      container.add(clickArea)
      
      clickArea.setInteractive().on('pointerdown', () => {
        this.scene.audio.se('click')
        this.setMonsterDetail(monster)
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
        this.setMonsterList()
      })
      this.pager.on('next', () => {
        this.currentPage = Math.min(this.pageMax - 1, this.currentPage + 1)
        this.setMonsterList()
      })
      this.rightPanel.add(this.pager)
    }

    slideIn(this.scene, this.rightPanel, { x: 100 })
  }

  showDefaultDetail () {
    this.leftPanel.removeAll(true)
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))
    
    const defaultText = this.scene.add.text(0, 0, 'モンスターを選択してください', {
      fontSize: 14,
      fontFamily: config.FONTS.TEXT
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(defaultText)
    
    slideIn(this.scene, this.leftPanel, { x: -100 })
  }

  setMonsterDetail (monster) {
    this.selectedMonster = monster
    this.leftPanel.removeAll(true)

    // 詳細パネル背景
    this.leftPanel.add(new Box(this.scene, 0, 0, 280, 300, { alpha: 0.3 }).setOrigin(0.5, 0.5))

    // モンスターアイコン（大きめ）
    const icon = this.scene.add.rectangle(0, -100, 60, 60, config.COLORS.ghost).setOrigin(0.5, 0.5)
    this.leftPanel.add(icon)

    // モンスター名
    const name = this.scene.add.text(0, -60, monster.name, { 
      fontSize: 16, 
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.theme.toColorString,
      fontStyle: 'bold',
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(name)

    // 現在レベル
    const currentLevel = this.scene.add.text(-100, -30, `${t('ui.monsterLevelUp.currentLevel')}: ${monster.level}`, { 
      fontSize: 12, 
      fontFamily: config.FONTS.TEXT,
      align: 'left'
    }).setOrigin(0, 0.5)
    this.leftPanel.add(currentLevel)

    // 次レベル
    const nextLevel = this.scene.add.text(20, -30, `${t('ui.monsterLevelUp.nextLevel')}: ${monster.level + 1}`, { 
      fontSize: 12, 
      fontFamily: config.FONTS.TEXT,
      fill: config.COLORS.theme.toColorString,
      align: 'left'
    }).setOrigin(0, 0.5)
    this.leftPanel.add(nextLevel)

    // ステータス比較
    const statsTitle = this.scene.add.text(0, -5, t('ui.monsterLevelUp.statsComparison'), { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI,
      fontStyle: 'bold',
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(statsTitle)

    // HP比較
    const hpComparison = this.scene.add.text(0, 15, `HP: ${monster.currentStats.hp} → ${monster.nextStats.hp}`, { 
      fontSize: 12, 
      fontFamily: config.FONTS.TEXT,
      fill: (0xFF6666).toColorString,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    this.leftPanel.add(hpComparison)

    // パッシブスキル比較
    if (monster.currentStats.passiveSkill !== monster.nextStats.passiveSkill) {
      const skillTitle = this.scene.add.text(0, 35, 'パッシブスキル変更:', { 
        fontSize: 10, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.gray.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.leftPanel.add(skillTitle)

      const skillComparison = this.scene.add.text(0, 50, monster.nextStats.passiveSkill || 'なし', { 
        fontSize: 9, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.white.toColorString,
        align: 'center',
        wordWrap: { width: 260 }
      }).setOrigin(0.5, 0.5)
      this.leftPanel.add(skillComparison)
    }

    // カードパック変更確認
    const currentCards = getMonsterCardPack(monster.id, monster.level)
    const nextCards = getMonsterCardPack(monster.id, monster.level + 1)
    const hasCardChanges = JSON.stringify(currentCards) !== JSON.stringify(nextCards)

    if (hasCardChanges) {
      const cardTitle = this.scene.add.text(0, 75, t('ui.monsterLevelUp.cardPackChanges'), { 
        fontSize: 10, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.gray.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.leftPanel.add(cardTitle)

      const cardInfo = this.scene.add.text(0, 90, 'カードが強化されます！', { 
        fontSize: 9, 
        fontFamily: config.FONTS.TEXT,
        fill: config.COLORS.theme.toColorString,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.leftPanel.add(cardInfo)
    }

    // レベルアップボタン
    this.createLevelUpButton()

    slideIn(this.scene, this.leftPanel, { x: -100 })
  }

  createLevelUpButton () {
    const button = this.scene.add.container(0, 120).setSize(120, 40)
    button.add(new Box(this.scene, 0, 0, 120, 40, { color: config.COLORS.theme }).setOrigin(0.5, 0.5))
    button.add(this.scene.add.text(0, 0, t('ui.monsterLevelUp.levelUp'), { 
      fontSize: 14, 
      fontFamily: config.FONTS.UI 
    }).setOrigin(0.5, 0.5))

    button.setInteractive().on('pointerdown', () => {
      this.scene.audio.se('click')
      this.showConfirmDialog()
    })

    this.leftPanel.add(button)
  }

  showConfirmDialog () {
    const confirmText = t('ui.monsterLevelUp.confirmLevelUp')
    const levelUpText = t('ui.monsterLevelUp.levelUp')
    const closeText = t('ui.sub.close')
    
    const options = [levelUpText, closeText]

    this.scene.select(options).then(result => {
      if (result === 0) {
        this.executeLevelUp()
      }
    })
  }

  executeLevelUp () {
    if (!this.selectedMonster) return

    // ストレージ内のモンスターレベルを更新
    const storageMonster = this.storage.state.monsters[this.selectedMonster.storageIndex]
    if (storageMonster && storageMonster.monster_id === this.selectedMonster.id) {
      storageMonster.level = Math.min(storageMonster.level + 1, MAX_LEVEL)
      
      // 成功メッセージ表示
      this.scene.announce(t('ui.monsterLevelUp.levelUpComplete'))
      
      // 画面を更新
      this.setMonsterList()
      
      // 詳細画面をクリア（レベルアップ後のモンスターが表示されるように）
      if (storageMonster.level >= MAX_LEVEL) {
        this.showDefaultDetail()
      } else {
        // まだレベルアップ可能な場合は更新された情報で詳細を再表示
        const updatedMonster = this.upgradeableMonsters.find(m => m.id === this.selectedMonster.id)
        if (updatedMonster) {
          this.setMonsterDetail(updatedMonster)
        } else {
          this.showDefaultDetail()
        }
      }
    }
  }

  destroy () {
    if (this.pager) this.pager.destroy()
    super.destroy()
  }
}