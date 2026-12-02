<script setup lang="ts">
defineProps<{ question: string }>();
</script>

<template>
  <SlideTitle kicker="You asked" :title="question" />
  <div class="answer"><slot /></div>
</template>

<style scoped>
.answer {
  position: absolute;
  top: 330px;
  left: 120px;
  right: 120px;
  font-size: 40px;
  line-height: 1.4;
}

.answer :deep(ul) {
  margin: 0;
  padding-left: 1.1em;
  display: grid;
  gap: 22px;
}

.answer :deep(li::marker) {
  color: var(--accent);
}

.answer :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.85em;
  color: var(--accent-pale);
}
</style>
