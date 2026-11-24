<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";

const { $clicks } = useSlideContext();

const OURS = "repo:acme/infra:ref:refs/heads/main";
const THEIRS = "repo:mallory/evil:ref:refs/heads/main";

const mallory = computed(() => $clicks.value >= 3);
const loose = computed(() => $clicks.value >= 4);
const granted = computed(() => !mallory.value || loose.value);

const CHECKS = [
  { key: "signature", expect: "GitHub's JWKS" },
  { key: "iss", expect: "token.actions.githubusercontent.com", issuer: true },
  { key: "aud", expect: "sts.amazonaws.com" },
  { key: "sub", expect: OURS },
];

function status(key: string) {
  if (key !== "sub") return "pass";
  if (loose.value) return "skipped";
  return mallory.value ? "fail" : "pass";
}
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
        <RoleChip role="api" class="who">AWS checks</RoleChip>
        <div v-for="check in CHECKS" :key="check.key" class="check" :class="status(check.key)">
          <span class="box">{{ { pass: "✓", fail: "✕", skipped: "" }[status(check.key)] }}</span>
          <span class="claim">{{ check.key }}</span>
          <span class="expect"><span :class="{ issuer: check.issuer }">{{ check.expect }}</span></span>
        </div>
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

.aws {
  display: grid;
  gap: 18px;
  justify-items: start;
}

.who {
  margin-bottom: 6px;
  font-size: 26px;
  font-weight: 600;
  padding: 6px 20px 6px 14px;
}

.check {
  display: grid;
  grid-template-columns: 44px 130px auto;
  align-items: center;
  gap: 18px;
  font-family: var(--font-mono);
  font-size: 22px;
  transition: opacity 0.4s ease;
}

.box {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 9px;
  border: 3px solid #7fc79a;
  color: #8fe3a8;
  font-size: 22px;
}

.claim {
  font-weight: 700;
}

.expect {
  color: var(--muted);
}

.check.fail .box,
.check.fail .claim {
  border-color: var(--danger);
  color: var(--danger);
}

.check.skipped {
  opacity: 0.35;
}

.check.skipped .box {
  border-color: var(--muted);
}

.check.skipped .claim,
.check.skipped .expect {
  text-decoration: line-through;
}

.outcome {
  margin-top: 10px;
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
