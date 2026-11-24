<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";

const { $clicks } = useSlideContext();

const OURS = "repo:acme/infra:ref:refs/heads/main";
const THEIRS = "repo:mallory/evil:ref:refs/heads/main";

const mallory = computed(() => $clicks.value >= 3);
const loose = computed(() => $clicks.value >= 4);
const granted = computed(() => !mallory.value || loose.value);
</script>

<template>
  <div class="workload">
    <div class="parties">
      <RoleChip role="as" class="party">GitHub Actions</RoleChip>
      <span class="arrow fade" :class="{ on: $clicks >= 1 }">ID token →</span>
      <RoleChip role="client" class="party" :class="{ bad: mallory }">deploy job · {{ mallory ? "mallory/evil" : "acme/infra" }}</RoleChip>
      <span class="arrow fade" :class="{ on: $clicks >= 2 }">ID token →</span>
      <RoleChip role="api" class="party">AWS</RoleChip>
    </div>

    <div class="details">
      <pre class="fade" :class="{ on: $clicks >= 1 }">{ <span class="key">"iss"</span>: <span class="issuer">"https://token.actions.githubusercontent.com"</span>,
  <span class="key">"sub"</span>: <span :class="{ bad: mallory }">"{{ mallory ? THEIRS : OURS }}"</span>,
  <span class="key">"aud"</span>: "sts.amazonaws.com",
  <span class="key">"exp"</span>: 1796112300, … }</pre>

      <div class="aws fade" :class="{ on: $clicks >= 2 }">
        <pre>"Federated": "<span class="issuer">token.actions.githubusercontent.com</span>",
"Condition": { "StringEquals": {
  "…:aud": "sts.amazonaws.com",
  <span class="sub" :class="{ gone: loose }">"…:sub": "{{ OURS }}"</span> } }</pre>
        <span class="outcome" :class="granted ? (mallory ? 'leak' : 'ok') : 'no'">
          {{ granted ? "✓ temporary credentials, 1 h" : "✕ sub doesn't match" }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.workload {
  position: absolute;
  inset: 260px 120px 60px;
  display: grid;
  align-content: start;
  gap: 60px;
}

.parties {
  display: flex;
  align-items: center;
  gap: 30px;
}

.party {
  font-size: 30px;
  font-weight: 600;
  padding: 12px 24px 12px 18px;
  transition: color 0.4s ease;
}

.party.bad {
  color: var(--danger);
}

.arrow {
  font-family: var(--font-mono);
  font-size: 24px;
  color: var(--muted);
}

.details {
  display: grid;
  grid-template-columns: auto auto;
  gap: 50px;
  align-items: start;
}

pre {
  margin: 0;
  padding: 18px 24px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.55;
  color: var(--text);
}

.key {
  color: var(--muted);
}

.bad {
  color: var(--danger);
  font-weight: 700;
}

.issuer {
  border-radius: 4px;
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 143, 171, 0.2);
}

.sub {
  transition: opacity 0.4s ease;
}

.sub.gone {
  opacity: 0.3;
  text-decoration: line-through;
}

.aws {
  display: grid;
  gap: 24px;
  justify-items: start;
}

.outcome {
  padding: 10px 22px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 24px;
}

.outcome.ok {
  color: var(--back);
}

.outcome.no,
.outcome.leak {
  color: var(--danger);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
