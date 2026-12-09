<script setup lang="ts">
interface Props {
  value: number
}

interface Popup {
  id: number
  amount: number
  drift: number
}

const ANGLES = [0, 30, -20, 45, -40, 10, -5, 25, -35, 15, -45, 5]
const DAMAGE_FALL_DISTANCE_PX = 40
const HEAL_RISE_DISTANCE_PX = 60

function getDrift(id: number, amount: number): number {
  const distance = amount < 0 ? DAMAGE_FALL_DISTANCE_PX : HEAL_RISE_DISTANCE_PX
  const angle = (ANGLES[id % ANGLES.length]! * Math.PI) / 180

  return Math.tan(angle) * distance
}

const props = defineProps<Props>()
const popups = ref<Popup[]>([])

let nextId = 0

watch(
  () => props.value,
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
</script>

<template>
  <div class="popups">
    <span
      v-for="popup in popups"
      :key="popup.id"
      class="popup"
      :class="popup.amount < 0 ? 'damage' : 'heal'"
      :style="{ '--drift': `${popup.drift}px` }"
      @animationend="removePopup(popup.id)"
    >
      {{ popup.amount > 0 ? '+' : '' }}{{ popup.amount }}
    </span>
  </div>
</template>

<style scoped>
.popups {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.popup {
  position: absolute;
  bottom: 100%;
  left: 50%;
  font-size: 20px;
  font-weight: bold;
  white-space: nowrap;
  text-shadow: 2px 2px 0 var(--color-black);
}

.damage {
  color: var(--color-bright-red);
  animation:
    bounce-fall 0.9s forwards,
    drift 0.9s linear forwards;
}

.heal {
  color: var(--color-grass-green);
  animation:
    fly-up 0.9s ease-out forwards,
    drift 0.9s ease-out forwards;
}

@keyframes bounce-fall {
  0% {
    transform: translate(-50%, 0);
    opacity: 1;
    animation-timing-function: ease-out;
  }
  30% {
    transform: translate(-50%, -28px);
    opacity: 1;
    animation-timing-function: ease-in;
  }
  100% {
    transform: translate(-50%, 40px);
    opacity: 0;
  }
}

@keyframes fly-up {
  0% {
    transform: translate(-50%, 0) scale(0.8);
    opacity: 1;
  }
  20% {
    transform: translate(-50%, -10px) scale(1.1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -60px) scale(1);
    opacity: 0;
  }
}

@keyframes drift {
  to {
    translate: var(--drift) 0;
  }
}
</style>
