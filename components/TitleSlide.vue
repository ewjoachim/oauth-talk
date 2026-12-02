<template>
  <div class="title-slide">
    <div class="kicker">Botify Engineering Week · December 2026 · Joachim Jablon</div>
    <h1><TermPill color="var(--accent)">OAuth</TermPill>, beyond the&nbsp;<TermPill color="var(--c-code)">code</TermPill></h1>
    <p>We stopped typing passwords into other people’s apps. It only took 18 years.</p>
    <a class="repo" href="https://github.com/ewjoachim/oauth-talk" target="_blank">github.com/ewjoachim/oauth-talk</a>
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

.title-slide > p {
  margin: 0;
  max-width: 1100px;
  font-size: 36px;
  line-height: 1.35;
  color: var(--accent-pale);
  opacity: 1;
  text-wrap: balance;
}

.repo {
  align-self: flex-start;
  margin-top: 56px;
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--muted);
  text-decoration: none;
  border-bottom: 2px solid color-mix(in srgb, var(--muted) 50%, transparent);
}

</style>
