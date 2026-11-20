<template>
  <span class="click-cursor" aria-hidden="true">
    <span class="ripple" />
    <svg viewBox="-2 -2 22 30">
      <path d="M0 0 L0 22 L6 16.5 L10 25.5 L13.5 24 L9.5 15 L17 15 Z" />
    </svg>
  </span>
</template>

<style scoped>
.click-cursor {
  position: absolute;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 3;
}

svg {
  position: absolute;
  left: -2px;
  top: -2px;
  width: 34px;
  height: 46px;
  transform-origin: 2px 2px;
  animation: arrive 2.2s ease-out 0.5s both;
  filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.45));
}

path {
  fill: #fff;
  stroke: #15111f;
  stroke-width: 1.6;
  stroke-linejoin: round;
}

.ripple {
  position: absolute;
  left: -26px;
  top: -26px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.85);
  opacity: 0;
  animation: ripple 2.2s ease-out 0.5s both;
}

@keyframes arrive {
  0% {
    opacity: 0;
    translate: 60px 50px;
  }
  35% {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
  55% {
    scale: 1;
  }
  62% {
    scale: 0.82;
  }
  72%,
  100% {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
}

@keyframes ripple {
  0%,
  60% {
    opacity: 0;
    scale: 0.2;
  }
  64% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    scale: 1.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  svg {
    animation: none;
  }

  .ripple {
    display: none;
  }
}
</style>
