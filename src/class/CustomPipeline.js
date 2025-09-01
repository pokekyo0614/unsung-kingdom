import Phaser from 'phaser'; // 👈 この行を追加
// ▼▼▼ デバッグ用のコードを追加 ▼▼▼
console.log('Phaser Object:', Phaser);
console.log('Pipelines Object:', Phaser.Renderer.WebGL.Pipelines);
console.log('TextureTintPipeline:', Phaser.Renderer.WebGL.Pipelines.TextureTintPipeline);
// ▲▲▲ ここまで ▲▲▲
export default class CustomPipeline extends Phaser.Renderer.WebGL.Pipelines.TextureTintPipeline {
  constructor (game, fragShader) {
    super({ game, renderer: game.renderer, fragShader })
  }
}
