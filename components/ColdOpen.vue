<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const consequences = [
  { title: "Everything Bob can do", detail: "Not just reading visits: settings, billing, deleting data." },
  { title: "Forever", detail: "No expiry. It works until the password changes." },
  { title: "Stored, recoverably", detail: "A Botify breach leaks VisitStats accounts. With password reuse, more." },
  { title: "Revoke = change the password", detail: "Which breaks every other integration at once." },
  { title: "No 2FA, no SSO", detail: "Botify can't type Bob's 2FA code or go through Acme's SSO." },
];
</script>

<template>
  <div class="cold-open">
    <div class="form" :class="{ centered: $clicks === 0, dim: $clicks >= 2 }">
      <PasswordForm />
    </div>
    <div class="side">
      <h2 class="question reveal" :class="{ on: $clicks >= 1 }">Would you type it?</h2>
      <ul>
        <li v-for="(item, i) in consequences" :key="item.title" class="reveal" :class="{ on: $clicks >= i + 2 }">
          <span class="cross" aria-hidden="true">✕</span>
          <div>
            <strong>{{ item.title }}</strong>
            <span>{{ item.detail }}</span>
          </div>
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
  gap: 26px;
}

li {
  display: flex;
  gap: 24px;
  align-items: flex-start;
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
  display: block;
  font-family: var(--font-display);
  font-size: 36px;
  font-weight: 700;
  color: var(--text);
}

li span:not(.cross) {
  display: block;
  margin-top: 4px;
  font-size: 25px;
  line-height: 1.35;
  color: var(--muted);
  text-wrap: pretty;
}
</style>
