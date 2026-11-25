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
Everything so far: Botify as a client of VisitStats.

[click] Now flip it. Customers build on Botify data, and we're the ones issuing tokens: Botify
is the authorization server and the API.

[click] Our clients follow the same rules as section 2. Acme's dashboard runs on a server: a
confidential client, it authenticates at /token with a secret, or better a private key
(private_key_jwt). The CLI and an AI agent can't keep a secret: public clients, they rely on
PKCE and exact redirect URIs.
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="An open world" title="Nobody introduced them" />
<OpenWorld />

<!--
Everything we've seen assumes the client and the server were introduced beforehand. Acme's
dashboard knows Botify's endpoints and has a client_id and a secret.

[click] Where from? A developer at Acme read Botify's docs, copied the endpoints, and registered
the app on Botify's developer portal, like Botify did with VisitStats in section 2. By hand, in
advance. Fine for Acme's own dashboard.

[click] But more and more tools are generic: a notebook, a BI tool, an assistant. Written once,
by someone who has never heard of Botify, and pointed at whatever API their user types in.

[click] Two things are missing. The tool doesn't know where to get a token. And Botify doesn't
know the tool. One at a time.
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Protected Resource Metadata (PRM)" title="Where is your front door?" />
<ProtectedResource />

<!--
The tool only has an API URL, and an API URL doesn't say who issues its tokens. So it just
calls it, with no token.

[click] 401. And in the WWW-Authenticate header, a pointer: where to read about this API.

[click] RFC 9728, 2025: the API publishes it at that well-known address. "My tokens come from this
authorization server, and I understand these scopes." The API and the authorization server can
even be run by different companies.

[click] Then the authorization server's own metadata, RFC 8414: the two doors, and PKCE support.
From one URL, everything needed to run a code flow.

[click] Look familiar? That's OIDC discovery from section 5: same JSON, generalised to plain
OAuth servers. Only the last part of the URL changes. One thing is still missing: the tool has
no client_id, Botify has never heard of it.
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="Dynamic Client Registration (DCR)" title="Who is this tool?" />
<DynamicRegistration />

<!--
Registration, from section 2, was a form on a developer portal. Every tool, times every API.
Nobody fills in N times M forms.

[click] RFC 7591, 2015: the tool registers itself through an API. Name, redirect URIs, logo, and
back comes a client_id. Every pair gets its own random ID.

[click] But in an open world that endpoint can't require authentication, so anyone registers
anything. Name and logo are self-asserted: "Botify" is accepted, and shows up on the
consent screen. Phishing made easy.

[click] And every install registers again: the client table grows forever, and the IDs mean
nothing.
-->

---
layout: full
clicks: 3
---

<SlideTitle kicker="Client ID Metadata Documents (CIMD)" title="The client_id is a URL" />
<ClientIdDocument />

<!--
New idea: the client_id is an HTTPS URL.

[click] Botify fetches the JSON document at that URL: name, logo, redirect URIs. Trust is
anchored in the domain: only whoever controls notebook.example can publish it, and codes only go
to the redirect URIs it lists. It's the first time the authorization server calls out, but to a
public document, not to the client, which can still be a CLI on a laptop. And it echoes OpenID
in 2007: your identity was a URL the site fetched.

[click] No registration call, nothing stored, the same ID with every server. The cost lands on
the authorization server: fetching arbitrary URLs safely, so SSRF, timeouts, caching. And
localhost redirects for native apps can still be impersonated. Status: an IETF working-group
draft, young, already supported by real servers.

[click] Rule of thumb: pre-registration for known partners, CIMD for open ecosystems, DCR as a
fallback for servers that don't support CIMD yet.
-->

---
layout: full
---

<RoadAhead arriving="PRM · DCR · CIMD" :lit="['BCP · OAuth 2.1', 'OpenID Connect', 'PKCE', 'JWT · JWKS']" />

<!--
That was Protected Resource Metadata, Dynamic Client Registration and Client ID Metadata Documents: a client and a server
that never met. One left: all of it at once.
-->
