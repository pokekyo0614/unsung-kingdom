import { trainer } from '../event/townCommon'

export default {
  key: 'mastercity1',
  name: 'Master City',
  bgm: 'town',
  create (scene) {
    
    // テスト用NPCの設定
    const testNpc = scene.map.getObjectById(1)
    if (testNpc) {
      testNpc.setDisplayName('Test NPC')
      testNpc.setTapEvent(async () => {
        await scene.talk([
          { chara: testNpc, text: 'Welcome to Master City!' },
          { chara: testNpc, text: 'This is a test NPC in the new large background map.' }
        ])
      })
    } else {
      console.error('Test NPC (id:1) not found')
    }

    // 商人NPCの設定
    const merchant = scene.map.getObjectById(3)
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
      console.error('Merchant NPC (id:3) not found')
    }

    // トレーナーNPCの設定
    const monsterTrainer = scene.map.getObjectById(4)
    if (monsterTrainer) {
      monsterTrainer.setDisplayName(t('chara.trainer'))
      monsterTrainer.setTapEvent(() => trainer(scene, monsterTrainer))
    } else {
      console.error('Trainer NPC (id:4) not found')
    }

    // ダンジョン入口の設定（自動発動エリア）
    const dungeonEntrance = scene.map.getObjectById(2)
    if (dungeonEntrance) {
      dungeonEntrance.setEvent(async () => {
        scene.openDungeonScreen()
      })
    } else {
      console.error('Dungeon entrance area (id:2) not found')
    }
  }
}