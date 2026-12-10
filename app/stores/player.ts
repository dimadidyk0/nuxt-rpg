export type PlayerPhase = 'alive' | 'dead' | 'respawned'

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
