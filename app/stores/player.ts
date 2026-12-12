import { ITEMS, type ItemId } from '~/constants/items'

export type PlayerPhase = 'alive' | 'dead' | 'respawned'

interface PlayerState {
  health: {
    current: number
    max: number
  }
  gold: number
  inventory: Partial<Record<ItemId, number>>
}

function createInitialState(): PlayerState {
  return {
    health: {
      current: 100,
      max: 100
    },
    gold: 30,
    inventory: {
      shield: 2,
      'health-potion': 10
    }
  }
}

export const usePlayerStore = defineStore(
  'player',
  () => {
    const initialState = createInitialState()

    const health = ref(initialState.health)
    const gold = ref(initialState.gold)
    const inventory = ref(initialState.inventory)
    const lastSave = ref<PlayerState>(createInitialState())
    const phase = ref<PlayerPhase>('alive')

    const isDead = computed(() => phase.value !== 'alive')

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
      health.value.max += amount
      health.value.max += Math.max(0, health.value.max)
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
    function drinkPotion() {
      if (isDead.value || health.value.current >= health.value.max) return
      if (!removeItem('health-potion')) return

      changeHealth(ITEMS['health-potion'].heal ?? 0)
    }

    //

    function save() {
      lastSave.value = {
        health: { ...health.value },
        gold: gold.value,
        inventory: { ...inventory.value }
      }
    }
    function loadLastSave() {
      health.value = { ...lastSave.value.health }
      gold.value = lastSave.value.gold
      inventory.value = { ...(lastSave.value.inventory ?? createInitialState().inventory) }
    }

    //

    function die() {
      if (phase.value !== 'alive') return

      phase.value = 'dead'
    }
    function respawn() {
      if (phase.value !== 'dead') return

      loadLastSave()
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
      //
      inventory,
      addItem,
      removeItem,
      drinkPotion,
      //
      lastSave,
      save,
      loadLastSave,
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
