<script setup lang="ts">
interface Props {
  value: number
}

defineProps<Props>()
</script>

<template>
  <div class="animations">
    <HealthChangeHealAnimation :value="value" />
    <HealthChangeAmountAnimation :value="value" />
  </div>
</template>

<style scoped>
.animations {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
</style>
