export const LOG_EVENT_TYPES = [
  'health-changed',
  'gold-changed',
  'entered-dungeon',
  'died',
  'respawned',
  'level-up',
  'enemy-defeated',
  'item-found',
  'searched',
  'item-bought',
  'item-used',
  'boost-expired',
  'gear-broken',
  'item-shattered',
  'potions-blocked',
  'debuffs-cleared'
] as const

export type LogEvent =
  | { type: 'health-changed'; amount: number; current: number }
  | { type: 'gold-changed'; amount: number; total: number }
  | { type: 'entered-dungeon' }
  | { type: 'died' }
  | { type: 'respawned' }
  | { type: 'level-up'; level: number }
  | { type: 'enemy-defeated'; enemy: string; xp: number }
  | { type: 'item-found'; item: string; quantity: number }
  | { type: 'item-bought'; item: string; price: number; total: number }
  | { type: 'item-used'; item: string }
  | { type: 'boost-expired'; item: string }
  | { type: 'gear-broken'; enemy: string; item: string }
  | { type: 'item-shattered'; enemy: string; item: string }
  | { type: 'potions-blocked'; enemy: string; turns: number }
  | { type: 'debuffs-cleared' }
  | { type: 'searched'; enemy: string; result: 'gold' | 'items' | 'trap' | 'nothing' }

export type LogEntry = LogEvent & {
  id: number
  time: number
}

export const MAX_LOG_ENTRIES = 200

export const useActivityLogStore = defineStore(
  'activityLog',
  () => {
    const entries = ref<LogEntry[]>([])

    function add(event: LogEvent) {
      const id = (entries.value.at(-1)?.id ?? 0) + 1

      entries.value.push({ ...event, id, time: Date.now() })

      if (entries.value.length > MAX_LOG_ENTRIES) {
        entries.value = entries.value.slice(-MAX_LOG_ENTRIES)
      }
    }
    function clear() {
      entries.value = []
    }

    return {
      entries,
      add,
      clear
    }
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      afterHydrate: ({ store }) => {
        const types: readonly string[] = LOG_EVENT_TYPES

        store.entries = store.entries.filter((entry: LogEntry) => types.includes(entry.type))
      }
    }
  }
)
