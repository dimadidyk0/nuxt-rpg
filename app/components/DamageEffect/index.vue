<script setup lang="ts">
import { useDamageEffect } from './composables'

const content = useTemplateRef<HTMLDivElement>('content')
const { flash } = useDamageEffect(content)
</script>

<template>
  <div
    ref="content"
    class="content"
  >
    <slot />
  </div>

  <div
    v-if="flash"
    :key="flash.id"
    class="flash"
    :style="{ '--strength': flash.strength }"
  />
</template>

<style scoped>
.content {
  height: 100%;
}

.flash {
  position: fixed;
  inset: 0;
  z-index: 100;
  pointer-events: none;
  box-shadow:
    inset 0 0 0 calc(8px * var(--strength)) var(--color-bright-red),
    inset 0 0 calc(80px * var(--strength)) var(--color-crimson);
  animation: flash 0.5s ease-out forwards;
}

@keyframes flash {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
