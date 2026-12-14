<script setup lang="ts">
import { useShop } from './composables'

const { items, purchases, buy } = useShop()
</script>

<template>
  <section class="shop">
    <h2 class="title">Shop</h2>

    <ul class="list">
      <li
        v-for="item in items"
        :key="item.id"
        class="card"
      >
        <span
          v-if="purchases[item.id]"
          :key="purchases[item.id]"
          class="bought"
        >
          +1
        </span>

        <NuxtImg
          :src="item.image"
          class="image"
          width="64"
          height="64"
          :alt="item.name"
        />

        <p class="name">{{ item.name }}</p>
        <p class="description">{{ item.description }}</p>
        <p class="owned">Owned: {{ item.owned }}</p>

        <button
          type="button"
          class="buy"
          :disabled="!item.canAfford"
          @click="buy(item.id)"
        >
          {{ item.price }} gold
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.shop {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.title {
  margin: 0;
  font-size: 32px;
  color: var(--color-sand-gold);
}

.list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 200px;
  padding: 20px 16px;
  text-align: center;
  border: 2px solid var(--color-dusty-rose);
  background: var(--color-burgundy);
}

.image {
  image-rendering: pixelated;
}

.name {
  margin: 0;
  font-size: 12px;
  color: var(--color-white);
}

.description {
  margin: 0;
  font-size: 8px;
  line-height: 14px;
  color: var(--color-blush-pink);
}

.owned {
  margin: 0;
  font-size: 8px;
  color: var(--color-gray-lilac);
}

.buy {
  margin-top: 6px;
  padding: 10px 16px;
  font-size: 12px;
  border: 2px solid var(--color-sand-gold);
  background: var(--color-wood-brown);
  color: var(--color-sand-gold);
  transition:
    scale 0.1s ease-in,
    background-color 0.1s ease-out;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:not(:disabled):active {
    scale: 0.95;
  }

  @media (hover: hover) {
    &:not(:disabled):hover {
      background-color: var(--color-caramel-brown);
    }
  }
}

.bought {
  position: absolute;
  top: 24px;
  left: 50%;
  font-size: 16px;
  color: var(--color-grass-green);
  text-shadow: 2px 2px 0 var(--color-black);
  pointer-events: none;
  animation: bought 0.9s ease-out forwards;
}

@keyframes bought {
  0% {
    opacity: 0;
    transform: translate(-50%, 8px) scale(0.8);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1.2);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -40px) scale(1);
  }
}
</style>
