<script setup lang="ts">
import { useActivityLog } from './composables'

const { entries } = useActivityLog()

const list = useTemplateRef<HTMLOListElement>('list')

function scrollToBottom() {
  if (!list.value) return

  list.value.scrollTop = list.value.scrollHeight
}

watch(() => entries.value.length, scrollToBottom, { flush: 'post' })
onMounted(scrollToBottom)
</script>

<template>
  <section class="log">
    <ol
      ref="list"
      class="list"
    >
      <li
        v-if="entries.length === 0"
        class="empty"
      >
        Game is started!
      </li>

      <li
        v-for="entry in entries"
        :key="entry.id"
        class="entry"
        :class="entry.category"
      >
        <time class="time">{{ entry.time }}</time>
        <span>{{ entry.text }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.log {
  margin: 20px;
  width: calc(100% - 40px);
  height: 100px;
  flex-shrink: 0;
  border: 2px solid var(--color-indigo);
  background: var(--color-black);
}

.list {
  height: 100%;
  margin: 0;
  padding: 6px 8px;
  overflow-y: auto;
  list-style: none;
  font-size: 8px;
  line-height: 14px;
  scrollbar-width: thin;
  scrollbar-color: var(--color-muted-purple) transparent;
}

.entry {
  display: flex;
  gap: 8px;
  color: var(--color-gray-lilac);
}

.time {
  flex-shrink: 0;
  color: var(--color-muted-purple);
}

.empty {
  color: var(--color-muted-purple);
}

.damage {
  color: var(--color-coral-pink);
}

.heal {
  color: var(--color-grass-green);
}

.gold {
  color: var(--color-sand-gold);
}

.combat {
  color: var(--color-golden-orange);
}

.level {
  font-weight: bold;
  color: var(--color-light-violet);
}
</style>
