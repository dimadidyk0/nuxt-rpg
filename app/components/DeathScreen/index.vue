<script setup lang="ts">
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const { phase } = storeToRefs(player)
const { respawn } = usePlayerDeath()
</script>

<template>
  <Transition
    name="death"
    @after-enter="respawn"
  >
    <div
      v-if="phase !== 'alive'"
      class="screen"
    >
      <h2 class="title">You died</h2>

      <button
        type="button"
        class="button"
        :class="{ visible: phase !== 'dead' }"
        :disabled="phase === 'dead'"
        @click="player.revive"
      >
        Restart from the last save
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.screen {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 24px;
  text-align: center;
  background: radial-gradient(circle, var(--color-black) 40%, var(--color-burgundy) 140%);
}

.title {
  margin: 0;
  font-size: 48px;
  color: var(--color-bright-red);
  text-shadow: 4px 4px 0 var(--color-black);
  animation: title 1.2s ease-out;
  will-change: transform, opacity;
}

.button {
  margin-top: 16px;
  padding: 12px 24px;
  font-size: 18px;
  border: 2px solid var(--color-bright-red);
  background: var(--color-crimson);
  color: var(--color-white);
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition:
    opacity 0.4s ease-out,
    transform 0.4s ease-out,
    visibility 0s linear 0.4s;
}

.button.visible {
  opacity: 1;
  visibility: visible;
  transform: none;
  transition:
    opacity 0.4s ease-out 0.3s,
    transform 0.4s ease-out 0.3s,
    visibility 0s linear 0.3s;
}

.death-enter-active {
  transition: opacity 0.8s ease-in;
}

.death-leave-active {
  transition: opacity 0.5s ease-out;
}

.death-enter-from,
.death-leave-to {
  opacity: 0;
}

@keyframes title {
  from {
    opacity: 0;
    transform: scale(1.4);
  }
}
</style>
