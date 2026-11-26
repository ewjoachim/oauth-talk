---
layout: full
---

<SectionDivider :current="4" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="OpenID Connect" title="Sign in with…" />
<SignInWith />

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
clicks: 2
---

<SlideTitle kicker="OpenID Connect" title="A signed identity statement" />
<IdStatement />

<!--
- OIDC, 2014
- Not IETF
- One sentence

[click]
- ID token
- Offline check

[click]
- OP, RP
- Not 2007 OpenID
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="OpenID Connect" title="One URL, then everything else" />
<OidcDiscovery />

<!--
- Issuer URL

[click]
- Discovery
- jwks_uri

[click]
- JWKS

[click]
- kid match
- No prior deal
- MCP later
-->

---
layout: full
clicks: 5
---

<SlideTitle kicker="OpenID Connect" title="Identity token" />
<IdTokenLogin />

<!--
- scope=openid

[click]
- ID token

[click]
- Two recipients
- Courier

[click]
- sub, aud
- auth_time, amr

[click]
- Wrong aud

[click]
- /userinfo
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="Workload identity" title="No user at all" />
<WorkloadIdentity />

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

<RoadAhead arriving="OpenID Connect" :lit="['PKCE', 'JWT · JWKS']" />

<!--
- OIDC
-->
