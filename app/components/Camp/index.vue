<script setup lang="ts">
import { useCampArrival, useCampGreeting, useCampRest } from './composables'

useCampArrival()

const { greeting } = useCampGreeting()
const { canRest, rest } = useCampRest()
</script>

<template>
  <section class="camp">
    <h2 class="title">Camp</h2>
    <p class="greeting">{{ greeting }}</p>

    <CampFire class="fire" />

    <ClientOnly>
      <button
        type="button"
        class="action rest"
        :disabled="!canRest"
        @click="rest"
      >
        Rest by the fire
      </button>

      <CampTraining />
    </ClientOnly>

    <nav class="actions">
      <NuxtLink
        to="/dungeon"
        class="action dungeon"
      >
        Dungeon
      </NuxtLink>

      <NuxtLink
        to="/shop"
        class="action shop"
      >
        Shop
      </NuxtLink>
    </nav>
  </section>
</template>

<style scoped>
.camp {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.title {
  margin: 0;
  font-size: 40px;
  color: var(--color-golden-orange);
  text-shadow: 4px 4px 0 var(--color-black);
}

.greeting {
  margin: 0;
  font-size: 12px;
  line-height: 20px;
  color: var(--color-light-gold);
}

.fire {
  margin: 24px 0;
}

.actions {
  display: flex;
  gap: 16px;
}

.action {
  padding: 16px 20px;
  font-size: 14px;
  color: var(--color-white);
  text-decoration: none;
  transition:
    scale 0.1s ease-in,
    filter 0.1s ease-out;

  &:active {
    scale: 0.95;
  }

  @media (hover: hover) {
    &:hover {
      filter: brightness(1.2);
    }
  }
}

.dungeon {
  border: 2px solid var(--color-bright-red);
  background: var(--color-crimson);
}

.rest {
  border: 2px solid var(--color-grass-green);
  background: var(--color-forest-green);

  &[disabled] {
    opacity: 0.5;
    cursor: default;
    filter: none;
    scale: 1;
  }
}

.shop {
  border: 2px solid var(--color-sand-gold);
  background: var(--color-wood-brown);
}
</style>
