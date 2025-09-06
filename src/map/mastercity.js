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