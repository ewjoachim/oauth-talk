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
- Opaque token

[click]
- Introspection
- RFC 7662

[click]
- Instant revoke

[click]
- JWT

[click]
- Local check
- Cached key

[click]
- Valid till expiry
- Short lifetime
- Our choice
-->

---
layout: full
clicks: 7
---

<SlideTitle kicker="JWT" title="JWT anatomy" />
<JwtDecoder />

<!--
- RFC 7519

[click]
- JSON Web Token

[click]
- Three parts
- base64url

[click]
- Header: RS256

[click]
- Readable payload
- No secrets

[click]
- iss, sub
- aud!
- exp, iat

[click]
- Signature
- Private key

[click]
- Tampered scope
- Rejected
-->

---
layout: full
clicks: 6
---

<SlideTitle kicker="JWKS" title="One secret, or a key pair" />
<JwtKeys />

<!--
- HS256 secret
- Can't share
- APIs ask

[click]
- HMAC
- One party

[click]
- Key pair
- Verify, not forge

[click]
- RSA

[click]
- kid
- Cached keys

[click]
- JWKS

[click]
- Rotation
- Unknown kid
-->

---
layout: full
clicks: 2
---

<SlideTitle kicker="JWT" title="Before you trust it" />
<JwtChecklist />

<!--
- Signature
- Issuer
- Expiry
- Audience

[click]
- alg: none
- Pin algorithm
- RS/HS confusion

[click]
- Wrong aud
- Replay
- RFC 9068
-->

---
layout: full
---

<RoadAhead arriving="JWT · JWKS" :lit="['PKCE']" />

<!--
- JWT, JWKS
-->
