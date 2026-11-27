<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { JWT } from "../data/jwt";

const { $clicks } = useSlideContext();

const ISSUER = JWT.idToken.payload.iss;
const KID = JWT.idToken.header.kid;
const WIDEST = `"authorization_endpoint": "${ISSUER}/authorize",`.length;
const pad = (line: string) => " ".repeat(WIDEST - line.length);
</script>

<template>
  <div class="discovery">
    <div class="step">
      <span class="label"><span class="method">GET</span><RoleChip role="as">issuer</RoleChip></span>
      <div>
        <div class="url"><span class="link-issuer">{{ ISSUER }}</span><span class="well-known">/.well-known/openid-configuration</span></div>
        <pre class="fade" :class="{ on: $clicks >= 1 }">{ "issuer": <span class="link-issuer">"{{ ISSUER }}"</span>,
  "authorization_endpoint": <span class="endpoint front">"{{ ISSUER }}/authorize"</span>,   <span class="door front">authorization endpoint</span>
  "token_endpoint": <span class="endpoint back">"{{ ISSUER }}/token"</span>,{{ pad(`"token_endpoint": "${ISSUER}/token",`) }}   <span class="door back">token endpoint</span>
  "userinfo_endpoint": "{{ ISSUER }}/userinfo",<span class="tail"><span class="old-tail" :class="{ gone: $clicks >= 2 }"> … }</span></span><template v-if="$clicks >= 2">
<span class="arrived">  "jwks_uri": <span class="link-jwks">"{{ ISSUER }}/.well-known/jwks.json"</span>, … }</span></template></pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 2 }">
      <span class="label"><span class="method">GET</span><RoleChip role="as">issuer</RoleChip></span>
      <div>
        <div class="url"><span class="link-jwks">{{ ISSUER }}/.well-known/jwks.json</span></div>
        <pre>{ "keys": [ { "kid": <span class="link-kid">"{{ KID }}"</span>, "kty": "RSA", "n": "{{ JWT.jwks.keys[0].n.slice(0, 8) }}…" }, … ] }</pre>
      </div>
    </div>

  </div>
</template>

<style scoped>
.discovery {
  position: absolute;
  inset: 250px 120px 50px;
  display: grid;
  align-content: start;
  gap: 30px;
}

.step {
  display: grid;
  grid-template-columns: 200px 1fr;
  align-items: start;
  gap: 30px;
}

.label {
  display: grid;
  justify-items: start;
  gap: 14px;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--muted);
}

.label :deep(.role-chip) {
  font-family: var(--font-body);
  font-size: 26px;
  font-weight: 600;
}

.method {
  font-weight: 700;
  color: var(--text);
}

.url {
  margin-bottom: 10px;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--text);
}

pre {
  margin: 0;
  padding: 14px 22px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.5;
  color: var(--text);
}

.link-issuer,
.link-jwks,
.link-kid {
  border-radius: 4px;
}

.link-issuer {
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: -4px 0 0 rgba(255, 143, 171, 0.2), 4px 0 0 rgba(255, 143, 171, 0.2);
}

.link-jwks {
  color: var(--accent-pale);
  background: rgba(169, 115, 255, 0.25);
  box-shadow: -4px 0 0 rgba(169, 115, 255, 0.25), 4px 0 0 rgba(169, 115, 255, 0.25);
}

.link-kid {
  color: var(--jwt-signature);
  background: rgba(255, 184, 107, 0.22);
  box-shadow: -4px 0 0 rgba(255, 184, 107, 0.22), 4px 0 0 rgba(255, 184, 107, 0.22);
}

.endpoint {
  border-radius: 4px;
}

.endpoint.front {
  color: var(--front);
  background: color-mix(in srgb, var(--front) 18%, transparent);
  box-shadow: -4px 0 0 color-mix(in srgb, var(--front) 18%, transparent), 4px 0 0 color-mix(in srgb, var(--front) 18%, transparent);
}

.endpoint.back {
  color: var(--back);
  background: color-mix(in srgb, var(--back) 16%, transparent);
  box-shadow: -4px 0 0 color-mix(in srgb, var(--back) 16%, transparent), 4px 0 0 color-mix(in srgb, var(--back) 16%, transparent);
}

.door {
  font-family: var(--font-display);
  font-weight: 600;
}

.door.front {
  color: var(--front);
}

.door.back {
  color: var(--back);
}

.tail {
  position: relative;
}

.old-tail {
  position: absolute;
  left: 0;
  transition: opacity 0.5s ease;
}

.old-tail.gone {
  opacity: 0;
}

.arrived {
  animation: arrive 0.5s ease both;
}

@keyframes arrive {
  from {
    opacity: 0;
  }
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
