<script setup lang="ts">
defineProps<{ role: "user" | "client" | "as" | "api" }>();
</script>

<template>
  <span class="role-chip" :class="role">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle v-if="role === 'user'" cx="12" cy="12" r="9" />
      <rect v-else-if="role === 'client'" x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path v-else-if="role === 'as'" d="M12 3 L21.5 20 H2.5 Z" />
      <path v-else d="M12 2.5 L21.5 12 L12 21.5 L2.5 12 Z" />
    </svg>
    <slot />
  </span>
</template>

<style scoped>
.role-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4em;
  padding: 0.1em 0.6em 0.1em 0.4em;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text);
  white-space: nowrap;
}

.role-chip:empty {
  padding: 0;
  background: none;
}

svg {
  align-self: center;
  width: 1.1em;
  height: 1.1em;
  flex: none;
}

.user svg { fill: var(--role-user); }
.client svg { fill: var(--role-client); }
.as svg { fill: var(--role-as); }
.api svg { fill: var(--role-api); }
</style>
