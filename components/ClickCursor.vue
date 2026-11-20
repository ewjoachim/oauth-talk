<template>
  <svg class="click-cursor" viewBox="1 1 17 27" aria-hidden="true">
    <path d="M1 1 L1 23.5 L6.3 18.6 L9.6 26.4 Q9.9 27.1 10.6 26.8 L13.1 25.7 Q13.8 25.4 13.5 24.7 L10.3 17.1 L17.4 17.1 Z" />
  </svg>
</template>

<style scoped>
.click-cursor {
  position: absolute;
  width: 24px;
  height: 38px;
  overflow: visible;
  pointer-events: none;
  z-index: 3;
  transform-origin: 0 0;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
  animation: press 0.72s 0.3s both;
}

path {
  fill: #111;
  stroke: #fff;
  stroke-width: 1.4;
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
