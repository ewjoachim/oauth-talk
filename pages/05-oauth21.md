---
layout: full
clicks: 2
---

<SlideTitle kicker="OAuth 2.1" title="Ten years of Best Current Practices (BCP), folded in" />
<Oauth21 />

<!--
To implement OAuth 2.0 correctly in 2024, you read the 2012 core, then a stack of documents that
corrected its original advice: bearer tokens, the threat model, PKCE, native apps, the security
Best Current Practices, "BCP" for short, and one more BCP for browser apps.

[click] OAuth 2.1 is that stack, folded into one document. Not a new protocol: the same one,
with the patches applied. Still an IETF draft, number 16, widely implemented already.

[click] What changes. PKCE is required for every code flow. Two insecure grants are gone, implicit
and password: we never even showed them, and that's the point. Redirect URIs match exactly. No tokens in
query strings. Refresh tokens for public clients are rotated or bound to the client.
-->

---
layout: full
---

<RoadAhead arriving="BCP · OAuth 2.1" :lit="['OpenID Connect', 'PKCE', 'JWT · JWKS']" />

<!--
That was the security BCP and OAuth 2.1: the right way, today.
-->
