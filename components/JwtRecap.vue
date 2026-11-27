<script setup lang="ts">
import { JWT_CONCEPTS } from "../data/concepts";
</script>

<template>
  <ConceptTrack :items="JWT_CONCEPTS" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'jwt'"><TermPill color="#ffd166">JWT</TermPill> self-contained, signed token</span>
      <span v-else-if="concept.key === 'jwks'"><TermPill color="var(--accent-pale)">JWKS</TermPill> the <RoleChip role="as">AS</RoleChip> public keys</span>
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
