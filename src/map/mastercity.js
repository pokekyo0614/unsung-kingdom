export default {
  key: 'mastercity1',
  name: 'Master City',
  bgm: 'town',
  create (scene) {
    console.log('mastercity create called')
    console.log('Available objects:', scene.map.charas)
    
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
  }
}