<script setup lang="ts">
import { computed } from "vue";

type Role = "user" | "client" | "as" | "api";

const CONCEPTS: { key: string; label: string; roles?: Role[]; year?: number }[] = [
  { key: "servers", label: "servers", roles: ["as", "api"] },
  { key: "registration", label: "client", roles: ["client"] },
  { key: "consent", label: "user & scopes", roles: ["user"] },
  { key: "channels", label: "2 channels" },
  { key: "endpoints", label: "2 endpoints" },
  { key: "tokens", label: "tokens" },
  { key: "grant-types", label: "grant types" },
  { key: "pkce", label: "state & PKCE", year: 2015 },
];

const props = defineProps<{ current: string; big?: boolean; until?: number }>();

const shown = computed(() => CONCEPTS.filter((c) => !props.until || (c.year ?? 2012) <= props.until));

const at = computed(() => (props.current === "done" ? shown.value.length : shown.value.findIndex((c) => c.key === props.current)));
</script>

<template>
  <ol class="concept-track" :class="{ big }">
    <li
      v-for="(concept, i) in shown"
      :key="concept.key"
      :class="{ done: i < at, current: i === at }"
      :style="{ '--i': i }"
    >
      <span class="mark" aria-hidden="true">{{ i < at ? "✓" : "" }}</span>
      <span class="shapes"><RoleChip v-for="role in concept.roles" :key="role" :role="role" /></span>
      {{ concept.label }}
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
  gap: 20px;
  font-family: var(--font-mono);
  font-size: 15px;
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
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 2px solid currentColor;
  font-size: 13px;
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
