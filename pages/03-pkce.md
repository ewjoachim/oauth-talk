---
layout: full
---

<SectionDivider :current="3" />

---
layout: full
clicks: 8
---

<SlideTitle kicker="RFC 9700 · 2025" title="OAuth under attack!" />
<StageScene scene="attack" />
<ConceptTrack set="pkce" current="none" />

<!--
- Attacker
- Botify has its secret

[click]
- Own Connect
- Attacker's code
- Keeps URL

[click]
- "Hey Bob!"

[click]
- "Yeah?"

[click]
- "Click that."

[click]
- "OK."

[click]
- Code lands in Botify
- + client secret

[click]
- Botify redeems
- Code ✓, secret ✓

[click]
- "Connected"
- Attacker's account
- Bob's data → attacker
-->

---
layout: full
clicks: 9
---

<SlideTitle kicker="RFC 7636 · 2015"><AcronymHeading pattern="P[roof ]K[ey for ]C[ode ]E[xchange]" color="var(--info)" /></SlideTitle>
<StageScene scene="pkce" />
<ConceptTrack set="pkce" :current="$clicks < 1 ? 'pkce' : $clicks < 2 ? 'verifier' : 'challenge'" />

<!--
- Attacker
- Per-attempt secret

[click]
- Verifier

[click]
- SHA-256 → challenge
- PKCE

[click]
- Challenge leaks
- Just a hash

[click]
- Code leaks

[click]
- Verifier, back channel
- Hash matches

[click]
- Same attack
- Own Connect

[click]
- Attacker's code
- Keeps URL

[click]
- Injection
- Lands in Botify

[click]
- Bob's verifier
- Wrong verifier
- invalid_grant
- Required today
-->

---
layout: full
clicks: 2
---

<SlideTitle kicker="RFC 8252 · 2017" title="No secret needed" />
<NoSecret />
<ConceptTrack set="pkce" current="clients" />

<!--
- Botify: confidential
- Server keeps the secret

[click]
- Public client
- No secret: PKCE instead
- Loopback redirect

[click]
- Mobile, desktop, CLI, MCP
- Can't keep a secret
-->

---
layout: full
---

<div class="absolute inset-0 grid place-items-center">
  <PkceRecap />
</div>

<!--
- Recap
-->
