# 新バトルシステム実装計画書 Phase 1-2

本ドキュメントは、Unsung Kingdom の新バトルシステム実装のための詳細なステップ別実装ガイドです。各ステップは独立して実行可能な具体的な指示となっており、必要なファイルパスと実装内容を含んでいます。

## Phase 1: コア基盤システム構築 (ステップ1-18)

**目標**: 基本的な戦闘フローの動作確認

### ステップ1: CombatScene基本クラス作成
**ファイル**: `src/class/CombatScene.js`
**詳細指示**: 
- **クラス設計要件**:
  - Phaser.Sceneを継承し、シーンキー'CombatScene'で識別
  - 必須プロパティ: expeditionManager, combatController, cardSystem, playerState, enemyManager, ui（各々null初期化）
  - エラーハンドリング: 各メソッドでtry-catch文を使用し、例外時はconsole.errorでログ出力
- **preload()実装要件**:
  - 戦闘用アセット（カードスプライト、UIテクスチャ、効果音）をロード
  - ロード進行状況をプログレスバーで表示
  - ロード完了時にcreate()を自動呼び出し
- **create()実装要件**:
  - UI基盤（画面サイズ1024x768想定）を構築
  - 各サブシステム（5つのマネージャー）のインスタンス生成準備
  - 初期表示要素（背景、基本フレーム）を配置
- **update()実装要件**:
  - 戦闘状態とアニメーション状態を毎フレーム更新
  - パフォーマンス要件: 16ms以内での処理完了を保証

### ステップ2: CombatScene初期化メソッド実装
**ファイル**: `src/class/CombatScene.js`
**詳細指示**:
- **init(dungeonData)メソッド仕様**:
  - 引数検証: dungeonData.id, dungeonData.name, dungeonData.floorsの必須プロパティ存在確認
  - データ構造: currentDungeonプロパティに{id, name, floors[], maxFloors, rewards[]}の形式で保存
  - エラー処理: 無効データ時はDungeonSceneへ自動復帰する仕組み
- **プレイヤーデータ取得要件**:
  - AppStorage.get('saveData').playerFormationからプレイヤー編成データを取得
  - 編成データの整合性チェック（leadMonster存在、companions配列妥当性）
  - デフォルトデータ: データ不整合時のフォールバック編成設定
- **BGM・音響設定**:
  - AudioController.playBGM()でダンジョン専用BGMを再生
  - dungeonData.bgmプロパティ未指定時は'battle01'をデフォルト使用
- **メモリ管理要件**:
  - 前シーンの残存参照を適切にクリア
  - 初期化完了をconsole.logで記録（デバッグ用）

### ステップ3: CombatController基本クラス作成
**ファイル**: `src/class/CombatController.js`
**詳細指示**:
- **クラス設計仕様**:
  - 戦闘フロー全体を制御する中心クラスとして設計
  - プロパティ定義: scene（CombatSceneインスタンス）, currentTurn（'player'|'enemy'の文字列）, energy（0-4の整数値）, maxEnergy（基本4、パッシブスキルで変動可能）, combatPhase（'start'|'player'|'enemy'|'end'）, turnCount（0から開始の整数）
  - 状態管理フラグ: isProcessingTurn（boolean）, isGameEnded（boolean）で重複処理防止
- **constructor実装要件**:
  - scene引数の妥当性検証（nullチェック、CombatSceneインスタンスか確認）
  - Phaser.Events.EventEmitterインスタンス生成で状態変更通知システム構築
  - 全プロパティの初期値設定（energy=4, currentTurn='player', combatPhase='start', turnCount=0）
- **メソッドスタブ要件**:
  - 4つの主要ターン制御メソッドをasync関数として宣言
  - 各メソッドでconsole.logによる状態ログ出力
  - 将来の実装拡張に対応したインターフェース設計
- **リソース管理**:
  - destroy()メソッドでEventEmitterの適切な破棄処理を実装

### ステップ4: エナジーシステム実装
**ファイル**: `src/class/CombatController.js`
**詳細指示**:
- **restoreEnergy()メソッド仕様**:
  - 基本動作: energyプロパティをmaxEnergyの値（基本4）まで回復
  - パッシブスキル連携: scene.playerState.getEnergyBonus()を呼び出しmaxEnergyに加算適用
  - UI連携: this.events.emit('energyChanged', current, max)でUI自動更新通知
  - ログ出力: 回復前後のエナジー値を「Energy restored: 1 → 4/4」形式で出力
- **consumeEnergy(cost)メソッド仕様**:
  - 引数検証: costが正の数値かチェック、不正値時はfalse返却
  - 消費可能性判定: current energy >= cost の条件確認
  - エラー処理: エナジー不足時はwarningログ出力 + UI警告メッセージ表示
  - 成功時処理: エナジー減算 + パッシブスキル「エナジー消費時」トリガー実行 + UI更新通知
- **getCurrentEnergy()メソッド仕様**:
  - 戻り値: {current: number, max: number, percentage: number}の形式
  - percentage計算: (current/max)*100の百分率を小数点第1位まで
- **妥当性チェック機能**:
  - validateEnergyState()メソッド: 範囲外値（負数、上限超過）の自動補正
  - maxEnergyの異常値（1未満、10超過）検出時は4にリセット

### ステップ5: ターン管理システム実装
**ファイル**: `src/class/CombatController.js`
**詳細指示**:
- **startPlayerTurn()メソッド仕様**:
  - 前提条件チェック: isProcessingTurn=falseかつcurrentTurn='enemy'状態で実行可能
  - ターン初期化処理: currentTurn='player', combatPhase='player', isProcessingTurn=trueに設定
  - システム処理順序: (1)restoreEnergy()呼び出し → (2)scene.cardSystem.drawToFullHand()で手札5枚補充 → (3)scene.passiveSkillManager.onTurnStart()でパッシブスキル適用
  - UI状態更新: プレイヤー操作可能状態への切り替え、カード選択UI有効化
  - 完了処理: isProcessingTurn=falseに設定、プレイヤー行動待機状態移行
- **endPlayerTurn()メソッド仕様**:
  - 処理完了確認: 選択中カード解除、使用済みエフェクト終了待機
  - パッシブスキル処理: scene.passiveSkillManager.onTurnEnd()呼び出し
  - ターン遷移準備: currentTurn='enemy'に変更、UI操作無効化
  - 敵ターン開始: 100ms待機後にstartEnemyTurn()を自動呼び出し
- **startEnemyTurn()メソッド仕様**:
  - ターン状態設定: combatPhase='enemy', isProcessingTurn=trueに変更
  - 敵AI実行: scene.enemyManager.processAllEnemyTurns()で全生存敵の行動処理
  - 行動完了監視: 敵アニメーション・エフェクト完了まで待機
  - 勝敗判定: 各敵行動後にcheckWinCondition()で戦闘継続判定
- **endEnemyTurn()メソッド仕様**:
  - ステータス効果処理: 持続時間減少、期限切れ効果の自動解除
  - ターンカウント更新: turnCount++でターン数記録
  - プレイヤーターン移行: 500ms待機後にstartPlayerTurn()呼び出し
  - ログ出力: 「Turn ${turnCount} completed」形式でターン完了記録

### ステップ6: PlayerCombatState基本クラス作成
**ファイル**: `src/class/PlayerCombatState.js`
**詳細指示**:
- **クラス責任範囲**:
  - プレイヤー側の戦闘状態（HP、編成、ステータス効果）を統合管理
  - 主人公+編成モンスターのHP合算システムを実装
  - パッシブスキルとステータス効果の適用・管理機能
- **プロパティ設計仕様**:
  - scene: CombatSceneインスタンス参照
  - totalHP/maxHP: 現在・最大HP（主人公+モンスター合算値）
  - formation: {leadMonster: MonsterData, companions: MonsterData[]}の編成データ
  - activePassives: パッシブスキル効果配列
  - statusEffects: 一時的ステータス効果配列（バフ・デバフ）
- **initialize(saveData)メソッド仕様**:
  - セーブデータ検証: saveData.playerFormationの存在・構造確認
  - 編成データ解析: leadMonsterとcompanions配列の個別データ妥当性チェック
  - HP計算実行: calculateTotalHP()メソッド呼び出しでHP合算値算出
  - パッシブスキル収集: 編成全モンスターのpassiveSkillsプロパティを収集・統合
- **エラー処理要件**:
  - データ不整合時のデフォルト編成設定（主人公のみ、基本ステータス）
  - 初期化失敗時のCombatScene通知とフォールバック処理
- **パフォーマンス要件**:
  - initialize()は200ms以内での処理完了を保証
  - HP計算は複雑な処理を避けシンプルな加算処理で実装

### ステップ7: HP管理システム実装
**ファイル**: `src/class/PlayerCombatState.js`
**詳細指示**:
- **calculateTotalHP()メソッド仕様**:
  - 計算対象: formation.leadMonster.hp + formation.companions全員のhp値の合計
  - パッシブスキル適用: 「HP増加」効果のあるスキルボーナスを加算
  - 計算結果: maxHPとtotalHPの両方に同じ値を設定（戦闘開始時のフルHP状態）
  - エラー処理: モンスターデータ不正時は最小HP値（主人公30）を保証
- **takeDamage(amount)メソッド仕様**:
  - 引数検証: amountが正数かチェック、負数時は0に補正
  - ダメージ軽減計算: パッシブスキル「ダメージ軽減」効果を適用
  - HP減算処理: totalHP = Math.max(0, totalHP - finalDamage)でHP下限0を保証
  - UI連携: ダメージアニメーション表示指示、HPゲージ更新通知
  - 敗北判定: HP=0時にisDefeated()結果に基づく敗北処理トリガー
  - 戻り値: {damageDealt: number, isDefeated: boolean}の実際のダメージと敗北状態
- **heal(amount)メソッド仕様**:
  - 回復量計算: パッシブスキル「回復量増加」効果を適用
  - HP増加処理: totalHP = Math.min(maxHP, totalHP + finalHeal)で上限制御
  - UI表示: 回復エフェクト（緑色）とHP回復値のポップアップ表示
  - 戻り値: 実際の回復量（上限による制限を考慮した値）
- **isDefeated()メソッド仕様**:
  - 判定条件: totalHP <= 0の単純判定
  - 特殊処理: パッシブスキル「不屈」等の敗北回避効果チェック
  - 戻り値: boolean（true=敗北、false=戦闘継続可能）
- **状態保持機能**:
  - HP変更履歴の記録（デバッグ・リプレイ用）
  - 最大・最小HP値の妥当性保持（1以上、9999以下）

### ステップ8: Card基底クラス作成
**ファイル**: `src/class/Card.js`
**詳細指示**:
- **カードシステム設計要件**:
  - 6属性カードゲームの基底クラスとして、全カードタイプに共通する機能を定義
  - src/data/cards.jsのデータ構造との完全互換性を保持
  - 将来のカード拡張（新タイプ、新効果）に対応した柔軟な設計
- **プロパティ仕様**:
  - id（number）: カード固有識別子、src/data/cards.js内のキー値と一致
  - name（string）: 表示用カード名、多言語対応を想定した構造
  - type（'monster'|'artifact'|'brave'）: カードタイプ、効果処理の分岐に使用
  - attribute（'fire'|'water'|'wood'|'light'|'dark'|'neutral'）: 6属性システム
  - cost（0-4）: エナジーコスト、整数値の範囲チェック
  - damage（number）: 基本ダメージ値、0以上の値
  - description（string）: カード効果説明、UI表示用
  - effects（array）: カード効果データ配列、CardEffectManagerで処理
  - rarity（'common'|'uncommon'|'rare'|'legendary'）: レアリティ分類
- **constructor実装要件**:
  - cardData引数の包括的検証（必須プロパティ存在確認）
  - データ型チェックとデフォルト値設定（cost: 1, damage: 0等）
  - エラー時のフォールバック処理（無効カード→デフォルトカード変換）
- **基本メソッド仕様**:
  - getDisplayName(): 表示名取得、レアリティ接頭辞付き（★★★ legendary等）
  - getDescription(): 効果説明取得、パラメータ置換機能付き（{damage}→実値）
  - canPlay(energy): 使用可能判定、cost <= energyの基本判定
  - getEffectSummary(): 効果の簡潔な要約文生成
- **カードタイプ判定機能**:
  - isMonsterCard(), isArtifactCard(), isBraveCard()の判定メソッド
  - 各タイプ固有の処理分岐に使用

### ステップ9: Deck管理クラス作成
**ファイル**: `src/class/Deck.js`
**詳細指示**:
- **デッキシステム設計思想**:
  - 30枚固定デッキによるカードバトルゲームの核となるシステム
  - 主人公デッキ+編成モンスターカードの混合デッキ自動生成
  - 捨て札→デッキ再構築の循環システム実装
- **プロパティ仕様**:
  - cards（Card[]）: 現在のデッキ内カード配列、最大30枚
  - remainingCards（number）: 残りカード数、cards.lengthと同期
  - shuffleCount（number）: シャッフル実行回数、統計・バランス調整用
  - lastShuffleTime（timestamp）: 最終シャッフル時刻、デバッグ用
  - originalCardList（Card[]）: 初期デッキ構成の保存、再構築時に使用
- **constructor(cardList)実装要件**:
  - 引数検証: cardListが30枚の配列か確認、不足時はエラー
  - カード複製: 元データの改変防止のためCardインスタンスを個別生成
  - 初回シャッフル: 構築直後に自動シャッフル実行
  - デバッグ情報: デッキ構成（属性別、コスト別枚数）をコンソール出力
- **shuffle()メソッド詳細仕様**:
  - アルゴリズム: Fisher-Yates shuffle（現代版）で完全ランダム化
  - 実装要件: Math.random()使用、偏りのない均等な確率分布
  - 統計記録: shuffleCount++、lastShuffleTime更新
  - パフォーマンス: O(n)時間計算量、30枚で1ms以内完了
- **drawCard()メソッド仕様**:
  - ドロー処理: cards配列の先頭要素を取得・削除
  - 空デッキ対応: isEmpty()=trueの場合はnull返却
  - 統計更新: remainingCards--で残枚数同期
  - 戻り値: Cardインスタンスまたはnull
- **isEmpty()とデッキ再構築**:
  - 判定条件: cards.length === 0
  - 再構築連携: 空デッキ時のreshuffle()メソッド呼び出し準備
  - Hand.jsとの連携で捨て札からの自動再構築

### ステップ10: Hand管理クラス作成
**ファイル**: `src/class/Hand.js`
**詳細指示**:
- **手札システム設計原則**:
  - 常時5枚手札を維持するカードゲームシステム
  - 生成カード用の専用スロット1枠を追加管理
  - プレイヤー操作（選択・使用・キャンセル）の直感的UI連携
- **コアプロパティ仕様**:
  - cards（Card[]）: 現在の手札、最大5枚制限
  - maxSize（5）: 手札上限枚数、固定値
  - selectedCard（Card|null）: 現在選択中のカード
  - playableCards（Card[]）: 現在のエナジーで使用可能なカードリスト
  - generatedCardSlot（Card|null）: パッシブスキル・カード効果で生成された特別カード
- **addCard(card)メソッド詳細要件**:
  - 上限チェック: cards.length >= maxSizeの場合は追加拒否、false返却
  - 重複チェック: 同一cardインスタンスの重複追加防止
  - 手札配置: cards配列末尾への追加、UI更新通知
  - 成功処理: プレイ可能カードリスト更新、戻り値true
- **removeCard(card)メソッド仕様**:
  - 検索処理: cards配列から指定cardのインデックス検索
  - 削除実行: Array.splice()で該当要素を配列から除去
  - 選択解除: removedCard === selectedCardの場合、selectedCard=null
  - UI同期: 手札UI再配置、アニメーション指示
- **drawToFullHand(deck)メソッド仕様**:
  - 補充計算: maxSize - cards.lengthで不足枚数算出
  - ドロー実行: 不足分だけdeck.drawCard()を繰り返し実行
  - デッキ枯渇対応: deck.isEmpty()時の捨て札シャッフル連携
  - 完了確認: 手札が5枚またはデッキが完全に空になるまで継続
- **getPlayableCards(energy)メソッド仕様**:
  - 使用可能判定: 各カードのcanPlay(energy)でフィルタリング
  - 特殊カード考慮: generatedCardSlotのカードも判定対象に含める
  - 結果キャッシュ: 同一エナジー値での重複計算を回避
  - 戻り値: 使用可能Card配列、UI表示用
- **UI連携機能要件**:
  - カード選択UI: クリック・タッチでの選択状態切り替え
  - 使用可能表示: エナジー不足カードのグレーアウト
  - ホバー効果: カード詳細情報のツールチップ表示

### ステップ11: 基本UI実装
**ファイル**: `src/class/CombatScene.js`
**詳細指示**:
- **UIレイアウト設計仕様（1024x768解像度基準）**:
  - 画面上部（0-100px）: ダンジョン情報・ターン表示エリア
  - 画面中央（100-500px）: 敵表示・エフェクト再生エリア
  - 画面下部（500-768px）: プレイヤーUI（HP・エナジー・手札）エリア
- **HPゲージ実装仕様**:
  - 配置位置: 画面下部左側（x:50, y:520, width:300, height:40）
  - 表示内容: 「現在HP / 最大HP」テキスト + プログレスバー
  - カラー変化: HP率70%以上=緑(#00FF00), 40-70%=黄(#FFFF00), 40%未満=赤(#FF0000)
  - アニメーション: HP変化時の滑らかなバー増減、ダメージ時の点滅効果
  - フォント: Arial 18px bold、白色テキストに黒色アウトライン
- **エナジーゲージ実装仕様**:
  - 配置位置: HPゲージ下（x:50, y:580, width:200, height:30）
  - 表示形式: 4つのエナジーオーブを横並び配置
  - 使用可能状態: 青色発光オーブ（#0080FF）
  - 使用済み状態: 暗灰色オーブ（#404040）
  - アニメーション: エナジー回復時の順次発光、消費時のフェードアウト
- **手札エリア実装仕様**:
  - 配置位置: 画面下部中央（x:200, y:620, width:600, height:120）
  - レイアウト: 5枚を等間隔（120px間隔）で水平配置
  - カードサイズ: 80x100px、選択時は90x110pxに拡大
  - 選択表示: 選択カードの上部移動（+20px）と発光エフェクト
  - プレイ不可表示: エナジー不足カードの50%透明度表示
- **敵情報表示エリア仕様**:
  - 配置位置: 画面上部右側（x:700, y:20, width:300, height:400）
  - 表示内容: 敵名、現在HP、状態異常アイコン
  - 複数敵対応: 最大3体まで縦並び表示（120px間隔）
  - HP表示: 敵ごとのプログレスバー（幅200px、高さ20px）
- **共通UI要件**:
  - レスポンシブ対応: 画面サイズ800x600-1920x1080での適切な表示
  - アクセシビリティ: 色覚多様性対応、十分なコントラスト比
  - パフォーマンス: UI更新は毎フレームではなくイベント駆動で実装

### ステップ12: 基本勝敗判定実装
**ファイル**: `src/class/CombatController.js`
**詳細指示**:
- **勝敗判定システム設計**:
  - 毎ターン終了時とカード効果処理後の2つのタイミングで勝敗判定を実行
  - 特殊勝利条件（制限ターン、特定条件達成）にも対応した拡張可能設計
  - 判定結果に基づく自動的な戦闘終了・結果画面遷移システム
- **checkWinCondition()メソッド詳細仕様**:
  - **敵全滅判定**:
    - scene.enemyManager.getAliveEnemies().lengthで生存敵数取得
    - 生存敵数 === 0の場合、即座に'victory'を返却
    - ボス敵特別処理: isBoss=trueの敵が含まれる場合の特別勝利演出フラグ設定
  - **プレイヤー敗北判定**:
    - scene.playerState.isDefeated()でHP状態確認
    - true（HP≤0）の場合、'defeat'を返却
    - 復活スキル・アイテム効果による敗北回避の事前チェック
  - **特殊勝敗条件**:
    - ターン数制限: maxTurns設定時のターン数超過による敗北
    - 時間制限: 制限時間設定時のタイムオーバー敗北
    - 条件達成: 特殊ミッション完了による即座勝利
  - **戦闘継続判定**:
    - 上記すべての条件に該当しない場合'continue'返却
    - デバッグログ: 判定理由と現在状況をconsole.logで出力
- **勝敗判定呼び出しタイミング**:
  - endPlayerTurn()メソッド内: プレイヤーターン終了時点での判定
  - endEnemyTurn()メソッド内: 敵ターン終了時点での判定
  - CardEffectManager.executeCard()後: カード効果による即座の勝敗変化対応
  - 特殊イベント発生時: ボス特殊攻撃、環境効果等による勝敗変化
- **勝敗確定後の処理要件**:
  - 判定結果='victory'時: 勝利演出開始、経験値・報酬計算、次フロア/結果画面遷移
  - 判定結果='defeat'時: 敗北演出開始、ゲームオーバー処理、リトライ・タイトル選択画面表示
  - isGameEnded=trueフラグ設定で追加の操作・処理を無効化
  - AudioController.stopBGM()で戦闘BGM停止、結果画面用BGMに切り替え

### ステップ13: カードデータ読み込み実装
**ファイル**: `src/class/Card.js`
**詳細指示**:
- **データ読み込みシステム設計**:
  - src/data/cards.jsとの完全互換性を保持したデータアクセス層
  - カードID→インスタンス生成の高速化（キャッシュ機構）
  - 存在しないカードIDへの堅牢なエラー処理
- **loadCardData(cardId)静的メソッド仕様**:
  - **データ取得処理**:
    ```
    import { cardData } from '../data/cards.js';
    const rawData = cardData.find(card => card.id === cardId);
    ```
  - **エラー処理**: cardId未存在時はnull返却、警告ログ出力
  - **データ検証**: 必須プロパティ（id, name, type, cost）の存在確認
  - **互換性チェック**: データ構造バージョンの確認、古い形式への対応
- **createCard(cardId)静的メソッド仕様**:
  - **生成フロー**: loadCardData(cardId) → データ検証 → new Card(cardData)
  - **デフォルト処理**: 無効cardIdの場合、デフォルトカード（ID:1,基本攻撃）を生成
  - **インスタンス管理**: 同一IDでも個別インスタンス生成（参照共有回避）
  - **パフォーマンス**: 頻繁な生成に対応、1000回生成で50ms以内
- **データ整合性チェック仕様**:
  - **必須プロパティチェック**:
    - id（number, 1以上）
    - name（string, 1文字以上）
    - type（'monster'|'artifact'|'brave'の列挙値）
    - cost（number, 0-4の範囲）
  - **オプションプロパティデフォルト値**:
    - damage: 0
    - description: '効果なし'
    - effects: []（空配列）
    - rarity: 'common'
    - attribute: 'neutral'
- **キャッシュシステム実装**:
  - 読み込み済みカードデータの静的キャッシュ
  - メモリ使用量制限（最大1000件まで保持）
  - ゲーム開始時の全カードデータプリロード
- **デバッグ・開発支援機能**:
  - 存在しないカードID一覧の出力
  - カードデータ不整合レポート生成
  - 開発モードでのカードデータホットリロード対応

### ステップ14: 手札選択UI実装
**ファイル**: `src/class/Hand.js`
**詳細指示**:
- **UI設計基本方針**:
  - 直感的操作: 1タッチ選択→2タッチ使用の分かりやすい操作体系
  - 視認性重視: カード情報、使用可否の明確な視覚表現
  - レスポンシブ対応: デスクトップ・タブレット・スマートフォンでの最適表示
- **setupUI(scene)メソッド詳細仕様**:
  - **Phaser.jsオブジェクト生成**:
    - 各カード用のPhaser.GameObjectsグループ作成
    - カードスプライト、枠、テキストオブジェクトをグループに追加
    - 手札全体用のコンテナ（Phaser.GameObjects.Container）作成
  - **レイアウト計算**:
    - 画面幅に応じた最適なカード間隔自動調整
    - 5枚カード + 生成カードスロットの配置計算
    - 画面サイズ変更時のリアルタイムレイアウト更新
- **カード選択処理詳細仕様**:
  - **入力イベント処理**:
    - カードオブジェクトにsetInteractive()でクリック・タッチ検出
    - 'pointerdown'イベントでカード選択処理実行
    - 選択無効カード（エナジー不足）の操作ブロック
  - **選択状態ビジュアル変化**:
    - 選択カード: 縦方向+20px移動、黄色発光エフェクト
    - 未選択カード: 元位置、通常表示
    - 選択変更時: 300msかけての滑らかなアニメーション遷移
- **プレイ可能カードハイライト仕様**:
  - **使用可能カード表示**:
    - 通常透明度: alpha = 1.0
    - カードコストテキストの青色強調表示
    - ホバー時: 軽微なスケールアップ（scale: 1.05）
  - **使用不可カード表示**:
    - グレーアウト: alpha = 0.5
    - コストテキストの赤色警告表示
    - ホバー時: カーソル変化（not-allowed）
- **updateUI()メソッド仕様**:
  - **手札変化対応**:
    - カード追加・削除時の配置再計算
    - アニメーション: 新カードのフェードイン、除去カードのフェードアウト
    - 位置調整: 残カードの等間隔再配置（500ms遷移時間）
  - **エナジー変化対応**:
    - 現在エナジーに基づく使用可否状態更新
    - getPlayableCards()結果に基づくハイライト更新
- **詳細表示・ツールチップ仕様**:
  - **選択カード拡大表示**:
    - 拡大率: 1.3倍（104x130px → 135x169px）
    - 詳細情報表示: カード名、コスト、ダメージ、効果説明
    - フォント: 拡大時により大きく読みやすいフォントサイズ
  - **ツールチップ表示**:
    - ホバー500ms後に詳細情報ポップアップ表示
    - 表示内容: 効果説明、属性相性、使用条件等
    - 位置調整: 画面端での表示位置自動調整

### ステップ15: カード使用フロー実装
**ファイル**: `src/class/CombatScene.js`
**詳細指示**:
- **カード使用システム設計思想**:
  - プレイヤー操作→システム処理→視覚フィードバックの明確な流れ
  - エラー状態での適切なフォールバック処理
  - 将来のカード効果拡張に対応した柔軟なアーキテクチャ
- **playCard(card, target)メソッド詳細フロー**:
  - **Phase 1: 前提条件検証**:
    - 引数妥当性チェック: card（Cardインスタンス）、target（敵オブジェクトまたはnull）
    - ゲーム状態確認: isProcessingTurn=false、currentTurn='player'、isGameEnded=false
    - 手札存在確認: cardSystem.hand.cards配列内にcard存在チェック
  - **Phase 2: エナジーコスト処理**:
    - コスト確認: combatController.consumeEnergy(card.cost)実行
    - 失敗処理: false返却時はエラーメッセージ表示、処理中断
    - 成功処理: エナジー減算完了、UI自動更新
  - **Phase 3: カード効果適用準備**:
    - 手札除去: cardSystem.hand.removeCard(card)で手札から削除
    - 捨て札移動: 使用済みカードを捨て札パイルに追加
    - アニメーション開始: カード使用のビジュアルエフェクト表示
- **基本ダメージ処理実装（Phase1用簡易版）**:
  - **ダメージ計算**:
    - 基本値: card.damageプロパティから取得
    - 簡易計算: 属性相性・バフは後のPhaseで実装、固定値使用
    - 最小保証: ダメージ1以上を保証（0ダメージ回避）
  - **ダメージ適用**:
    - 対象確認: targetが有効な敵オブジェクトかチェック
    - HP減算: target.takeDamage(damageAmount)呼び出し
    - 撃破判定: 敵HP≤0時の撃破処理実行
- **UI更新処理詳細仕様**:
  - **即座更新要素**:
    - エナジーゲージ: consumeEnergy()による自動更新
    - 手札UI: removeCard()による自動更新
  - **遅延更新要素**:
    - HPゲージ: ダメージアニメーション完了後
    - 戦況表示: カード効果完全適用後
- **エラーハンドリング要件**:
  - エナジー不足: 「エナジーが足りません」メッセージ表示
  - 無効ターゲット: 「対象を選択してください」メッセージ表示
  - システムエラー: console.error出力、処理継続
- **パフォーマンス要件**:
  - カード使用処理: 100ms以内での基本処理完了
  - アニメーション除く処理: 16ms以内（1フレーム内）完了

### ステップ16: エナジー消費統合処理
**ファイル**: `src/class/CombatScene.js`
**詳細指示**:
- **エナジー統合管理システム**:
  - 全カード使用、特殊能力使用時の一元的エナジー管理
  - エナジー消費履歴の記録（アンドゥ機能、統計用）
  - パッシブスキル「エナジー効率」等の効果自動適用
- **playCard()内エナジー処理統合**:
  - **消費前チェック**:
    ```
    const energyRequired = this.calculateActualCost(card);
    if (!this.combatController.consumeEnergy(energyRequired)) {
        return this.handleEnergyInsufficient(card);
    }
    ```
  - **実コスト計算**: パッシブスキル「コスト軽減」効果の適用
  - **消費実行**: エナジー減算 + 履歴記録 + UI通知
- **エラーハンドリング詳細仕様**:
  - **エナジー不足時処理**:
    - ユーザー通知: 「エナジーが{required-current}不足しています」
    - 視覚効果: エナジーゲージの赤色点滅（500ms）
    - 音響効果: エラー効果音再生
    - 操作ブロック: カード選択状態維持、再選択可能
  - **システム復旧処理**:
    - 処理中フラグリセット
    - UI状態の正常化
    - 次の操作受付再開
- **エナジーUI更新システム**:
  - **リアルタイム表示**:
    - 現在エナジー: 使用可能オーブの青色表示
    - 使用済みエナジー: 暗色オーブ表示
    - 消費予定エナジー: 選択カードコストのプレビュー表示（薄い赤色）
  - **次ターン予告表示**:
    - 回復予定エナジー: 「次ターン +4 エナジー」テキスト表示
    - パッシブボーナス: エナジー増加効果の事前表示
- **エナジー消費アニメーション詳細**:
  - **消費アニメーション**:
    - 対象オーブ: 使用するエナジー分のオーブが対象
    - エフェクト: 青→黄→灰色の段階的フェード（各100ms）
    - パーティクル: オーブから使用カードへの光の粒子移動
  - **UI同期アニメーション**:
    - エナジー数値テキストの更新アニメーション
    - 使用可能カード判定の即座更新（ハイライト変更）
- **パフォーマンス最適化**:
  - エナジー計算: キャッシュ機構で重複計算回避
  - アニメーション: GPU加速による滑らかなエフェクト
  - UI更新: 差分更新のみ実行、全体再描画回避

### ステップ17: Phase1完了テスト実施 - カード操作確認
**ファイル**: `test/Phase1CardOperationTest.js`（新規作成）
**詳細指示**:
- **テスト環境構築要件**:
  - CombatSceneを独立してテスト可能な環境構築
  - モックデータ: 簡易ダンジョン、基本カード5枚、テスト用モンスター
  - 自動テスト + 手動テスト両方に対応した仕組み
- **カード選択テストケース**:
  - **正常系テスト**:
    - 手札5枚すべてがクリック可能であることを確認
    - 選択時の視覚変化（移動、発光）が正しく表示されることを確認
    - 選択カードの詳細情報表示が適切に機能することを確認
  - **異常系テスト**:
    - エナジー不足カードがグレーアウト表示されることを確認
    - グレーアウトカードの選択操作が無効化されることを確認
    - 存在しない手札位置のクリックで例外が発生しないことを確認
- **カード使用テストケース**:
  - **基本使用フロー**:
    - 選択→使用の2段階操作が正常に機能することを確認
    - 使用後のカード除去（手札5枚→4枚）を確認
    - ダメージ処理が敵HPに正しく反映されることを確認
  - **エラー処理**:
    - 無効ターゲット時のエラーメッセージ表示確認
    - エラー後の操作継続可能性確認
- **エナジー消費テストケース**:
  - **段階的消費テスト**:
    - 初期状態: エナジー4/4の表示確認
    - コスト1カード使用: エナジー3/4への変化確認
    - コスト2カード使用: エナジー1/4への変化確認
    - コスト2カード使用失敗: エナジー不足エラーの確認
  - **UI連動テスト**:
    - エナジーオーブの視覚的変化確認
    - 使用可能カードハイライトの動的変更確認
- **ターン終了・エナジー回復テスト**:
  - ターン終了ボタンまたは自動ターン終了でエナジー4/4への回復確認
  - 回復アニメーションの正常表示確認
  - 手札補充（5枚未満→5枚）の正常動作確認
- **テスト実行方法**:
  - 自動テスト: `yarn test:phase1-cards`コマンド実行
  - 手動テスト: ブラウザでテストページアクセス、チェックリスト形式確認
  - 結果記録: 各テスト項目の合否をログファイルに出力

### ステップ18: Phase1完了テスト実施 - 戦闘フロー確認
**ファイル**: `test/Phase1BattleFlowTest.js`（新規作成）
**詳細指示**:
- **統合戦闘テスト環境**:
  - 完全な戦闘シーケンスをシミュレート可能なテスト環境
  - テスト用ダンジョン: 1フロア、敵1体（HP30）、プレイヤーHP100
  - 定型カードデッキ: 攻撃カード（ダメージ10）x3、回復カード（回復15）x2
- **ダメージ処理テストケース**:
  - **攻撃カード使用テスト**:
    - 攻撃カード使用→敵HP減少（30→20）の正確性確認
    - ダメージエフェクト表示の確認
    - ダメージ数値ポップアップの表示確認
  - **複数回攻撃テスト**:
    - 3回攻撃実行→敵HP変化（30→20→10→0）の追跡
    - 各攻撃間のアニメーション完了待機確認
- **HP管理システムテスト**:
  - **HP減算処理**:
    - プレイヤーがダメージを受けた際のHP減少確認
    - HPゲージの色変化確認（緑→黄→赤）
    - HP値表示（数値とバー）の同期確認
  - **HP回復処理**:
    - 回復カード使用→プレイヤーHP増加の確認
    - HP上限（maxHP）での回復量制限確認
    - 回復エフェクト（緑色）の表示確認
- **勝敗判定テストケース**:
  - **勝利条件テスト**:
    - 敵HP0到達→勝利判定→勝利画面遷移の確認
    - 勝利BGM変更、勝利エフェクト表示の確認
    - 戦闘操作無効化（勝利後の誤操作防止）確認
  - **敗北条件テスト**:
    - プレイヤーHP0到達→敗北判定→敗北画面遷移の確認
    - 敗北BGM変更、敗北エフェクト表示の確認
    - リトライ・タイトル選択UI表示確認
- **ターン制システムテスト**:
  - **ターン交代フロー**:
    - プレイヤーターン→カード使用→敵ターン→敵攻撃→プレイヤーターンの循環確認
    - ターン表示UI（「プレイヤーのターン」「敵のターン」）の正確な更新
    - ターン数カウント（Turn 1, 2, 3...）の正常増加確認
  - **ターン制御システム**:
    - ターン処理中の重複操作防止確認
    - 各ターンでのエナジー自動回復確認
    - 手札自動補充（5枚未満時）確認
- **UI統合更新テスト**:
  - **リアルタイムUI更新**:
    - カード使用→エナジー・手札・敵HP・プレイヤーHPの即座更新確認
    - アニメーション再生中のUI状態保持確認
    - UI更新漏れ（古い値表示）の確認
  - **UI同期テスト**:
    - 内部データとUI表示値の完全一致確認
    - 画面リサイズ時のUI配置維持確認
- **総合品質テスト**:
  - **連続戦闘テスト**: 5回連続で完全な戦闘を実行、メモリリーク・エラー確認
  - **エッジケーステスト**: HP1での攻撃、エナジー0でのターン終了等
  - **パフォーマンステスト**: 各操作の応答時間測定（目標：100ms以内）

---

## Phase 2: 戦闘ロジック拡張 (ステップ19-48)

**目標**: 完全な戦闘システムの実現

### ステップ19: CardEffectManager基本クラス作成
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- CardEffectManagerクラスを作成
- プロパティ: scene, effectQueue(CardEffect配列), activeEffects(OngoingEffect配列)
- constructor(scene)でCombatSceneインスタンスを受け取り
- executeCard(card, target)メソッドスタブ: カード効果実行の基本フロー
- processEffect(effect, target)メソッドスタブ: 個別効果処理

### ステップ20: ダメージ効果処理実装
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- applyDamage(amount, target)メソッドを実装
- 基本ダメージ値の取得・計算
- ターゲットが敵の場合: EnemyManager経由でダメージ適用
- ターゲットがプレイヤーの場合: PlayerCombatState.takeDamage()呼び出し
- ダメージエフェクトアニメーション: 既存のBattleEffect.jsを活用
- ダメージ数値表示: ポップアップテキストでダメージ値表示

### ステップ21: 回復効果処理実装
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- applyHealing(amount, target)メソッドを実装
- 基本回復量の取得・計算
- 回復対象の確認: プレイヤーのみ回復可能
- PlayerCombatState.heal(amount)呼び出し
- 回復エフェクトアニメーション: 緑色の回復エフェクト表示
- 回復値表示: ポップアップテキストで回復値表示（緑色）

### ステップ22: カード生成効果処理実装
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- generateCard(cardId)メソッドを実装
- 指定IDから新しいCardインスタンスを生成
- Hand.generatedCardSlotに配置（手札枠とは別の1枠）
- 生成カードの一時的な使用可能状態設定
- 生成アニメーション: カード出現エフェクト
- 生成カードUI表示: 手札エリア横の専用スロット表示

### ステップ23: EnemyManager基本クラス作成
**ファイル**: `src/class/EnemyManager.js`
**指示**:
- EnemyManagerクラスを作成
- プロパティ: scene, enemies(敵ユニット配列), currentEnemyIndex
- constructor(scene)でCombatSceneインスタンスを受け取り
- spawnEnemies(enemyDataList)メソッド: 敵リストからインスタンス生成
- getAliveEnemies()メソッド: 生存敵リストを取得
- selectRandomTarget()メソッド: ランダムターゲット選択

### ステップ24: 敵データ読み込み実装
**ファイル**: `src/class/EnemyManager.js`
**指示**:
- 既存の`src/data/battlers.js`から敵データを読み込む処理
- loadEnemyData(enemyKey)静的メソッド: キーから敵データ取得
- createEnemy(enemyKey, level)静的メソッド: 敵インスタンス生成
- 敵ステータス計算: レベルに応じたHP・攻撃力調整
- 敵スプライト配置: Phaser.jsオブジェクトとして敵表示

### ステップ25: 敵AI基本実装
**ファイル**: `src/class/EnemyManager.js`
**指示**:
- selectEnemyAction(enemy)メソッド: 敵行動選択AI
- 基本攻撃行動: プレイヤーへの単体攻撃
- 行動優先度システム: HP残量に応じた行動変化
- executeEnemyAction(enemy, action)メソッド: 選択行動の実行
- アニメーション処理: 攻撃モーション、エフェクト表示

### ステップ26: 複数敵管理実装
**ファイル**: `src/class/EnemyManager.js`
**指示**:
- processAllEnemyTurns()メソッド: 全生存敵の行動処理
- 敵行動順序管理: 配列順序での順次実行
- ターゲット選択システム: プレイヤー（単一ターゲット）への攻撃
- 敵撃破処理: HP0になった敵の除去、UI更新
- 敵数表示更新: 残存敵数のリアルタイム表示

### ステップ27: ドロップ判定機能実装
**ファイル**: `src/class/EnemyManager.js`
**指示**:
- checkDrops(defeatedEnemy)メソッド: 撃破時ドロップ判定
- src/data/battlers.jsのdropTableデータ参照
- 確率計算: Math.random()を用いたドロップ抽選
- アイテムドロップ: 取得アイテムリスト作成
- モンスター獲得判定: 未所持モンスターの獲得チェック

### ステップ28: 属性相性システム実装
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- calculateAttributeBonus(attackAttribute, targetAttribute)メソッド実装
- 6属性相性テーブル定義: 火→木、水→火、木→水、光⇔闇、無色は等倍
- 有利属性: 1.5倍ダメージボーナス
- 不利属性: 0.7倍ダメージペナルティ
- 同属性・無色: 1.0倍（等倍）
- UI表示: ダメージ表示時の色変化（有利=赤、不利=青）

### ステップ29: ターゲット選択システム実装
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- validateTarget(card, target)メソッド: カードタイプ別ターゲット検証
- 攻撃カード: 敵ターゲット必須、生存敵のみ有効
- 回復カード: 自分（プレイヤー）ターゲット固定
- 全体効果カード: ターゲット不要
- selectTarget(card)メソッド: UI上でのターゲット選択処理
- ターゲット選択UI: 敵クリックでの選択、キャンセル機能

### ステップ30: StatusEffectManager基本クラス作成
**ファイル**: `src/class/StatusEffectManager.js`  
**指示**:
- StatusEffectManagerクラスを作成
- プロパティ: scene, playerEffects(ステータス効果配列), enemyEffects
- constructor(scene)でCombatSceneインスタンスを受け取り
- applyEffect(target, effect)メソッド: ステータス効果適用
- removeEffect(target, effectId)メソッド: ステータス効果除去

### ステップ31: ステータス効果持続時間管理
**ファイル**: `src/class/StatusEffectManager.js`
**指示**:
- processEffectDuration()メソッド: ターン経過による持続時間減算
- 効果期限切れ処理: duration=0になった効果の自動除去
- スタック処理: 同種効果の重複適用ルール実装
- stackable=trueの効果: 効果値加算、stackable=falseの効果: 持続時間更新
- 効果一覧管理: アクティブな効果の配列管理

### ステップ32: ターン開始・終了時自動処理
**ファイル**: `src/class/StatusEffectManager.js`
**指示**:
- onTurnStart()メソッド: ターン開始時の効果処理
- onTurnEnd()メソッド: ターン終了時の効果処理  
- 継続ダメージ効果: 毒ダメージ等の自動適用
- 継続回復効果: リジェネレーション等の自動適用
- CombatController.startPlayerTurn()、endPlayerTurn()からの呼び出し連携

### ステップ33: ステータス効果UI実装
**ファイル**: `src/class/StatusEffectManager.js`
**指示**:
- createEffectIcons()メソッド: 効果アイコンUI作成
- プレイヤー効果表示: HPゲージ下にアイコン表示
- 敵効果表示: 各敵の横にアイコン表示  
- アイコンホバー: 効果詳細のツールチップ表示
- updateEffectUI()メソッド: 効果変化時のUI更新、アニメーション

### ステップ34: PassiveSkillManager基本クラス作成
**ファイル**: `src/class/PassiveSkillManager.js`
**指示**:
- PassiveSkillManagerクラスを作成
- プロパティ: scene, activeSkills(パッシブスキル配列), triggerListeners
- constructor(scene)でCombatSceneインスタンスを受け取り
- loadSkillsFromFormation(formation)メソッド: 編成からパッシブスキル収集
- registerSkill(skill)メソッド: パッシブスキル登録

### ステップ35: パッシブスキルデータ読み込み
**ファイル**: `src/class/PassiveSkillManager.js`
**指示**:
- 既存の`src/data/passiveSkills.js`からスキルデータを読み込む処理
- loadSkillData(skillId)静的メソッド: IDからスキルデータ取得
- スキル効果タイプ分類: 'always', 'turn_start', 'turn_end', 'card_play', 'damage_taken'
- スキル重複チェック: 同一スキルの重複適用防止
- モンスター編成からのスキル収集: 編成モンスター全員のパッシブスキル取得

### ステップ36: 常時発動スキル実装
**ファイル**: `src/class/PassiveSkillManager.js`
**指示**:  
- applyAlwaysActiveSkills()メソッド: trigger='always'のスキル適用
- ステータスボーナス効果: HP増加、ダメージ増加等の恒常効果
- エナジーボーナス効果: 最大エナジー+1等の恒常効果
- PlayerCombatState初期化時の呼び出し
- 効果適用確認: 各スキル効果の適用状態をログ出力

### ステップ37: トリガーベーススキル実装
**ファイル**: `src/class/PassiveSkillManager.js`
**指示**:
- onTurnStart()メソッド: 'turn_start'トリガースキルの処理
- onTurnEnd()メソッド: 'turn_end'トリガースキルの処理
- onCardPlayed(card)メソッド: 'card_play'トリガースキルの処理
- onDamageTaken(damage)メソッド: 'damage_taken'トリガースキルの処理
- 各CombatControllerイベントポイントからの呼び出し連携

### ステップ38: パッシブスキルUI表示
**ファイル**: `src/class/PassiveSkillManager.js`
**指示**:
- createSkillUI()メソッド: アクティブスキル一覧のUI表示
- スキルアイコン表示: 画面上部または側面にスキルアイコン配置
- スキル効果ツールチップ: ホバー時のスキル詳細表示
- スキル発動エフェクト: トリガー時の視覚効果
- updateSkillUI()メソッド: スキル状態変化時のUI更新

### ステップ39: カードサブクラス実装
**ファイル**: `src/class/Card.js`
**指示**:
- MonsterCardクラス: type='monster'の専用処理、召喚効果等
- ArtifactCardクラス: type='artifact'の専用処理、装備効果等
- BraveCardクラス: type='brave'の専用処理、一時的強化効果等
- 各サブクラスのplay()メソッド: タイプ固有の効果処理
- サブクラス判定: カードタイプに応じた適切なインスタンス生成

### ステップ40: バフ・デバフ統合処理
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- applyBuff(target, buffType, value, duration)メソッド: バフ効果適用
- applyDebuff(target, debuffType, value, duration)メソッド: デバフ効果適用  
- StatusEffectManagerとの連携: 効果登録・管理の委譲
- バフ・デバフ効果の即座反映: ステータス修正値の適用
- 効果適用アニメーション: バフ（青）・デバフ（赤）の視覚効果

### ステップ41: エフェクトアニメーション連携
**ファイル**: `src/class/CombatScene.js`
**指示**:
- 既存の`src/class/BattleEffect.js`を活用したエフェクト表示連携
- ダメージエフェクト: BattleEffect.hit(), slash(), crash()等の呼び出し
- 回復エフェクト: カスタム緑色エフェクトの実装
- カード使用エフェクト: カード属性に応じたエフェクト選択
- エフェクト再生管理: 複数エフェクトの順次再生、アニメーション完了待機

### ステップ42: カードダメージ値調整
**ファイル**: `src/data/cards.js`
**指示**:
- 基本攻撃カードのダメージ値調整・バランステスト
- コスト1カード: 8-12ダメージ範囲での設定
- コスト2カード: 15-20ダメージ範囲での設定
- コスト3カード: 25-30ダメージ範囲での設定
- コスト4カード: 35-40ダメージ範囲での設定
- 実戦テストによる微調整実施

### ステップ43: エナジーコスト最適化
**ファイル**: `src/data/cards.js`
**指示**:
- カード効果に応じた適切なエナジーコスト設定
- 単体攻撃: コスト1-2, 全体攻撃: コスト3-4
- 回復カード: コスト1-2, 強力回復: コスト3
- バフカード: コスト1-3, デバフカード: コスト2-3
- カード生成: コスト2-4
- プレイテストによるコストバランス調整

### ステップ44: 敵ステータス調整
**ファイル**: `src/data/battlers.js`
**指示**:
- 敵HPの適切な設定: 雑魚敵20-40, 中ボス60-100, ボス120-200
- 敵攻撃力調整: プレイヤーHP合算値に対する適切なダメージバランス
- 敵行動頻度調整: ターン毎の確実な行動実行
- レベルスケーリング: ダンジョン進行度に応じた敵強化
- バランステスト: 各ダンジョンでの難易度確認

### ステップ45: 属性相性バランス調整
**ファイル**: `src/class/CardEffectManager.js`
**指示**:
- 属性相性倍率の微調整: 有利1.5倍→1.3倍, 不利0.7倍→0.8倍等
- 属性バランステスト: 各属性の使用頻度・有効性確認
- 無色属性の調整: 汎用性と特色のバランス
- 相性表示の改善: より明確な視覚的フィードバック
- 属性戦略の深化: 属性選択の戦術的意味向上

### ステップ46: Phase2完了テスト - 全カード効果確認
**ファイル**: 新規テストファイルまたはCombatScene.js内のデバッグ機能
**指示**:
- 全てのカード効果（ダメージ・回復・カード生成・バフ・デバフ）が正常動作することを確認
- 各効果のアニメーション・エフェクト表示確認
- 効果値計算の正確性確認（属性相性、ステータス修正等）
- エフェクト重複・組み合わせ時の動作確認
- UI更新の正確性確認（HP、手札、ステータス効果等）

### ステップ47: Phase2完了テスト - 敵AI・パッシブスキル確認
**ファイル**: 新規テストファイルまたはCombatScene.js内のデバッグ機能  
**指示**:
- 敵AIが適切に行動選択・実行することを確認
- 複数敵での行動順序・ターゲット選択確認
- パッシブスキルが正常発動することを確認（常時・トリガー別）
- ステータス効果の適用・持続・解除確認
- 属性相性システムの正確な動作確認

### ステップ48: Phase2完了テスト - 戦闘バランス確認
**ファイル**: 新規テストファイルまたはCombatScene.js内のデバッグ機能
**指示**:  
- 戦闘時間の適切さ確認（1戦闘3-5分程度）
- 難易度カーブの適切さ確認（段階的難易度上昇）
- カード・パッシブスキル・属性の戦略的有効性確認
- プレイヤー選択の多様性・意味のある選択肢確認
- ゲームバランスの総合的評価・調整