<template>
  <BrowserWindow url="app.botify.com/integrations/visitstats">
    <div class="brand">botify</div>
    <h3>Connect VisitStats</h3>
    <p class="lead">Enter your VisitStats login so Botify can import your visits.</p>
    <label>VisitStats email</label>
    <div class="field">bob@acme.com</div>
    <label>VisitStats password</label>
    <div class="field secret">••••••••••••</div>
    <div class="button">Connect</div>
    <p class="fine">Your credentials are stored somewhat securely.</p>
  </BrowserWindow>
</template>

<style scoped>
.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  color: var(--accent);
  letter-spacing: -0.01em;
}

h3 {
  margin: 26px 0 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 44px;
  line-height: 1.1;
  color: var(--text);
}

.lead {
  text-wrap: pretty;
  margin: 0 0 30px;
  font-size: 24px;
  line-height: 1.4;
  color: var(--muted);
}

label {
  display: block;
  margin-bottom: 10px;
  font-size: 20px;
  font-weight: 600;
  color: var(--accent-pale);
}

.field {
  margin-bottom: 26px;
  padding: 16px 20px;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  font-size: 26px;
  color: var(--text);
}

.secret {
  letter-spacing: 0.12em;
}

.button {
  margin-top: 8px;
  padding: 18px;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  text-align: center;
  font-size: 26px;
  font-weight: 600;
}

.fine {
  margin: 18px 0 0;
  text-align: center;
  font-size: 18px;
  color: var(--muted);
}
</style>
