import type { MaybeRefOrGetter } from 'vue'
import { PARTICLES, type ParticleConfig } from './constants'

export interface Particle extends ParticleConfig {
  id: number
}

export function useHealAnimation(value: MaybeRefOrGetter<number>) {
  const particles = ref<Particle[]>([])

  let nextId = 0

  watch(
    () => toValue(value),
    (curr, prev) => {
      if (curr <= prev) return

      particles.value.push(...PARTICLES.map((config) => ({ ...config, id: nextId++ })))
    }
  )

  function removeParticle(id: number) {
    particles.value = particles.value.filter((particle) => particle.id !== id)
  }

  return { particles, removeParticle }
}
