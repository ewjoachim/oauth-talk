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

---
layout: full
clicks: 5
---

<SlideTitle kicker="OpenID Connect" title="Identity token" />
<IdTokenLogin />

<!--
Logging in is the same code flow, with scope=openid. The token response looks like before: an
access token, a refresh token.

[click] Plus one more: the ID token.

[click] Two tokens, two recipients. The access token is for the API: its aud is the API, and the
API checks it. Botify is only the courier: it must not open the parcel, the format can change
any time. The ID token is for Botify: aud is botify, Botify is the recipient, so it's always a
signed JWT Botify verifies.

[click] Inside: iss and sub, the stable user id (not the email). aud: Botify. auth_time and amr:
when and how Bob logged in, here a password plus 2FA, a minute ago.

[click] A common mistake: sending the ID token to your own API as a bearer. Its aud is Botify,
not the API: the API must reject it.

[click] And the N different /me endpoints from before become one: /userinfo, called with the
access token, for extra or fresh claims. Its sub must match the ID token's.
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="Workload identity" title="No user at all" />
<WorkloadIdentity />

<!--
The same signed statement, with a job instead of a person. A GitHub Actions deploy job needs AWS
credentials. No browser, no consent: the platform running the job vouches for it.

[click] GitHub issues the job an ID token: iss is GitHub, sub says which repository and branch,
aud says AWS.

[click] The job hands it to AWS. AWS can't call a "GitHub /me" for a CI job, but it can verify
the signature with GitHub's public keys, discovery and JWKS, like before. Then what AWS was told
to require: this issuer, this audience, this repository and branch. (How you write that is
AWS's own syntax, a trust policy; the spec doesn't say.) Out come credentials valid for an hour. CI holds no
long-lived cloud keys at all. (Trading one token for another is called token exchange, RFC 8693.)

[click] An attacker runs a job in their own repository. GitHub signs their token too: it's genuine. But
sub says attacker/evil: rejected. Forget to check sub, and any repository on GitHub gets in with
a perfectly valid token. Verifying a token proves who signed it; authorization is checking what
it says.
-->

---
layout: full
---

<RoadAhead arriving="OpenID Connect" :lit="['PKCE', 'JWT · JWKS']" />

<!--
That was OpenID Connect, 2014: know who someone, or something, is.
-->
