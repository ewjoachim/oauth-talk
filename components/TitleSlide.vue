<template>
  <div class="title-slide">
    <div class="kicker">Botify engineering</div>
    <h1>OAuth, from the&nbsp;ground&nbsp;up</h1>
    <p>From a password form to an AI agent connecting to an API it has never seen.</p>
  </div>
</template>

<style scoped>
.title-slide {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 160px;
}

h1 {
  margin: 20px 0 32px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 136px;
  line-height: 1;
  letter-spacing: -0.02em;
  text-wrap: balance;
  background: linear-gradient(100deg, var(--text) 40%, var(--accent-soft));
  background-clip: text;
  color: transparent;
}

p {
  margin: 0;
  max-width: 1100px;
  font-size: 36px;
  line-height: 1.35;
  color: var(--accent-pale);
  text-wrap: balance;
}
</style>
