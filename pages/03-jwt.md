---
layout: full
---

<SectionDivider :current="3" />

---
layout: full
clicks: 5
---

<SlideTitle kicker="JWT" title="Opaque token vs self-contained token" />
<OpaqueVsJwt />

<!--
OAuth doesn't say what an access token looks like. Two families. First, an opaque token: a
random reference, meaningless on its own.

[click] The API has to ask the authorization server what it means: token introspection, RFC 7662.
On every check, or with a cache.

[click] It costs a call, but revoking is instant: the next check says "inactive".

[click] The other family: a self-contained token, a JWT. The token carries its own claims, signed.

[click] The API reads it itself and checks the signature with VisitStats' public key, fetched once
and cached.

[click] No call. But it stays valid until it expires, whatever happens. Hence short lifetimes:
that one-hour access token from earlier. We make this choice in our own services.
-->

---
layout: full
clicks: 7
---

<SlideTitle kicker="JWT" title="JWT anatomy" />
<JwtDecoder />

<!--
That access token from earlier, in full. A JWT, RFC 7519.

[click] JSON Web Token.

[click] Three parts, separated by two dots. Each is base64url.

[click] The header: how it's signed, RS256, and with which key.

[click] The payload: the claims. Base64 is encoding, not encryption: anyone holding the token can
read this. Never put secrets in it.

[click] Three-letter names, to keep tokens small. iss, the issuer: VisitStats. sub, the subject,
who it's about: Bob. aud, the audience, who it's for: the VisitStats API, remember aud, it comes
back. client_id: Botify. exp, the expiration time: it dies an hour after iat, issued at.

[click] The signature: computed over header and payload with VisitStats' private key. The API
checks it with the public key.

[click] An attacker has a copy and edits the scope to admin. Re-encoding is easy, anyone can do it.
But the signature was made over the old bytes, and they can't make a new one without the private
key. Rejected.
-->

---
layout: full
clicks: 6
---

<SlideTitle kicker="JWKS" title="One secret, or a key pair" />
<JwtKeys />

<!--
Who can sign? With HS256, one shared secret: VisitStats signs and verifies with it. We can't
hand that secret to the APIs, especially a partner's: whoever can verify can also sign, and forge
a token for anyone. So the APIs treat the token as if it were opaque and ask VisitStats.

[click] HS256 is HMAC with SHA-256: a hash keyed with the secret. Fine with one party, doesn't
scale past it.

[click] RS256, or ES256: a key pair. Only VisitStats holds the private key and signs. The APIs only
get the public key: they can verify, they can't forge. Anyone can read, nobody can forge.

[click] RS256 is an RSA signature over a SHA-256 hash.

[click] Where do the APIs get the public key? VisitStats publishes its keys at a URL. The token's
header says which key signed it: kid. APIs cache the set.

[click] That set is the JWKS: a JSON Web Key Set.

[click] Rotation: publish the new key first, start signing with it, drop the old one later. An API
that sees an unknown kid refetches the set.
-->

---
layout: full
clicks: 2
---

<SlideTitle kicker="JWT" title="Before you trust it" />
<JwtChecklist />

<!--
What an API checks before trusting a JWT. The signature, with an algorithm you chose. The issuer.
The expiry. And the audience: is this token for me? Bob's token passes all four.

[click] An attacker sends a token with alg "none" and no signature at all. The spec allows "none" for
already-protected contexts, and old libraries believed the header and skipped the check. If you
pin the algorithm yourself, RS256, it fails right there. Same family: libraries tricked into
checking an RS256 token as HS256, with the public key as the secret.

[click] A real token, signed by VisitStats, not expired, but issued for the Partner API. Signature,
issuer, expiry: all fine. Only aud stops it. Without that check, any API that receives tokens can
replay them against yours. RFC 9068 pins all of this down for JWT access tokens.
-->

---
layout: full
---

<RoadAhead arriving="JWT · JWKS" :lit="['PKCE']" />

<!--
That was JWT and JWKS, 2015: tokens anyone can read and check, nobody can forge.
-->
