<script setup lang="ts">
import { PERK_CHOICES, PERKS } from '~/constants/progression'
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const { pendingPerkLevels } = storeToRefs(player)

const perkLevel = computed(() => pendingPerkLevels.value[0] ?? null)
const options = computed(() =>
  perkLevel.value === null ? [] : (PERK_CHOICES[perkLevel.value] ?? []).map((id) => PERKS[id])
)
</script>

<template>
  <Transition name="perk">
    <div
      v-if="perkLevel !== null"
      class="screen"
    >
      <h2 class="title">Level {{ perkLevel }}!</h2>
      <p class="text">Choose a perk</p>

      <div class="options">
        <button
          v-for="perk in options"
          :key="perk.id"
          type="button"
          class="option"
          @click="player.choosePerk(perkLevel, perk.id)"
        >
          <span class="name">{{ perk.name }}</span>
          <span class="description">{{ perk.description }}</span>
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.screen {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  text-align: center;
  background: rgb(16 18 28 / 90%);
}

.title {
  margin: 0;
  font-size: 32px;
  color: var(--color-light-violet);
  text-shadow: 4px 4px 0 var(--color-black);
}

.text {
  margin: 0;
  font-size: 14px;
  color: var(--color-gray-lilac);
}

.options {
  display: flex;
  gap: 16px;
  margin-top: 16px;
}

.option {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 200px;
  padding: 20px 16px;
  border: 2px solid var(--color-light-violet);
  background: var(--color-dark-purple);
  color: var(--color-white);
  transition:
    scale 0.1s ease-in,
    background-color 0.1s ease-out;

  @media (hover: hover) {
    &:hover {
      background-color: var(--color-muted-purple);
      scale: 1.05;
    }
  }
}

.name {
  font-size: 14px;
  color: var(--color-light-violet);
}

.description {
  font-size: 10px;
  color: var(--color-gray-lilac);
}

.perk-enter-active,
.perk-leave-active {
  transition: opacity 0.3s ease-out;
}

.perk-enter-from,
.perk-leave-to {
  opacity: 0;
}
</style>
