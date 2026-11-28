<template>
  <ConceptTrack set="jwt" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'jwt'"><TermPill color="var(--c-jwt)">JWT</TermPill> self-contained, signed token</span>
      <span v-else-if="concept.key === 'jwks'"><TermPill color="var(--c-jwks)">JWKS</TermPill> the <RoleChip role="as">Authorization Server</RoleChip> public keys</span>
      <span v-else-if="concept.key === 'hs256'"><TermPill color="var(--c-hs256)">HS256</TermPill> one shared 🔑 secret signs and verifies</span>
      <span v-else-if="concept.key === 'rs256'"><TermPill color="var(--c-rs256)">RS256</TermPill> 🔒 private key signs, 🔑 public key verifies</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}
</style>
