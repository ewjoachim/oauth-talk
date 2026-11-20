<template>
  <div class="bob-figure">
    <svg viewBox="-34 -54 68 76" aria-hidden="true">
      <circle cx="0" cy="-34" r="18" />
      <path d="M-32 20 Q-32 -8 0 -8 Q32 -8 32 20 Z" />
    </svg>
    <div class="name">Bob</div>
    <RoleChip role="user" class="role">resource owner</RoleChip>
  </div>
</template>

<style scoped>
.bob-figure {
  display: flex;
  flex-direction: column;
  align-items: center;
}

svg {
  width: 82px;
  height: 92px;
}

circle,
path {
  fill: var(--surface-2);
  stroke: var(--accent-soft);
  stroke-width: 2;
}

.name {
  margin-top: 10px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 38px;
  color: var(--text);
}

.role {
  padding: 0;
  background: none;
  font-size: 28px;
  color: #c9c6d2;
}
</style>
