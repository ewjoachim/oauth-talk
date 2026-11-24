---
layout: full
clicks: 3
---

<SlideTitle kicker="JWT" title="Opaque or self-contained" />
<OpaqueVsJwt />

<!--
OAuth doesn't say what an access token looks like. Two families. Left, an opaque token: a random
reference, meaningless on its own. Right, a JWT: the token carries its own claims, signed.

[click] With an opaque token, the API has to ask the authorization server what it means: token
introspection, RFC 7662. On every check, or with a cache.

[click] With a JWT, the API reads it itself and checks the signature with VisitStats' public key,
fetched once and cached. No call.

[click] The trade-off. Opaque costs a call, but revoking is instant: the next check says
"inactive". A JWT costs nothing to check, but stays valid until it expires, whatever happens.
Hence short lifetimes: that one-hour access token from earlier. We make this choice in our own
services.
-->
