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
