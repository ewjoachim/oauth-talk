<template>
  <ConceptTrack set="jwt" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'jwt'"><TermPill color="var(--accent-pale)">JWT</TermPill> self-contained, signed token</span>
      <span v-else-if="concept.key === 'jwks'"><TermPill color="var(--jwt-signature)">JWKS</TermPill> the <RoleChip role="as">Authorization Server</RoleChip> public keys</span>
      <span v-else-if="concept.key === 'hs256'"><TermPill color="var(--front)">HS256</TermPill> one shared 🔑 secret signs and verifies</span>
      <span v-else-if="concept.key === 'rs256'"><TermPill color="var(--role-as)">RS256</TermPill> 🔒 private key signs, 🔑 public key verifies</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}
</style>
