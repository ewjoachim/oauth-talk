<template>
  <ConceptTrack current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'servers'"><RoleChip role="as">Authorization Server (AS)</RoleChip> and <RoleChip role="api">Resource Server</RoleChip></span>
      <span v-else-if="concept.key === 'registration'"><RoleChip role="client" class="bare" />registration: <span class="pill client-id">client id</span>, <span class="pill client">client secret</span>, <span class="pill redirect">redirect_uri</span></span>
      <span v-else-if="concept.key === 'consent'"><RoleChip role="user" class="bare" /><span class="pill scope">scope</span> for restricting the token</span>
      <span v-else-if="concept.key === 'channels'"><span class="front">front channel</span> and <span class="back">back channel</span></span>
      <span v-else-if="concept.key === 'endpoints'"><span class="front">/authorize</span> and <span class="back">/token</span></span>
      <span v-else-if="concept.key === 'tokens'"><span class="pill access">access token</span> and <span class="pill refresh">refresh token</span></span>
      <span v-else-if="concept.key === 'grant-types'">grant types: <span class="pill code">authorization_code</span>, <span class="pill refresh">refresh_token</span>, …</span>
      <span v-else-if="concept.key === 'pkce'">Securing the <span class="front">front channel</span> with <PkcePill /></span>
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
  display: inline-block;
  padding: 0.02em 0.5em;
  border: 0.08em solid;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-weight: 600;
  white-space: nowrap;
}

.pill.access {
  color: var(--accent-pale);
}

.pill.refresh {
  color: #8fe3a8;
}

.pill.client {
  color: var(--role-client);
}

.pill.code {
  color: var(--front);
}

.pill.client-id {
  color: #ffd166;
}

.pill.redirect {
  color: #7ee0ff;
}

.pill.scope {
  color: #ff8fab;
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
