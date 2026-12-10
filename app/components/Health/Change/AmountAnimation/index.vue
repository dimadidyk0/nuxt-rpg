<script setup lang="ts">
import { useAmountAnimation } from './composables'

interface Props {
  value: number
}

const props = defineProps<Props>()

const { popups, removePopup } = useAmountAnimation(() => props.value)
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
