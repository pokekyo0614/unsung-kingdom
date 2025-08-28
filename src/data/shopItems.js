// ショップで購入可能なアイテム一覧
// items.jsに記載されているアイテムの中から販売するもののみを選択
export default [
  // 消耗品
  { itemId: 1, price: 50 },   // ヘルスポーション
  { itemId: 2, price: 30 },   // マナポーション  
  { itemId: 3, price: 20 },   // 毒消し

  // 素材
  { itemId: 11, price: 20 },  // マンドレイクの根
  { itemId: 12, price: 40 },  // カーバンクルの魔石
  { itemId: 13, price: 10 },  // 聖水の小瓶
  { itemId: 14, price: 60 },  // ケルンヌの羽

  // その他
  { itemId: 41, price: 5 },   // リンゴ
  { itemId: 42, price: 8 },   // パン
  { itemId: 43, price: 25 }   // ワイン
]