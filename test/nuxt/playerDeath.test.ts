import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { usePlayerStore } from '~/stores/player'
import { usePlayerDeath } from '~/composables/usePlayerDeath'

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))

mockNuxtImport('navigateTo', () => navigateToMock)

async function mountDeathWatcher() {
  let death!: ReturnType<typeof usePlayerDeath>

  await mountSuspended(
    defineComponent({
      setup() {
        death = usePlayerDeath()
        return () => null
      }
    })
  )

  return death
}

describe('player store training', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('raises attack and defense and charges gold', () => {
    const player = usePlayerStore()
    player.addGold(1000)

    expect(player.train('attack')).toBe(true)
    expect(player.train('defense')).toBe(true)

    expect(player.attack).toBe(1)
    expect(player.defense).toBe(1)
    expect(player.gold).toBe(1030 - 40 - 40)
  })

  it('raises max health and heals by the same amount', () => {
    const player = usePlayerStore()
    player.addGold(100)
    player.changeHealth(-50)

    player.train('health')

    expect(player.health).toEqual({ current: 60, max: 110 })
  })

  it('gets more expensive with every purchase', () => {
    const player = usePlayerStore()
    player.addGold(1000)

    expect(player.trainingCost('attack')).toBe(40)
    player.train('attack')
    expect(player.trainingCost('attack')).toBe(60)
    player.train('attack')
    expect(player.trainingCost('attack')).toBe(80)
  })

  it('refuses without enough gold or when dead', () => {
    const player = usePlayerStore()

    expect(player.train('attack')).toBe(false)
    expect(player.gold).toBe(30)

    player.addGold(1000)
    player.changeHealth(-1000)
    player.die()

    expect(player.train('attack')).toBe(false)
    expect(player.training.attack).toBe(0)
  })
})

describe('player store phase', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts alive', () => {
    const player = usePlayerStore()

    expect(player.phase).toBe('alive')
    expect(player.isDead).toBe(false)
  })

  it('goes through dead, respawned and back to alive', () => {
    const player = usePlayerStore()
    player.changeHealth(-1000)

    player.die()
    expect(player.phase).toBe('dead')
    expect(player.isDead).toBe(true)
    expect(player.health.current).toBe(0)

    player.respawn()
    expect(player.phase).toBe('respawned')
    expect(player.isDead).toBe(true)
    expect(player.health.current).toBe(100)

    player.revive()
    expect(player.phase).toBe('alive')
    expect(player.isDead).toBe(false)
  })

  it('starts a new run on respawn', () => {
    const player = usePlayerStore()
    player.addGold(100)
    player.train('attack')
    player.changeHealth(-1000)

    player.die()
    player.respawn()

    expect(player.health).toEqual({ current: 100, max: 100 })
    expect(player.gold).toBe(30)
    expect(player.training.attack).toBe(0)
  })

  it('does not share state between runs', () => {
    const player = usePlayerStore()

    for (let run = 0; run < 2; run++) {
      player.changeHealth(-1000)
      player.die()
      player.respawn()
      player.revive()
      player.changeHealth(-30)
    }

    player.changeHealth(-1000)
    player.die()
    player.respawn()

    expect(player.health).toEqual({ current: 100, max: 100 })
  })

  it('ignores transitions in the wrong phase', () => {
    const player = usePlayerStore()
    player.changeHealth(-10)

    player.respawn()
    player.revive()
    expect(player.phase).toBe('alive')
    expect(player.health.current).toBe(90)

    player.die()
    player.die()
    player.revive()
    expect(player.phase).toBe('dead')
  })
})

describe('usePlayerDeath', () => {
  let player: ReturnType<typeof usePlayerStore>

  beforeEach(() => {
    setActivePinia(useNuxtApp().$pinia as Pinia)
    player = usePlayerStore()
    player.$patch({
      health: { current: 100, max: 100 },
      gold: 30,
      phase: 'alive'
    })
    navigateToMock.mockClear()
  })

  it('does nothing while the player is alive', async () => {
    await mountDeathWatcher()

    player.changeHealth(-99)
    await nextTick()

    expect(player.phase).toBe('alive')
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('kills the player without resetting yet when health reaches zero', async () => {
    await mountDeathWatcher()

    player.changeHealth(-1000)
    await nextTick()

    expect(player.phase).toBe('dead')
    expect(player.health.current).toBe(0)
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('kills a player who was already dead on load', async () => {
    player.changeHealth(-1000)

    await mountDeathWatcher()

    expect(player.phase).toBe('dead')
  })

  it('respawns the player and redirects home', async () => {
    const { respawn } = await mountDeathWatcher()

    player.changeHealth(-1000)
    await nextTick()
    await respawn()

    expect(player.phase).toBe('respawned')
    expect(player.health.current).toBe(100)
    expect(navigateToMock).toHaveBeenCalledWith('/')
  })

  it('does not redirect when the player is not dead', async () => {
    const { respawn } = await mountDeathWatcher()

    await respawn()

    expect(player.phase).toBe('alive')
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('shares the phase between every caller', async () => {
    const first = await mountDeathWatcher()
    const second = await mountDeathWatcher()

    player.changeHealth(-1000)
    await nextTick()
    await first.respawn()
    await second.respawn()

    expect(player.phase).toBe('respawned')
    expect(navigateToMock).toHaveBeenCalledTimes(1)
  })

  it('does not persist the phase', async () => {
    player.changeHealth(-1000)
    player.die()
    await nextTick()

    const saved = JSON.parse(localStorage.getItem('player') ?? '{}')

    expect(saved.health.current).toBe(0)
    expect(saved).not.toHaveProperty('phase')
  })
})
