---
layout: full
---

<SectionDivider :current="6" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="Clients in an open world" title="Now Botify issues the tokens" />
<RolesFlip />

<!--
- Botify as client

[click]
- Flip: Botify AS

[click]
- Confidential: dashboard
- private_key_jwt
- Public: CLI, agent
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="An open world" title="Nobody introduced them" />
<OpenWorld />

<!--
- Introduced beforehand

[click]
- Docs, portal
- By hand

[click]
- Generic tools

[click]
- Two gaps
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Protected Resource Metadata (PRM)" title="Where is your front door?" />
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

<SlideTitle kicker="Dynamic Client Registration (DCR)" title="Who is this tool?" />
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

<SlideTitle kicker="Client ID Metadata Documents (CIMD)" title="The client_id is a URL" />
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

---
layout: full
---

<RoadAhead arriving="PRM · DCR · CIMD" :lit="['BCP · OAuth 2.1', 'OpenID Connect', 'PKCE', 'JWT · JWKS']" />

<!--
- PRM, DCR, CIMD
- MCP next
-->
