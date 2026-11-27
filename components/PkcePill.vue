<template>
  <span class="pkce-pill"><slot>PKCE</slot></span>
</template>

<style scoped>
.pkce-pill {
  display: inline-block;
  padding: 0.02em 0.5em;
  border: 0.08em solid var(--info);
  border-radius: 999px;
  background: color-mix(in srgb, var(--info) 14%, transparent);
  color: var(--info);
  font-weight: 600;
  white-space: nowrap;
}
</style>
