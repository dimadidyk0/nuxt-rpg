<script setup lang="ts">
import { useInventory } from './composables'

const { slots, pressedIndex, getItemTitle, useItem } = useInventory()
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
        :class="{
          active: slot.boost,
          ending: slot.boost?.isEnding,
          expiring: slot.isExpiring && !slot.isBroken,
          broken: slot.isBroken,
          empty: !slot.quantity,
          blocked: slot.blockedTurns,
          pressed: pressedIndex === slot.index
        }"
        :title="getItemTitle(slot)"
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
        <span
          v-if="slot.quantity"
          class="quantity"
        >
          {{ slot.quantity }}
        </span>
        <span
          v-if="slot.isBroken"
          class="broken-label"
        >
          BROKEN
        </span>
        <span
          v-if="slot.blockedTurns"
          class="blocked-turns"
        >
          ✕{{ slot.blockedTurns }}
        </span>
        <span
          v-if="slot.boost"
          class="remaining"
        >
          {{ slot.boost.remaining }}
        </span>
        <span
          v-if="slot.hotkey"
          class="hotkey"
        >
          {{ slot.hotkey }}
        </span>
      </button>

      <div
        v-else
        class="item"
      >
        <span
          v-if="slot.hotkey"
          class="hotkey"
        >
          {{ slot.hotkey }}
        </span>
      </div>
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

  &:is(button) {
    cursor: pointer;
    background-color: var(--color-burgundy);
    border-color: var(--color-dusty-rose);

    &:active,
    &.pressed {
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

.item.empty .img {
  opacity: 0.5;
}

.item.active {
  border-color: var(--color-bright-cyan);
  animation: glow 1.6s ease-in-out infinite;
}

.item.active.ending {
  border-color: var(--color-golden-orange);
  animation: blink 0.6s steps(2, jump-none) infinite;
}

.item.expiring {
  pointer-events: none;
  animation: expire 0.9s ease-in forwards;
}

.item.broken {
  pointer-events: none;
  border-color: var(--color-bright-red);
  animation: broken 1.4s ease-out forwards;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        60deg,
        transparent 46%,
        var(--color-bright-red) 47%,
        var(--color-bright-red) 50%,
        transparent 51%
      ),
      linear-gradient(
        -35deg,
        transparent 46%,
        var(--color-bright-red) 47%,
        var(--color-bright-red) 50%,
        transparent 51%
      );
    animation: crack 1.4s ease-out forwards;
  }
}

.broken-label {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: -14px;
  padding: 2px 4px;
  font-size: 10px;
  font-weight: bold;
  color: var(--color-white);
  background: var(--color-bright-red);
  border: 2px solid var(--color-black);
  animation: broken-label 1.4s ease-out forwards;
}

.item.blocked {
  cursor: not-allowed;
  border-color: var(--color-light-violet);

  .img {
    filter: grayscale(1) brightness(0.6);
  }
}

.blocked-turns {
  position: absolute;
  top: 2px;
  right: 2px;
  padding: 1px 3px;
  font-size: 10px;
  font-weight: bold;
  color: var(--color-white);
  background: var(--color-crimson);
}

.remaining {
  position: absolute;
  top: 2px;
  right: 2px;
  padding: 1px 3px;
  font-size: 10px;
  font-weight: bold;
  color: var(--color-black);
  background: var(--color-bright-cyan);
}

.ending .item.broken {
  pointer-events: none;
  border-color: var(--color-bright-red);
  animation: broken 1.4s ease-out forwards;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        60deg,
        transparent 46%,
        var(--color-bright-red) 47%,
        var(--color-bright-red) 50%,
        transparent 51%
      ),
      linear-gradient(
        -35deg,
        transparent 46%,
        var(--color-bright-red) 47%,
        var(--color-bright-red) 50%,
        transparent 51%
      );
    animation: crack 1.4s ease-out forwards;
  }
}

.broken-label {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: -14px;
  padding: 2px 4px;
  font-size: 10px;
  font-weight: bold;
  color: var(--color-white);
  background: var(--color-bright-red);
  border: 2px solid var(--color-black);
  animation: broken-label 1.4s ease-out forwards;
}

.item.blocked {
  cursor: not-allowed;
  border-color: var(--color-light-violet);

  .img {
    filter: grayscale(1) brightness(0.6);
  }
}

.blocked-turns {
  position: absolute;
  top: 2px;
  right: 2px;
  padding: 1px 3px;
  font-size: 10px;
  font-weight: bold;
  color: var(--color-white);
  background: var(--color-crimson);
}

.remaining {
  background: var(--color-golden-orange);
}

.hotkey {
  position: absolute;
  top: 2px;
  left: 4px;
  font-size: 10px;
  color: var(--color-dusty-rose);
  opacity: 0.8;
}

.quantity {
  position: absolute;
  bottom: 2px;
  right: 4px;
  font-size: 14px;
  font-weight: bold;
  color: var(--color-blush-pink);
}

@keyframes glow {
  0%,
  100% {
    box-shadow: 0 0 4px var(--color-bright-cyan);
  }
  50% {
    box-shadow: 0 0 12px var(--color-bright-cyan);
  }
}

@keyframes blink {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0.4;
  }
}

@keyframes expire {
  0% {
    filter: brightness(3);
  }
  30% {
    filter: grayscale(1) brightness(0.8);
  }
  100% {
    filter: none;
  }
}

@keyframes broken {
  0% {
    background-color: var(--color-bright-red);
    translate: 0;
  }
  8% {
    translate: -6px 0;
  }
  16% {
    translate: 6px 0;
  }
  24% {
    translate: -4px 0;
  }
  32% {
    translate: 4px 0;
  }
  40% {
    translate: 0;
    background-color: var(--color-crimson);
  }
  100% {
    background-color: var(--color-burgundy);
    filter: grayscale(0.6);
  }
}

@keyframes crack {
  0% {
    opacity: 0;
    scale: 1.4;
  }
  10% {
    opacity: 1;
    scale: 1;
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes broken-label {
  0% {
    opacity: 0;
    transform: translate(-50%, 8px) scale(0.6);
  }
  12% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1.2);
  }
  25% {
    transform: translate(-50%, 0) scale(1);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -12px) scale(1);
  }
}
</style>
