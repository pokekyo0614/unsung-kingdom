export default class GoldManager {
  constructor (storage) {
    this.storage = storage
  }

  get current () {
    return this.storage.state.gold || 0
  }

  canAfford (amount) {
    return this.current >= amount
  }

  spend (amount) {
    if (!this.canAfford(amount)) {
      return false
    }
    this.storage.state.gold -= amount
    return true
  }

  earn (amount) {
    this.storage.state.gold += amount
    return true
  }

  set (amount) {
    this.storage.state.gold = Math.max(0, amount)
  }
}