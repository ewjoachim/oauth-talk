<template>
  <svg class="click-cursor" viewBox="-2 -2 28 40" aria-hidden="true">
    <path d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 21 L24 21 Z" />
  </svg>
</template>

<style scoped>
.click-cursor {
  position: absolute;
  width: 30px;
  height: 46px;
  margin: -2px 0 0 -2px;
  pointer-events: none;
  z-index: 3;
  transform-origin: 2px 2px;
  animation: press 0.72s 0.3s both;
}

path {
  fill: #fff;
  stroke: var(--bg);
  stroke-width: 2;
  stroke-linejoin: round;
}

@keyframes press {
  0% {
    opacity: 0;
    translate: 105px 80px;
  }
  17% {
    opacity: 1;
    translate: 105px 80px;
    animation-timing-function: ease-in-out;
  }
  78% {
    translate: 0 0;
    scale: 1;
  }
  89% {
    scale: 0.85;
  }
  100% {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .click-cursor {
    animation: none;
  }
}
</style>

<style>
:has(> .click-cursor) {
  animation: click-cursor-flash 0.16s 0.86s;
}

@keyframes click-cursor-flash {
  50% {
    opacity: 0.55;
  }
}

@media (prefers-reduced-motion: reduce) {
  :has(> .click-cursor) {
    animation: none;
  }
}
</style>
