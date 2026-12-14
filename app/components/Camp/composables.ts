import { DEFAULT_TEXT, DUNGEON_PATH, RETURN_TEXT } from './constants'

export function useCampGreeting() {
  const router = useRouter()

  const greeting = computed(() => {
    const back = router.options.history.state.back

    return back === DUNGEON_PATH ? RETURN_TEXT : DEFAULT_TEXT
  })

  return { greeting }
}
