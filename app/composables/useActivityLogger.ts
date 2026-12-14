import type { Router } from 'vue-router'
import { ITEMS, type ItemId } from '~/constants/items'
import { useActivityLogStore } from '~/stores/activityLog'
import { useDungeonStore } from '~/stores/dungeon'
import { useEnemyStore } from '~/stores/enemy'
import { usePlayerStore } from '~/stores/player'

type ActivityLogStore = ReturnType<typeof useActivityLogStore>
type PlayerStore = ReturnType<typeof usePlayerStore>
type DungeonStore = ReturnType<typeof useDungeonStore>
type EnemyStore = ReturnType<typeof useEnemyStore>

const DUNGEON_PATH = '/dungeon'

export function logPlayerActions(player: PlayerStore, log: ActivityLogStore) {
  return player.$onAction(({ name, args, after }) => {
    const before = {
      health: player.health.current,
      gold: player.gold,
      phase: player.phase,
      level: player.level
    }

    after(() => {
      const healthDelta = player.health.current - before.health
      const goldDelta = player.gold - before.gold
      const phaseChanged = player.phase !== before.phase

      switch (name) {
        case 'changeHealth':
        case 'drinkPotion':
        case 'takeDamage':
        case 'choosePerk':
          if (healthDelta !== 0) {
            log.add({ type: 'health-changed', amount: healthDelta, current: player.health.current })
          }
          break
        case 'addGold':
        case 'removeGold':
          if (goldDelta !== 0) {
            log.add({ type: 'gold-changed', amount: goldDelta, total: player.gold })
          }
          break
        case 'buyItem': {
          const [id] = args as [ItemId]
          if (goldDelta < 0) {
            log.add({
              type: 'item-bought',
              item: ITEMS[id].name,
              price: -goldDelta,
              total: player.gold
            })
          }
          break
        }
        case 'addXp':
          if (player.level !== before.level) log.add({ type: 'level-up', level: player.level })
          break
        case 'die':
          if (phaseChanged) log.add({ type: 'died' })
          break
        case 'respawn':
          if (phaseChanged) log.add({ type: 'respawned' })
          break
      }
    })
  })
}

export function logDungeonEvents(dungeon: DungeonStore, enemy: EnemyStore, log: ActivityLogStore) {
  const stopDrop = watch(
    () => dungeon.drop,
    (drop) => {
      if (!drop) return

      log.add({ type: 'enemy-defeated', enemy: enemy.info.name, xp: drop.xp })
      if (drop.potions > 0) log.add({ type: 'item-found', item: ITEMS['health-potion'].name })
    },
    { flush: 'sync' }
  )

  const stopSearch = watch(
    () => dungeon.search,
    (search) => {
      if (!search) return

      log.add({ type: 'searched', enemy: enemy.info.name, result: search.type })
    },
    { flush: 'sync' }
  )

  return () => {
    stopDrop()
    stopSearch()
  }
}

export function logNavigation(router: Router, log: ActivityLogStore) {
  return router.afterEach((to, from, failure) => {
    if (failure || to.path === from.path) return

    if (to.path === DUNGEON_PATH) {
      log.add({ type: 'entered-dungeon' })
    }
  })
}

export function useActivityLogger() {
  const log = useActivityLogStore()

  logPlayerActions(usePlayerStore(), log)
  logDungeonEvents(useDungeonStore(), useEnemyStore(), log)
  logNavigation(useRouter(), log)
}
