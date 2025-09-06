import config from '../data/config'
import cards from '../data/cards'
import monsters, { getMonsterCardPack } from '../data/monsters'
import storage from '../data/storage'
import { CARD_EFFECTS } from '../data/elements'

export default class CardManager {
  constructor (scene) {
    this.scene = scene
    this.playerDeck = []
    this.hand = []
    this.discardPile = []
    this.cardSlots = []
    this.discardModal = null
    
    // カード強化システム
    this.cardEnhancements = new Map() // cardInstance -> {powerBonus, battlePersistent}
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
    // パーティの全モンスターのカードパックを集める
    const allCards = [...playerDeck]
    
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
          allCards.push(...cardPack)
        }
      })
    }
    
    console.log('Total cards before slice:', allCards.length)
    const finalDeck = allCards.slice(0, 30)
    console.log('Final deck length:', finalDeck.length)
    
    // 30枚に制限してシャッフル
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
        const drawnCardId = this.playerDeck.pop()
        const cardData = cards.find(card => card.id === drawnCardId)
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
  calculateFinalDamage (card, targetEnemy = null, simulationMode = true) {
    if (!card || card.damage <= 0) {
      return 0
    }

    // ターゲットが指定されていない場合、最もHPの少ない敵を取得
    if (!targetEnemy) {
      targetEnemy = this.scene.enemyManager.findLowestHPEnemy()
    }

    // カード強化システムによる威力補正を適用
    let enhancedDamage = this.getEnhancedDamage(card)
    
    // パッシブスキルによるカード威力ボーナスを適用
    let finalDamage = this.scene.passiveSkills ? 
      this.scene.passiveSkills.applyCardPowerBonus(enhancedDamage, card) : 
      enhancedDamage

    // シミュレーションモード（表示用）では、EnemyManager.dealDamageToEnemy内で適用される
    // 追加効果もここで計算する
    if (simulationMode && targetEnemy) {
      // 対象敵の次ダメージボーナスを適用
      if (targetEnemy.nextDamageBonus > 0) {
        finalDamage += targetEnemy.nextDamageBonus
      }

      // ちびドワーフの毒マーカー対象への追加ダメージを適用
      if (this.scene.passiveSkills) {
        const poisonBonus = this.scene.passiveSkills.getPoisonBonusDamage(targetEnemy.id)
        const poisonAttackBonus = this.scene.passiveSkills.getPoisonAttackBonus(targetEnemy.id)
        finalDamage += poisonBonus + poisonAttackBonus
      }
    }

    return finalDamage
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
        costBg = this.scene.add.circle(slot.x - 30, slot.y - 50, 12, 0x0066cc, 1)
        // 実際のコストを表示（temporaryCostを優先）
        const displayCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
        costDisplay = this.scene.add.text(slot.x - 30, slot.y - 50, displayCost.toString(), {
          fontSize: 12,
          fontFamily: config.FONTS.UI,
          fill: config.COLORS.white.toColorString
        }).setOrigin(0.5, 0.5)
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
        // 実際のダメージを計算（シミュレーションモード）
        const targetEnemy = this.scene.selectedTarget || this.scene.enemyManager.findLowestHPEnemy()
        const actualDamage = this.calculateFinalDamage(card, targetEnemy, true)
        const baseDamage = card.damage
        
        // 全体攻撃カードの場合は特別表示
        if (card.effect === CARD_EFFECTS.AREA_ATTACK) {
          let damageText
          if (actualDamage !== baseDamage) {
            damageText = `全体: ${actualDamage}(${baseDamage})`
          } else {
            damageText = `全体: ${baseDamage}`
          }
          damageDisplay = this.scene.add.text(slot.x, slot.y + 20, damageText, {
            fontSize: 9,
            fontFamily: config.FONTS.UI,
            fill: config.COLORS.white.toColorString
          }).setOrigin(0.5, 0.5)
        } else {
          // 実際のダメージが基本ダメージと異なる場合は「実際の値（元の値）」形式で表示
          let damageText
          if (actualDamage !== baseDamage) {
            damageText = `DMG: ${actualDamage}(${baseDamage})`
          } else {
            damageText = `DMG: ${baseDamage}`
          }
          
          damageDisplay = this.scene.add.text(slot.x, slot.y + 20, damageText, {
            fontSize: 9,
            fontFamily: config.FONTS.UI,
            fill: config.COLORS.white.toColorString
          }).setOrigin(0.5, 0.5)
        }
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
      
      // カードスロット情報を保存（クリック処理用）
      if (!this.cardSlots[slotIndex].cardObjects) {
        this.cardSlots[slotIndex].cardObjects = []
      }
      this.cardSlots[slotIndex].cardObjects = [cardBg, costBg, costDisplay, cardName, damageDisplay, elementIndicator].filter(obj => obj)
      
      // カードクリックイベント
      cardBg.on('pointerdown', () => {
        this.onCardClick(slotIndex, card)
      })
      
      // ホバーエフェクト
      cardBg.on('pointerover', () => {
        if (this.canPlayCard(card)) {
          cardBg.setFillStyle(0xaaaaaa)
        }
      })
      
      cardBg.on('pointerout', () => {
        cardBg.setFillStyle(0x333333)
      })
      
      // エナジー不足の場合は暗く表示
      if (!this.canPlayCard(card)) {
        this.cardSlots[slotIndex].cardObjects.forEach(obj => {
          if (obj) obj.setAlpha(0.5)
        })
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
    if (!this.canPlayCard(card)) {
      return // エナジー不足の場合は何もしない
    }
    
    this.playCard(slotIndex, card)
  }

  // カードをプレイする処理
  playCard (slotIndex, card) {
    // カードの実際のコストを計算（temporaryCostを優先）
    let actualCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
    
    // フェアリーのパッシブスキル: コスト1カードのコスト軽減チェック（temporaryCostが設定されていない場合のみ）
    if (this.scene.passiveSkills && card.cost === 1 && card.temporaryCost === undefined) {
      const costReduction = this.scene.passiveSkills.checkFairyCostReduction(card.cost)
      actualCost = costReduction.newCost
      if (costReduction.triggered) {
        console.log(`Fairy passive activated! ${card.name} cost reduced from ${card.cost} to ${actualCost}`)
      }
    }
    
    // エナジーを消費（フェアリーの効果適用後）
    this.scene.currentEnergy -= actualCost
    this.scene.updateEnergyDisplay()
    
    // 手札からカードを除去
    this.hand[slotIndex] = null
    
    // カードスロットから視覚的に削除
    this.clearCardSlot(slotIndex)
    
    // 捨て札パイルに追加
    this.discardPile.push(card)
    this.updateDiscardDisplay()
    
    // エフェクト処理
    this.executeCardEffect(card)
    
    // パッシブスキル: カードプレイ時のカードドロー効果
    if (this.scene.passiveSkills && this.scene.passiveSkills.shouldDrawOnCardPlay()) {
      const currentHandSize = this.hand.filter(card => card !== null).length
      if (currentHandSize < 7) {
        this.drawCards(1)
      }
    }
    
    // ちびドワーフのパッシブスキル: カードプレイ時の処理
    if (this.scene.passiveSkills && this.scene.passiveSkills.onCardPlayed) {
      this.scene.passiveSkills.onCardPlayed()
    }
    
    // フェアリーのパッシブスキル: カードプレイ時の処理（ドロー間隔）
    if (this.scene.passiveSkills && this.scene.passiveSkills.onFairyCardPlayed) {
      this.scene.passiveSkills.onFairyCardPlayed()
    }
    
    // 全カードスロットの表示を更新（エナジー不足チェック）
    this.refreshAllCardSlots()
  }

  // カードエフェクトを実行する
  executeCardEffect (card) {
    // 統一されたダメージ計算を使用（実行モード）
    const finalDamage = this.calculateFinalDamage(card, null, false)

    // 全体攻撃の場合
    if (card.effect === CARD_EFFECTS.AREA_ATTACK) {
      if (finalDamage > 0) {
        console.log(`Playing area attack card: ${card.name} for ${finalDamage} damage (base: ${card.damage})`)
        this.scene.enemyManager.dealAreaDamage(finalDamage)
        // 全体攻撃の場合は選択をクリア（不要なため）
        this.scene.clearTargetSelection()
      }
    }
    // 次のダメージ増加効果の場合
    else if (card.effect === CARD_EFFECTS.NEXT_DAMAGE_BOOST) {
      if (finalDamage > 0) {
        // 通常のダメージを与える
        let targetEnemy = null
        if (this.scene.selectedTarget && this.scene.selectedTarget.currentHP > 0) {
          targetEnemy = this.scene.selectedTarget
          this.scene.enemyManager.dealDamageToEnemy(targetEnemy, finalDamage)
        } else {
          targetEnemy = this.scene.enemyManager.dealDamageToLowestHPEnemy(finalDamage)
        }
        
        // ダメージボーナス効果を適用
        if (targetEnemy && card.effectValue > 0) {
          targetEnemy.nextDamageBonus += card.effectValue
          console.log(`Applied ${card.effectValue} next damage bonus to ${targetEnemy.data.name}`)
          
          // 視覚的なエフェクトを表示
          this.showDebuffEffect(targetEnemy)
          
          // デバフアイコンを更新
          this.scene.enemyManager.updateEnemyDebuffDisplay(targetEnemy)
        }
      }
    }
    // 毒マーカー付与効果の場合
    else if (card.effect === CARD_EFFECTS.POISON) {
      let targetEnemy = null
      if (finalDamage > 0) {
        // ダメージを与える
        if (this.scene.selectedTarget && this.scene.selectedTarget.currentHP > 0) {
          targetEnemy = this.scene.selectedTarget
          this.scene.enemyManager.dealDamageToEnemy(targetEnemy, finalDamage)
        } else {
          targetEnemy = this.scene.enemyManager.dealDamageToLowestHPEnemy(finalDamage)
        }
      }
      
      // 毒マーカーを付与
      if (targetEnemy && targetEnemy.currentHP > 0) {
        this.scene.applyPoisonMarker(targetEnemy.id)
      }
    }
    // 鍛冶効果（ランダム）の場合
    else if (card.effect === CARD_EFFECTS.FORGE_RANDOM) {
      const powerBonus = card.effectValue || 10
      this.enhanceRandomCard(powerBonus, false)
      this.showForgeEffect(card.name, 'ランダム')
    }
    // 鍛冶効果（全体）の場合
    else if (card.effect === CARD_EFFECTS.FORGE_ALL) {
      const powerBonus = card.effectValue || 10
      this.enhanceAllCards(powerBonus, false)
      this.showForgeEffect(card.name, '全体')
    }
    // 回復効果の場合
    else if (card.effect === CARD_EFFECTS.HEAL) {
      const healAmount = card.effectValue || 30
      this.scene.healParty(healAmount)
      this.showHealEffect(card.name, healAmount)
    }
    // マナの踊り効果の場合（回復 + コスト1カード全てのコストを0にする）
    else if (card.effect === CARD_EFFECTS.MANA_DANCE) {
      const healAmount = card.effectValue || 120
      this.scene.healParty(healAmount)
      this.reduceCost1CardsToZero()
      this.showManaDanceEffect(card.name, healAmount)
    }
    // 通常の単体攻撃またはエフェクトなしの場合
    else if (finalDamage > 0) {
      // 選択された敵がいればその敵を攻撃、いなければ最小HPの敵を攻撃
      if (this.scene.selectedTarget && this.scene.selectedTarget.currentHP > 0) {
        this.scene.enemyManager.dealDamageToEnemy(this.scene.selectedTarget, finalDamage)
        // 攻撃後も選択状態を維持
      } else {
        this.scene.enemyManager.dealDamageToLowestHPEnemy(finalDamage)
      }
    }
  }

  // デバフエフェクトの視覚的表示
  showDebuffEffect (enemy) {
    // 敵の上に小さなエフェクトを表示
    const effectText = this.scene.add.text(enemy.sprite.x, enemy.sprite.y - 80, '+傷', {
      fontSize: 16,
      fontFamily: config.FONTS.UI,
      fill: '#ff6666',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5, 0.5)
    
    // フェードアウトアニメーション
    this.scene.add.tween({
      targets: effectText,
      y: enemy.sprite.y - 100,
      alpha: 0,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => {
        effectText.destroy()
      }
    })
  }

  // 捨て札パイル表示を更新
  // 捨て札パイル表示を更新（後方互換性のため残す）
  updateDiscardDisplay () {
    this.updateDeckAndDiscardDisplay()
  }

  // 全カードスロットの表示を更新
  refreshAllCardSlots () {
    for (let i = 0; i < this.hand.length; i++) {
      if (this.hand[i]) {
        // カードを再表示してダメージ値を更新
        this.displayCardInSlot(this.hand[i], i)
        // カード強化の視覚表示を更新
        this.updateCardEnhancementDisplay(i)
      }
    }
  }

  // カード強化の視覚表示を更新
  updateCardEnhancementDisplay (slotIndex) {
    const card = this.hand[slotIndex]
    
    if (!card || !this.cardSlots[slotIndex]) {
      return
    }
    
    const slot = this.cardSlots[slotIndex]
    const enhancement = this.cardEnhancements.get(card)
    
    // 既存の強化エフェクトを削除
    if (slot.enhancementIcon) {
      slot.enhancementIcon.destroy()
      slot.enhancementIcon = null
    }
    if (slot.enhancementGlow) {
      slot.enhancementGlow.destroy()
      slot.enhancementGlow = null
    }
    
    // 強化されている場合はエフェクトを表示
    if (enhancement && enhancement.powerBonus > 0) {
      const cardBg = slot.cardObjects.find(obj => obj.type === 'Rectangle')
      
      if (cardBg) {
        // 強化アイコン（🔨）- 深度を高く設定
        slot.enhancementIcon = this.scene.add.text(cardBg.x + 25, cardBg.y - 45, '🔨', {
          fontSize: 16,
          fontFamily: 'Arial'
        }).setOrigin(0.5, 0.5).setDepth(2000)
        
        // 強化値を表示 - 深度を高く設定
        const bonusText = this.scene.add.text(cardBg.x + 25, cardBg.y - 30, `+${enhancement.powerBonus}`, {
          fontSize: 10,
          fontFamily: config.FONTS.UI,
          fill: '#ffaa00',
          stroke: '#000000',
          strokeThickness: 1
        }).setOrigin(0.5, 0.5).setDepth(2000)
        
        // グローエフェクト
        slot.enhancementGlow = this.scene.add.rectangle(cardBg.x, cardBg.y, cardBg.width + 4, cardBg.height + 4, 0xffaa00, 0.3)
        slot.enhancementGlow.setDepth(cardBg.depth - 1)
        
        // 強化エフェクトのアニメーション
        this.scene.tweens.add({
          targets: [slot.enhancementIcon, bonusText],
          scaleX: 1.1,
          scaleY: 1.1,
          duration: 800,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        })
        
        // グローアニメーション
        this.scene.tweens.add({
          targets: slot.enhancementGlow,
          alpha: 0.1,
          duration: 1000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        })
        
        // オブジェクトを管理
        slot.cardObjects.push(slot.enhancementIcon, bonusText, slot.enhancementGlow)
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
          const drawnCardId = this.playerDeck.pop()
          const cardData = cards.find(card => card.id === drawnCardId)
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
        costBg = this.scene.add.circle(cardX - 30, cardY - 50, 12, 0x0066cc, 1)
        // 実際のコストを表示（temporaryCostを優先）
        const displayCost = card.temporaryCost !== undefined ? card.temporaryCost : card.cost
        costDisplay = this.scene.add.text(cardX - 30, cardY - 50, displayCost.toString(), {
          fontSize: 12,
          fontFamily: config.FONTS.UI,
          fill: config.COLORS.white.toColorString
        }).setOrigin(0.5, 0.5)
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

  // カード強化関連メソッド
  enhanceRandomCard (powerBonus, battlePersistent = false) {
    // null値を除いた有効なカードのみをフィルタリング
    const validCards = this.hand.filter(card => card !== null)
    
    if (validCards.length === 0) {
      console.log('No valid cards in hand to enhance')
      return
    }

    // 有効なカードからランダムに1枚選択
    const randomIndex = Math.floor(Math.random() * validCards.length)
    const selectedCard = validCards[randomIndex]
    
    // 安全性のための追加チェック
    if (!selectedCard) {
      console.log('Selected card is null, skipping enhancement')
      return
    }
    
    // 選択されたカードの実際の手札インデックスを特定
    const actualHandIndex = this.hand.indexOf(selectedCard)
    console.log(`Debug: Selected card "${selectedCard.name}" at hand index ${actualHandIndex}`)
    
    this.enhanceCard(selectedCard, powerBonus, battlePersistent)
    console.log(`Enhanced random card: ${selectedCard.name} (+${powerBonus} power)`)
    
    // 強化情報を確認
    const enhancement = this.cardEnhancements.get(selectedCard)
    console.log('Debug: Enhancement data:', enhancement)
    
    // 強化されたカードのスロットを更新
    if (actualHandIndex !== -1) {
      console.log(`Debug: Updating slot ${actualHandIndex}`)
      // カード表示を更新してダメージ値を反映
      this.displayCardInSlot(selectedCard, actualHandIndex)
      // 強化マークを確実に再表示
      this.updateCardEnhancementDisplay(actualHandIndex)
      console.log('Debug: Enhancement display updated')
    }
  }

  enhanceAllCards (powerBonus, battlePersistent = false) {
    if (this.hand.length === 0) {
      console.log('No cards in hand to enhance')
      return
    }

    this.hand.forEach(card => {
      this.enhanceCard(card, powerBonus, battlePersistent)
    })
    
    console.log(`Enhanced all ${this.hand.length} cards (+${powerBonus} power each)`)
    
    // UI更新
    this.refreshAllCardSlots()
  }

  enhanceCard (cardInstance, powerBonus, battlePersistent = false) {
    const currentEnhancement = this.cardEnhancements.get(cardInstance) || { powerBonus: 0, battlePersistent: false }
    
    // 強化値を累積
    this.cardEnhancements.set(cardInstance, {
      powerBonus: currentEnhancement.powerBonus + powerBonus,
      battlePersistent: currentEnhancement.battlePersistent || battlePersistent
    })
  }

  getEnhancedDamage (cardInstance) {
    const baseData = cards.find(c => c.id === cardInstance.id)
    const baseDamage = baseData ? baseData.damage : cardInstance.damage
    
    const enhancement = this.cardEnhancements.get(cardInstance)
    if (!enhancement) {
      return baseDamage
    }
    
    return baseDamage + enhancement.powerBonus
  }

  clearTurnBasedEnhancements () {
    // バトル永続でない強化を削除
    for (const [cardInstance, enhancement] of this.cardEnhancements) {
      if (!enhancement.battlePersistent) {
        this.cardEnhancements.delete(cardInstance)
      }
    }
  }

  clearAllEnhancements () {
    this.cardEnhancements.clear()
  }

  // 鍛冶効果の視覚エフェクト
  showForgeEffect (cardName, type) {
    // 画面中央に鍛冶エフェクトテキストを表示
    const effectText = this.scene.add.text(config.WIDTH / 2, config.HEIGHT / 2, `🔨 ${cardName}\n${type}カード強化！`, {
      fontSize: 24,
      fontFamily: config.FONTS.UI,
      fill: '#ffaa00',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center'
    }).setOrigin(0.5, 0.5).setDepth(1000)
    
    // スケールアニメーション
    this.scene.tweens.add({
      targets: effectText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 300,
      yoyo: true,
      repeat: 1,
      ease: 'Back.easeOut',
      onComplete: () => {
        // フェードアウト
        this.scene.tweens.add({
          targets: effectText,
          alpha: 0,
          duration: 800,
          ease: 'Power2',
          onComplete: () => {
            effectText.destroy()
          }
        })
      }
    })
    
    // パーティクル風エフェクト
    for (let i = 0; i < 8; i++) {
      const spark = this.scene.add.text(
        config.WIDTH / 2 + (Math.random() - 0.5) * 100,
        config.HEIGHT / 2 + (Math.random() - 0.5) * 100,
        '✨',
        { fontSize: 16 }
      ).setOrigin(0.5, 0.5).setDepth(999)
      
      this.scene.tweens.add({
        targets: spark,
        y: spark.y - 50,
        alpha: 0,
        duration: 1200,
        delay: i * 100,
        ease: 'Power2',
        onComplete: () => {
          spark.destroy()
        }
      })
    }
  }

  // 回復効果の視覚的表示
  showHealEffect(cardName, healAmount) {
    const effectText = this.scene.add.text(config.WIDTH / 2, config.HEIGHT / 2 - 100, `${cardName}
HP +${healAmount}`, {
      fontFamily: 'Arial',
      fontSize: 24,
      color: '#00FF00',
      strokeThickness: 3,
      stroke: '#000000',
      align: 'center'
    }).setOrigin(0.5, 0.5).setDepth(1000)
    
    // アニメーション
    this.scene.tweens.add({
      targets: effectText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 300,
      yoyo: true,
      repeat: 1,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: effectText,
          alpha: 0,
          duration: 800,
          ease: 'Power2',
          onComplete: () => {
            effectText.destroy()
          }
        })
      }
    })
  }

  // マナの踊り効果の視覚的表示
  showManaDanceEffect(cardName, healAmount) {
    const effectText = this.scene.add.text(config.WIDTH / 2, config.HEIGHT / 2 - 100, `${cardName}
HP +${healAmount}
コスト1カード全てのコストが0に！`, {
      fontFamily: 'Arial',
      fontSize: 20,
      color: '#FFD700',
      strokeThickness: 3,
      stroke: '#000000',
      align: 'center'
    }).setOrigin(0.5, 0.5).setDepth(1000)
    
    // アニメーション
    this.scene.tweens.add({
      targets: effectText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 300,
      yoyo: true,
      repeat: 1,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: effectText,
          alpha: 0,
          duration: 1200,
          ease: 'Power2',
          onComplete: () => {
            effectText.destroy()
          }
        })
      }
    })

    // より派手なパーティクルエフェクト
    for (let i = 0; i < 12; i++) {
      const spark = this.scene.add.text(
        config.WIDTH / 2 + (Math.random() - 0.5) * 150,
        config.HEIGHT / 2 + (Math.random() - 0.5) * 150,
        '✨',
        { fontSize: 20 }
      ).setOrigin(0.5, 0.5).setDepth(999)
      
      this.scene.tweens.add({
        targets: spark,
        y: spark.y - 80,
        alpha: 0,
        duration: 1500,
        delay: i * 80,
        ease: 'Power2',
        onComplete: () => {
          spark.destroy()
        }
      })
    }
  }

  // コスト1のカード全てのコストを0にする（そのターン限り）
  reduceCost1CardsToZero() {
    if (!this.temporaryCostReductions) {
      this.temporaryCostReductions = []
    }

    this.hand.forEach((card, index) => {
      if (card.cost === 1) {
        // 元のコストを記録
        this.temporaryCostReductions.push({
          cardIndex: index,
          originalCost: card.cost,
          cardId: card.id
        })
        
        // カードのコストを一時的に0に変更
        card.temporaryCost = 0
        
        console.log(`Mana Dance: ${card.name} cost reduced from ${card.cost} to 0`)
        
        // 手札表示を更新
        this.updateHandDisplay()
      }
    })
  }

  // ターン終了時にコスト軽減効果をリセット
  resetTemporaryCostReductions() {
    if (this.temporaryCostReductions) {
      this.temporaryCostReductions.forEach(reduction => {
        const card = this.hand[reduction.cardIndex]
        if (card && card.id === reduction.cardId) {
          delete card.temporaryCost
        }
      })
      this.temporaryCostReductions = []
      this.updateHandDisplay()
    }
  }
}