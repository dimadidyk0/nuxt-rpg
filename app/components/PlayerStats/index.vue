<script setup lang="ts">
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const { level, xp, attack, defense, defenseBoost, isMaxLevel, currentLevelXp, nextLevelXp } =
  storeToRefs(player)

const progress = computed(() => {
  if (isMaxLevel.value || nextLevelXp.value === null) return 1

  return (xp.value - currentLevelXp.value) / (nextLevelXp.value - currentLevelXp.value)
})

const xpLabel = computed(() => (isMaxLevel.value ? 'MAX' : `${xp.value}/${nextLevelXp.value}`))
</script>

<template>
  <div class="stats">
    <div class="level">Lv {{ level }}</div>

    <div
      class="xp"
      :style="{ '--progress': `${progress * 100}%` }"
    >
      {{ xpLabel }}
    </div>

    <div class="stat attack">ATK {{ attack }}</div>
    <div class="stat defense">
      DEF {{ defense }}
      <span
        v-if="defenseBoost"
        class="boost"
        :title="`+${defenseBoost.amount} DEF for ${defenseBoost.remainingLevels} more levels`"
      >
        +{{ defenseBoost.amount }}·{{ defenseBoost.remainingLevels }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.level {
  color: var(--color-light-violet);
}

.xp {
  min-width: 140px;
  padding: 6px 10px;
  text-align: center;
  font-size: 10px;
  color: var(--color-white);
  border: 2px solid var(--color-light-violet);
  background: linear-gradient(
    to right,
    var(--color-muted-purple) 0%,
    var(--color-muted-purple) var(--progress),
    transparent var(--progress),
    transparent
  );
}

.attack {
  color: var(--color-coral-pink);
}

.defense {
  color: var(--color-sky-blue);
}

.boost {
  margin-left: 4px;
  padding: 2px 4px;
  font-size: 8px;
  color: var(--color-black);
  background: var(--color-bright-cyan);
}
</style>
