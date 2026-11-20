<script setup lang="ts">
defineProps<{ connected?: boolean }>();
</script>

<template>
  <div class="integration">
    <div class="top">
      <span class="brand">botify</span>
      <span class="who">Bob<span class="avatar">B</span></span>
    </div>
    <h3>VisitStats</h3>
    <template v-if="!connected">
      <div class="button">Connect with <strong>VisitStats</strong></div>
    </template>
    <template v-else>
      <div class="status">✓ Connected</div>
      <div class="imported">
        <span class="value">48,213</span>
        <span class="label">visits · last 14 days</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.integration {
  display: flex;
  flex-direction: column;
  height: 363px;
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  color: var(--accent);
  letter-spacing: -0.01em;
}

.who {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 22px;
  color: var(--text);
}

.avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--role-user);
  color: #1d1b2e;
  font-weight: 700;
}

h3 {
  margin: 28px 0 24px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 44px;
  line-height: 1.1;
  color: var(--text);
}

.button {
  margin-top: auto;
  padding: 22px;
  border-radius: 12px;
  background: var(--role-as);
  color: #1d1b2e;
  text-align: center;
  font-size: 28px;
}

.status {
  align-self: flex-start;
  padding: 8px 20px;
  border-radius: 999px;
  background: rgba(127, 199, 154, 0.16);
  color: #8fe3a8;
  font-size: 24px;
  font-weight: 600;
}

.imported {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.value {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 72px;
  line-height: 1;
  color: var(--text);
}

.label {
  font-size: 22px;
  color: var(--muted);
}
</style>
