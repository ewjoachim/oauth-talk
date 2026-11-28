<template>
  <div class="title-slide">
    <div class="kicker">Botify Engineering Week · December 2026</div>
    <h1>OAuth, behind the&nbsp;<TermPill color="var(--c-code)">code</TermPill></h1>
    <p>We stopped typing passwords into other people’s apps. It only took 18 years.</p>
    <div class="credits">
      <span><b>Content</b> Joachim Jablon</span>
      <span><b>Slide design</b> Joachim Jablon, Slidev &amp; Claude</span>
    </div>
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

.credits {
  position: absolute;
  left: 160px;
  bottom: 90px;
  display: flex;
  gap: 48px;
  font-size: 24px;
  color: var(--muted);
}

.credits b {
  margin-right: 10px;
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-soft);
}
</style>
