---
layout: full
---

<SectionDivider :current="4" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="RFC 7519 · 2015" title="Opaque token vs self-contained token" />
<OpaqueVsJwt />
<ConceptTrack set="jwt" current="jwt" />

<!--
- Opaque token

[click]
- Introspection
- RFC 7662
- Instant revoke

[click]
- JWT
- Local check
- Valid till expiry
- Short lifetime
- Our choice
-->

---
layout: full
clicks: 7
---

<SlideTitle kicker="RFC 7519 · 2015" title="JWT anatomy" />
<JwtDecoder />
<ConceptTrack set="jwt" current="jwt" />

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

<SlideTitle kicker="RFC 7517 · 2015" title="One secret, or a key pair" />
<JwtKeys />
<ConceptTrack set="jwt" :current="$clicks < 2 ? 'hs256' : $clicks < 4 ? 'rs256' : 'jwks'" />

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
clicks: 6
---

<SlideTitle kicker="RFC 9068 · 2021" title="Before you trust it" />
<JwtChecklist />
<ConceptTrack set="jwt" current="done" />

<!--
- Signature
- Issuer
- Expiry
- Audience

[click]
- Edited payload
- Signature fails

[click]
- alg: none
- Pin algorithm
- RS/HS confusion

[click]
- Staging issuer
- Same key, other iss

[click]
- Expired

[click]
- Wrong aud
- Replay

[click]
- All four pass
- RFC 9068
-->

---
layout: full
---

<div class="absolute inset-0 grid place-items-center">
  <JwtRecap />
</div>

<!--
- Recap
-->
