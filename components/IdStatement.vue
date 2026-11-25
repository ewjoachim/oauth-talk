<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

type Role = "user" | "client" | "as";

const { $clicks } = useSlideContext();

const PARTS: { claim: string; role?: Role; text: string; lead?: string; vocabulary?: string }[] = [
  { claim: "iss", role: "as", text: "VisitStats", vocabulary: "OpenID Provider" },
  { claim: "sub", role: "user", text: "Bob", lead: "says this is" },
  { claim: "aud", role: "client", text: "Botify", lead: "for", vocabulary: "Relying Party" },
  { claim: "exp", text: "08:05", lead: "until" },
];
</script>

<template>
  <div class="statement">
    <p class="sentence">
      <template v-for="part in PARTS" :key="part.claim">
        <span v-if="part.lead" class="lead">{{ part.lead }}</span>
        <span class="part">
          <span class="claim fade" :class="{ on: $clicks >= 1 }">{{ part.claim }}</span>
          <span class="value" :class="part.role ?? 'time'"><RoleChip v-if="part.role" :role="part.role" />{{ part.text }}</span>
          <span class="vocabulary fade" :class="{ on: $clicks >= 2 && part.vocabulary }">{{ part.vocabulary ?? "" }}</span>
        </span>
      </template>
    </p>
    <div class="seal fade" :class="{ on: $clicks >= 1 }">
      signed by <RoleChip role="as">VisitStats</RoleChip> <span class="kid">vs-2026-11</span>
    </div>
  </div>
</template>

<style scoped>
.statement {
  position: absolute;
  inset: 240px 120px 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 70px;
}

.sentence {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 20px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 48px;
  line-height: 1.2;
}

.lead {
  color: var(--muted);
  font-weight: 500;
}

.part {
  display: grid;
  justify-items: center;
  gap: 14px;
}

.claim,
.vocabulary {
  min-height: 1.3em;
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 26px;
  color: var(--muted);
}

.vocabulary {
  font-family: var(--font-body);
  color: var(--accent-soft);
}

.value {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 8px 22px;
  border-radius: 16px;
}

.value :deep(.role-chip) {
  padding: 0;
  background: none;
  font-size: 0.7em;
}

.value.as {
  background: rgba(255, 143, 171, 0.2);
  color: var(--role-as);
}

.value.user {
  background: rgba(255, 209, 102, 0.2);
  color: var(--role-user);
}

.value.client {
  background: rgba(169, 115, 255, 0.25);
  color: var(--accent-pale);
}

.value.time {
  background: var(--surface-2);
  color: var(--text);
}

.seal {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 12px 26px;
  border-radius: 999px;
  border: 2px solid var(--jwt-signature);
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--jwt-signature);
}

.seal :deep(.role-chip) {
  font-family: var(--font-body);
}

.kid {
  border-radius: 4px;
  background: rgba(255, 184, 107, 0.22);
  box-shadow: 0 0 0 4px rgba(255, 184, 107, 0.22);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
