<template>
  <ConceptTrack current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'servers'">authorization server and resource server</span>
      <span v-else-if="concept.key === 'registration'">registration: client id, client secret, redirect_uri</span>
      <span v-else-if="concept.key === 'consent'">scope for restricting the token</span>
      <span v-else-if="concept.key === 'channels'"><span class="front">front channel</span> and <span class="back">back channel</span></span>
      <span v-else-if="concept.key === 'endpoints'"><span class="front">/authorize</span> and <span class="back">/token</span></span>
      <span v-else-if="concept.key === 'tokens'">access token and refresh token</span>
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

.front {
  color: var(--front);
}

.back {
  color: var(--back);
}
</style>
