<script setup lang="ts">
import { useInventory } from './composables'

const { slots, useItem } = useInventory()
</script>

<template>
  <div class="list">
    <template
      v-for="slot in slots"
      :key="slot.index"
    >
      <button
        v-if="slot.item"
        type="button"
        class="item"
        :title="slot.item.heal ? `${slot.item.name}: +${slot.item.heal} HP` : slot.item.name"
        @click="useItem(slot.item)"
      >
        <NuxtImg
          :src="slot.item.image"
          class="img"
          width="48"
          height="48"
          :alt="slot.item.name"
          loading="lazy"
        />
        <span class="quantity">{{ slot.quantity }}</span>
      </button>

      <div
        v-else
        class="item"
      />
    </template>
  </div>
</template>

<style scoped>
.list {
  display: flex;
  gap: 8px;
  margin: auto;
}

.item {
  --size: 80px;
  height: var(--size);
  width: var(--size);
  border: 2px solid var(--color-dark-purple);
  background: var(--color-dark-brown);
  /* border-radius: 4px; */
  font-size: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 0;
  transition:
    scale 0.1s ease-in,
    background-color 0.1s ease-out;

  &:not(:empty) {
    cursor: pointer;
    background-color: var(--color-burgundy);
    border-color: var(--color-dusty-rose);

    &:active {
      background-color: var(--color-coral-pink);
      scale: 1.08;
    }
    @media (hover: hover) {
      &:hover {
        background-color: var(--color-coral-pink);
        scale: 1.08;
      }
    }
  }
}

.quantity {
  position: absolute;
  bottom: 2px;
  right: 4px;
  font-size: 14px;
  font-weight: bold;
  color: var(--color-blush-pink);
}
</style>
