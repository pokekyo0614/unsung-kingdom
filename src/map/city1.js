import { trainer } from '../event/townCommon'

export default {
  key: 'city1',
  name: 'City',
  bgm: 'town',
  create (scene) {
    console.log('city1 create called')
    console.log('Tilemap objects:', scene.cache.tilemap.get('city1').data.objects)
    console.log('Available charas:', scene.map.charas)
    
    // Field.js の _getObjects メソッドをデバッグ
    const tilemap = new Phaser.Tilemaps.ParseToTilemap(scene, 'city1')
    console.log('Tilemap.objects:', tilemap.objects)
    const charaObjects = tilemap.objects.map(v => v.objects).flat().filter(v => v.type === 'chara')
    console.log('Found chara objects:', charaObjects)
    
    // 商人NPCの設定
    const merchant = scene.map.getObjectById(1)
    if (merchant) {
      merchant.setDisplayName(t('chara.merchant'))
      merchant.setTapEvent(async () => {
        await scene.talk([
          { chara: merchant, text: t('townMerchant.greeting1') },
          { chara: merchant, text: t('townMerchant.greeting2') }
        ])
        scene.ui.openShop()
      })
    } else {
      console.error('Merchant NPC (id:1) not found')
    }

    // トレーナーNPCの設定
    const monsterTrainer = scene.map.getObjectById(2)
    if (monsterTrainer) {
      monsterTrainer.setDisplayName(t('chara.trainer'))
      monsterTrainer.setTapEvent(() => trainer(scene, monsterTrainer))
    } else {
      console.error('Trainer NPC (id:2) not found')
    }

    // ダンジョン入口の設定（自動発動エリア）
    const dungeonEntrance = scene.map.getObjectById(3)
    if (dungeonEntrance) {
      dungeonEntrance.setEvent(async () => {
        console.log('Player entered dungeon entrance area!')
        scene.openDungeonScreen()
      })
    } else {
      console.error('Dungeon entrance area (id:3) not found')
    }
  }
}