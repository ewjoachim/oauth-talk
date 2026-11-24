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

---
layout: full
clicks: 6
---

<SlideTitle kicker="JWT" title="Three parts, two dots" />
<JwtDecoder />

<!--
That access token from earlier, in full. A JWT, RFC 7519.

[click] Three parts, separated by two dots. Each is base64url.

[click] The header: how it's signed, RS256, and with which key.

[click] The payload: the claims. Base64 is encoding, not encryption: anyone holding the token can
read this. Never put secrets in it.

[click] iss, who issued it: VisitStats. sub, who it's about: Bob. aud, who it's for: the
VisitStats API, remember aud, it comes back. client_id: Botify. exp: it dies an hour after iat.

[click] The signature: computed over header and payload with VisitStats' private key. The API
checks it with the public key.

[click] Mallory has a copy and edits the scope to admin. Re-encoding is easy, anyone can do it.
But the signature was made over the old bytes, and she can't make a new one without the private
key. Rejected.
-->
