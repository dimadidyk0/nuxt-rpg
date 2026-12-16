import { usePlayerStore } from '~/stores/player'

export function usePlayerLevel() {
  const player = usePlayerStore()
  const { level, xp, isMaxLevel, currentLevelXp, nextLevelXp } = storeToRefs(player)

  const progress = computed(() => {
    if (isMaxLevel.value || nextLevelXp.value === null) return 1

    return (xp.value - currentLevelXp.value) / (nextLevelXp.value - currentLevelXp.value)
  })

  const xpLabel = computed(() => (isMaxLevel.value ? 'MAX' : `${xp.value}/${nextLevelXp.value}`))

  return { level, progress, xpLabel }
}
