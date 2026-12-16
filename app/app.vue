<script setup lang="ts">
const route = useRoute()
const isInDungeon = computed(() => route.path === '/dungeon')
</script>

<template>
  <DamageEffect>
    <div class="app">
      <header class="header">
        <ClientOnly>
          <Gold />
          <PlayerLevel class="player-level" />
        </ClientOnly>

        <MapButton
          class="map"
          :disabled="isInDungeon"
        />
      </header>

      <main class="main">
        <NuxtPage />
      </main>

      <ClientOnly>
        <ActivityLog />
      </ClientOnly>

      <footer class="footer">
        <ClientOnly>
          <Health />
          <Inventar />
          <PlayerStats />
        </ClientOnly>
      </footer>
    </div>
  </DamageEffect>

  <ClientOnly>
    <PerkChoice />
    <DeathScreen />
  </ClientOnly>
</template>

<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  border-bottom: 2px solid var(--color-indigo);
  background: var(--color-dark-purple);
  margin-top: 0;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 20px;
  justify-content: space-between;
  display: flex;
}

.player-level {
  justify-self: center;
}

.map {
  grid-column: 3;
  justify-self: end;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: auto;
  flex-grow: 1;
}

.footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  padding: 20px;
  border-top: 2px solid var(--color-indigo);
  background: var(--color-dark-purple);
}
</style>
