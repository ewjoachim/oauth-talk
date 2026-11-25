<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const STACK = [
  { id: "RFC 6749", year: 2012, title: "the core" },
  { id: "RFC 6750", year: 2012, title: "bearer tokens" },
  { id: "RFC 6819", year: 2013, title: "threat model" },
  { id: "RFC 7636", year: 2015, title: "PKCE" },
  { id: "RFC 8252", year: 2017, title: "native apps" },
  { id: "RFC 9700", year: 2025, title: "security", bcp: true },
  { id: "BCP", year: 2025, title: "browser-based apps" },
];

const CHANGES = [
  { what: "PKCE", before: "optional", after: "required" },
  { what: "implicit grant", before: "allowed", after: "removed" },
  { what: "password grant", before: "allowed", after: "removed" },
  { what: "redirect URI", before: "pattern match", after: "exact match" },
  { what: "token in query string", before: "allowed", after: "forbidden" },
  { what: "public client refresh", before: "anything", after: "rotated or bound" },
];

const PER_ROW = 4;
const spread = (i: number) => ({ x: (i % PER_ROW) * 420, y: Math.floor(i / PER_ROW) * 246 });
const piled = (i: number) => ({ x: i * 6, y: i * 6 });
const tilt = (i: number) => ((i * 37) % 9) - 4;
</script>

<template>
  <div class="oauth21">
    <div class="cards">
      <div
        v-for="(card, i) in STACK"
        :key="card.id"
        class="card"
        :style="{
          translate: `${($clicks >= 1 ? piled(i) : spread(i)).x}px ${($clicks >= 1 ? piled(i) : spread(i)).y}px`,
          rotate: `${$clicks >= 1 ? tilt(i) : 0}deg`,
          transitionDelay: `${i * 0.05}s`,
        }"
      >
        <span class="id">{{ card.id }}</span>
        <span class="title">{{ card.title }}<template v-if="card.bcp"><br /><b>B</b>est <b>C</b>urrent <b>P</b>ractice</template></span>
        <span class="year">{{ card.year }}</span>
      </div>
      <div class="card merged" :class="{ on: $clicks >= 1 }" :style="{ translate: `${piled(STACK.length).x}px ${piled(STACK.length).y}px` }">
        <span class="id">OAuth 2.1</span>
        <span class="title">all of the above</span>
        <span class="year">draft-16 · 2026</span>
      </div>
    </div>

    <table class="fade" :class="{ on: $clicks >= 2 }">
      <thead>
        <tr><th /><th>2.0</th><th>2.1</th></tr>
      </thead>
      <tbody>
        <tr v-for="change in CHANGES" :key="change.what">
          <td class="what">{{ change.what }}</td>
          <td class="before">{{ change.before }}</td>
          <td class="after">{{ change.after }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.oauth21 {
  position: absolute;
  inset: 260px 120px 60px;
}

.cards {
  position: absolute;
  inset: 0;
}

.card {
  position: absolute;
  top: 0;
  left: 0;
  width: 360px;
  height: 216px;
  box-sizing: border-box;
  padding: 22px 26px;
  border-radius: 18px;
  background: var(--surface);
  border: 2px solid var(--border);
  box-shadow: 0 20px 40px -20px rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  transition:
    translate 0.9s cubic-bezier(0.65, 0, 0.35, 1),
    rotate 0.9s cubic-bezier(0.65, 0, 0.35, 1);
}

.id {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 34px;
  color: var(--text);
}

.title {
  margin-top: 6px;
  font-size: 26px;
  line-height: 1.3;
  color: var(--accent-soft);
}

.title b {
  font-weight: 700;
  color: var(--text);
}

.year {
  margin-top: auto;
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--muted);
}

.card.merged {
  background: linear-gradient(135deg, #7d4ad6, #4b2c8f);
  border-color: var(--accent);
  opacity: 0;
  transition: opacity 0.5s ease 1.2s;
}

.card.merged.on {
  opacity: 1;
}

.merged .title,
.merged .year {
  color: #fff;
}

table {
  position: absolute;
  top: 0;
  left: 520px;
  width: calc(100% - 520px);
  border-collapse: collapse;
  font-size: 28px;
}

th {
  padding: 0 24px 14px;
  text-align: left;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--muted);
}

td {
  white-space: nowrap;
  padding: 14px 24px;
  border-top: 2px solid var(--border);
}

.what {
  font-weight: 600;
}

.before {
  color: var(--muted);
}

.after {
  color: var(--back);
  font-weight: 600;
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
