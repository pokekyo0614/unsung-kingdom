// 日時操作用ライブラリ
import moment from 'moment'
// ゲーム全体の定数やレイアウト値をまとめた設定
import config from '../data/config'
// セーブデータ等の永続化ストレージ
import storage from '../data/storage'
// 音量などユーザ設定を保持するモジュール
import setting from '../data/setting'
// ミッション情報（進捗や一覧で利用）
import missions from '../data/missions'
// 画面遷移・アニメーション用ユーティリティ（fade/slide）
import { fadeIn, fadeOut, slideIn, slideOut } from '../util/animations'
// 画像データURLをダウンロードするユーティリティ
import downloadBySource from '../util/downloadBySource'
// 以下は UI シーンが利用するサブコンポーネント群
// Talk: 会話表示（吹き出し）を管理するクラス
import Talk from './Talk'
// Select: 選択肢ダイアログを表示するクラス
import Select from './Select'
// Battle: 戦闘UIとロジックを管理するクラス（ターン制戦闘）
import Battle from './Battle'
// BattleResult: 戦闘後の結果表示（経験値, 戦利品等）
import BattleResult from './BattleResult'
// Menu: メニュー画面（マップ/ステータス/セーブ/設定）を表示
import Menu from './Menu'
// WorldMap: ワールドマップ表示・移動先選択を行うクラス
import WorldMap from './WorldMap'
// Box: UI用の斜め矩形（パラレログラム）を簡単に作る描画ユーティリティ
import Box from './Box'
// BattlerSummaryService: 画面下部の味方ステータス要約を管理するサービス
import BattlerSummaryService from './BattlerSummaryService'
// StoryTelling: 物語の長い文やシーン演出を順次表示するコンテナ
import StoryTelling from './StoryTelling'
// VirtualStick: タッチ操作向けの仮想スティック（ジョイスティック）
import VirtualStick from './VirtualStick'
// AudioController: BGM/効果音の再生制御を行うラッパー
import AudioController from './AudioController'
// 武器データ（入手処理などで参照）
import weapons from '../data/weapons'
// アイテムデータ（入手処理などで参照）
import items from '../data/items'
// MenuInventory: インベントリ表示クラス
import MenuInventory from './MenuInventory'
// MenuShop: ショップ表示クラス
import MenuShop from './MenuShop'
// MenuMonsterLevelUp: モンスターレベルアップ表示クラス
import MenuMonsterLevelUp from './MenuMonsterLevelUp'
// MonsterFormation: モンスター編成表示クラス
import MonsterFormation from './MonsterFormation'
// DeckFormation: デッキ編成表示クラス
import DeckFormation from './DeckFormation'
// GoldManager: ゴールド管理クラス
import GoldManager from '../util/GoldManager'
const SPEED = {
  fast: 200,
  normal: 500,
  slow: 1000
}
const DEPTH = {
  ANNOUNCE: 300,
  MAP_INFO: 100,
  BATTLE_RESULT: 200
}
export default class UIScene extends Phaser.Scene {
  // UI シーン全体を管理するクラス
  // - 各種 UI コンポーネント（メニュー、会話、戦闘表示、ワールドマップ、ステータス要約等）を生成・管理
  // - ゲームの状態に応じて UI を表示/非表示にする制御を持つ
  constructor () {
    super({ key: 'UI', active: false })
  }
  create (payload = {}) {
    // 依存モジュール／サービスの初期化
    // storage / setting: ゲーム状態やユーザ設定の参照
    this.storage = storage
    this.setting = setting
    // AudioController: BGM/SE の統括（再生・割り込みなど）
    this.audio = new AudioController(this)
    // GoldManager: ゴールド管理
    this.goldManager = new GoldManager(this.storage)
    // 開発用: F12 でスクリーンショット
    this.input.keyboard.on('keydown_F12', e => {
      e.preventDefault()
      this.snapShot(this)
    })
    // 画面右下のメニューボタンを生成して配置
    this.menuButton = this.getMenuButton((70).byRight, (35).byBottom)
    this.add.existing(this.menuButton)
    // 遭遇（エンカウント）UI を初期化
    this.loadEncounter()
    // 画面下部の味方要約表示を管理するサービスを作る
    this.battlerSummary = new BattlerSummaryService(this)
    // イベント時に入力を遮断するための透明なブロッカー（interactive）
    this.blocker = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT).setInteractive().setOrigin(0, 0).setVisible(false)
    this.add.existing(this.blocker)
    // タッチ用の仮想スティック。touchMode に応じて表示/非表示
    this.virtualStick = new VirtualStick(this, 100, (160).byBottom).setVisible(this.touchMode)
    // 調べる（Check）ボタン（近くにチェック対象があるときに表示）
    this.checkButton = this.getCheckButton().setVisible(false)
    // イベント処理中かどうか（プレイヤー操作許可の判定に使う）
    this.eventMode = false
    // チャプタークレジット表示フラグ初期化
    this.setChapterCreditFlag(false)
  }
  update (time, delta) {
    // フレーム毎の軽量更新処理
    // 秒カウントを storage に蓄積（セーブ情報等で使われる）
    const sec = Math.floor(time / 1000)
    if (this.sec !== sec) {
      this.sec = sec
      this.storage.state.sec += 1
    }
    // バトラーサマリーの一時非表示カウントダウンなどを更新
    this.battlerSummary.update()
    // 仮想スティックはプレイヤーが操作可能かつタッチモードのときだけ表示
    this.virtualStick.setVisible(this.controllable && this.touchMode)
    // Check ボタンは操作可能 + タッチモード + 近くにチェック対象があるとき表示
    this.checkButton.setVisible(this.controllable && this.touchMode && this.gameScene.nearestCheckable)
    if (this.gameScene.nearestCheckable) {
      // 吹き出しの種類に応じてアイコン切替
      this.checkButton.icon.setFrame(this.gameScene.nearestCheckable.balloon.key === 'bubble_talk' ? 0 : 1)
    }
    // メニューボタンはプレイヤーが操作可能なとき表示
    this.menuButton.setVisible(this.controllable)
  }
  get gameScene () {
    return this.scene.get('Game')
  }
  get controllable () {
    // プレイヤーが操作可能かどうかの判定
    return !this.eventMode && this.scene.isActive('Game')
  }
  get touchMode () {
    switch (this.setting.state.controller) {
      case 0: return !this.sys.game.device.os.desktop
      case 1: return false
      case 2: return true
    }
  }
  get inBattle () {
    return this.children.list.some(v => v instanceof Battle)
  }
  loadEncounter () {
    // エンカウント用 UI を作成する
    // encounter1: 強敵用（やや強調された表示）
    this.encounter1 = this.add.container((70).byRight, 70).setSize(84, 85)
    this.encounter1.add(this.add.sprite(0, 0, 'encounter1').setOrigin(0.5, 0.5).setScale(0.9, 0.9))
    this.encounter1.add(this.add.sprite(0, 60, 'click').setOrigin(0.5, 0.5).setScale(1, 1))
    // アイコンの揺れアニメーション
    this.add.tween({ targets: this.encounter1.list[0], duration: 400, ease: 'Power2', loop: -1, scaleX: 1.1, scaleY: 1.1 })
    this.add.tween({ targets: this.encounter1.list[1], duration: 400, loop: -1, yoyo: true, y: 65 })
    this.encounter1.setInteractive().on('pointerdown', () => {
      this.audio.se('click')
      // Game シーンの encounter を呼んで即遭遇（強め）を発生させる
      this.gameScene.encounter(true)
    })
    // encounter2: 通常エンカウント用のアイコン
    this.encounter2 = this.add.sprite((70).byRight, 70, 'encounter2').setOrigin(0.5, 0.5).setScale(0.9, 0.9)
    this.add.tween({ targets: this.encounter2, duration: 400, ease: 'Power2', loop: -1, scaleX: 1.1, scaleY: 1.1 })
    this.encounter2.setInteractive().on('pointerdown', () => {
      this.audio.se('click')
      this.gameScene.encounter(true)
    })
    // デフォルトでは非表示
    this.setEncounter(false)
  }
  getCheckButton () {
    // 画面右下の「調べる」ボタンを生成
    // 近くにチェック対象がある時にタップでそのオブジェクトのイベントを実行する
    const btn = this.add.container((70).byRight, (160).byBottom).setSize(80, 80).setInteractive().on('pointerup', () => {
      this.gameScene.nearestCheckable.execTapEvent()
    })
    btn.add(this.add.circle(0, 0, 50, config.COLORS.black, 0.5))
    btn.icon = this.add.sprite(0, 0, 'virtual_button').setAlpha(0.25)
    btn.add(btn.icon)
    return btn
  }
  setEncounter (bool, stronger) {
    // エンカウント表示の切り替え
    if (bool) {
      this[stronger ? 'encounter1' : 'encounter2'].visible = bool
    } else {
      this.encounter1.visible = false
      this.encounter2.visible = false
    }
  }
  async announce (text) {
    // 画面上部に短時間表示される通知（サウンド + ボックス）
    this.audio.se('announce')
    const announcement = this.add.container(20, 50)
    announcement.setDepth(DEPTH.ANNOUNCE)
    const tx = this.add.text(15, -1, text, { align: 'left', fontSize: 13, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 0.5)
    const bg = new Box(this, 0, 0, tx.width + 35, 27).setOrigin(0, 0.5)
    announcement.add([bg, tx])
    await slideIn(this, announcement)
    await slideOut(this, announcement, { x: -200, delay: 2000 })
    return announcement
  }
  async systemMessage (message, delay = 1000) {
    // 画面右上に短く表示するシステムメッセージ
    const text = this.add.text((20).byRight, 22, message, { align: 'right', fontSize: 12, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(1, 0.5)
    await fadeIn(this, text)
    await fadeOut(this, text, { delay })
    return text
  }
  menu () {
    // メニューを開き、選択結果を Promise で受け取る
    // Menu クラスは Map/Status/Save/Settings の画面を内包している
    return new Promise(resolve => new Menu(this, resolve))
  }
  worldMap () {
    // ワールドマップ（移動先選択）を開く
    return new Promise(resolve => new WorldMap(this, resolve))
  }
  inventory () {
    // インベントリ画面を開く
    // Menu クラスのインベントリ版を呼び出し
    return this.menu()
  }
  openInventory () {
    // Xキーでのインベントリ直接アクセス用
    // 現在のインベントリ状態を管理
    if (this.currentInventoryOverlay) {
      // 既にインベントリが開いている場合は閉じる
      this.closeInventory()
      return
    }
    this.showInventoryOverlay()
  }
  
  openShop () {
    // Bキーでのショップ直接アクセス用
    if (this.currentShopOverlay) {
      this.closeShop()
      return
    }
    this.showShopOverlay()
  }

  openMonsterLevelUp () {
    // Lキーでのモンスターレベルアップ直接アクセス用
    if (this.currentLevelUpOverlay) {
      this.closeLevelUp()
      return
    }
    this.showLevelUpOverlay()
  }
  
  openMonsterFormation () {
    // Vキーでのモンスター編成直接アクセス用
    if (this.currentMonsterFormationOverlay) {
      this.closeMonsterFormation()
      return
    }
    this.showMonsterFormationOverlay()
  }
  
  openDeckFormation () {
    // Kキーでのデッキ編成直接アクセス用
    if (this.currentDeckFormationOverlay) {
      this.closeDeckFormation()
      return
    }
    this.showDeckFormationOverlay()
  }
  showInventoryOverlay () {
    // フルインベントリ表示 (MenuInventoryと同じ見た目)
    this.gameScene.blur(true)
    this.gameScene.player.stopWalk()
    this.scene.pause('Game')
    
    this.currentInventoryOverlay = this.add.container(0, 0)
    const bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x886644, 0.2).setOrigin(0, 0).setInteractive()
    bg.blendMode = 1
    const window = this.add.polygon(0, 0, [[0, 0], [(50).byRight, 0], [(150).byRight, (0).byBottom], [0, (0).byBottom]], config.COLORS.dark, 0.7).setOrigin(0, 0)
    
    // MenuInventoryを直接インスタンス化
    this.inventoryContent = new MenuInventory(this)
    
    // 閉じるボタン
    this.inventoryCloseButton = this.add.container((70).byRight, (35).byBottom).setSize(120, 50)
    this.inventoryCloseButton.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    this.inventoryCloseButton.add(this.add.text(15, -8, 'CLOSE', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, 'CLOSE', { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    this.inventoryCloseButton.add(sub)
    this.inventoryCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    this.inventoryCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    
    this.inventoryCloseButton.setInteractive().on('pointerdown', this.closeInventory.bind(this))
    
    this.currentInventoryOverlay.add([bg, window, this.inventoryContent, this.inventoryCloseButton])
    
    // Xキーで閉じる処理
    this.inventoryCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X)
    this.inventoryCloseKey.on('down', this.closeInventory.bind(this))
    
    // ESCキーでも閉じられるように
    this.inventoryEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.inventoryEscKey.on('down', this.closeInventory.bind(this))
    
    // アニメーション
    fadeIn(this, bg)
    slideIn(this, [this.inventoryCloseButton], { x: 100 })
    slideIn(this, [window, this.inventoryContent], { x: -100 })
  }
  closeInventory () {
    if (this.currentInventoryOverlay) {
      this.gameScene.blur(false)
      this.scene.resume('Game')
      
      // アニメーション付きで閉じる
      fadeOut(this, this.currentInventoryOverlay.list[0])
      slideOut(this, [this.inventoryCloseButton], { x: 100 })
      slideOut(this, [this.currentInventoryOverlay.list[1], this.inventoryContent], { x: -100 }).then(() => {
        if (this.currentInventoryOverlay) {
          this.currentInventoryOverlay.destroy()
          this.currentInventoryOverlay = null
        }
        if (this.inventoryContent) {
          this.inventoryContent = null
        }
      })
    }
    if (this.inventoryCloseKey) {
      this.inventoryCloseKey.destroy()
      this.inventoryCloseKey = null
    }
    if (this.inventoryEscKey) {
      this.inventoryEscKey.destroy()
      this.inventoryEscKey = null
    }
  }

  showShopOverlay () {
    // ショップ表示
    this.gameScene.blur(true)
    this.gameScene.player.stopWalk()
    this.scene.pause('Game')
    
    this.currentShopOverlay = this.add.container(0, 0)
    const bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x886644, 0.2).setOrigin(0, 0).setInteractive()
    bg.blendMode = 1
    const window = this.add.polygon(0, 0, [[0, 0], [(50).byRight, 0], [(150).byRight, (0).byBottom], [0, (0).byBottom]], config.COLORS.dark, 0.7).setOrigin(0, 0)
    
    // MenuShopを直接インスタンス化
    this.shopContent = new MenuShop(this)
    
    // 閉じるボタン
    this.shopCloseButton = this.add.container((70).byRight, (35).byBottom).setSize(120, 50)
    this.shopCloseButton.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    this.shopCloseButton.add(this.add.text(15, -8, 'CLOSE', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, 'CLOSE', { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    this.shopCloseButton.add(sub)
    this.shopCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    this.shopCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    
    this.shopCloseButton.setInteractive().on('pointerdown', this.closeShop.bind(this))
    
    this.currentShopOverlay.add([bg, window, this.shopContent, this.shopCloseButton])
    
    // Bキーで閉じる処理
    this.shopCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B)
    this.shopCloseKey.on('down', this.closeShop.bind(this))
    
    // ESCキーでも閉じられるように
    this.shopEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.shopEscKey.on('down', this.closeShop.bind(this))
    
    // アニメーション
    fadeIn(this, bg)
    slideIn(this, [this.shopCloseButton], { x: 100 })
    slideIn(this, [window, this.shopContent], { x: -100 })
  }

  closeShop () {
    if (this.currentShopOverlay) {
      this.gameScene.blur(false)
      this.scene.resume('Game')
      
      // アニメーション付きで閉じる
      fadeOut(this, this.currentShopOverlay.list[0])
      slideOut(this, [this.shopCloseButton], { x: 100 })
      slideOut(this, [this.currentShopOverlay.list[1], this.shopContent], { x: -100 }).then(() => {
        if (this.currentShopOverlay) {
          this.currentShopOverlay.destroy()
          this.currentShopOverlay = null
        }
        if (this.shopContent) {
          this.shopContent = null
        }
      })
    }
    if (this.shopCloseKey) {
      this.shopCloseKey.destroy()
      this.shopCloseKey = null
    }
    if (this.shopEscKey) {
      this.shopEscKey.destroy()
      this.shopEscKey = null
    }
  }

  showLevelUpOverlay () {
    // モンスターレベルアップ表示
    this.gameScene.blur(true)
    this.gameScene.player.stopWalk()
    this.scene.pause('Game')
    
    this.currentLevelUpOverlay = this.add.container(0, 0)
    const bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x886644, 0.2).setOrigin(0, 0).setInteractive()
    bg.blendMode = 1
    const window = this.add.polygon(0, 0, [[0, 0], [(50).byRight, 0], [(150).byRight, (0).byBottom], [0, (0).byBottom]], config.COLORS.dark, 0.7).setOrigin(0, 0)
    
    // MenuMonsterLevelUpを直接インスタンス化
    this.levelUpContent = new MenuMonsterLevelUp(this)
    
    // 閉じるボタン
    this.levelUpCloseButton = this.add.container((70).byRight, (35).byBottom).setSize(120, 50)
    this.levelUpCloseButton.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    this.levelUpCloseButton.add(this.add.text(15, -8, 'CLOSE', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, 'CLOSE', { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    this.levelUpCloseButton.add(sub)
    this.levelUpCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    this.levelUpCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    
    this.levelUpCloseButton.setInteractive().on('pointerdown', this.closeLevelUp.bind(this))
    
    this.currentLevelUpOverlay.add([bg, window, this.levelUpContent, this.levelUpCloseButton])
    
    // Lキーで閉じる処理
    this.levelUpCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L)
    this.levelUpCloseKey.on('down', this.closeLevelUp.bind(this))
    
    // ESCキーでも閉じられるように
    this.levelUpEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.levelUpEscKey.on('down', this.closeLevelUp.bind(this))
    
    // アニメーション
    fadeIn(this, bg)
    slideIn(this, [this.levelUpCloseButton], { x: 100 })
    slideIn(this, [window, this.levelUpContent], { x: -100 })
  }

  closeLevelUp () {
    if (this.currentLevelUpOverlay) {
      this.gameScene.blur(false)
      this.scene.resume('Game')
      
      // アニメーション付きで閉じる
      fadeOut(this, this.currentLevelUpOverlay.list[0])
      slideOut(this, [this.levelUpCloseButton], { x: 100 })
      slideOut(this, [this.currentLevelUpOverlay.list[1], this.levelUpContent], { x: -100 }).then(() => {
        if (this.currentLevelUpOverlay) {
          this.currentLevelUpOverlay.destroy()
          this.currentLevelUpOverlay = null
        }
        if (this.levelUpContent) {
          this.levelUpContent = null
        }
      })
    }
    if (this.levelUpCloseKey) {
      this.levelUpCloseKey.destroy()
      this.levelUpCloseKey = null
    }
    if (this.levelUpEscKey) {
      this.levelUpEscKey.destroy()
      this.levelUpEscKey = null
    }
  }

  showMonsterFormationOverlay () {
    // モンスター編成画面表示
    this.gameScene.blur(true)
    this.gameScene.player.stopWalk()
    this.scene.pause('Game')
    
    this.currentMonsterFormationOverlay = this.add.container(0, 0)
    const bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x886644, 0.2).setOrigin(0, 0).setInteractive()
    bg.blendMode = 1
    const window = this.add.polygon(0, 0, [[0, 0], [(50).byRight, 0], [(150).byRight, (0).byBottom], [0, (0).byBottom]], config.COLORS.dark, 0.7).setOrigin(0, 0)
    
    // MonsterFormationを直接インスタンス化
    this.monsterFormationContent = new MonsterFormation(this)
    
    // 閉じるボタン
    this.monsterFormationCloseButton = this.add.container((70).byRight, (35).byBottom).setSize(120, 50)
    this.monsterFormationCloseButton.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    this.monsterFormationCloseButton.add(this.add.text(15, -8, 'CLOSE', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, 'CLOSE', { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    this.monsterFormationCloseButton.add(sub)
    this.monsterFormationCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    this.monsterFormationCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    
    this.monsterFormationCloseButton.setInteractive().on('pointerdown', this.closeMonsterFormation.bind(this))
    
    this.currentMonsterFormationOverlay.add([bg, window, this.monsterFormationContent, this.monsterFormationCloseButton])
    
    // Vキーで閉じる処理
    this.monsterFormationCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.V)
    this.monsterFormationCloseKey.on('down', this.closeMonsterFormation.bind(this))
    
    // ESCキーでも閉じられるように
    this.monsterFormationEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.monsterFormationEscKey.on('down', this.closeMonsterFormation.bind(this))
    
    // アニメーション
    fadeIn(this, bg)
    slideIn(this, [this.monsterFormationCloseButton], { x: 100 })
    slideIn(this, [window, this.monsterFormationContent], { x: -100 })
  }

  closeMonsterFormation () {
    if (this.currentMonsterFormationOverlay) {
      this.gameScene.blur(false)
      this.scene.resume('Game')
      
      // アニメーション付きで閉じる
      fadeOut(this, this.currentMonsterFormationOverlay.list[0])
      slideOut(this, [this.monsterFormationCloseButton], { x: 100 })
      slideOut(this, [this.currentMonsterFormationOverlay.list[1], this.monsterFormationContent], { x: -100 }).then(() => {
        if (this.currentMonsterFormationOverlay) {
          this.currentMonsterFormationOverlay.destroy()
          this.currentMonsterFormationOverlay = null
        }
        if (this.monsterFormationContent) {
          this.monsterFormationContent = null
        }
      })
    }
    if (this.monsterFormationCloseKey) {
      this.monsterFormationCloseKey.destroy()
      this.monsterFormationCloseKey = null
    }
    if (this.monsterFormationEscKey) {
      this.monsterFormationEscKey.destroy()
      this.monsterFormationEscKey = null
    }
  }

  showDeckFormationOverlay () {
    // デッキ編成画面表示
    this.gameScene.blur(true)
    this.gameScene.player.stopWalk()
    this.scene.pause('Game')
    
    this.currentDeckFormationOverlay = this.add.container(0, 0)
    const bg = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x886644, 0.2).setOrigin(0, 0).setInteractive()
    bg.blendMode = 1
    
    // DeckFormationを直接インスタンス化
    this.deckFormationContent = new DeckFormation(this)
    
    // 閉じるボタン
    this.deckFormationCloseButton = this.add.container((70).byRight, (35).byBottom).setSize(120, 50)
    this.deckFormationCloseButton.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    this.deckFormationCloseButton.add(this.add.text(15, -8, 'CLOSE', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, 'CLOSE', { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    this.deckFormationCloseButton.add(sub)
    this.deckFormationCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    this.deckFormationCloseButton.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    
    this.deckFormationCloseButton.setInteractive().on('pointerdown', this.closeDeckFormation.bind(this))
    
    this.currentDeckFormationOverlay.add([bg, this.deckFormationContent.container, this.deckFormationCloseButton])
    
    // Kキーで閉じる処理
    this.deckFormationCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K)
    this.deckFormationCloseKey.on('down', this.closeDeckFormation.bind(this))
    
    // ESCキーでも閉じられるように
    this.deckFormationEscKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    this.deckFormationEscKey.on('down', this.closeDeckFormation.bind(this))
    
    // アニメーション
    fadeIn(this, bg)
    slideIn(this, [this.deckFormationCloseButton], { x: 100 })
    slideIn(this, [this.deckFormationContent.container], { x: -100 })
  }

  closeDeckFormation () {
    if (this.currentDeckFormationOverlay) {
      this.gameScene.blur(false)
      this.scene.resume('Game')
      
      // アニメーション付きで閉じる
      fadeOut(this, this.currentDeckFormationOverlay.list[0])
      slideOut(this, [this.deckFormationCloseButton], { x: 100 })
      slideOut(this, [this.deckFormationContent.container], { x: -100 }).then(() => {
        if (this.currentDeckFormationOverlay) {
          this.currentDeckFormationOverlay.destroy()
          this.currentDeckFormationOverlay = null
        }
        if (this.deckFormationContent) {
          this.deckFormationContent.close()
          this.deckFormationContent = null
        }
      })
    }
    if (this.deckFormationCloseKey) {
      this.deckFormationCloseKey.destroy()
      this.deckFormationCloseKey = null
    }
    if (this.deckFormationEscKey) {
      this.deckFormationEscKey.destroy()
      this.deckFormationEscKey = null
    }
  }
  talk (talks, option) {
    // 会話表示を生成して完了を待つ
    // Talk クラスは吹き出しと会話の遷移を管理する
    return new Promise(resolve => new Talk(this, talks, option, resolve))
  }
  select (options) {
    // 選択肢ダイアログを生成して選択結果を返す
    return new Promise(resolve => new Select(this, options, resolve))
  }
  battle (group, option) {
    // 戦闘 UI を生成して Promise で結果を受け取る
    // Battle クラスは敵・味方のターン管理や攻撃処理を持つ
    this.gameScene.setEncountDelay()
    return new Promise(resolve => new Battle(this, group, option, resolve))
  }
  battleResult (group, option) {
    // 戦闘結果の表示を生成
    return new Promise(resolve => new BattleResult(this, group, option, resolve).setDepth(DEPTH.BATTLE_RESULT))
  }
  sleep (time) {
    // 簡易な sleep（非ブロッキングではないが短時間待つ用途で使用）
    return new Promise(resolve => setTimeout(() => resolve(), time))
  }
  transition (speed) {
    // 画面フェード（トランジション）
    // speed は 'fast'|'normal'|'slow' から選択
    const duration = SPEED[speed]
    return new Promise(resolve => {
      const rect = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x111111).setOrigin(0, 0).setAlpha(0)
      this.add.tween({
        targets: rect,
        duration,
        hold: duration.half,
        alpha: 1,
        yoyo: true,
        onYoyo: resolve,
        onComplete: () => rect.destroy()
      })
    })
  }
  async informMapName (name) {
    // マップ名を中央に大きく表示する演出（マップ遷移時に使用）
    if (!name) return
    const window = this.add.sprite(0, 0, 'dark').setOrigin(0, 0)
    const overlay = this.add.rectangle(0, 0, config.WIDTH, config.HEIGHT, 0x000000).setOrigin(0, 0).setInteractive()
    const mapName = name.split('').join('  ')
    const text = this.add.text(15, -8, mapName, { align: 'center', fontSize: 21, fontFamily: config.FONTS.UI }).setOrigin(0.5, 0.5).setPosition(config.WIDTH.half, config.HEIGHT.half)
    const list = [window, overlay, text]
    fadeIn(this, list, { alpha: 0.5 })
    this.gameScene.blur(true)
    await this.sleep(2000)
    this.gameScene.blur(false)
    this.add.tween({ targets: text, duration: 250, scale: 4 })
    await fadeOut(this, list)
  }
  setEventMode (bool) {
    // イベントモードの切り替え
    // true のときプレイヤー操作を無効化し、UI をイベント用に調整する
    this.eventMode = bool
    if (bool) {
      this.gameScene.player.stopWalk()
      this.blocker.setVisible(true)
      this.battlerSummary.setVisible(false)
      this.encounter1.setAlpha(0)
      this.encounter2.setAlpha(0)
      if (this.mapInfo) this.mapInfo.setVisible(false)
    } else {
      this.battlerSummary.setVisible(true)
      this.encounter1.setAlpha(1)
      this.encounter2.setAlpha(1)
      if (this.mapInfo) this.mapInfo.setVisible(true)
      // 微小遅延後にブロッカーを消す（即時だとクリックが残る場合があるため）
      this.time.delayedCall(1, () => {
        this.blocker.setVisible(false)
      })
    }
  }
  autoEvent (event) {
    // Promise を返すイベントを自動で実行し、終わったらイベントモードを解除するユーティリティ
    this.setEventMode(true)
    event().then(() => this.setEventMode(false))
  }
  snapshopForSaveData () {
    // セーブデータに使うためのスナップショットを取得して storage.lastSnapshot に保存する
    return new Promise(resolve => {
      this.gameScene.player.targetMarker.anim.seek(0)
      this.scene.sleep('UI')
      this.game.renderer.snapshot(img => {
        this.storage.lastSnapshot = img.src
        this.scene.wake('UI')
        resolve()
      }, 'image/jpeg', 0.25)
    })
  }
  getMenuButton (x, y) {
    // メニューボタン生成関数
    // 押すと UI をスライドさせて Menu を開き、戻ってきたら元の位置に戻す
    const button = this.add.container(x, y).setSize(120, 50)
    button.add(this.add.rectangle(0, 0, 120, 50, config.COLORS.black).setAlpha(0))
    button.add(this.add.text(15, -8, 'MENU', { align: 'center', fontSize: 20, fontStyle: 'bold', fontFamily: config.FONTS.UI }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5))
    const sub = this.add.text(15, 11, t('ui.sub.menu'), { align: 'center', fontSize: 9, fontStyle: 'bold', fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0.5, 0.5)
    button.add(sub)
    button.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / 1))
    button.add(this.add.rectangle(-35, -1, 25, 3, config.COLORS.theme).setRotation(Math.PI / -2))
    button.updateLabel = () => sub.setText(t('ui.sub.menu'))
    button.setInteractive().on('pointerdown', (pointer) => {
      // ボタンの多重押下や戦闘中は無視
      if (button.x !== x || this.inBattle) return
      pointer.isDown = false
      this.audio.se('click')
      // UI を外側にスライドさせ、メニュー表示の演出
      slideOut(this, button, { destroy: false, x: 100 })
      slideOut(this, this.encounter1, { destroy: false, x: 100 })
      slideOut(this, this.encounter2, { destroy: false, x: 100 })
      if (this.mapInfo) this.mapInfo.setVisible(false)
      // セーブ用スナップショットを先に取ってからメニューを開く
      this.snapshopForSaveData().then(() => {
        this.menu().then(result => {
          // メニューから戻ったときの復帰処理
          button.x = x
          slideIn(this, button, { x: 100, delay: 100 })
          if (result === 'backToTitle') return this.gameScene.backToTitle()
          this.encounter1.x = (70).byRight
          this.encounter2.x = (70).byRight
          slideIn(this, this.encounter1, { x: 100, delay: 100 })
          slideIn(this, this.encounter2, { x: 100, delay: 100 })
          if (this.mapInfo) this.mapInfo.setVisible(true)
          this.battlerSummary.show()
        })
      })
    })
    return button
  }
  chapterStart (text) {
    // チャプタースタート演出（章タイトル等を表示）
    return new Promise(resolve => {
      const container = this.add.container(config.WIDTH.half, config.HEIGHT.half)
      const emblem = this.add.sprite(0, 0, 'emblem').setTint(0x311612)
      const message = this.add.text(0, -5, text, { fill: config.COLORS.white.toColorString, fontSize: 16, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5)
      container.add([emblem, message])
      // StoryTelling を利用して順次表示し、完了を resolve で返す
      new StoryTelling(this, [container], false).on('beforeEnd', resolve)
    })
  }
  setChapterCreditFlag (bool) {
    this.chapterCreditFlag = bool
  }
  async chapterCredit () {
    // チャプターエンドのクレジットを一定間だけ表示する
    if (!this.chapterCreditFlag) return
    this.setChapterCreditFlag(false)
    await this.sleep(500)
    const right = config.WIDTH - 120
    const tx1 = this.add.text(40, config.HEIGHT.half - 32, 'Written by', { align: 'left', fontSize: 11, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 1)
    const tx2 = this.add.text(40, config.HEIGHT.half - 30, 'Laineus', { align: 'left', fontSize: 15, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 0)
    await fadeIn(this, [tx1, tx2])
    await this.sleep(2500)
    await fadeOut(this, [tx1, tx2])
    await this.sleep(1000)
    const tx3 = this.add.text(right, config.HEIGHT.half - 32, 'Illustrations by', { align: 'left', fontSize: 11, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 1)
    const tx4 = this.add.text(right, config.HEIGHT.half - 30, '真符', { align: 'left', fontSize: 15, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 0)
    const tx5 = this.add.text(right, config.HEIGHT.half + 30, 'Music by', { align: 'left', fontSize: 11, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 1)
    const tx6 = this.add.text(right, config.HEIGHT.half + 32, 'Laineus', { align: 'left', fontSize: 15, fontFamily: config.FONTS.TEXT }).setPadding(0, 2, 0, 0).setOrigin(0, 0)
    await fadeIn(this, [tx3, tx4, tx5, tx6])
    await this.sleep(2500)
    await fadeOut(this, [tx3, tx4, tx5, tx6])
  }
  credit () {
    // クレジット画面全体（StoryTelling を使って順に表示）
    return new Promise(resolve => {
      const data = [
        { label: 'Written by', name: 'Laineus' },
        { label: 'Illustrations by', name: '真符' },
        { label: 'Music by', name: 'Laineus' },
        { label: 'English translations by', name: 'uribgp' } // TODO: ask
      ]
      const list = data.map(v => {
        const c = this.add.container(config.WIDTH.half, config.HEIGHT.half)
        c.add(this.add.text(0, -20, v.label, { fill: config.COLORS.white.toColorString, fontSize: 13, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5))
        c.add(this.add.text(0, 5, v.name, { fill: config.COLORS.white.toColorString, fontSize: 17, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5))
        return c
      })
      new StoryTelling(this, list, false).on('beforeEnd', resolve)
    })
  }
  storyTelling () {
    // 物語を段落ごとに表示するショートカット（StoryTelling をラップ）
    const messages = (5).toArray().map(i => t(`storyTelling.${i}`))
    return new Promise(resolve => {
      const m1 = this.add.container(config.WIDTH.half, config.HEIGHT.half)
      m1.add(this.add.text(0, 0 - 35, messages[0], { align: 'left', fill: config.COLORS.white.toColorString, fontSize: 18, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5).setLineSpacing(15))
      m1.add(this.add.text(185, 0 + 55, messages[1], { align: 'right', fill: config.COLORS.white.toColorString, fontSize: 18, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5).setLineSpacing(15))
      const m2 = this.add.text(config.WIDTH.half, config.HEIGHT.half - 5, messages[2], { align: 'left', fill: config.COLORS.white.toColorString, fontSize: 18, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5).setLineSpacing(15)
      const m3 = this.add.text(config.WIDTH.half, config.HEIGHT.half - 5, messages[3], { align: 'left', fill: config.COLORS.white.toColorString, fontSize: 18, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5).setLineSpacing(15)
      const m4 = this.add.text(config.WIDTH.half, config.HEIGHT.half - 5, messages[4], { align: 'left', fill: config.COLORS.white.toColorString, fontSize: 18, fontFamily: config.FONTS.TEXT }).setOrigin(0.5, 0.5).setLineSpacing(15)
      // ストーリーテリング用の BGM 制御
      this.audio.setBgm(null)
      this.sleep(1700).then(() => this.audio.setBgm('storytelling'))
      new StoryTelling(this, [m1, m2, m3, m4], true).on('beforeEnd', resolve)
    })
  }
  increaseWeapon (weaponId, announce = true) {
    // 武器データを入手してセーブデータに追加するユーティリティ
    const weapon = weapons.find(v => v.id === weaponId)
    if (!weapon) return false
    const id = Math.max(...storage.state.weapons.map(v => v.id), 0) + 1
    this.storage.state.weapons.push({ id, weapon_id: weapon.id })
    if (announce) this.announce(t('gotItem', weapon.name))
    return weapon
  }
  increaseItem (itemId, count = 1, announce = true) {
    // アイテムデータを入手してセーブデータに追加するユーティリティ
    const itemData = items.find(v => v.id === itemId)
    if (!itemData) return false
    
    for (let i = 0; i < count; i++) {
      const id = Math.max(...this.storage.state.items.map(v => v.id), 0) + 1
      this.storage.state.items.push({ id, item_id: itemData.id })
    }
    
    if (announce) {
      const message = count > 1 ? t('gotItems', itemData.name, count) : t('gotItem', itemData.name)
      this.announce(message)
    }
    return itemData
  }
  decreaseItem (itemId, count = 1) {
    // アイテムを消費する
    const currentItems = this.storage.state.items.filter(v => v.item_id === itemId)
    if (currentItems.length < count) return false
    
    for (let i = 0; i < count; i++) {
      const itemIndex = this.storage.state.items.findIndex(v => v.item_id === itemId)
      if (itemIndex !== -1) {
        this.storage.state.items.splice(itemIndex, 1)
      }
    }
    return true
  }
  getItemCount (itemId) {
    // 指定したアイテムの所持数を取得
    return this.storage.state.items.filter(v => v.item_id === itemId).length
  }
  increaseMonster (monsterId, announce = true) {
    // モンスターを入手してセーブデータに追加するユーティリティ（1種類につき1体のみ）
    const monsters = require('../data/monsters').default
    const monster = monsters.find(v => v.id === monsterId)
    if (!monster) return false
    
    // 既に所持している場合は追加しない
    const existingMonster = this.storage.state.monsters.find(v => v.monster_id === monsterId)
    if (existingMonster) {
      if (announce) this.announce(`Already have ${monster.name}`)
      return false
    }
    
    const id = Math.max(...this.storage.state.monsters.map(v => v.id), 0) + 1
    this.storage.state.monsters.push({ id, monster_id: monster.id, level: 1 })
    if (announce) this.announce(`Got ${monster.name}!`)
    return monster
  }

  increasePlayerCard (cardId, count = 1, announce = true) {
    // 主人公用カードを入手してセーブデータに追加するユーティリティ
    const cards = require('../data/cards').default
    const cardData = cards.find(v => v.id === cardId)
    if (!cardData) return false
    
    for (let i = 0; i < count; i++) {
      const id = Math.max(...this.storage.state.playerCards.map(v => v.id), 0) + 1
      this.storage.state.playerCards.push({ id, card_id: cardData.id })
    }
    
    if (announce) {
      const message = count > 1 ? `Got ${cardData.name} x${count}!` : `Got ${cardData.name}!`
      this.announce(message)
    }
    return cardData
  }

  getPlayerCardCount (cardId) {
    // 指定したカードの所持数を取得
    return this.storage.state.playerCards.filter(v => v.card_id === cardId).length
  }
  missionUpdate (key, completed) {
    // ミッションの開始/完了状態をストレージに反映し、通知を表示
    this.storage.state.event[key][completed ? 'completed' : 'started'] = true
    const mission = missions.find(v => v.key === key)
    const text = completed ? t('missionComplete', mission.title) : t('missionStart', mission.title)
    const completedAll = missions.every(v => this.storage.state.event[v.key].completed)
    if (completedAll) window.archiveManager.activate('completed')
    return this.announce(text)
  }
  snapShot () {
    // スクリーンショットを取得してダウンロードさせる（ユーザ操作）
    const filename = `ScreenShot_${moment().format('YYYYMMDD_HHmmss')}.png`
    this.game.renderer.snapshot(img => downloadBySource(img.src, filename))
  }
  clearMapInfo () {
    // 地図情報ウィンドウがあれば破棄
    if (this.mapInfo) this.mapInfo.destroy()
  }
  async showMapInfo (e, reload = false) {
    // マップ上の地点に関する情報ウィンドウを表示
    // e: マップデータ（敵レベル等を含む）
    this.clearMapInfo()
    if (!e) return
    // 敵の推奨レベルとの差分から警告色を決定
    const diff = e.enemyLevel ? e.enemyLevel - Math.average(...this.storage.state.battlers.map(b => b.lv)) : 0
    const warning = diff >= 2
    const alert = diff >= 4
    const color = (() => {
      if (alert) return 0xEE0000
      if (warning) return 0xEE9900
      return config.COLORS.theme
    })()
    const mapName = e.name || t('ui.undefinedArea')
    const map = this.add.text(42, 6, mapName, { align: 'left', fill: config.COLORS.white.toColorString, fontSize: 12, fontFamily: config.FONTS.TEXT }).setOrigin(0, 0)
    const lvInfo = e.enemyLevel ? `${t('ui.recommendedLevel')} ${e.enemyLevel}〜` : `${t('ui.recommendedLevel')} -`
    const lv = this.add.text(42, 21, lvInfo, { align: 'left', fill: color.toColorString, fontSize: 12, fontFamily: config.FONTS.TEXT }).setOrigin(0, 0)
    const boxWidth = Math.max(map.width + 70, lv.width + 70, 180)
    const container = this.add.container(0, 0)
    container.warning = warning
    if (warning) {
      // 注意表示（WARNING ラベルや点線）
      const bg = new Box(this, boxWidth - 17, 0, config.WIDTH + 50, 30, { color, alpha: 0.4 }).setOrigin(0, 0)
      this.add.tween({ targets: bg, duration: alert ? 300 : 600, yoyo: true, loop: -1, alpha: 0.6 })
      const bgText = this.add.text(boxWidth + 5, 6, 'WARNING', { align: 'left', fill: config.COLORS.white.toColorString, stroke: config.COLORS.white.toColorString, strokeThickness: 1, fontSize: 16, fontFamily: config.FONTS.UI }).setAlpha(0.5).setOrigin(0, 0)
      const dashedLine = this.add.tileSprite(boxWidth + 90, 12, config.WIDTH, 6, 'dashedline').setAlpha(0.5).setOrigin(0, 0)
      container.add([bg, bgText, dashedLine])
    }
    const box = new Box(this, -10, 0, boxWidth, 44).setOrigin(0, 0)
    const icon = (() => {
      if (alert) return this.add.sprite(22, 21, 'alert').setTint(color)
      const circle = this.add.circle(22, 21, 5)
      circle.isStroked = true
      circle.lineWidth = 1.5
      circle.strokeColor = color
      return circle
    })()
    container.add([box, icon, map, lv])
    const movedX = -(boxWidth - 10)
    if (!reload) {
      // 初回表示はスライドインしてから自動で左へ退場させる
      slideIn(this, container, { delay: 250 })
      this.add.tween({
        targets: container,
        duration: 400,
        ease: 'Power2',
        delay: 3100,
        x: movedX
      })
    } else {
      // 再描画時は位置だけ更新
      container.x = movedX
    }
    this.add.existing(container)
    this.mapInfo = container
    this.mapInfo.reload = () => this.showMapInfo(e, true)
  }
}
