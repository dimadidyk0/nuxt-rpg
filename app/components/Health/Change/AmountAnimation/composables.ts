import type { MaybeRefOrGetter } from 'vue'
import { ANGLES, DAMAGE_FALL_DISTANCE_PX, HEAL_RISE_DISTANCE_PX } from './constants'

export interface Popup {
  id: number
  amount: number
  drift: number
}

export function getDrift(id: number, amount: number): number {
  const distance = amount < 0 ? DAMAGE_FALL_DISTANCE_PX : HEAL_RISE_DISTANCE_PX
  const angle = (ANGLES[id % ANGLES.length]! * Math.PI) / 180

  return Math.tan(angle) * distance
}

export function useAmountAnimation(value: MaybeRefOrGetter<number>) {
  const popups = ref<Popup[]>([])

  let nextId = 0

  watch(
    () => toValue(value),
    (curr, prev) => {
      const amount = curr - prev
      if (amount === 0) return

      const id = nextId++
      popups.value.push({ id, amount, drift: getDrift(id, amount) })
    }
  )

  function removePopup(id: number) {
    popups.value = popups.value.filter((popup) => popup.id !== id)
  }

  return { popups, removePopup }
}
