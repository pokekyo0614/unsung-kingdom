//プレイヤーがエリアに入ったと判定された後、再度「入った」と判定するまでのクールダウンタイム（待ち時間）をフレーム数で指定
const FRAMES_FOR_NEW_ENTER = 10
//エリアに入ったらイベントが起きるよ
export default class Area extends Phaser.GameObjects.Zone {
  constructor (scene, zoneX, zoneY, zoneWidth, zoneHeight) {
    super(scene, zoneX, zoneY, zoneWidth, zoneHeight)
    this.setOrigin(0, 0)
    this.lastEnteredFrame = 0
    scene.physics.world.enable(this)
    scene.physics.add.overlap(this, scene.player, () => {
      const newEntered = this.lastEnteredFrame < (scene.frame - FRAMES_FOR_NEW_ENTER)
      this.lastEnteredFrame = scene.frame
      if (!newEntered) return
      if (this.event && this.active) {
        scene.ui.setEventMode(this.eventMode)
        this.event().then(() => scene.ui.setEventMode(false))
      }
    })
    this.setActive(true)
  }
  //UIをイベントモードにするよ
  setEvent (callback, eventMode = true) {
    this.event = callback
    this.eventMode = eventMode
    return this
  }
  //エリアのIDを設定するよ
  setId (id) {
    this.id = id
    return this
  }
}
