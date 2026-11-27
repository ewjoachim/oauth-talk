<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const props = withDefaults(defineProps<{ pattern: string; color: string; at?: number }>(), { at: 1 });
const { $clicks } = useSlideContext();

const PARTS = props.pattern
  .split(/(\[[^\]]*\])/)
  .filter(Boolean)
  .map((part) => (part.startsWith("[") ? { text: part.slice(1, -1), added: true } : { text: part, added: false }));
const ACRONYM = PARTS.filter((part) => !part.added)
  .map((part) => part.text)
  .join("");
</script>

<template>
  <span class="heading">
    <span class="name"><TermPill :color="color">{{ ACRONYM }}</TermPill><span class="colon" :class="{ on: $clicks >= at }">:</span></span>
    <span class="def" :class="{ on: $clicks >= at }"><template v-for="(part, i) in PARTS" :key="i"><span v-if="part.added" class="grow" :style="{ '--n': part.text.length }">{{ part.text }}</span><span v-else class="initial" :style="{ color }">{{ part.text }}</span></template></span>
  </span>
</template>

<style scoped>
.heading {
  display: inline-flex;
  align-items: baseline;
  gap: 0.3em;
  white-space: pre;
}

.name {
  position: relative;
  z-index: 1;
}

.colon {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.colon.on {
  opacity: 1;
}

.def {
  opacity: 0;
  translate: -3em 0;
  transition:
    translate 0.4s ease,
    opacity 0s linear 0.4s;
}

.def.on {
  opacity: 1;
  translate: 0 0;
  transition: translate 0.4s ease;
}

.grow {
  display: inline-block;
  vertical-align: bottom;
  overflow: hidden;
  white-space: pre;
  max-width: 0;
  transition: max-width 0.5s ease;
}

.def.on .grow {
  max-width: calc(var(--n) * 0.7em);
  transition: max-width 0.5s ease 0.4s;
}
</style>
