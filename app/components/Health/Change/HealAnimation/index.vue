<script setup lang="ts">
import { useHealAnimation } from './composables'

interface Props {
  value: number
}

const props = defineProps<Props>()

const { particles, removeParticle } = useHealAnimation(() => props.value)
</script>

<template>
  <div class="particles">
    <span
      v-for="particle in particles"
      :key="particle.id"
      class="particle"
      :class="particle.color"
      :style="{
        left: `${particle.left}%`,
        bottom: `${particle.bottom}%`,
        '--size': `${particle.size}px`,
        '--rise': `${-particle.rise}px`,
        '--drift': `${particle.drift}px`,
        animationDelay: `${particle.delay}ms`
      }"
      @animationend="removeParticle(particle.id)"
    />
  </div>
</template>

<style scoped>
.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: var(--size);
  height: var(--size);
  opacity: 0;
  animation: rise 0.9s ease-out forwards;
}

.grass {
  background: var(--color-grass-green);
}

.lime {
  background: var(--color-lime-green);
}

.mint {
  background: var(--color-mint-green);
}

@keyframes rise {
  0% {
    transform: translate(0, 0);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  50% {
    transform: translate(var(--drift), calc(var(--rise) / 2));
    opacity: 1;
  }
  100% {
    transform: translate(calc(var(--drift) * -1), var(--rise));
    opacity: 0;
  }
}
</style>
