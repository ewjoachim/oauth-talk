---
layout: full
---

<SectionDivider :current="6" />

---
layout: full
clicks: 4
---

<SlideTitle title="Open ecosystem" />
<OpenWorld />

<!--
- Botify as client

[click]
- Flip: Botify AS

[click]
- Confidential: dashboard
- private_key_jwt
- Introduced beforehand
- Docs, portal
- By hand

[click]
- Public: CLI, agent
- Generic tools

[click]
- Two gaps
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Where is your front door?"><AcronymHeading pattern="P[rotected ]R[esource ]M[etadata]"><TermPill color="var(--role-api)">PRM</TermPill></AcronymHeading></SlideTitle>
<ProtectedResource />

<!--
- Only a URL
- No token

[click]
- 401 pointer

[click]
- PRM, RFC 9728

[click]
- RFC 8414

[click]
- OIDC discovery
- No client_id
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="Who is this tool?"><AcronymHeading pattern="D[ynamic ]C[lient ]R[egistration]"><TermPill color="var(--role-client)">DCR</TermPill></AcronymHeading></SlideTitle>
<DynamicRegistration />

<!--
- N × M forms

[click]
- DCR, RFC 7591

[click]
- Open endpoint
- Phishing

[click]
- Table bloat
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="The client_id is a URL"><AcronymHeading pattern="C[lient ]I[D ]M[etadata ]D[ocuments]"><TermPill color="var(--role-client)">CIMD</TermPill></AcronymHeading></SlideTitle>
<ClientIdDocument />

<!--
- URL client_id

[click]
- Fetched document
- Domain trust
- OpenID echo

[click]
- Stateless
- SSRF cost
- Draft

[click]
- Partners: pre-registered
- Open: CIMD
- DCR fallback
-->

