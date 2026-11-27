<script setup lang="ts">
import { computed } from "vue";
import { CONCEPT_SETS } from "../data/concepts";

const props = withDefaults(defineProps<{ current: string; big?: boolean; set?: keyof typeof CONCEPT_SETS }>(), { set: "core" });

const items = computed(() => CONCEPT_SETS[props.set]);
const at = computed(() => (props.current === "done" ? items.value.length : items.value.findIndex((c) => c.key === props.current)));
</script>

<template>
  <ol class="concept-track" :class="{ big }">
    <li
      v-for="(concept, i) in items"
      :key="concept.key"
      :class="{ done: i < at, current: i === at }"
      :style="{ '--i': i }"
    >
      <span class="mark" aria-hidden="true">{{ i < at ? "✓" : "" }}</span>
      <slot :concept="concept">
        <span class="shapes"><RoleChip v-for="role in concept.roles" :key="role" :role="role" /></span>
        {{ concept.label }}
      </slot>
    </li>
  </ol>
</template>

<style scoped>
.concept-track {
  position: absolute;
  top: 16px;
  right: 40px;
  z-index: 5;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  gap: 26px;
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--border);
}

li {
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.shapes {
  display: flex;
}

.shapes:empty {
  display: none;
}

.shapes :deep(.role-chip) {
  padding: 0;
  background: none;
}

li:not(.done):not(.current) .shapes {
  opacity: 0.45;
}

.mark {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 2px solid currentColor;
  font-size: 17px;
  line-height: 1;
}

li.done {
  color: var(--muted);
}

li.done .mark {
  border-color: #7fc79a;
  color: #8fe3a8;
}

li.current {
  color: var(--accent-pale);
}

li.current .mark {
  border-color: var(--accent);
  background: rgba(169, 115, 255, 0.25);
}


.concept-track.big {
  position: static;
  flex-direction: column;
  gap: 30px;
  font-size: 44px;
}

.big li {
  gap: 28px;
}

.big .mark {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  border-width: 4px;
  font-size: 36px;
}

.big li.done {
  color: var(--text);
}

.big li.done .mark {
  animation: tick 0.4s ease backwards;
  animation-delay: calc(0.4s + var(--i) * 0.25s);
}

@keyframes tick {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .big li.done .mark {
    animation: none;
  }
}
</style>
