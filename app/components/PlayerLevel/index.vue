<script setup lang="ts">
import { usePlayerLevel } from './composables'

const { level, progress, xpLabel } = usePlayerLevel()
</script>

<template>
  <div class="player-level">
    <div class="level">Lv {{ level }}</div>

    <div
      class="xp"
      :style="{ '--progress': `${progress * 100}%` }"
    >
      {{ xpLabel }}
    </div>
  </div>
</template>

<style scoped>
.player-level {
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
</style>
