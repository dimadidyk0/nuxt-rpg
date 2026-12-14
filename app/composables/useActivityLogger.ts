import type { Router } from 'vue-router'
import { useActivityLogStore } from '~/stores/activityLog'
import { usePlayerStore } from '~/stores/player'

type ActivityLogStore = ReturnType<typeof useActivityLogStore>
type PlayerStore = ReturnType<typeof usePlayerStore>

const DUNGEON_PATH = '/dungeon'

export function logPlayerActions(player: PlayerStore, log: ActivityLogStore) {
  return player.$onAction(({ name, after }) => {
    const before = {
      health: player.health.current,
      gold: player.gold,
      phase: player.phase
    }

    after(() => {
      const healthDelta = player.health.current - before.health
      const goldDelta = player.gold - before.gold
      const phaseChanged = player.phase !== before.phase

      switch (name) {
        case 'changeHealth':
        case 'drinkPotion':
        case 'takeDamage':
        case 'addXp':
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
        case 'save':
          log.add({ type: 'saved' })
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
  logNavigation(useRouter(), log)
}
