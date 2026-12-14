import { ITEMS, type ItemId } from '~/constants/items'
import {
  ATTACK_PER_LEVEL,
  BASE_ATTACK,
  BASE_DEFENSE,
  BASE_MAX_HEALTH,
  DEFENSE_PER_LEVEL,
  DEFENSE_SCALE,
  HEALTH_PER_LEVEL,
  MAX_LEVEL,
  PERK_CHOICES,
  PERK_DEFENSE_BONUS,
  PERK_LEVELS,
  PERK_MAX_HEALTH_BONUS,
  XP_THRESHOLDS,
  type PerkId
} from '~/constants/progression'

export type PlayerPhase = 'alive' | 'dead' | 'respawned'

interface PlayerState {
  health: {
    current: number
    max: number
  }
  gold: number
  inventory: Partial<Record<ItemId, number>>
  xp: number
  level: number
  perks: Partial<Record<number, PerkId>>
}

function createInitialState(): PlayerState {
  return {
    health: {
      current: BASE_MAX_HEALTH,
      max: BASE_MAX_HEALTH
    },
    gold: 30,
    inventory: {
      shield: 2,
      'health-potion': 10
    },
    xp: 0,
    level: 0,
    perks: {}
  }
}

export const usePlayerStore = defineStore(
  'player',
  () => {
    const initialState = createInitialState()

    const health = ref(initialState.health)
    const gold = ref(initialState.gold)
    const inventory = ref(initialState.inventory)
    const xp = ref(initialState.xp)
    const level = ref(initialState.level)
    const perks = ref(initialState.perks)
    const phase = ref<PlayerPhase>('alive')
    const defenseBoost = ref<{ amount: number; remainingLevels: number } | null>(null)

    const isDead = computed(() => phase.value !== 'alive')

    const perkDefense = computed(
      () =>
        Object.values(perks.value).filter((perk) => perk === 'defense').length * PERK_DEFENSE_BONUS
    )

    const attack = computed(() => BASE_ATTACK + level.value * ATTACK_PER_LEVEL)
    const defense = computed(
      () =>
        BASE_DEFENSE +
        level.value * DEFENSE_PER_LEVEL +
        perkDefense.value +
        (defenseBoost.value?.amount ?? 0)
    )

    const isMaxLevel = computed(() => level.value >= MAX_LEVEL)
    const currentLevelXp = computed(() => XP_THRESHOLDS[level.value] ?? 0)
    const nextLevelXp = computed(() => XP_THRESHOLDS[level.value + 1] ?? null)
    const pendingPerkLevels = computed(() =>
      PERK_LEVELS.filter((perkLevel) => perkLevel <= level.value && !perks.value[perkLevel])
    )

    function addGold(amount: number) {
      gold.value += amount
    }
    function removeGold(amount: number) {
      gold.value -= amount
      gold.value = Math.max(0, gold.value)
    }

    //

    function changeHealth(amount: number) {
      health.value.current += amount
      health.value.current = Math.min(health.value.max, health.value.current)
      health.value.current = Math.max(0, health.value.current)
    }
    function changeMaxHealth(amount: number) {
      health.value.max = Math.max(1, health.value.max + amount)
      if (amount > 0) health.value.current += amount
      health.value.current = Math.min(health.value.max, health.value.current)
    }
    function takeDamage(rawDamage: number) {
      const damage = Math.round((rawDamage * DEFENSE_SCALE) / (DEFENSE_SCALE + defense.value))

      changeHealth(-Math.max(1, damage))
    }

    //

    function levelUp() {
      level.value++
      changeMaxHealth(HEALTH_PER_LEVEL)
    }
    function addXp(amount: number) {
      if (isMaxLevel.value || amount <= 0) return

      xp.value += amount

      while (nextLevelXp.value !== null && xp.value >= nextLevelXp.value) {
        levelUp()
      }

      if (isMaxLevel.value) xp.value = XP_THRESHOLDS[MAX_LEVEL]!
    }
    function choosePerk(perkLevel: number, perkId: PerkId) {
      if (!pendingPerkLevels.value.includes(perkLevel)) return
      if (!PERK_CHOICES[perkLevel]?.includes(perkId)) return

      perks.value[perkLevel] = perkId

      if (perkId === 'max-health') changeMaxHealth(PERK_MAX_HEALTH_BONUS)
    }

    //

    function addItem(id: ItemId, quantity = 1) {
      inventory.value[id] = (inventory.value[id] ?? 0) + quantity
    }
    function removeItem(id: ItemId, quantity = 1): boolean {
      const current = inventory.value[id] ?? 0
      if (current < quantity) return false

      inventory.value[id] = current - quantity

      return true
    }
    function buyItem(id: ItemId): boolean {
      const { price } = ITEMS[id]
      if (isDead.value || gold.value < price) return false

      gold.value -= price
      addItem(id)

      return true
    }
    function useShield() {
      const boost = ITEMS.shield.defenseBoost
      if (!boost || isDead.value || defenseBoost.value) return
      if (!removeItem('shield')) return

      defenseBoost.value = { amount: boost.amount, remainingLevels: boost.levels }
    }
    function tickBoosts() {
      if (!defenseBoost.value) return

      defenseBoost.value.remainingLevels--
      if (defenseBoost.value.remainingLevels <= 0) defenseBoost.value = null
    }
    function drinkPotion() {
      if (isDead.value || health.value.current >= health.value.max) return
      if (!removeItem('health-potion')) return

      changeHealth(ITEMS['health-potion'].heal ?? 0)
    }

    //

    function reset() {
      const state = createInitialState()

      health.value = state.health
      gold.value = state.gold
      inventory.value = state.inventory
      xp.value = state.xp
      level.value = state.level
      perks.value = state.perks
      defenseBoost.value = null
    }

    //

    function die() {
      if (phase.value !== 'alive') return

      phase.value = 'dead'
    }
    function respawn() {
      if (phase.value !== 'dead') return

      reset()
      phase.value = 'respawned'
    }
    function revive() {
      if (phase.value !== 'respawned') return

      phase.value = 'alive'
    }

    return {
      gold,
      addGold,
      removeGold,
      //
      health,
      changeHealth,
      changeMaxHealth,
      takeDamage,
      //
      xp,
      level,
      perks,
      attack,
      defense,
      isMaxLevel,
      currentLevelXp,
      nextLevelXp,
      pendingPerkLevels,
      addXp,
      choosePerk,
      //
      inventory,
      addItem,
      removeItem,
      drinkPotion,
      buyItem,
      defenseBoost,
      useShield,
      tickBoosts,
      //
      //
      phase,
      isDead,
      die,
      respawn,
      revive
    }
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      omit: ['phase']
    }
  }
)
