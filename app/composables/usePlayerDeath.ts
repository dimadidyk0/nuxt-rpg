import { usePlayerStore } from '~/stores/player'

export function usePlayerDeath() {
  const player = usePlayerStore()

  watch(
    () => player.health.current,
    (current) => {
      if (current > 0) return

      player.die()
    },
    { immediate: true }
  )

  async function respawn() {
    if (player.phase !== 'dead') return

    player.respawn()
    await navigateTo('/')
  }

  return { respawn }
}
