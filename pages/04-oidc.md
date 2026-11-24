---
layout: full
clicks: 2
---

<SlideTitle kicker="OpenID Connect" title="Sign in with…" />
<SignInWith />

<!--
Botify could let Bob log in with his VisitStats account. OAuth gives Botify a token; then it asks
VisitStats: who is this?

[click] VisitStats has a /me endpoint: the token's owner is bob. Log him in.

[click] Around 2010 every provider did this: Facebook, GitHub, Twitter. Each its own endpoint,
its own field names. N buttons, N integrations. And the access token itself says "may read
visits", not "this is Bob, for you, logged in just now".
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="OpenID Connect" title="A signed identity statement" />
<IdStatement />

<!--
2014: OpenID Connect, from the OpenID Foundation, not the IETF, so no RFC numbers. A thin layer
on OAuth 2.0. Its core product is one sentence: VisitStats says this is Bob, for Botify, until
08:05.

[click] Written as a JWT, section 4: iss, sub, aud, exp. That's the ID token.

[click] Signed by VisitStats. Why a signed statement rather than a standard /me? /me only tells
you, live, by calling the provider. A signed statement can be checked by anyone, offline, with
the issuer's public keys: it can be handed around.

[click] Vocabulary: the issuer is the OpenID Provider, the consumer is the Relying Party. Same
brand as the OpenID of 2007, but a full redesign on top of OAuth.
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="OpenID Connect" title="One URL, then everything else" />
<OidcDiscovery />

<!--
How does a relying party trust this, with no prior arrangement? It's configured with one thing:
the issuer URL.

[click] Discovery: a well-known URL under the issuer gives the metadata. Endpoints, supported
algorithms, and jwks_uri.

[click] The JWKS from section 4: the public keys.

[click] The ID token's kid points at one of them: verified. No shared secret, no prior deal:
configure an issuer URL, verify anything it signs. Keep this "one URL, then everything else"
pattern in mind: it comes back with MCP.
-->
