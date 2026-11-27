<template>
  <ConceptTrack current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'servers'"><RoleChip role="as">Authorization Server (AS)</RoleChip> and <RoleChip role="api">Resource Server</RoleChip></span>
      <span v-else-if="concept.key === 'registration'"><RoleChip role="client" class="bare" />registration: client id, client secret, redirect_uri</span>
      <span v-else-if="concept.key === 'consent'"><RoleChip role="user" class="bare" />scope for restricting the token</span>
      <span v-else-if="concept.key === 'channels'"><span class="front">front channel</span> and <span class="back">back channel</span></span>
      <span v-else-if="concept.key === 'endpoints'"><span class="front">/authorize</span> and <span class="back">/token</span></span>
      <span v-else-if="concept.key === 'tokens'"><span class="pill access">access token</span> and <span class="pill refresh">refresh token</span></span>
      <span v-else-if="concept.key === 'grant-types'">grant types: authorization_code, refresh_token, client_credentials, …</span>
      <span v-else-if="concept.key === 'pkce'">Securing the <span class="front">front channel</span> with PKCE</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}

.bare {
  vertical-align: -0.12em;
  margin-right: 0.6em;
  padding: 0;
  background: none;
}

.pill {
  padding: 0.05em 0.5em;
  border: 3px solid;
  border-radius: 999px;
}

.pill.access {
  color: var(--accent-pale);
}

.pill.refresh {
  color: #8fe3a8;
}

.front,
.back {
  text-decoration-line: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 8px;
}

.front {
  color: var(--front);
  text-decoration-style: dashed;
}

.back {
  color: var(--back);
  text-decoration-style: solid;
}
</style>
