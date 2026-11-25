<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";
import { JWT } from "../data/jwt";

type Check = "signature" | "iss" | "exp" | "aud";
type Sample = {
  who: string;
  alg: string;
  signature: string;
  scope: string;
  aud: string;
  fails?: Check;
};

const { $clicks } = useSlideContext();

const CHECKS: { key: Check; expect: string }[] = [
  { key: "signature", expect: "RS256, key from the JWKS" },
  { key: "iss", expect: JWT.payload.iss },
  { key: "exp", expect: "still in the future" },
  { key: "aud", expect: JWT.payload.aud },
];

const SAMPLES: Sample[] = [
  { who: "Bob's token", alg: "RS256", signature: `${JWT.segments.signature.slice(0, 12)}…`, scope: "visits:read", aud: JWT.payload.aud },
  { who: "forged by an attacker", alg: "none", signature: "", scope: "visits:admin", aud: JWT.payload.aud, fails: "signature" },
  { who: "meant for another API", alg: "RS256", signature: "Zq0Lr7xNb2Ye…", scope: "reports:read", aud: "https://api.partner.example", fails: "aud" },
];

const sample = computed(() => SAMPLES[Math.min($clicks.value, SAMPLES.length - 1)]);
</script>

<template>
  <div class="checklist">
    <section class="checks">
      <RoleChip role="api" class="who">VisitStats API checks</RoleChip>
      <div v-for="check in CHECKS" :key="check.key" class="check" :class="{ failed: sample.fails === check.key }">
        <span class="box">{{ sample.fails === check.key ? "✕" : "✓" }}</span>
        <span class="claim">{{ check.key }}</span>
        <span class="expect">{{ check.expect }}</span>
      </div>
    </section>

    <Transition name="swap" mode="out-in">
      <section :key="sample.who" class="sample">
        <div class="label">{{ sample.who }}</div>
        <pre><span class="part header">header</span>    { "alg": <span :class="{ bad: sample.fails === 'signature' }">"{{ sample.alg }}"</span> }
<span class="part payload">payload</span>   { "iss": "{{ JWT.payload.iss }}",
            "sub": "bob",
            "aud": <span :class="{ bad: sample.fails === 'aud' }">"{{ sample.aud }}"</span>,
            "scope": "{{ sample.scope }}", … }
<span class="part signature">signature</span> <span v-if="sample.signature" class="sig">{{ sample.signature }}</span><span v-else class="bad">(empty)</span></pre>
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

.bad {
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
