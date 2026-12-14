<script setup lang="ts">
import { useDungeonStore } from '~/stores/dungeon'
import { useEnemyStore } from '~/stores/enemy'

const isAtacked = ref(false)
const turns = ref(1)

const store = useEnemyStore()
const dungeon = useDungeonStore()
const player = usePlayerStore()
const { health, isDead, info } = storeToRefs(store)
const { level, isSearched, canGoDeeper } = storeToRefs(dungeon)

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
    <h2 class="title">
      Level {{ level }}
      <span
        v-if="info.isBoss"
        class="boss"
      >
        Boss
      </span>
    </h2>

    <Dungeon>
      <Monster
        :name="info.name"
        :is-atacked="isAtacked"
        :is-dead="isDead"
        :image="info.image"
        :health="{ current: health.current, max: health.max }"
      />
      <DungeonPopups />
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
      <div class="actions">
        <NuxtLink
          to="/"
          class="action home"
        >
          Go home
        </NuxtLink>

        <button
          v-if="canGoDeeper"
          type="button"
          class="action deeper"
          @click="handleGoDeeperClick"
        >
          Go deeper
        </button>

        <button
          type="button"
          class="action search"
          :disabled="isSearched"
          @click="dungeon.searchBody"
        >
          Search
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

.home {
  border: 2px solid var(--color-aqua);
  background: var(--color-dark-teal);
}

.boss {
  margin-left: 12px;
  padding: 4px 8px;
  font-size: 12px;
  vertical-align: middle;
  color: var(--color-white);
  background: var(--color-crimson);
  border: 2px solid var(--color-bright-red);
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
