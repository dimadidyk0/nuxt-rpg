import { usePlayerStore } from '~/stores/player'
import { DEFAULT_TEXT, DUNGEON_PATH, RETURN_TEXT } from './constants'

export function useCampGreeting() {
  const router = useRouter()

  const greeting = computed(() => {
    const back = router.options.history.state.back

    return back === DUNGEON_PATH ? RETURN_TEXT : DEFAULT_TEXT
  })

  return { greeting }
}

export function useCampArrival() {
  const player = usePlayerStore()

  onMounted(() => player.clearDebuffs())
}

export function useCampRest() {
  const player = usePlayerStore()

  const canRest = computed(() => !player.isDead && player.health.current < player.health.max)

  function rest() {
    player.rest()
  }

  return { canRest, rest }
}
