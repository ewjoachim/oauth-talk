---
layout: full
clicks: 3
---

<SlideTitle kicker="OAuth 2.1" title="Ten years of patches, folded in" />
<Oauth21 />

<!--
To implement OAuth 2.0 correctly in 2024, you read the 2012 core, then a stack of documents that
corrected its original advice: bearer tokens, the threat model, PKCE, native apps, browser apps,
and the security BCP from slide 12.

[click] OAuth 2.1 is that stack, folded into one document. Not a new protocol: the same one,
with the patches applied. Still an IETF draft, number 16, widely implemented already.

[click] What changes. PKCE is required for every code flow. Two insecure grants are gone, implicit
and password: we never even showed them, and that's the point. Redirect URIs match exactly. No tokens in
query strings. Refresh tokens for public clients are rotated or bound to the client.

[click] It doesn't compete with OpenID Connect, which runs on top of the code flow just the same.
And OIDC's discovery was generalised for plain OAuth servers: RFC 8414, authorization server
metadata. We'll need it in a moment.
-->

---
layout: full
---

<RoadAhead arriving="BCP · OAuth 2.1" :lit="['OpenID Connect', 'PKCE', 'JWT · JWKS']" />

<!--
That was the security BCP and OAuth 2.1: the right way, today.
-->
