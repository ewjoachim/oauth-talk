---
layout: full
---

<SectionDivider :current="5" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="OpenID Connect Core · 2014" title="Sign in with…" />
<SignInWith />
<ConceptTrack set="oidc" current="none" />

<!--
- Login via VisitStats

[click]
- /me

[click]
- N providers
- Token ≠ identity
-->

---
layout: full
clicks: 1
---

<SlideTitle kicker="OpenID Connect Core · 2014" title="A standardized signed identity claim" />
<IdStatement />
<ConceptTrack set="oidc" current="none" />

<!--
- OIDC, 2014
- Not IETF
- One sentence

[click]
- ID token
- Offline check
- OP, RP
- Not 2007 OpenID
-->

---
layout: full
clicks: 2
---

<SlideTitle kicker="OpenID Connect Discovery · 2014" title="Discovery: everything from a single URL" />
<OidcDiscovery />
<ConceptTrack set="oidc" current="discovery" />

<!--
- Issuer URL

[click]
- Discovery
- jwks_uri

[click]
- JWKS
- No prior deal
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="OpenID Connect Core · 2014"><TermPill color="var(--c-id-token)">id_token</TermPill></SlideTitle>
<IdTokenLogin />
<ConceptTrack set="oidc" :current="$clicks < 4 ? 'id-token' : 'userinfo'" />

<!--
- scope=openid

[click]
- ID token

[click]
- Two recipients
- Courier
- Wrong aud

[click]
- sub, aud
- auth_time, amr

[click]
- /userinfo
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="OpenID Connect Core · 2014"><TermPill color="var(--c-workload)">Workload identity</TermPill></SlideTitle>
<WorkloadIdentity />
<ConceptTrack set="oidc" current="workload" />

<!--
- GitHub Actions → AWS
- No user

[click]
- Job's ID token

[click]
- Verify, JWKS
- Trust policy
- One-hour creds
- Token exchange

[click]
- attacker/evil
- Check sub
-->


---
layout: full
---

<div class="absolute inset-0 grid place-items-center">
  <OidcRecap />
</div>

<!--
- Recap
-->
