<script setup lang="ts">
import { useDungeonStore } from '~/stores/dungeon'
import { useEnemyStore } from '~/stores/enemy'

const isAtacked = ref(false)
const turns = ref(1)

const store = useEnemyStore()
const dungeon = useDungeonStore()
const player = usePlayerStore()
const { health, isDead, info } = storeToRefs(store)
const { level, loot, drop, isLootSearched } = storeToRefs(dungeon)

onMounted(() => {
  dungeon.enter()
})

function handleAttackClick() {
  if (isDead.value) return

  isAtacked.value = true
  const power = 5
  const damage = Math.ceil(Math.random() * 10) * power + player.attack

  store.changeHealth(-damage)
  if (!isDead.value) turns.value--

  setTimeout(() => {
    isAtacked.value = false
  }, 400)
}

function handleGoDeeperClick() {
  turns.value = 1
  dungeon.goDeeper()
}

watch(turns, (curr) => {
  if (curr <= 0) {
    setTimeout(() => {
      if (!isDead.value) player.takeDamage(store.damage)
      turns.value++
    }, 400)
  }
})
</script>

<template>
  <main class="root">
    <h2 class="title">Level {{ level }}</h2>

    <Dungeon>
      <Monster
        :name="info.name"
        :is-atacked="isAtacked"
        :is-dead="isDead"
        :image="info.image"
        :health="{ current: health.current, max: health.max }"
      />
    </Dungeon>

    <div
      v-if="!isDead"
      class="actions"
    >
      <button
        type="button"
        :disabled="turns <= 0"
        class="action attack"
        @click="handleAttackClick"
      >
        Attack
      </button>
    </div>

    <div
      v-else
      class="victory"
    >
      <p class="victory-title">{{ info.name }} defeated!</p>

      <p
        v-if="drop"
        class="drop"
      >
        +{{ drop.xp }} XP, {{ drop.gold }} gold
        <span
          v-if="drop.potions > 0"
          class="potion"
        >
          + health potion
        </span>
      </p>

      <p
        v-if="loot"
        class="loot"
        :class="{ empty: loot.gold === 0 }"
      >
        {{ loot.gold > 0 ? `You found ${loot.gold} gold` : 'Nothing here...' }}
      </p>

      <div class="actions">
        <NuxtLink
          to="/"
          class="action home"
        >
          Go home
        </NuxtLink>

        <button
          type="button"
          class="action deeper"
          @click="handleGoDeeperClick"
        >
          Go deeper
        </button>

        <button
          type="button"
          class="action search"
          :disabled="isLootSearched"
          @click="dungeon.searchLoot"
        >
          Search for loot
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.root {
  flex-grow: 1;
  padding-top: 24px;
}

.title {
  font-size: 24px;
  text-align: center;
  margin-top: 0;
  margin-bottom: 24px;
}

.actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 12px;
}

.action {
  padding: 20px;
}

.action[disabled] {
  opacity: 0.5;
}

.attack {
  border: 2px solid var(--color-bright-red);
  background: var(--color-crimson);
}
.victory {
  margin-top: 20px;
  text-align: center;
}

.victory-title {
  margin: 0;
  font-size: 16px;
  color: var(--color-golden-orange);
}

.drop {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--color-sand-gold);
}

.potion {
  color: var(--color-grass-green);
}

.loot {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--color-sand-gold);
}

.loot.empty {
  color: var(--color-gray-lilac);
}

.home {
  border: 2px solid var(--color-aqua);
  background: var(--color-dark-teal);
}

.deeper {
  border: 2px solid var(--color-bright-red);
  background: var(--color-crimson);
}

.search {
  border: 2px solid var(--color-sand-gold);
  background: var(--color-wood-brown);
}
</style>
