import type { Ref } from 'vue'
import { usePlayerStore } from '~/stores/player'
import {
  SHAKE_DURATION_MS,
  LOW_HP_RATIO,
  HALF_HP_RATIO,
  DAMAGE_STRENGTH_LOW_HP,
  DAMAGE_STRENGTH_HALF_HP,
  DAMAGE_STRENGTH_DEFAULT,
  SHAKE_OFFSETS
} from './constants'

export interface Flash {
  id: number
  strength: number
}

export function getDamageStrength(ratio: number): number {
  if (ratio < LOW_HP_RATIO) return DAMAGE_STRENGTH_LOW_HP
  if (ratio < HALF_HP_RATIO) return DAMAGE_STRENGTH_HALF_HP

  return DAMAGE_STRENGTH_DEFAULT
}

function shake(element: HTMLElement | null, strength: number) {
  if (!element) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const keyframes = SHAKE_OFFSETS.map(([x, y]) => ({
    transform: `translate(${x * strength}px, ${y * strength}px)`
  }))

  element.animate(keyframes, { duration: SHAKE_DURATION_MS, easing: 'linear' })
}

export function useDamageEffect(content: Readonly<Ref<HTMLElement | null>>) {
  const store = usePlayerStore()
  const { health } = storeToRefs(store)

  const flash = ref<Flash | null>(null)

  let nextId = 0

  watch(
    () => health.value.current,
    (curr, prev) => {
      if (curr >= prev) return

      const strength = getDamageStrength(curr / health.value.max)
      flash.value = { id: nextId++, strength }
      shake(content.value, strength)
    }
  )

  return { flash }
}
