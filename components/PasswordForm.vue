<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { ref, watch } from "vue";

const props = defineProps<{ state: "empty" | "typing" | "filled" }>();
const active = useIsSlideActive();

const body = ref<HTMLElement>();
const email = ref<HTMLElement>();
const password = ref<HTMLElement>();
const button = ref<HTMLElement>();
const spots = ref<Record<string, string>>({});

function spot(target: HTMLElement | undefined, name: string) {
  if (!target) return {};
  return {
    [`--${name}-x`]: `${target.offsetLeft + target.offsetWidth * 0.75}px`,
    [`--${name}-y`]: `${target.offsetTop + target.offsetHeight * 0.6}px`,
  };
}

watch(
  [() => props.state, active],
  async () => {
    if (props.state !== "typing" || !active.value) return;
    await document.fonts.ready;
    spots.value = { ...spot(email.value, "email"), ...spot(password.value, "password"), ...spot(button.value, "button") };
  },
  { immediate: true, flush: "post" },
);
</script>

<template>
  <BrowserWindow url="app.botify.com/integrations/visitstats">
    <div ref="body" class="body" :class="state" :style="spots">
      <div class="brand">botify</div>
      <h3>Connect VisitStats</h3>
      <p class="lead">Enter your VisitStats login so Botify can import your visits.</p>
      <label>VisitStats email</label>
      <div ref="email" class="field email"><span class="typed">bob@acme.com</span></div>
      <label>VisitStats password</label>
      <div ref="password" class="field password secret"><span class="typed">••••••••••••</span></div>
      <div ref="button" class="button">Connect</div>
      <p class="fine">Your credentials are stored somewhat securely.</p>
      <svg v-if="state === 'typing'" class="cursor" viewBox="1 1 17 27" aria-hidden="true">
        <path d="M1 1 L1 23.5 L6.3 18.6 L9.6 26.4 Q9.9 27.1 10.6 26.8 L13.1 25.7 Q13.8 25.4 13.5 24.7 L10.3 17.1 L17.4 17.1 Z" />
      </svg>
    </div>
  </BrowserWindow>
</template>

<style scoped>
.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  color: var(--accent);
  letter-spacing: -0.01em;
}

h3 {
  margin: 26px 0 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 44px;
  line-height: 1.1;
  color: var(--text);
}

.lead {
  text-wrap: pretty;
  margin: 0 0 30px;
  font-size: 24px;
  line-height: 1.4;
  color: var(--muted);
}

label {
  display: block;
  margin-bottom: 10px;
  font-size: 20px;
  font-weight: 600;
  color: var(--accent-pale);
}

.field {
  margin-bottom: 26px;
  padding: 16px 20px;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  font-size: 26px;
  color: var(--text);
}

.secret {
  letter-spacing: 0.12em;
}

.body {
  position: relative;
  --start: 0.3s;
}

.typed {
  display: inline-block;
  vertical-align: bottom;
  white-space: pre;
  clip-path: inset(0 100% 0 0);
}

.filled .typed {
  clip-path: inset(0 0 0 0);
}

.typing .email .typed {
  animation: type 0.8s steps(12, jump-none) calc(var(--start) + 0.8s) both;
}

.typing .password .typed {
  animation: type 0.6s steps(12, jump-none) calc(var(--start) + 2.25s) both;
}

@keyframes type {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}

.typing .email {
  animation: focus 1.4s calc(var(--start) + 0.65s);
}

.typing .password {
  animation: focus 1.2s calc(var(--start) + 2.1s);
}

@keyframes focus {
  from,
  to {
    border-color: var(--accent);
    box-shadow: 0 0 0 4px rgba(169, 115, 255, 0.25);
  }
}

.typing .button {
  animation: press-button 0.25s calc(var(--start) + 3.25s);
}

@keyframes press-button {
  50% {
    filter: brightness(0.8);
    scale: 0.98;
  }
}

.cursor {
  position: absolute;
  left: 0;
  top: 0;
  width: 24px;
  height: 38px;
  overflow: visible;
  pointer-events: none;
  z-index: 3;
  transform-origin: 0 0;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
  animation: walk 3.4s var(--start) both;
}

.cursor path {
  fill: #111;
  stroke: #fff;
  stroke-width: 1.4;
  stroke-linejoin: round;
}

@keyframes walk {
  0% {
    opacity: 0;
    translate: calc(var(--email-x) + 120px) calc(var(--email-y) + 90px);
  }
  5% {
    opacity: 1;
    translate: calc(var(--email-x) + 120px) calc(var(--email-y) + 90px);
    animation-timing-function: ease-in-out;
  }
  16% {
    translate: var(--email-x) var(--email-y);
    scale: 1;
  }
  19% {
    scale: 0.85;
  }
  22% {
    scale: 1;
  }
  47% {
    translate: var(--email-x) var(--email-y);
    animation-timing-function: ease-in-out;
  }
  59% {
    translate: var(--password-x) var(--password-y);
    scale: 1;
  }
  62% {
    scale: 0.85;
  }
  65% {
    scale: 1;
  }
  85% {
    translate: var(--password-x) var(--password-y);
    animation-timing-function: ease-in-out;
  }
  94% {
    translate: var(--button-x) var(--button-y);
    scale: 1;
  }
  97% {
    scale: 0.85;
  }
  100% {
    opacity: 1;
    translate: var(--button-x) var(--button-y);
    scale: 1;
  }
}

.button {
  margin-top: 8px;
  padding: 18px;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  text-align: center;
  font-size: 26px;
  font-weight: 600;
}

.fine {
  margin: 18px 0 0;
  text-align: center;
  font-size: 18px;
  color: var(--muted);
}
</style>
