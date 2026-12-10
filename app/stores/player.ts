interface PlayerState {
  health: {
    current: number
    max: number
  }
  gold: number
}

function createInitialState(): PlayerState {
  return {
    health: {
      current: 100,
      max: 100
    },
    gold: 30
  }
}

export const usePlayerStore = defineStore(
  'player',
  () => {
    const initialState = createInitialState()

    const health = ref(initialState.health)
    const gold = ref(initialState.gold)
    const lastSave = ref<PlayerState>(createInitialState())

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

    function save() {
      lastSave.value = {
        health: { ...health.value },
        gold: gold.value
      }
    }
    function loadLastSave() {
      health.value = { ...lastSave.value.health }
      gold.value = lastSave.value.gold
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
      lastSave,
      save,
      loadLastSave
    }
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage()
    }
  }
)
