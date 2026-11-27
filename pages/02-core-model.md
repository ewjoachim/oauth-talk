---
layout: full
---

<SectionDivider :current="2" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="Servers" title="The two parts of VisitStats" />
<StageScene scene="roles" />
<VisitStatsSite class="absolute left-[120px] top-[250px] w-[900px] h-[755px]" />
<ConceptTrack current="servers" />

<!--
- Website + API
- Resource server

[click]
- Authorization server
- Separate jobs

[click]
- Only AS: password
- API checks tokens
-->

---
layout: full
clicks: 2
---

<ClientRegistration />
<ConceptTrack current="registration" />

<!--
- Know the client
- Developer portal

[click]
- client_id: public
- client_secret
- Redirect URI
- By hand

[click]
- Exact URI only
-->

---
layout: full
clicks: 5
---

<ScopesConsent />
<ConceptTrack current="consent" />

<!--
- Resource owner
- One button

[click]
- Lands on VisitStats

[click]
- Scope

[click]
- ≤ Bob's rights

[click]
- Free-form strings

[click]
- Allow → connected
- No password typed
-->

---
layout: full
clicks: 16
---

<SlideTitle kicker="Channels" title="The two roads" />
<StageScene scene="channels" />
<ConceptTrack current="channels" />

<!--
- Browser added
- Key idea

[click]
- Front channel
- Bob acts
- HTML, 302
- URLs leak
- Tamperable

[click]
- Back channel
- HTTPS, JSON

[click]
- Secrets here only

[click]
- NAT, firewall
- Outbound only

[click]
- Browser carries

[click]
- Connect → 302

[click]
- Authorize URL
- response_type
- client_id
- redirect_uri
- scope

[click]
- Browser sends

[click]
- Keeps redirect_uri
- Consent page

[click]
- Allow → 302
- Code

[click]
- Code in URL

[click]
- Short-lived only

[click]
- Code + secret

[click]
- Tokens, JSON

[click]
- Never in browser

[click]
- Connected
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Endpoints" title="The two doors" />
<StageScene scene="endpoints" />
<ConceptTrack current="endpoints" />

<!--
- One door per road

[click]
- Authorization endpoint
- Login, consent

[click]
- Yes → code

[click]
- Token endpoint
- Botify only

[click]
- Code → tokens
-->

---
layout: full
clicks: 4
---

<TwoTokens />
<ConceptTrack current="tokens" />

<!--
- Access: travels
- Short-lived

[click]
- Bearer
- RFC 6750

[click]
- Refresh: stays home
- Long-lived
- Revocation

[click]
- + client secret
- Public: rotation

[click]
- Fresh access
- Rotation
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Grant types" title="The many grants" />
<StageScene scene="grants" />
<ConceptTrack current="grant-types" />

<!--
- grant_type

[click]
- Code + secret

[click]
- Refresh + secret

[click]
- Client credentials
- No refresh

[click]
- URN grants
- Same endpoint
-->

---
layout: full
clicks: 8
---

<SlideTitle kicker="Code injection" title="OAuth under attack!" />
<StageScene scene="attack" />
<ConceptTrack current="pkce" />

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

<SlideTitle><AcronymHeading pattern="P[roof ]K[ey for ]C[ode ]E[xchange]" color="var(--info)" /></SlideTitle>
<StageScene scene="pkce" />
<ConceptTrack current="pkce" />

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

<SlideTitle kicker="Confidential and public clients" title="No secret needed" />
<NoSecret />
<ConceptTrack current="pkce" />

<!--
- Botify: confidential
- Server keeps the secret

[click]
- Public client
- No secret: PKCE instead
- Loopback redirect

[click]
- Mobile, desktop, CLI
- Can't keep a secret
-->

---
layout: full
---

<div class="absolute inset-0 grid place-items-center">
  <ConceptRecap />
</div>

<!--
- Vocabulary done
-->
