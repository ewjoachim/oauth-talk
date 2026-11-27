<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";
import { JWT } from "../data/jwt";

type Check = "signature" | "iss" | "exp" | "aud";
type Field = "alg" | "signature" | "iss" | "exp" | "aud" | "scope";
type Sample = {
  who: string;
  alg: string;
  signature: string;
  iss: string;
  exp: number;
  when: string;
  aud: string;
  scope: string;
  fails?: Check;
  bad: Field[];
};

const { $clicks } = useSlideContext();

const CHECKS: { key: Check; expect: string }[] = [
  { key: "signature", expect: "RS256, key from the JWKS" },
  { key: "iss", expect: JWT.payload.iss },
  { key: "exp", expect: "still in the future" },
  { key: "aud", expect: JWT.payload.aud },
];

const BOB: Sample = {
  who: "Bob's token",
  alg: "RS256",
  signature: `${JWT.segments.signature.slice(0, 12)}…`,
  iss: JWT.payload.iss,
  exp: JWT.payload.exp,
  when: "in 40 min",
  aud: JWT.payload.aud,
  scope: "visits:read",
  bad: [],
};

const SAMPLES: Sample[] = [
  { ...BOB, who: "edited by an attacker", scope: "visits:admin", fails: "signature", bad: ["scope", "signature"] },
  { ...BOB, who: "forged by an attacker", alg: "none", signature: "", scope: "visits:admin", fails: "signature", bad: ["alg", "signature"] },
  { ...BOB, who: "from the staging server", iss: "https://staging.visitstats.example", fails: "iss", bad: ["iss"] },
  { ...BOB, who: "expired", exp: JWT.payload.exp - 6000, when: "an hour ago", fails: "exp", bad: ["exp"] },
  { ...BOB, who: "meant for another API", aud: "https://api.partner.example", scope: "reports:read", fails: "aud", bad: ["aud"] },
  BOB,
];

const sample = computed(() => SAMPLES[Math.max(0, Math.min($clicks.value - 1, SAMPLES.length - 1))]);
const judged = computed(() => $clicks.value >= 1);

function state(index: number) {
  if (!judged.value) return "pending";
  const failed = sample.value.fails ? CHECKS.findIndex((check) => check.key === sample.value.fails) : CHECKS.length;
  if (index < failed) return "passed";
  return index === failed ? "failed" : "pending";
}

const bad = (field: Field) => judged.value && sample.value.bad.includes(field);
</script>

<template>
  <div class="checklist">
    <section class="checks">
      <RoleChip role="api" class="who">VisitStats API checks</RoleChip>
      <div v-for="(check, i) in CHECKS" :key="check.key" class="check" :class="state(i)">
        <span class="box">{{ state(i) === "failed" ? "✕" : state(i) === "passed" ? "✓" : "" }}</span>
        <span class="claim">{{ check.key }}</span>
        <span class="expect">{{ check.expect }}</span>
      </div>
    </section>

    <Transition name="swap" mode="out-in">
      <section :key="sample.who" class="sample">
        <div class="label">{{ sample.who }}</div>
        <pre><span class="part header">header</span>    { "alg": <span :class="{ bad: bad('alg') }">"{{ sample.alg }}"</span> }
<span class="part payload">payload</span>   { "iss": <span :class="{ bad: bad('iss') }">"{{ sample.iss }}"</span>,
            "sub": "bob",
            "aud": <span :class="{ bad: bad('aud') }">"{{ sample.aud }}"</span>,
            "exp": <span :class="{ bad: bad('exp') }">{{ sample.exp }}</span>,<span class="when" :class="{ bad: bad('exp') }">  {{ sample.when }}</span>
            "scope": <span :class="{ bad: bad('scope') }">"{{ sample.scope }}"</span>, … }
<span class="part signature">signature</span> <span v-if="sample.signature" class="sig" :class="{ bad: bad('signature') }">{{ sample.signature }}</span><span v-else :class="{ bad: bad('signature') }">(empty)</span></pre>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.checklist {
  position: absolute;
  inset: 260px 120px 60px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 80px;
  align-items: start;
  align-content: center;
}

.checks {
  display: grid;
  gap: 22px;
}

.who {
  justify-self: start;
  margin-bottom: 10px;
  font-size: 28px;
  font-weight: 600;
  padding: 8px 22px 8px 16px;
}

.check {
  display: grid;
  grid-template-columns: 48px 150px auto;
  align-items: center;
  gap: 20px;
  font-family: var(--font-mono);
  font-size: 26px;
}

.box {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 3px solid #7fc79a;
  color: #8fe3a8;
  font-size: 26px;
  transition:
    border-color 0.4s ease,
    color 0.4s ease;
}

.claim {
  font-weight: 700;
  color: var(--text);
}

.expect {
  color: var(--muted);
}

.check.pending .box {
  border-color: var(--border);
}

.check.failed .box {
  border-color: var(--danger);
  color: var(--danger);
}

.check.failed .claim {
  color: var(--danger);
}

.label {
  margin-bottom: 14px;
  font-family: var(--font-mono);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent-soft);
}

pre {
  margin: 0;
  padding: 22px 28px;
  border-radius: 16px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 24px;
  line-height: 1.6;
  color: var(--text);
}

.part.header {
  color: var(--jwt-header);
}

.part.payload {
  color: var(--jwt-payload);
}

.part.signature,
.sig {
  color: var(--jwt-signature);
}

.when {
  font-family: var(--font-body);
  color: var(--accent-soft);
}

.bad,
.sig.bad {
  color: var(--danger);
  font-weight: 700;
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.35s ease;
}

.swap-enter-from,
.swap-leave-to {
  opacity: 0;
}
</style>
