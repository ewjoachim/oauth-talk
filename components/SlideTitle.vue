<script setup lang="ts">
defineProps<{ kicker?: string; title?: string }>();
</script>

<template>
  <div class="slide-title">
    <div class="kicker"><slot name="kicker">{{ kicker || "\u00a0" }}</slot></div>
    <h2><slot>{{ title }}</slot></h2>
  </div>
</template>

<style scoped>
.slide-title {
  position: absolute;
  top: 90px;
  left: 120px;
}

h2 {
  margin: 8px 0 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
}
</style>
