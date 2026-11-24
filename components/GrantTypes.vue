<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const EXTENSIONS = [
  { name: "jwt-bearer", proof: "a signed assertion" },
  { name: "device_code", proof: "a code from another device" },
  { name: "token-exchange", proof: "another token" },
];
</script>

<template>
  <StageScene scene="grants" class="stage" :class="{ dim: $clicks >= 1 }" />
  <div class="grants">
    <div class="kicker">Grant types</div>
    <h2>One endpoint, many proofs</h2>

    <div class="card" :class="{ on: $clicks >= 1 }">
      <div class="endpoint"><span class="method">POST</span> /token</div>

      <div class="core">
        <code class="value">authorization_code</code>
        <span class="proof">a code <RoleChip role="user">Bob</RoleChip> approved</span>

        <code class="value refresh">refresh_token</code>
        <span class="proof">a refresh token</span>

        <code class="value">client_credentials</code>
        <span class="proof"><RoleChip role="client">Botify's</RoleChip> own credentials, no Bob</span>
      </div>

      <div class="extensions reveal" :class="{ on: $clicks >= 2 }">
        <div class="label">extensions</div>
        <div class="rows">
          <template v-for="ext in EXTENSIONS" :key="ext.name">
            <code><span class="urn">urn:ietf:params:oauth:grant-type:</span>{{ ext.name }}</code>
            <span class="proof">{{ ext.proof }}</span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grants {
  position: absolute;
  inset: 0;
  padding: 90px 120px;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 48px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
}

.stage {
  transition: opacity 0.6s ease;
}

.stage.dim {
  opacity: 0;
}

.card {
  align-self: flex-start;
  transform-origin: 760px 450px;
  transition:
    scale 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.4s ease;
  padding: 40px 48px;
  border-radius: 22px;
  background: var(--surface);
  border: 2px solid var(--border);
}

.card:not(.on) {
  scale: 0.15;
  opacity: 0;
  pointer-events: none;
}

.endpoint {
  margin-bottom: 30px;
  font-family: var(--font-mono);
  font-size: 34px;
  color: var(--text);
}

.method {
  font-weight: 700;
}

.core,
.rows {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 56px;
  align-items: center;
}

.core {
  row-gap: 22px;
}

.value {
  padding: 0;
  background: none;
  font-family: var(--font-mono);
  font-size: 34px;
  font-weight: 700;
  color: var(--accent-pale);
}

.value.refresh {
  color: #8fe3a8;
}

.proof {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 30px;
  color: var(--text);
}

.extensions {
  margin-top: 36px;
  padding-top: 26px;
  border-top: 2px dashed var(--border);
}

.label {
  margin-bottom: 14px;
  font-family: var(--font-mono);
  font-size: 18px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.rows {
  row-gap: 10px;
}

.rows code {
  padding: 0;
  background: none;
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--muted);
}

.urn {
  opacity: 0.55;
}

.rows .proof {
  font-size: 22px;
  color: var(--muted);
}
</style>
