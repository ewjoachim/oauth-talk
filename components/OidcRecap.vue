<template>
  <ConceptTrack set="oidc" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'discovery'">Discovery: <span class="well-known">/.well-known/openid-configuration</span></span>
      <span v-else-if="concept.key === 'userinfo'"><RoleChip role="user">user</RoleChip> has a standard endpoint: <span class="back">/userinfo</span></span>
      <span v-else-if="concept.key === 'workload'"><TermPill color="var(--c-workload)">workload identity</TermPill> an <TermPill color="var(--c-id-token)">id_token</TermPill> for a <RoleChip role="client">CI job</RoleChip>, no user at all</span>
      <span v-else-if="concept.key === 'id-token'"><TermPill color="var(--c-id-token)">id_token</TermPill> signed identity, for the <RoleChip role="client">client</RoleChip></span>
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
