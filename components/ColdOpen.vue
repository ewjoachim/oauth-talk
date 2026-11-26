<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const consequences = [
  "Everything on VisitStats",
  "… forever",
  "Stored readable",
  "Revoke? Change the password!",
  "No 2FA, no SSO",
];
</script>

<template>
  <div class="cold-open">
    <div class="form" :class="{ centered: $clicks === 0, dim: $clicks >= 2 }">
      <PasswordForm :state="$clicks === 0 ? 'empty' : $clicks === 1 ? 'typing' : 'filled'" />
    </div>
    <div class="side">
      <h2 class="question reveal" :class="{ on: $clicks >= 1, late: $clicks === 1 }">Remember 2008?</h2>
      <ul>
        <li v-for="(item, i) in consequences" :key="item" class="reveal" :class="{ on: $clicks >= i + 2 }">
          <span class="cross" aria-hidden="true">✕</span>
          <strong>{{ item }}</strong>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cold-open {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 720px 1fr;
  gap: 110px;
  align-items: center;
  padding: 0 120px;
}

.form {
  transition:
    translate 0.8s cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0.6s ease;
}

.form.centered {
  translate: 480px 0;
}

.form.dim {
  opacity: 0.45;
}

.question.late {
  transition-delay: 4.5s;
}

.question {
  margin: 0 0 40px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 76px;
  line-height: 1;
  color: var(--text);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 34px;
}

li {
  display: flex;
  gap: 24px;
  align-items: center;
}

.cross {
  flex: none;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 92, 122, 0.15);
  color: var(--danger);
  font-size: 24px;
  font-weight: 700;
}

strong {
  font-family: var(--font-display);
  font-size: 44px;
  font-weight: 700;
  color: var(--text);
}
</style>
