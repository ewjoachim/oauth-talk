<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const OTHERS = [
  { name: "Facebook", request: "GET graph.facebook.com/me", fields: [["id", '"10153849…"'], ["name", '"Bob"']] },
  { name: "GitHub", request: "GET api.github.com/user", fields: [["id", "583231"], ["login", '"bob"']] },
  { name: "Twitter", request: "GET api.twitter.com/1.1/account/verify_credentials.json", fields: [["id_str", '"2244994…"'], ["screen_name", '"bob"']] },
];
</script>

<template>
  <div class="sign-in">
    <BrowserWindow url="app.botify.example/login" class="window">
      <div class="login">
        <span class="brand">botify</span>
        <span class="field">bob@acme.com</span>
        <span class="field">••••••••</span>
        <span class="or">or</span>
        <span class="provider visitstats">Sign in with <strong>VisitStats</strong></span>
        <span v-for="other in OTHERS" :key="other.name" class="provider other fade" :class="{ on: $clicks >= 2 }">Sign in with <strong>{{ other.name }}</strong></span>
      </div>
    </BrowserWindow>

    <div class="calls">
      <div class="call fade" :class="{ on: $clicks >= 1 }">
        <div class="name">VisitStats</div>
        <pre><span class="method">GET</span> api.visitstats.example/me
<span class="reply">→ { <span class="field-name">"id"</span>: "bob", <span class="field-name">"name"</span>: "Bob" }</span></pre>
      </div>
      <div v-for="other in OTHERS" :key="other.name" class="call fade" :class="{ on: $clicks >= 2 }">
        <div class="name">{{ other.name }}</div>
        <pre><span class="method">{{ other.request.split(" ")[0] }}</span> {{ other.request.split(" ")[1] }}
<span class="reply">→ { <template v-for="([key, value], i) in other.fields" :key="key"><span class="field-name">"{{ key }}"</span>: {{ value }}{{ i < other.fields.length - 1 ? ", " : "" }}</template> }</span></pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sign-in {
  position: absolute;
  inset: 250px 120px 60px;
  display: grid;
  grid-template-columns: 560px 1fr;
  gap: 70px;
  align-items: start;
}

.login {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 10px 6px 6px;
}

.brand {
  margin-bottom: 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  color: var(--accent);
}

.field {
  padding: 12px 18px;
  border-radius: 10px;
  border: 2px solid var(--border);
  font-size: 22px;
  color: var(--muted);
}

.or {
  align-self: center;
  font-size: 20px;
  color: var(--muted);
}

.provider {
  padding: 14px;
  border-radius: 10px;
  text-align: center;
  font-size: 22px;
}

.provider.visitstats {
  background: var(--role-as);
  color: #1d1b2e;
}

.provider.other {
  border: 2px solid var(--border);
  color: var(--text);
}

.calls {
  display: grid;
  gap: 26px;
}

.name {
  margin-bottom: 8px;
  font-family: var(--font-mono);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent-soft);
}

pre {
  margin: 0;
  padding: 14px 22px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.55;
  color: var(--text);
  white-space: pre-wrap;
}

.method {
  font-weight: 700;
}

.reply {
  color: var(--muted);
}

.field-name {
  color: var(--jwt-payload);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
