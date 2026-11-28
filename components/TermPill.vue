<script setup lang="ts">
defineProps<{ color: string; dashed?: boolean }>();
</script>

<template>
  <span class="term-pill" :class="{ dashed }" :style="{ '--pill': color }"><slot /></span>
</template>

<style scoped>
.term-pill {
  display: inline-block;
  padding: 0.02em 0.5em;
  border: 0.08em solid var(--pill);
  border-radius: 999px;
  background: color-mix(in srgb, var(--pill) 14%, transparent);
  color: var(--pill);
  font-weight: 600;
  white-space: nowrap;
}

.term-pill.dashed {
  border-color: transparent;
  outline: 0.12em dashed var(--pill);
  outline-offset: -0.12em;
}
</style>
