// 他モジュールの読み込み
// - Player, Friend, Character, Substance: マップ上のキャラクター／プレイヤーの振る舞いを定義するクラス
// - Field: タイルマップを読み込み、レイヤーやオブジェクト（NPC/宝箱など）を生成するクラス
// - TreasureChest: 宝箱オブジェクト（タップイベントで武器取得など）
// - maps, assets, storage: マップ設定・アセットパス・セーブデータ管理
// - generateBattler: 敵ステータスを生成するユーティリティ（バトルに渡すデータを作る）
// - downloadBySource: ブラウザでファイルをダウンロードさせる小さなヘルパ
// - tweetsAfterBattle: 戦闘後のツイート（ゲーム内メッセージ）判定を行うイベント集
import Player from './Player'
import Field from './Field'
import maps from '../data/maps'
import assets from '../data/assets'
import storage from '../data/storage'
import config from '../data/config'
import generateBattler from '../util/generateBattler'
import Friend from './Friend'
import downloadBySource from '../util/downloadBySource'
import Character from './Character'
import Substance from './Substance'
import TreasureChest from './TreasureChest'
import tweetsAfterBattle from '../event/tweetsAfterBattle'
// ツイート用の定義データ（迷子などの自動メッセージ条件と候補）
// key: 対象キャラ名（this.key と一致するプロパティが GameScene に存在する想定）
// distance: プレイヤーからの距離閾値、tweets: 発言候補の配列
const TWEET_DATA = {
  lost: [
    { key: 'francisca', distance: 250, tweets: [t('tweet.lost.francisca.0'), t('tweet.lost.francisca.1')] },
    { key: 'jaquelyn', distance: 300, tweets: [t('tweet.lost.jaquelyn.0'), t('tweet.lost.jaquelyn.1')] }
  ]
}

// カメラデッドゾーン設定
const CAMERA_DEADZONE = {
  width: config.WIDTH / 3,    // 画面幅の1/3をデッドゾーンに
  height: config.HEIGHT / 3   // 画面高の1/3をデッドゾーンに
}
export default class GameScene extends Phaser.Scene {
  constructor () {
    // シーンの識別子を 'Game' に設定、デフォルトで非アクティブ
    super({ key: 'Game', active: false })
  }
  create (payload) {
    // ----- シーン初期化 -----
    // フレームカウンタとセーブデータ参照を保持
    this.frame = 0
    this.storage = storage

    // ----- 衝突判定やキャラクター管理用のグループ -----
    // Field が物や NPC を生成する際に scene.substances に追加される
    this.substances = this.add.group()

    // ----- プレイヤーと同行者の生成 -----
    // Player/Friend は Character を継承しており、移動やツイート等の振る舞いを持つ
    this.player = new Player(this, payload.x, payload.y).setR(this.storage.state.r).setDisplayName(t('chara.ann'))
    this.francisca = new Friend(this, payload.x, payload.y - 1, 'francisca').setR(this.storage.state.r).setFollowDiff(8).setSpeed(230).setDisplayName(t('chara.francisca'))
    this.jaquelyn = new Friend(this, payload.x, payload.y - 2, 'jaquelyn').setR(this.storage.state.r).setFollowDiff(20).setSpeed(220).setDisplayName(t('chara.jaquelyn'))
    // payload に r があればプレイヤーの向きに反映
    if (['number', 'string'].includes(typeof payload.r)) this.player.setR(payload.r)

    // プレイヤーが歩くたびにエンカウントカウントダウンを進める
    // UI の状態やマップ毎の敵グループに応じてエンカウント表示・開始を制御
    this.player.on('walk', () => {
      if (!this.event.enemyGroups || this.ui.eventMode) return
      this.encountDelay--
      if (this.encountDelay <= (this.stronger ? 200 : 80)) this.ui.setEncounter(true, this.stronger)
      if (this.encountDelay <= 0) this.encounter(!this.stronger)
    })

    // ----- マップ初期化 -----
    // Field は Phaser のタイルマップを読み込み、レイヤー／NPC／宝箱等を生成する
    this.map = new Field(this, payload.map)
    if (!this.storage.state.visited.includes(payload.map)) this.storage.state.visited.push(payload.map)

    // ----- カメラとマップイベント設定 -----
    this.camera = this.getCamera()
    // カスタムカメラ追従用の状態を初期化
    this.cameraState = {
      targetX: this.player.x,
      targetY: this.player.y,
      currentX: this.player.x,
      currentY: this.player.y
    }
    this.event = maps[payload.map] || {}
    // マップ設定に応じてBGMやボリュームを設定
    this.ui.audio.setBgm(this.event.bgm || null)
    this.ui.audio.setSceneVolume(this.event.sceneVolume || 1)
    // マップ固有の create 関数があれば呼ぶ（NPC のイベント登録など）
    if (this.event.create) this.event.create(this)

    // エンカウントカウントの初期化（payload で上書き可能）
    this.setEncountDelay(payload.encountDelay)

    // 常に画面に重ねる枠（UI）を配置
    this.frameShadow = this.add.sprite(0, 0, 'frame').setOrigin(0, 0).setDepth(1000000).setScrollFactor(0)

    // ----- UI でマップ名等を順に表示 -----
    this.ui.clearMapInfo()
    this.ui.informMapName(payload.informMapName).then(async () => {
      await this.ui.sleep(150)
      if (payload.save) {
        // セーブが要求されていればスクリーンショット付きで保存処理を実行
        await this.ui.snapshopForSaveData()
        this.storage.save(0)
        this.ui.systemMessage('Saving...')
      }
      this.ui.showMapInfo(payload.map !== 'room1' ? this.event : null)
      this.ui.battlerSummary.show()
      this.ui.chapterCredit()
    })

    // ----- WASD キー入力の初期化 -----
    this.wasdKeys = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      F: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      Z: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      X: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      B: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B),
      L: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
      V: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.V),
      K: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K)
    }

    // ----- mastercity1マップ専用座標表示UI -----
    const SHOW_COORDINATES_DEBUG = true
    if (SHOW_COORDINATES_DEBUG && payload.map === 'mastercity1') {
      this.coordinateText = this.add.text(10, 10, '', {
        fontSize: '16px',
        fontFamily: 'Arial',
        fill: '#ffffff',
        backgroundColor: '#000000',
        padding: { x: 8, y: 4 }
      }).setScrollFactor(0).setDepth(999999)
    }

    // ----- 開発向けデバッグ入力を有効化 -----
    if (ENV === 'development') this.setDebugAction()
  }
  update (time, delta) {
    this.frame++
    // マップ固有の毎フレーム処理（存在すれば）を呼ぶ
    if (this.event.update) this.event.update(this)
    // Field のアニメタイル更新等を呼ぶ
    this.map.update(time)
    // カスタムカメラ更新処理
    this.updateCameraPosition()
    // this.fadeout.setPosition(this.camera.scrollX + config.WIDTH.half, this.camera.scrollY + config.HEIGHT.half)
    // 定期的に「迷子ツイート」判定を行う（フレームごとの頻度を落としている）
    if (this.frame % 20 === 0) this.tweetLost()

    // mastercity1マップでのみ座標表示を更新
    const SHOW_COORDINATES_DEBUG = true
    if (SHOW_COORDINATES_DEBUG && this.coordinateText && this.event.key === 'mastercity1') {
      const pixelX = Math.round(this.player.x)
      const pixelY = Math.round(this.player.y)
      const tileX = Math.floor(pixelX / 32)
      const tileY = Math.floor(pixelY / 32)
      
      this.coordinateText.setText(
        `Position: ${pixelX}, ${pixelY}\nTile: ${tileX}, ${tileY}`
      )
    }

    // Fキーでの会話実行
    if (this.wasdKeys.F.isDown && !this.ui.eventMode && this.nearestCheckable) {
      // キーリピート防止
      this.wasdKeys.F.isDown = false
      this.nearestCheckable.execTapEvent()
    }

    // Zキーでダンジョン画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.Z.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.Z.isDown = false
      this.openDungeonScreen()
    }

    // Xキーでインベントリ画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.X.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.X.isDown = false
      this.openInventory()
    }

    // Bキーでショップ画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.B.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.B.isDown = false
      this.openShop()
    }

    // Lキーでモンスターレベルアップ画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.L.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.L.isDown = false
      this.openMonsterLevelUp()
    }

    // Vキーでモンスター編成画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.V.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.V.isDown = false
      this.openMonsterFormation()
    }

    // Kキーでデッキ編成画面を開く（移動中でない場合のみ）
    if (this.wasdKeys.K.isDown && !this.ui.eventMode && this.player.body.velocity.x === 0 && this.player.body.velocity.y === 0) {
      // キーリピート防止
      this.wasdKeys.K.isDown = false
      this.openDeckFormation()
    }

    // WASD キー入力による直接移動制御
    if (!this.ui.eventMode && !this.touchMode) {
      let velocityX = 0
      let velocityY = 0

      if (this.wasdKeys.A.isDown) velocityX -= 1
      if (this.wasdKeys.D.isDown) velocityX += 1
      if (this.wasdKeys.W.isDown) velocityY -= 1
      if (this.wasdKeys.S.isDown) velocityY += 1

      if (velocityX !== 0 || velocityY !== 0) {
        // Shift キーが押されている場合は高速移動（1.5倍速）
        const isShiftPressed = this.wasdKeys.SHIFT.isDown
        const targetSpeed = isShiftPressed ? 360 : 240

        // 速度を一時的に変更
        if (this.player.speed !== targetSpeed) {
          this.player.setSpeed(targetSpeed)
        }

        this.player.setVelocity(velocityX, velocityY)
      } else if (!this.player.hasTargetPosition) {
        // WASDが押されておらず、目標地点もない場合は停止
        // 速度を通常に戻す
        if (this.player.speed !== 240) {
          this.player.setSpeed(240)
        }
        this.player.stopWalk()
      }
    }

    // タッチ操作（仮想スティック）が有効なときはその入力でプレイヤーの目的地を更新
    if (this.touchMode && !this.ui.eventMode) {
      const x = Math.fix(this.player.x + this.ui.virtualStick.velocityX, 0, this.map.width)
      const y = Math.fix(this.player.y + this.ui.virtualStick.velocityY, 0, this.map.height)
      this.player.setTargetPosition(x, y)
    }

    // マウスやタッチのワンポインタ入力があれば、ワールド座標に変換して移動先を指定
    const activePointer = this.input.manager.pointers.find(v => v.isDown)
    if (activePointer) {
      // UI イベント中やタッチ操作中は素直に無視
      if (this.ui.eventMode || this.touchMode) return
      const worldX = activePointer.x + this.camera.scrollX
      const worldY = activePointer.y + this.camera.scrollY
      // 目的地が衝突タイルなら移動させない
      if (this.map.isCollides(worldX.toTile, worldY.toTile)) return
      this.player.setTargetPosition(worldX, worldY)
    }
    // フレーム固定表示がある場合はカメラに追従させる（未使用コメント）
    // this.frameShadow.setPosition(this.camera.scrollX, this.camera.scrollY)
  }
  
  get ui () {
    return this.scene.get('UI')
  }
  get audio () {
  // UI に含まれるオーディオ制御オブジェクトを返す
    return this.ui.audio
  }
  get touchMode () {
  // タッチ操作（仮想スティック）モードが有効かどうかを返す
    return this.ui.touchMode
  }
  get npcList () {
    const checkableClasses = [Character, Substance, TreasureChest]
    // マップ上に存在するチェック対象オブジェクト（会話や調べる処理が可能なオブジェクト）を返す
    return this.children.list.filter(v => checkableClasses.includes(v.constructor))
  }
  get checkables () {
    // 現在チェック（インタラクト）可能なオブジェクト一覧
    return this.npcList.filter(v => v.checkable)
  }
  get nearestCheckable () {
    // プレイヤーから最も近いチェック可能オブジェクトを返す
    const distance = Math.min(...this.checkables.map(v => v.distanceToPlayer))
    return this.checkables.find(v => v.distanceToPlayer === distance)
  }
  talk (talks, option) {
    return this.ui.talk(talks, option)
  }
  select (options, callback) {
    return this.ui.select(options, callback)
  }
  blur (bool) {
    if (bool) this.camera.setRenderToTexture('blur')
    if (!bool) this.camera.clearRenderToTexture()
  }
  mapChange (mapKey, x, y, { r = null, save = true, speed = 'fast', informMapName } = {}) {
    // マップ遷移処理
    // UI のバトラーサマリを隠し、エンカウントをリセットしてトランジションを実行、別シーンとして Game を再起動
    this.ui.battlerSummary.hide()
    this.alreadyTweetLost = false
    this.scene.pause('Game')
    const encountDelay = Math.max(this.encountDelay, 300)
    return this.ui.transition(speed).then(() => {
      this.scene.start('Game', { map: mapKey, x, y, r, save, encountDelay, informMapName })
    })
  }
  backToTitle () {
    return this.ui.transition('normal').then(() => {
      this.scene.start('Title')
    })
  }
  openDungeonScreen () {
    this.player.stopWalk()
    this.scene.pause('Game')
    
    const currentData = {
      map: this.event.key || 'town1',
      x: this.player.x,
      y: this.player.y,
      r: this.player.r,
      save: false,
      encountDelay: this.encountDelay
    }
    
    this.scene.start('Dungeon', currentData)
  }
  
  openInventory () {
    this.player.stopWalk()
    this.ui.openInventory()
  }
  
  openShop () {
    this.player.stopWalk()
    this.ui.openShop()
  }

  openMonsterLevelUp () {
    this.player.stopWalk()
    this.ui.openMonsterLevelUp()
  }
  
  openMonsterFormation () {
    this.player.stopWalk()
    this.ui.openMonsterFormation()
  }
  
  openDeckFormation () {
    this.player.stopWalk()
    this.ui.openDeckFormation()
  }
  getCamera () {
    const camera = this.cameras.main
    // カメラ領域をマップサイズに合わせる
    camera.setBounds(0, 0, this.map.width, this.map.height)
    camera.roundPixels = true
    camera.setZoom(1)
    // カスタム追従システムを使用するため、デフォルトの追従は無効化
    // camera.startFollow(this.player, true, 0.1, 0.1)
    
    // カスタムカメラ更新関数
    camera.updateCustomFollow = () => {
      this.updateCameraPosition()
    }
    camera.updateFollow = () => camera.centerOn(this.cameraState.currentX, this.cameraState.currentY)
    camera.look = (x, y, duration, relative = false) => {
      const newX = relative ? (camera.scrollX + camera.centerX + x) : x
      const newY = relative ? (camera.scrollY + camera.centerY + y) : y
      const offsetX = newX - this.cameraState.currentX
      const offsetY = newY - this.cameraState.currentY
      return new Promise(resolve => {
        camera.pan(newX, newY, duration, 'Power2', false, (_, progress) => {
          if (progress === 1) {
            this.cameraState.currentX = newX
            this.cameraState.currentY = newY
            resolve()
          }
        })
      })
    }
    // カメラ注視を元に戻すヘルパ（デフォルトで即時戻す）
    camera.revert = (duration = 0) => camera.look(this.cameraState.currentX, this.cameraState.currentY, duration)
    return camera
  }
  get stronger () {
    // パーティの平均レベルから、現在マップの敵レベルより強いかを判定するショートカット
    return Math.round(storage.state.battlers.reduce((p, c) => p + c.lv, 0) / 3) > this.event.enemyLevel
  }
  encounter (bool) {
    this.setEncountDelay()
    if (!bool) return
    this.player.stopWalk()
    // 実際のエンカウント発生処理：敵グループを生成して UI のバトル開始を呼ぶ
    // generateBattler は敵キーとレベルから Battler データを作るユーティリティ
    const group = this.event.enemyGroups.random().map(key => generateBattler(key, this.event.enemyLevel))
    const bgm = this.event.battleBgm
    this.ui.battle(group, { bgm }).then(() => {
      // 戦闘終了後に戦利品やフラグに基づくツイート処理を実行
      tweetsAfterBattle(this)
    })
  }
  setEncountDelay (value) {
  // エンカウント（ランダム戦闘）ウィジェットを隠して、内部カウントを初期化する
    this.ui.setEncounter(false)
    if (value) {
      this.encountDelay = value
      return
    }
    this.encountDelay = Math.randomInt(400, 600)
  }
  get members () {
    return [this.player, this.francisca, this.jaquelyn]
  }
  setMembersPosition (x, y, r) {
    this.members.forEach((v, i) => {
      v.setPosition(x, i === 0 ? y : y - 1)
      if (r) v.setR(r)
    })
  }
  async tweetOnce (chara, message, key) {
    // 重複ツイート防止キーを保持し、未報告なら該当キャラクタの tweet を実行する
    if (this.storage.state.tweets.includes(key)) return false
    this.storage.state.tweets.push(key)
    return chara.tweet(message)
  }
  setDebugAction () {
    window.storage = storage
    this.input.keyboard.on('keydown_I', () => {
      console.log(`x: ${this.player.x}, y: ${this.player.y}, tileX: ${this.player.x.toTile} tileY: ${this.player.y.toTile}`)
      console.log(this.storage.state)
    })
    this.input.keyboard.on('keydown_M', () => {
      const debugBox = document.createElement('div')
      debugBox.setAttribute('class', 'debugBox')
      document.getElementById('game').appendChild(debugBox)
      // Map selecter
      const select = document.createElement('select')
      select.id = 'select'
      debugBox.appendChild(select)
      assets.tilemapTiledJSON.forEach(v => {
        const option = document.createElement('option')
        option.value = v[0]
        option.text = v[0]
        select.appendChild(option)
      })
      select.onchange = () => this.mapChange(select.value, (20).toPixelCenter, (20).toPixelCenter)
      // Data import
      const dataImport = document.createElement('input')
      dataImport.type = 'file'
      dataImport.innerText = 'Data Import'
      dataImport.onchange = e => {
        const file = e.target.files[0]
        const reader = new FileReader()
        reader.readAsText(file)
        reader.onload = e => {
          const json = e.target.result
          this.storage.state = this.storage.fixState(JSON.parse(json))
          this.mapChange(this.storage.state.map, this.storage.state.x, this.storage.state.y, { save: false })
        }
      }
      debugBox.appendChild(dataImport)
      // デバッグボックスに追加される要素:
      // - Map selecter: マップを即時切り替えるためのセレクト
      // - Data import: JSON でセーブデータを読み込んで現在ステートを置換
      // - Data export: 現在のセーブデータをダンプしてダウンロード
      // Data export
      const dataExport = document.createElement('button')
      dataExport.innerText = 'Data Export'
      dataExport.onclick = () => {
        const blob = new Blob([JSON.stringify(this.storage.state, null, '  ')], { type: 'text/json' })
        // ステートのダンプをファイルとしてダウンロードするためのヘルパを使用
        downloadBySource(URL.createObjectURL(blob), 'savedata.json')
      }
      debugBox.appendChild(dataExport)
      // FPS
      const info = document.createElement('span')
      debugBox.appendChild(info)
      setInterval(() => {
        info.innerText = `FPS: ${this.game.loop.actualFps}`
      }, 100)
      
      // Test item button
      const testItemButton = document.createElement('button')
      testItemButton.innerText = 'Add Test Items'
      testItemButton.onclick = () => {
        this.ui.increaseItem(1, 2) // ヘルスポーション x2
        this.ui.increaseItem(12, 3) // カーバンクルの魔石 x3
        this.ui.increaseItem(21) // 謎の鍵
        this.ui.increaseItem(33) // 宝石の指輪
      }
      debugBox.appendChild(testItemButton)
      
      // Test monster button
      const testMonsterButton = document.createElement('button')
      testMonsterButton.innerText = 'Add Test Monsters'
      testMonsterButton.onclick = () => {
        this.ui.increaseMonster(3) // オーク
        this.ui.increaseMonster(5) // フェニックス
        this.ui.increaseMonster(6) // ドラゴン
      }
      debugBox.appendChild(testMonsterButton)
      
      // Add Biriketu button
      const biriketuButton = document.createElement('button')
      biriketuButton.innerText = 'Add ビリケツ'
      biriketuButton.onclick = () => {
        this.ui.increaseMonster(7) // ビリケツ
      }
      debugBox.appendChild(biriketuButton)
    })
  }
  tweetLost () {
    // 一度だけ発生する迷子系のツイート処理
    if (this.alreadyTweetLost) return
    const chara = TWEET_DATA.lost.random()
    if (this[chara.key].distanceToPlayer > chara.distance) {
      this[chara.key].tweet(chara.tweets.random())
      this.alreadyTweetLost = true
    }
  }
  
  updateCameraPosition () {
    // デッドゾーン方式のカメラ追従システム
    const playerX = this.player.x
    const playerY = this.player.y
    const currentCameraX = this.cameraState.currentX
    const currentCameraY = this.cameraState.currentY
    
    // 画面中央からプレイヤーまでの相対位置を計算
    const relativePlayerX = playerX - currentCameraX
    const relativePlayerY = playerY - currentCameraY
    
    // デッドゾーンの範囲（画面中央からの距離）
    const deadZoneHalfWidth = CAMERA_DEADZONE.width / 2
    const deadZoneHalfHeight = CAMERA_DEADZONE.height / 2
    
    let targetX = currentCameraX
    let targetY = currentCameraY
    
    // プレイヤーがデッドゾーンの左端を超えた場合
    if (relativePlayerX < -deadZoneHalfWidth) {
      targetX = playerX + deadZoneHalfWidth
    }
    // プレイヤーがデッドゾーンの右端を超えた場合
    else if (relativePlayerX > deadZoneHalfWidth) {
      targetX = playerX - deadZoneHalfWidth
    }
    
    // プレイヤーがデッドゾーンの上端を超えた場合
    if (relativePlayerY < -deadZoneHalfHeight) {
      targetY = playerY + deadZoneHalfHeight
    }
    // プレイヤーがデッドゾーンの下端を超えた場合
    else if (relativePlayerY > deadZoneHalfHeight) {
      targetY = playerY - deadZoneHalfHeight
    }
    
    // マップの境界をチェックして、カメラがマップ外に出ないようにする
    const halfScreenWidth = config.WIDTH / 2
    const halfScreenHeight = config.HEIGHT / 2
    
    targetX = Math.max(halfScreenWidth, Math.min(this.map.width - halfScreenWidth, targetX))
    targetY = Math.max(halfScreenHeight, Math.min(this.map.height - halfScreenHeight, targetY))
    
    // スムーズな移動のためのラープ（線形補間）
    const lerpFactor = 0.1
    this.cameraState.currentX += (targetX - this.cameraState.currentX) * lerpFactor
    this.cameraState.currentY += (targetY - this.cameraState.currentY) * lerpFactor
    
    // カメラの実際の位置を更新
    this.camera.centerOn(this.cameraState.currentX, this.cameraState.currentY)
  }
}
