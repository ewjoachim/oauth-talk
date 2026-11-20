<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();
</script>

<template>
  <div class="tokens">
    <div class="kicker">Two tokens</div>
    <h2>One stays home, one travels a lot</h2>

    <div class="rows">
      <div class="row">
        <div class="card refresh">
          <span class="stripe" />
          <span class="name">REFRESH TOKEN</span>
          <span class="life">90 days</span>
        </div>
        <div class="lane">
          <div class="trips">
            <span class="trip once" />
          </div>
          <div class="exchange">
            <pre class="reveal" :class="{ on: $clicks >= 2 }"><span class="method">POST</span> /token
grant_type=refresh_token
&refresh_token=<mark class="refresh">8xLqT0vNw…</mark>
&client_id=<mark class="client">botify</mark>
&client_secret=<mark class="client">s3cr3t-••••</mark></pre>
            <span class="reply-arrow reveal" :class="{ on: $clicks >= 3 }" aria-hidden="true">→</span>
            <pre class="reveal" :class="{ on: $clicks >= 3 }"><span class="method">200 OK</span>
{ "access_token": "<mark class="access">eyJhbGciOiJSUzI1NiIs…</mark>",
  "expires_in": 3600,
  "refresh_token": "<mark class="refresh">9yMrQ2pLx…</mark>" }</pre>
          </div>
        </div>
        <RoleChip role="as" class="target">VisitStats authorization server</RoleChip>
      </div>
      <div class="row reveal" :class="{ on: $clicks >= 1 }">
        <div class="card access">
          <span class="stripe" />
          <span class="name">ACCESS TOKEN</span>
          <span class="life">1 hour</span>
        </div>
        <div class="lane">
          <div class="trips many">
            <span v-for="i in 6" :key="i" class="trip" :style="{ animationDelay: `${i * 0.35}s` }" />
          </div>
          <pre class="reveal" :class="{ on: $clicks >= 4 }"><span class="method">GET</span> /v1/visits
Authorization: Bearer <mark class="access">eyJhbGciOiJSUzI1NiIs…</mark></pre>
        </div>
        <RoleChip role="api" class="target">VisitStats API</RoleChip>
      </div>

    </div>

  </div>
</template>

<style scoped>
.tokens {
  position: absolute;
  inset: 0;
  padding: 90px 120px;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 56px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
}

.rows {
  display: grid;
  gap: 30px;
}

.row {
  display: grid;
  grid-template-columns: 300px 1fr auto;
  align-items: start;
  gap: 40px;
}

.lane {
  min-width: 0;
  padding-top: 73px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.target {
  margin-top: 52px;
}

.card {
  position: relative;
  height: 150px;
  border-radius: 18px;
  padding: 20px 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #fff;
}

.card.access {
  background: linear-gradient(135deg, #7d4ad6, #4b2c8f);
  box-shadow: 0 24px 50px -24px rgba(169, 115, 255, 0.7);
}

.card.refresh {
  background: linear-gradient(135deg, #3f8f6b, #1f5a44);
}

.stripe {
  position: absolute;
  top: 22px;
  left: 0;
  right: 0;
  height: 30px;
  background: #15111f;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
  letter-spacing: 0.04em;
}

.life {
  font-family: var(--font-mono);
  font-size: 22px;
  opacity: 0.85;
}

.trips {
  position: relative;
  height: 4px;
  border-radius: 2px;
  background: var(--surface-2);
}

.trip {
  position: absolute;
  top: -7px;
  left: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--accent-pale);
  animation: travel 2.1s linear infinite;
}

.trip.once {
  background: #8fe3a8;
  animation-duration: 6s;
}

@keyframes travel {
  from {
    left: 0;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  to {
    left: calc(100% - 18px);
    opacity: 0;
  }
}

.target {
  font-size: 28px;
  font-weight: 600;
}

.exchange {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  width: max-content;
}

.reply-arrow {
  align-self: center;
  font-size: 40px;
  color: var(--muted);
}

pre {
  margin: 0;
  align-self: flex-start;
  padding: 20px 28px;
  border-radius: 18px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 24px;
  line-height: 1.5;
  color: var(--text);
}

.method {
  font-weight: 700;
}

mark {
  padding: 0;
  background: none;
  font-weight: 700;
}

mark.access {
  color: var(--accent-pale);
}

mark.refresh {
  color: #8fe3a8;
}

mark.client {
  color: var(--role-client);
}

@media (prefers-reduced-motion: reduce) {
  .trip {
    animation: none;
  }
}
</style>
