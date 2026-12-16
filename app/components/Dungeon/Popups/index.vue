<script setup lang="ts">
import { useDungeonPopups } from './composables'

const { popups, remove } = useDungeonPopups()
</script>

<template>
  <div class="popups">
    <span
      v-for="popup in popups"
      :key="popup.id"
      class="popup"
      :class="popup.kind"
      :style="{ '--offset': `${popup.offset}px`, animationDelay: `${popup.delay}ms` }"
      @animationend="remove(popup.id)"
    >
      <NuxtImg
        v-if="popup.image"
        :src="popup.image"
        class="icon"
        width="24"
        height="24"
        :alt="popup.text"
      />
      {{ popup.text }}
    </span>
  </div>
</template>

<style scoped>
.popups {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.popup {
  position: absolute;
  top: 35%;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 16px;
  white-space: nowrap;
  text-shadow: 2px 2px 0 var(--color-black);
  opacity: 0;
  animation: rise 1.4s ease-out both;
}

.icon {
  image-rendering: pixelated;
}

.xp {
  color: var(--color-light-violet);
}

.gold {
  color: var(--color-sand-gold);
}

.item {
  color: var(--color-grass-green);
}

.nothing {
  color: var(--color-gray-lilac);
}

.crit {
  top: 25%;
  font-size: 24px;
  color: var(--color-golden-orange);
  text-shadow:
    3px 3px 0 var(--color-black),
    0 0 10px var(--color-bright-red);
  animation: boom 0.9s ease-out both;
}

.debuff {
  top: 45%;
  font-size: 22px;
  color: var(--color-light-violet);
  text-shadow:
    3px 3px 0 var(--color-black),
    0 0 10px var(--color-crimson);
  animation: boom 1.4s ease-out both;
}

.trap {
  top: 40%;
  font-size: 32px;
  color: var(--color-bright-red);
  text-shadow:
    3px 3px 0 var(--color-black),
    0 0 12px var(--color-golden-orange);
  animation: boom 1.2s ease-out both;
}

@keyframes rise {
  0% {
    opacity: 0;
    transform: translate(calc(-50% + var(--offset)), 12px) scale(0.8);
  }
  15% {
    opacity: 1;
    transform: translate(calc(-50% + var(--offset)), 0) scale(1.15);
  }
  30% {
    transform: translate(calc(-50% + var(--offset)), -8px) scale(1);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--offset)), -72px) scale(1);
  }
}

@keyframes boom {
  0% {
    opacity: 0;
    transform: translate(-50%, 0) scale(0.4);
  }
  12% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1.6);
  }
  20% {
    transform: translate(calc(-50% - 6px), 2px) scale(1.3);
  }
  28% {
    transform: translate(calc(-50% + 6px), -2px) scale(1.3);
  }
  36% {
    transform: translate(-50%, 0) scale(1.3);
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -24px) scale(1.3);
  }
}
</style>
