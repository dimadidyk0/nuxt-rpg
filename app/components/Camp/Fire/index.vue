<script setup lang="ts">
const EMBERS = [
  { left: 42, delay: 0, drift: -8 },
  { left: 56, delay: 400, drift: 6 },
  { left: 48, delay: 900, drift: -4 },
  { left: 62, delay: 1300, drift: 10 },
  { left: 38, delay: 1700, drift: -10 },
  { left: 52, delay: 2200, drift: 4 }
]
</script>

<template>
  <div class="fire">
    <div class="glow" />

    <span
      v-for="(ember, index) in EMBERS"
      :key="index"
      class="ember"
      :style="{
        left: `${ember.left}%`,
        animationDelay: `${ember.delay}ms`,
        '--drift': `${ember.drift}px`
      }"
    />

    <div class="flame outer" />
    <div class="flame middle" />
    <div class="flame inner" />

    <div class="log left" />
    <div class="log right" />
  </div>
</template>

<style scoped>
.fire {
  position: relative;
  width: 160px;
  height: 180px;
}

.glow {
  position: absolute;
  bottom: -40px;
  left: 50%;
  width: 320px;
  height: 200px;
  transform: translateX(-50%);
  background: radial-gradient(ellipse, rgb(243 168 51 / 35%) 0%, transparent 65%);
  animation: glow 2.4s ease-in-out infinite;
}

.flame {
  position: absolute;
  bottom: 28px;
  left: 50%;
  transform-origin: bottom center;
  animation: flicker 0.6s steps(3) infinite;
}

.outer {
  width: 72px;
  height: 104px;
  margin-left: -36px;
  background: var(--color-bright-red);
  clip-path: polygon(50% 0, 70% 30%, 100% 55%, 88% 100%, 12% 100%, 0 55%, 30% 30%);
}

.middle {
  width: 48px;
  height: 76px;
  margin-left: -24px;
  background: var(--color-burnt-orange);
  clip-path: polygon(50% 0, 75% 35%, 100% 65%, 85% 100%, 15% 100%, 0 65%, 25% 35%);
  animation-duration: 0.5s;
  animation-delay: 0.1s;
}

.inner {
  width: 24px;
  height: 44px;
  margin-left: -12px;
  background: var(--color-pale-yellow);
  clip-path: polygon(50% 0, 100% 60%, 80% 100%, 20% 100%, 0 60%);
  animation-duration: 0.4s;
  animation-delay: 0.2s;
}

.log {
  position: absolute;
  bottom: 16px;
  left: 50%;
  width: 96px;
  height: 16px;
  margin-left: -48px;
  background: var(--color-wood-brown);
  border: 2px solid var(--color-dark-brown);
}

.log.left {
  transform: rotate(14deg);
}

.log.right {
  transform: rotate(-14deg);
}

.ember {
  position: absolute;
  bottom: 60px;
  width: 4px;
  height: 4px;
  background: var(--color-golden-orange);
  opacity: 0;
  animation: ember 2.6s ease-out infinite;
}

@keyframes flicker {
  0% {
    transform: scaleY(1) scaleX(1);
  }
  33% {
    transform: scaleY(1.08) scaleX(0.94);
  }
  66% {
    transform: scaleY(0.94) scaleX(1.04);
  }
  100% {
    transform: scaleY(1) scaleX(1);
  }
}

@keyframes glow {
  0%,
  100% {
    opacity: 0.8;
  }
  50% {
    opacity: 1;
  }
}

@keyframes ember {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }
  15% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--drift), -120px);
  }
}
</style>
