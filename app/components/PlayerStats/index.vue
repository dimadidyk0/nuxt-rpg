<script setup lang="ts">
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const { attack, defense, critChance, damageBonus, damageReduction } = storeToRefs(player)
</script>

<template>
  <div class="stats">
    <div class="stat attack">
      ATK {{ attack }}
      <span
        v-if="damageBonus"
        class="bonus"
      >
        +{{ Math.round(damageBonus * 100) }}%
      </span>
    </div>
    <div class="stat defense">
      DEF {{ defense }}
      <span
        v-if="damageReduction"
        class="bonus"
      >
        +{{ Math.round(damageReduction * 100) }}%
      </span>
    </div>
    <div class="stat crit">CRIT {{ Math.round(critChance * 100) }}%</div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  font-size: 12px;
}

.attack {
  color: var(--color-coral-pink);
}

.defense {
  color: var(--color-sky-blue);
}

.bonus {
  font-size: 8px;
  color: var(--color-bright-cyan);
}

.crit {
  color: var(--color-golden-orange);
}
</style>
