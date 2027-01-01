<script setup lang="ts">
import { useCampTraining } from './composables'

const { options, purchases, train } = useCampTraining()
</script>

<template>
  <section class="training">
    <h3 class="title">Training</h3>

    <ul class="list">
      <li
        v-for="option in options"
        :key="option.stat"
        class="card"
        :class="option.stat"
      >
        <span
          v-if="purchases[option.stat]"
          :key="purchases[option.stat]"
          class="gained"
        >
          +{{ option.gain }}
        </span>

        <p class="name">{{ option.name }}</p>
        <p class="gain">+{{ option.gain }} {{ option.label }}</p>
        <p class="times">Trained: {{ option.times }}</p>

        <button
          type="button"
          class="buy"
          :disabled="!option.canAfford"
          @click="train(option.stat)"
        >
          {{ option.cost }} gold
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.training {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.title {
  margin: 0;
  font-size: 16px;
  color: var(--color-light-gold);
}

.list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 150px;
  padding: 14px 10px;
  border: 2px solid var(--color-indigo);
  background: var(--color-dark-purple);
}

.name {
  margin: 0;
  font-size: 10px;
  color: var(--color-white);
}

.gain {
  margin: 0;
  font-size: 12px;
}

.attack .gain,
.attack .gained {
  color: var(--color-coral-pink);
}

.defense .gain,
.defense .gained {
  color: var(--color-sky-blue);
}

.health .gain,
.health .gained {
  color: var(--color-grass-green);
}

.times {
  margin: 0;
  font-size: 8px;
  color: var(--color-gray-lilac);
}

.buy {
  margin-top: 4px;
  padding: 8px 12px;
  font-size: 10px;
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

.gained {
  position: absolute;
  top: 12px;
  left: 50%;
  font-size: 16px;
  text-shadow: 2px 2px 0 var(--color-black);
  pointer-events: none;
  animation: gained 0.9s ease-out forwards;
}

@keyframes gained {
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
