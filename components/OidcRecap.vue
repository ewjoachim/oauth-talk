<script setup lang="ts">
import { OIDC_CONCEPTS } from "../data/concepts";
</script>

<template>
  <ConceptTrack :items="OIDC_CONCEPTS" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'discovery'">Discovery: <span class="well-known">/.well-known/openid-configuration</span></span>
      <span v-else-if="concept.key === 'userinfo'">Standard endpoint <span class="back">/userinfo</span> for identifying the <RoleChip role="user">user</RoleChip></span>
      <span v-else-if="concept.key === 'id-token'"><TermPill color="var(--role-user)">id_token</TermPill> signed identity, for the <RoleChip role="client">client</RoleChip></span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}

.well-known {
  margin-left: 0;
}

.back {
  color: var(--back);
  text-decoration: underline solid 3px;
  text-underline-offset: 8px;
}
</style>
