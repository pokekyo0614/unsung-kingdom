import config from '../data/config'
import cards from '../data/cards'
import monsters, { getMonsterCardPack } from '../data/monsters'
import storage from '../data/storage'

export default class CardManager {
  constructor (scene) {
    this.scene = scene
    this.cardSlots = []
    this.playerDeck = []
    this.hand = []
    this.discardPile = []
    
    // 強化モード用プロパティ
    this.enhancementMode = false
    this.enhanceAmount = 0
    this.enhanceCallback = null
    this.cardSlots = []
    this.discardModal = null
    this.areaOfEffectMode = false // 全体攻撃フラグ
  }

  // デッキをシャッフルするメソッド（Fisher-Yates shuffle）
  shuffleDeck (deck) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]]
    }
  }

  // 捨て札からデッキを再生成する
  reshuffleDeckFromDiscard () {
    if (this.discardPile.length === 0) {
      console.log('Warning: Both deck and discard pile are empty!')
      return false
    }
    
    console.log(`Reshuffling deck: Moving ${this.discardPile.length} cards from discard to deck`)
    
    // 捨て札の全カードをデッキに移動
    this.playerDeck.push(...this.discardPile)
    
    // デッキをシャッフル
    this.shuffleDeck(this.playerDeck)
    
    // 捨て札パイルをクリア
    this.discardPile = []
    
    // UI表示を更新
    this.updateDeckAndDiscardDisplay()
    
    return true
  }
  
  // デッキと捨て札の表示を更新
  updateDeckAndDiscardDisplay () {
    if (this.scene.deckCountText) {
      this.scene.deckCountText.setText(this.playerDeck.length.toString())
    }
    if (this.scene.discardCountText) {
      this.scene.discardCountText.setText(this.discardPile.length.toString())
    }
  }

  // 混合デッキを作成
  createMixedDeck (party, playerDeck) {
    // playerDeckがカードID配列の場合はオブジェクト配列に変換
    const playerCards = playerDeck.map(item => {
      const card = typeof item === 'number' ? cards.find(card => card.id === item) : item
      if (card) {
        // プレイヤーカードには所有者IDなしを設定
        return Object.assign({}, card, { ownerId: null })
      }
      return null
    }).filter(Boolean)
    
    // パーティの全モンスターのカードパックを集める
    const allCards = playerCards.slice()
    
    console.log('Initial playerDeck length:', playerDeck.length)
    console.log('Selected monster IDs from storage:', storage.state.selectedMonsters)
    
    // MonsterFormationで選択されたモンスターのIDからカードパックを取得
    if (storage.state.selectedMonsters) {
      storage.state.selectedMonsters.forEach(monsterId => {
        // 所有しているモンスター（レベル付き）を取得
        const ownedMonster = storage.state.monsters.find(m => m.monster_id === monsterId)
        const monster = monsters.find(m => m.id === monsterId)
        if (monster && ownedMonster) {
          // レベル別カードパック取得システムを使用
          const cardPack = getMonsterCardPack(monsterId, ownedMonster.level)
          console.log('Adding cardPack from selected monster:', monster.name, cardPack, 'Level:', ownedMonster.level)
          // カードIDからカードオブジェクトに変換し、所有者IDを設定
          const cardObjects = cardPack.map(cardId => {
            const card = cards.find(card => card.id === cardId)
            return card ? Object.assign({}, card, { ownerId: monsterId }) : null
          }).filter(Boolean)
          allCards.push.apply(allCards, cardObjects)
        }
      })
    }
    
    console.log('Total cards before slice:', allCards.length)
    const finalDeck = allCards.slice(0, 50)
    
    // 各カードオブジェクトに強化値を初期化
    finalDeck.forEach(card => {
      if (!card.enhanceValue) {
        card.enhanceValue = 0
      }
      // temporaryCostを初期化
      card.temporaryCost = undefined
    })
    
    console.log('Final deck length:', finalDeck.length)
    
    // 50枚に制限してシャッフル
    this.shuffleDeck(finalDeck)
    this.playerDeck = finalDeck
    return finalDeck
  }

  // カードスロットを初期化
  initializeCardSlots (cardSlots) {
    this.cardSlots = cardSlots
  }

  // カードを引くメソッド
  // カードを引くメソッド
  drawCards (count) {
    // 手札が7枚ある場合はドローしない
    const currentHandSize = this.hand.filter(card => card !== null).length
    if (currentHandSize >= 7) {
      return
    }
    
    let drawn = 0
    
    for (let i = 0; i < count; i++) {
      // デッキが空になった場合、捨て札から再生成を試行
      if (this.playerDeck.length === 0) {
        if (!this.reshuffleDeckFromDiscard()) {
          // 捨て札も空の場合は処理を終了
          break
        }
      }
      
      // デッキからカードを引く
      if (this.playerDeck.length > 0) {
        const cardData = this.playerDeck.pop()
        this.hand.push(cardData)
        
        // カードスロットにカードを配置（最初の5枚のみ）
        if (drawn < 5 && this.cardSlots[drawn] && cardData) {
          this.displayCardInSlot(cardData, drawn)
        }
        
        drawn++
      } else {
        break
      }
    }
    
    // デッキ残り枚数を更新
    this.updateDeckAndDiscardDisplay()
  }

  // 統一されたダメージ計算メソッド
  calculateFinalDamage (card, targetEnemy = null, simulationMode = true, additiveValue = 0, multiplicativeValue = 1, ownerId = null) {
    if (!card || card.damage <= 0) {
      return 0
    }

    let totalAdditiveValue = additiveValue

    // パッシブスキルからのダメージボーナスを追加
    if (this.scene.passiveSkills && ownerId) {
      const passiveBonus = this.scene.passiveSkills.calculateDamageBonus(ownerId, card)
      totalAdditiveValue += passiveBonus
    }

    // カードの基本ダメージに加算値を足した後、乗算値を掛ける
    const finalDamage = (card.damage + totalAdditiveValue) * multiplicativeValue
    return Math.max(0, Math.floor(finalDamage)) // 負の値にならないよう、かつ整数値で返す
  }

  // カードスロットにカードを表示するメソッド
  displayCardInSlot (card, slotIndex) {
    const slot = this.cardSlots[slotIndex]
    if (slot && card) {
      // 既存のカード表示をクリア
      this.clearCardSlot(slotIndex)
      
      // カードの背景
      const cardBg = this.scene.add.rectangle(slot.x, slot.y, 78, 118, 0x333333, 1)
      cardBg.setStrokeStyle(2, 0xcccccc)
      cardBg.setInteractive()
      
      // カードのコスト表示（左上）
      let costBg, costDisplay
      if (card.cost !== undefined) {
        // 一時コストが設定されているかチェック
        const hasTemporaryCost = card.temporaryCost !== undefined
        const displayCost = hasTemporaryCost ? card.temporaryCost : card.cost
        
        // 一時コスト時は背景色を変更
        const costBgColor = hasTemporaryCost ? 
          (displayCost < card.cost ? 0x00cc66 : displayCost > card.cost ? 0xcc6600 : 0x0066cc) : 
          0x0066cc
        
        costBg = this.scene.add.circle(slot.x - 30, slot.y - 50, 12, costBgColor, 1)
        
        // 一時コスト時は文字色も変更
        const costTextColor = hasTemporaryCost ? 
          (displayCost < card.cost ? '#00ff00' : displayCost > card.cost ? '#ff6600' : config.COLORS.white.toColorString) :
          config.COLORS.white.toColorString
        
        costDisplay = this.scene.add.text(slot.x - 30, slot.y - 50, displayCost.toString(), {
          fontSize: 12,
          fontFamily: config.FONTS.UI,
          fill: costTextColor
        }).setOrigin(0.5, 0.5)
        
        // 一時コスト時は追加の視覚効果（点滅など）
        if (hasTemporaryCost) {
          costBg.setStrokeStyle(2, 0xffffff, 0.7)
        }
      }
      
      // カードの名前表示
      const cardName = this.scene.add.text(slot.x, slot.y - 10, card.name || 'Unknown Card', {
        fontSize: 10,
        fontFamily: config.FONTS.UI,
        fill: config.COLORS.white.toColorString,
        wordWrap: { width: 70, useAdvancedWrap: true }
      }).setOrigin(0.5, 0.5)
      
      // ダメージ値表示（攻撃系カードの場合）
      let damageDisplay
      if (card.damage > 0) {
        // ターゲットされた敵、またはターゲットされていない場合は最低HP敵を取得
        let targetEnemy = null
        if (this.scene.selectedTarget && this.scene.selectedTarget.currentHP > 0) {
          targetEnemy = this.scene.selectedTarget
        } else if (this.scene.enemyManager) {
          targetEnemy = this.scene.enemyManager.findLowestHPEnemy()
        }
        
        // 実際のダメージを計算
        const actualDamage = this.calculateFinalDamage(card, targetEnemy, true, 0, 1, card.ownerId)
        
        // 基本威力（実際ダメージ）の形式で表示
        const damageText = actualDamage !== card.damage ? 
          `DMG: ${card.damage} (${actualDamage})` : 
          `DMG: ${card.damage}`
        
        damageDisplay = this.scene.add.text(slot.x, slot.y + 20, damageText, {
          fontSize: 9,
          fontFamily: config.FONTS.UI,
          fill: config.COLORS.white.toColorString
        }).setOrigin(0.5, 0.5)
      }
      
      // 属性表示（色で表現）
      let elementColor = 0x888888 // デフォルト色（無色）
      switch (card.element) {
        case 'fire': elementColor = 0xff4444; break
        case 'water': elementColor = 0x4444ff; break
        case 'wood': elementColor = 0x44aa44; break
        case 'light': elementColor = 0xffffaa; break
        case 'dark': elementColor = 0x333333; break
        case 'colorless': elementColor = 0x888888; break
      }
      
      const elementIndicator = this.scene.add.rectangle(slot.x + 30, slot.y - 50, 8, 8, elementColor, 1)
      
      // 強化値表示（強化値が0より大きい場合）
      let enhanceDisplay
      if (card.enhanceValue && card.enhanceValue > 0) {
        enhanceDisplay = this.scene.add.text(slot.x + 30, slot.y + 45, `+${card.enhanceValue}`, {
          fontSize: 10,
          fontFamily: config.FONTS.UI,
          fill: '#00ff00' // 緑色で強化値を表示
        }).setOrigin(0.5, 0.5)
      }
      
      // カードスロット情報を保存（クリック処理用）
      if (!this.cardSlots[slotIndex].cardObjects) {
        this.cardSlots[slotIndex].cardObjects = []
      }
      this.cardSlots[slotIndex].cardObjects = [cardBg, costBg, costDisplay, cardName, damageDisplay, elementIndicator, enhanceDisplay].filter(obj => obj)
      
      // カードクリックイベント
      cardBg.on('pointerdown', () => {
        this.onCardClick(slotIndex, card)
      })
      
      // ホバーエフェクト
      cardBg.on('pointerover', () => {
        if (this.enhancementMode) {
          // 強化モード時は青色でハイライト
          cardBg.setFillStyle(0x6666ff)
        } else if (this.canPlayCard(card)) {
          cardBg.setFillStyle(0xaaaaaa)
        }
      })
      
      cardBg.on('pointerout', () => {
        cardBg.setFillStyle(0x333333)
      })
      
      // エナジー不足の場合は暗く表示（強化モード時は除外）
      if (!this.enhancementMode && !this.canPlayCard(card)) {
        this.cardSlots[slotIndex].cardObjects.forEach(obj => {
          if (obj) obj.setAlpha(0.5)
        })
      }
      
      // 強化モード時の視覚的フィードバック
      if (this.enhancementMode) {
        // カード背景を少し明るくして選択可能であることを示す
        cardBg.setFillStyle(0x555555)
      }
    }
  }

  // カードスロットをクリアするメソッド
  clearCardSlot (slotIndex) {
    if (this.cardSlots[slotIndex].cardObjects) {
      this.cardSlots[slotIndex].cardObjects.forEach(obj => {
        if (obj) obj.destroy()
      })
      this.cardSlots[slotIndex].cardObjects = []
    }
  }

  // カードがプレイ可能かチェック
  canPlayCard (card) {
    const actualCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
    return this.scene.currentEnergy >= actualCost
  }

  // カードクリック時の処理
  onCardClick (slotIndex, card) {
    // 強化モードの場合
    if (this.enhancementMode) {
      this.selectCardForEnhancement(slotIndex, card)
      return
    }
    
    // 通常モード（カードプレイ）
    if (!this.canPlayCard(card)) {
      return // エナジー不足の場合は何もしない
    }
    
    this.playCard(slotIndex, card)
  }

  // カードをプレイする処理
  playCard (slotIndex, card) {
    // カードの実際のコストを計算（temporaryCodeを優先）
    let actualCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
    
    // エナジーを消費
    this.scene.currentEnergy -= actualCost
    this.scene.updateEnergyDisplay()
    
    // 手札からカードを除去
    this.hand[slotIndex] = null
    
    // カードスロットから視覚的に削除
    this.clearCardSlot(slotIndex)
    
    // 捨て札パイルに追加
    this.discardPile.push(card)
    this.updateDiscardDisplay()
    
    // エフェクト処理（カードの所有者IDを渡す）
    const ownerId = card.ownerId || null
    this.executeCardEffect(card, ownerId)
    
    // 全カードスロットの表示を更新（エナジー不足チェック）
    this.refreshAllCardSlots()
  }

  // カードエフェクトを実行する
  executeCardEffect (card, ownerId = null) {
    // 強化値を含むadditiveValueを計算
    const additiveValue = 0 + (card.enhanceValue || 0)
    
    // パッシブスキルによるコスト減少を適用
    if (this.scene.passiveSkills && ownerId) {
      const costReduction = this.scene.passiveSkills.calculateCostReduction(ownerId, card)
      if (costReduction > 0) {
        const originalCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
        const newCost = Math.max(0, originalCost - costReduction)
        this.setCardTemporaryCost(card, newCost)
        console.log(`パッシブスキルにより${card.name}のコストが${originalCost}から${newCost}に減少`)
      }
    }

    // 全体攻撃効果の処理
    const isAoE = this.scene.passiveSkills ? this.scene.passiveSkills.isAreaOfEffect(card) : false
    
    // エナジー回復制限の処理
    if (card.effect === 'energyLimit' && card.effectValue) {
      if (this.scene.passiveSkills) {
        this.scene.passiveSkills.applyEnergyRecoveryLimit(card.effect, card.effectValue)
      }
    }
    
    // 統一されたダメージ計算を使用（実行モード）
    const finalDamage = this.calculateFinalDamage(card, null, false, additiveValue, 1, ownerId)

    // 通常の単体攻撃またはエフェクトなしの場合
    if (finalDamage > 0) {
      // 全体攻撃フラグがオンの場合、全ての敵にダメージを与える
      if (isAoE || this.areaOfEffectMode) {
        this.scene.enemyManager.dealDamageToAllEnemies(finalDamage)
        console.log(`全体攻撃: 全ての敵に${finalDamage}ダメージ`)
      } else {
        // 選択された敵がいればその敵を攻撃、いなければ最小HPの敵を攻撃
        if (this.scene.selectedTarget && this.scene.selectedTarget.currentHP > 0) {
          this.scene.enemyManager.dealDamageToEnemy(this.scene.selectedTarget, finalDamage)
          // 攻撃後も選択状態を維持
        } else {
          this.scene.enemyManager.dealDamageToLowestHPEnemy(finalDamage)
        }
      }
    }
  }


  // 捨て札パイル表示を更新
  // 捨て札パイル表示を更新（後方互換性のため残す）
  updateDiscardDisplay () {
    this.updateDeckAndDiscardDisplay()
  }

  // カード強化メソッド
  enhanceCard (card, enhanceAmount) {
    if (card) {
      card.enhanceValue = (card.enhanceValue || 0) + enhanceAmount
      // UI更新（手札にあるカードの場合のみ）
      this.refreshAllCardSlots()
    }
  }

  // カードの強化値をリセット
  resetCardEnhancement (card) {
    if (card) {
      card.enhanceValue = 0
      this.refreshAllCardSlots()
    }
  }

  // カードの現在の強化値を取得
  getCardEnhancement (card) {
    return card ? (card.enhanceValue || 0) : 0
  }

  // カードの一時的コストを設定
  setCardTemporaryCost (card, newCost) {
    if (card && typeof newCost === 'number') {
      card.temporaryCost = Math.max(0, newCost) // 負の値は許可しない
      // UI更新（手札にあるカードの場合のみ）
      this.refreshAllCardSlots()
      console.log(`${card.name}のコストを一時的に${newCost}に変更`)
    }
  }

  // カードの一時的コストをリセット
  resetCardTemporaryCost (card) {
    if (card) {
      card.temporaryCost = undefined
      this.refreshAllCardSlots()
      console.log(`${card.name}の一時コストをリセット`)
    }
  }

  // 手札の条件に合うカードに一時コスト変更を適用
  applyTemporaryCostToHand (costModifier, targetFilter = null) {
    let affectedCards = 0
    
    this.hand.forEach(card => {
      if (card && (!targetFilter || targetFilter(card))) {
        const currentCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
        const newCost = Math.max(0, currentCost + costModifier)
        this.setCardTemporaryCost(card, newCost)
        affectedCards++
      }
    })
    
    console.log(`${affectedCards}枚のカードにコスト変更を適用: ${costModifier >= 0 ? '+' : ''}${costModifier}`)
    return affectedCards
  }

  // 全カードの一時コストをクリア
  clearAllTemporaryCosts () {
    let clearedCards = 0
    
    // 手札の一時コストをクリア
    this.hand.forEach(card => {
      if (card && card.temporaryCost !== undefined) {
        card.temporaryCost = undefined
        clearedCards++
      }
    })
    
    // 捨て札の一時コストもクリア
    this.discardPile.forEach(card => {
      if (card && card.temporaryCost !== undefined) {
        card.temporaryCost = undefined
        clearedCards++
      }
    })
    
    // デッキの一時コストもクリア
    this.playerDeck.forEach(cardId => {
      const cardData = cards.find(c => c.id === cardId)
      if (cardData && cardData.temporaryCost !== undefined) {
        cardData.temporaryCost = undefined
        clearedCards++
      }
    })
    
    this.refreshAllCardSlots()
    console.log(`${clearedCards}枚のカードの一時コストをクリア`)
    return clearedCards
  }

  // カードの現在の実際のコストを取得（一時コストを考慮）
  getCardActualCost (card) {
    return card ? (card.temporaryCost !== undefined ? card.temporaryCost : card.cost) : 0
  }

  // 特定属性のカードの一時コストを変更
  applyTemporaryCostByElement (element, costModifier) {
    return this.applyTemporaryCostToHand(costModifier, card => card.element === element)
  }

  // 特定コスト範囲のカードの一時コストを変更
  applyTemporaryCostByCostRange (minCost, maxCost, costModifier) {
    return this.applyTemporaryCostToHand(costModifier, card => {
      const currentCost = this.getCardActualCost(card)
      return currentCost >= minCost && currentCost <= maxCost
    })
  }

  // デバッグ用: 手札の一時コスト状況を表示
  debugTemporaryCosts () {
    console.log('=== 手札の一時コスト状況 ===')
    this.hand.forEach((card, index) => {
      if (card) {
        const originalCost = card.cost
        const temporaryCost = card.temporaryCost
        const actualCost = this.getCardActualCost(card)
        console.log(`[${index}] ${card.name}: 元コスト${originalCost} -> 現在コスト${actualCost}${temporaryCost !== undefined ? ' (一時変更)' : ''}`)
      }
    })
    console.log('========================')
  }

  // カード強化選択モード開始
  startCardEnhancement (enhanceAmount, callback) {
    this.enhancementMode = true
    this.enhanceAmount = enhanceAmount
    this.enhanceCallback = callback
    
    // UI更新（強化モード表示）
    this.refreshAllCardSlots()
    
    console.log(`カード強化モード開始: +${enhanceAmount}`)
  }

  // カード強化選択処理
  selectCardForEnhancement (slotIndex, card) {
    if (!this.enhancementMode || !card) {
      return
    }
    
    // カードを強化
    this.enhanceCard(card, this.enhanceAmount)
    
    // コールバック実行
    if (this.enhanceCallback) {
      this.enhanceCallback(card)
    }
    
    // 強化モード終了
    this.endCardEnhancement()
    
    console.log(`${card.name}を+${this.enhanceAmount}強化しました`)
  }

  // カード強化モード終了
  endCardEnhancement () {
    this.enhancementMode = false
    this.enhanceAmount = 0
    this.enhanceCallback = null
    
    // UI更新（通常モード表示に戻す）
    this.refreshAllCardSlots()
    
    console.log('カード強化モード終了')
  }

  // 全カードスロットの表示を更新
  refreshAllCardSlots () {
    for (let i = 0; i < this.hand.length; i++) {
      if (this.hand[i]) {
        // カードを再表示
        this.displayCardInSlot(this.hand[i], i)
      }
    }
  }


  // 手札が5枚になるまでカードを引く
  // 手札が5枚になるまでカードを引く
  drawToFiveCards () {
    const currentHandSize = this.hand.filter(card => card !== null).length
    const cardsToDraw = Math.max(0, 5 - currentHandSize)
    
    for (let i = 0; i < cardsToDraw; i++) {
      // デッキが空になった場合、捨て札から再生成を試行
      if (this.playerDeck.length === 0) {
        if (!this.reshuffleDeckFromDiscard()) {
          // 捨て札も空の場合は処理を終了
          break
        }
      }
      
      if (this.playerDeck.length > 0) {
        // 空いているスロットを見つける
        const emptySlotIndex = this.hand.findIndex(card => card === null)
        if (emptySlotIndex !== -1) {
          const cardData = this.playerDeck.pop()
          this.hand[emptySlotIndex] = cardData
          
          // カードスロットに表示
          if (cardData) {
            this.displayCardInSlot(cardData, emptySlotIndex)
          }
        }
      } else {
        break
      }
    }
    
    // デッキと捨て札の表示を更新
    this.updateDeckAndDiscardDisplay()
    
    // 全カードスロットの表示を更新
    this.refreshAllCardSlots()
  }

  // 捨て札一覧を表示
  showDiscardPile () {
    if (this.discardPile.length === 0) {
      return // 捨て札が空の場合は何もしない
    }
    
    if (this.discardModal) {
      return // 既に表示中の場合は何もしない
    }
    
    // モーダル背景
    const modalBg = this.scene.add.rectangle(config.WIDTH / 2, config.HEIGHT / 2, config.WIDTH, config.HEIGHT, 0x000000, 0.7)
    modalBg.setInteractive()
    
    // モーダルウィンドウ
    const modalWidth = Math.min(config.WIDTH - 100, 800)
    const modalHeight = Math.min(config.HEIGHT - 100, 600)
    const modal = this.scene.add.rectangle(config.WIDTH / 2, config.HEIGHT / 2, modalWidth, modalHeight, 0x333333, 1)
    modal.setStrokeStyle(4, 0xcccccc)
    
    // タイトル
    const title = this.scene.add.text(config.WIDTH / 2, config.HEIGHT / 2 - modalHeight / 2 + 40, `捨て札 (${this.discardPile.length}枚)`, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // 閉じるボタン
    const closeButton = this.scene.add.rectangle(config.WIDTH / 2 + modalWidth / 2 - 30, config.HEIGHT / 2 - modalHeight / 2 + 30, 40, 40, 0x666666, 1)
    closeButton.setStrokeStyle(2, 0xaaaaaa)
    closeButton.setInteractive()
    
    const closeButtonText = this.scene.add.text(closeButton.x, closeButton.y, 'X', {
      fontSize: 20,
      fontFamily: config.FONTS.UI,
      fill: config.COLORS.white.toColorString
    }).setOrigin(0.5, 0.5)
    
    // カード一覧表示エリア
    const cardListArea = {
      x: config.WIDTH / 2 - modalWidth / 2 + 20,
      y: config.HEIGHT / 2 - modalHeight / 2 + 80,
      width: modalWidth - 40,
      height: modalHeight - 120
    }
    
    // カード表示
    const cardsPerRow = Math.floor(cardListArea.width / 90)
    const cardObjects = []
    
    this.discardPile.forEach((card, index) => {
      const row = Math.floor(index / cardsPerRow)
      const col = index % cardsPerRow
      const cardX = cardListArea.x + (col * 90) + 45
      const cardY = cardListArea.y + (row * 130) + 60
      
      // カード背景
      const cardBg = this.scene.add.rectangle(cardX, cardY, 80, 120, 0x444444, 1)
      cardBg.setStrokeStyle(2, 0x888888)
      
      // コスト表示
      let costBg, costDisplay
      if (card.cost !== undefined) {
        // 一時コストが設定されているかチェック
        const hasTemporaryCost = card.temporaryCost !== undefined
        const displayCost = hasTemporaryCost ? card.temporaryCost : card.cost
        
        // 一時コスト時は背景色を変更
        const costBgColor = hasTemporaryCost ? 
          (displayCost < card.cost ? 0x00cc66 : displayCost > card.cost ? 0xcc6600 : 0x0066cc) : 
          0x0066cc
        
        costBg = this.scene.add.circle(cardX - 30, cardY - 50, 12, costBgColor, 1)
        
        // 一時コスト時は文字色も変更
        const costTextColor = hasTemporaryCost ? 
          (displayCost < card.cost ? '#00ff00' : displayCost > card.cost ? '#ff6600' : config.COLORS.white.toColorString) :
          config.COLORS.white.toColorString
        
        costDisplay = this.scene.add.text(cardX - 30, cardY - 50, displayCost.toString(), {
          fontSize: 12,
          fontFamily: config.FONTS.UI,
          fill: costTextColor
        }).setOrigin(0.5, 0.5)
        
        // 一時コスト時は追加の視覚効果
        if (hasTemporaryCost) {
          costBg.setStrokeStyle(2, 0xffffff, 0.7)
        }
      }
      
      // カード名
      const cardName = this.scene.add.text(cardX, cardY - 20, card.name || 'Unknown Card', {
        fontSize: 9,
        fontFamily: config.FONTS.UI,
        fill: config.COLORS.white.toColorString,
        wordWrap: { width: 70, useAdvancedWrap: true }
      }).setOrigin(0.5, 0.5)
      
      // ダメージ表示
      let damageDisplay
      if (card.damage > 0) {
        damageDisplay = this.scene.add.text(cardX, cardY + 10, `DMG: ${card.damage}`, {
          fontSize: 8,
          fontFamily: config.FONTS.UI,
          fill: config.COLORS.white.toColorString
        }).setOrigin(0.5, 0.5)
      }
      
      // 属性表示
      let elementColor = 0x888888 // デフォルト色（無色）
      switch (card.element) {
        case 'fire': elementColor = 0xff4444; break
        case 'water': elementColor = 0x4444ff; break
        case 'wood': elementColor = 0x44aa44; break
        case 'light': elementColor = 0xffffaa; break
        case 'dark': elementColor = 0x333333; break
        case 'colorless': elementColor = 0x888888; break
      }
      
      const elementIndicator = this.scene.add.rectangle(cardX + 30, cardY - 50, 8, 8, elementColor, 1)
      
      cardObjects.push(cardBg, costBg, costDisplay, cardName, damageDisplay, elementIndicator)
    })
    
    // モーダル情報を保存
    this.discardModal = {
      background: modalBg,
      window: modal,
      title: title,
      closeButton: closeButton,
      closeButtonText: closeButtonText,
      cardObjects: cardObjects.filter(obj => obj)
    }
    
    // 閉じるボタンのイベント
    closeButton.on('pointerdown', () => {
      this.hideDiscardPile()
    })
    
    // 背景クリックで閉じる
    modalBg.on('pointerdown', () => {
      this.hideDiscardPile()
    })
    
    // ホバーエフェクト
    closeButton.on('pointerover', () => {
      closeButton.setFillStyle(0xaaaaaa)
    })
    
    closeButton.on('pointerout', () => {
      closeButton.setFillStyle(0x666666)
    })
  }

  // 捨て札一覧を非表示
  hideDiscardPile () {
    if (!this.discardModal) {
      return
    }
    
    // モーダルのすべての要素を削除
    this.discardModal.background.destroy()
    this.discardModal.window.destroy()
    this.discardModal.title.destroy()
    this.discardModal.closeButton.destroy()
    this.discardModal.closeButtonText.destroy()
    this.discardModal.cardObjects.forEach(obj => {
      if (obj) obj.destroy()
    })
    
    this.discardModal = null
  }
}