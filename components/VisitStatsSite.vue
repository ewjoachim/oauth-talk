<script setup lang="ts">
const BARS = [32, 41, 38, 52, 47, 60, 44, 58, 66, 61, 72, 69, 80, 76];

const TOP_PAGES = [
  { path: "/", visits: "12,408" },
  { path: "/pricing", visits: "6,931" },
  { path: "/blog/oauth-2", visits: "4,117" },
];
</script>

<template>
  <BrowserWindow url="visitstats.example/dashboard" class="visitstats-site">
    <div class="site">
      <header>
        <span class="logo">VisitStats</span>
        <span class="who"><span class="avatar">B</span>Bob</span>
      </header>

      <div class="metric">
        <span class="label">Visits · last 14 days</span>
        <span class="value">48,213</span>
      </div>

      <svg class="chart" viewBox="0 0 560 160" preserveAspectRatio="none" aria-hidden="true">
        <rect v-for="(h, i) in BARS" :key="i" :x="i * 40 + 6" :y="160 - h * 2" width="28" :height="h * 2" rx="4" />
      </svg>

      <div class="table">
        <div v-for="page in TOP_PAGES" :key="page.path" class="row">
          <code>{{ page.path }}</code>
          <span>{{ page.visits }}</span>
        </div>
      </div>
    </div>
  </BrowserWindow>
</template>

<style scoped>
.visitstats-site {
  display: flex;
  flex-direction: column;
}

.visitstats-site :deep(.page) {
  flex: 1;
  padding: 0;
  background: #f6f5fa;
}

.site {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 34px;
  padding: 30px 40px 40px;
  box-sizing: border-box;
  color: #1d1b2e;
  font-family: var(--font-body);
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 36px;
  color: #d9466f;
}

.who {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--role-user);
  font-weight: 700;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #8f8ca3;
}

.value {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 72px;
  line-height: 1;
}

.chart {
  width: 100%;
  height: 200px;
}

.chart rect {
  fill: #ff8fab;
}

.chart rect:last-child {
  fill: #d9466f;
}

.table {
  display: grid;
  gap: 12px;
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 14px 20px;
  border-radius: 12px;
  background: #fff;
  font-size: 22px;
}

.row code {
  padding: 0;
  background: none;
  font-family: var(--font-mono);
  color: #6b6880;
}
</style>
