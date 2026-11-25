<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ value: number }>();

const chars = computed(() => {
  const text = props.value.toLocaleString("en");
  return [...text].map((char, i) => ({ char, key: text.length - i, digit: /\d/.test(char) ? Number(char) : null }));
});
</script>

<template>
  <span class="rolling">
    <span v-for="slot in chars" :key="slot.key" class="slot">
      <span v-if="slot.digit !== null" class="reel" :style="{ translate: `0 calc(${-slot.digit} * var(--row))` }">
        <span v-for="d in 10" :key="d">{{ d - 1 }}</span>
      </span>
      <span v-else>{{ slot.char }}</span>
    </span>
  </span>
</template>

<style scoped>
.rolling {
  --row: 1.3em;
  display: inline-flex;
  vertical-align: top;
}

.slot {
  height: var(--row);
  line-height: var(--row);
  overflow: hidden;
}

.reel {
  display: flex;
  flex-direction: column;
  transition: translate 0.45s cubic-bezier(0.3, 1.35, 0.5, 1);
}

.reel span {
  height: var(--row);
}
</style>
