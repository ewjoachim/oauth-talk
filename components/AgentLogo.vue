<script setup lang="ts">
import { useId } from "vue";

const id = `agent-logo-${useId()}`;
</script>

<template>
  <svg class="agent-logo" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#a973ff" />
        <stop offset="1" stop-color="#33bbff" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="8" :fill="`url(#${id})`" />
    <path d="M14 6 C14.9 12.4 17.6 15.1 24 16 C17.6 16.9 14.9 19.6 14 26 C13.1 19.6 10.4 16.9 4 16 C10.4 15.1 13.1 12.4 14 6 Z" fill="white" />
    <path d="M24.5 4.5 C24.8 6.6 25.4 7.2 27.5 7.5 C25.4 7.8 24.8 8.4 24.5 10.5 C24.2 8.4 23.6 7.8 21.5 7.5 C23.6 7.2 24.2 6.6 24.5 4.5 Z" fill="white" opacity="0.85" />
  </svg>
</template>

<style scoped>
.agent-logo {
  display: block;
  flex: none;
}
</style>
