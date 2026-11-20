<template>
  <span class="bob-avatar">
    <svg viewBox="-36 -60 72 80" aria-hidden="true">
      <circle cx="0" cy="-34" r="18" />
      <path d="M-32 20 Q-32 -8 0 -8 Q32 -8 32 20 Z" />
    </svg>
  </span>
</template>

<style scoped>
.bob-avatar {
  display: inline-block;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--role-user);
  background: var(--surface);
  overflow: hidden;
  box-sizing: border-box;
}

svg {
  display: block;
  width: 100%;
  height: 100%;
}

circle,
path {
  fill: var(--surface-2);
  stroke: var(--accent-soft);
  stroke-width: 2;
}
</style>
