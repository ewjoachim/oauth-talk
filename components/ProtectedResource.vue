<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { API_URL, AS_URL } from "../data/openWorld";

const { $clicks } = useSlideContext();

const WIDEST = `"authorization_endpoint": "${AS_URL}/authorize",`.length;
const pad = (line: string) => " ".repeat(WIDEST - line.length);
</script>

<template>
  <div class="prm">
    <div class="step">
      <span class="label"><span class="method">GET</span><RoleChip role="api">API</RoleChip></span>
      <div>
        <div class="url"><span class="link-api">{{ API_URL }}</span><span class="rfc">no token</span></div>
        <pre class="fade" :class="{ on: $clicks >= 1 }"><span class="status">401 Unauthorized</span>
WWW-Authenticate: Bearer resource_metadata=
  "<span class="link-api">{{ API_URL.slice(0, -1) }}</span><span class="path">/.well-known/oauth-protected-resource</span>"</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 2 }">
      <span class="label"><span class="method">GET</span><RoleChip role="api">API</RoleChip></span>
      <div>
        <div class="url"><span class="link-api">{{ API_URL.slice(0, -1) }}</span><span class="well-known">/.well-known/oauth-protected-resource</span><span class="rfc">RFC 9728</span></div>
        <pre>{ "resource": <span class="link-api">"{{ API_URL }}"</span>,
  "authorization_servers": [ <span class="link-as">"{{ AS_URL }}"</span> ],
  "scopes_supported": [ "read", "read_write" ] }</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 3 }">
      <span class="label"><span class="method">GET</span><RoleChip role="as">issuer</RoleChip></span>
      <div>
        <div class="url"><span class="link-as">{{ AS_URL }}</span><span class="well-known">/.well-known/oauth-authorization-server</span><span class="rfc">RFC 8414</span></div>
        <pre>{ "issuer": <span class="link-as">"{{ AS_URL }}"</span>,
  "authorization_endpoint": <span class="endpoint front">"{{ AS_URL }}/authorize"</span>,   <span class="door front">authorization endpoint</span>
  "token_endpoint": <span class="endpoint back">"{{ AS_URL }}/token"</span>,{{ pad(`"token_endpoint": "${AS_URL}/token",`) }}   <span class="door back">token endpoint</span>
  "code_challenge_methods_supported": [ "S256" ], … }{{ pad(`"code_challenge_methods_supported": [ "S256" ], … }`) }}   <span class="door pkce">PKCE</span></pre>
        <div class="url compare fade" :class="{ on: $clicks >= 4 }"><span class="link-as">{{ AS_URL }}</span><span class="well-known">/.well-known/openid-configuration</span><span class="rfc">OIDC discovery, same JSON</span></div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.prm {
  position: absolute;
  inset: 250px 120px 50px;
  display: grid;
  align-content: start;
  gap: 22px;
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
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--text);
  white-space: nowrap;
}

.rfc {
  margin-left: 24px;
  vertical-align: middle;
  padding: 2px 14px;
  border-radius: 999px;
  font-size: 20px;
}

.rfc {
  background: var(--surface-2);
  color: var(--accent-pale);
}

.status {
  font-weight: 700;
  color: var(--danger);
}

.path {
  color: var(--well-known);
}

.compare {
  margin: 12px 0 0;
}

.compare.fade.on {
  opacity: 0.8;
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

.link-api,
.link-as {
  border-radius: 4px;
}

.link-api {
  color: var(--role-api);
  background: rgba(126, 224, 255, 0.16);
  box-shadow: -4px 0 0 rgba(126, 224, 255, 0.16), 4px 0 0 rgba(126, 224, 255, 0.16);
}

.link-as {
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: -4px 0 0 rgba(255, 143, 171, 0.2), 4px 0 0 rgba(255, 143, 171, 0.2);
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

.door.pkce {
  color: var(--accent-pale);
}


.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
