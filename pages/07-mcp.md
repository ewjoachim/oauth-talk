---
layout: full
---

<SectionDivider :current="7" />

---
layout: full
clicks: 20
---

<McpDemo :step="$clicks + 1" />

<!--
- Only a URL
- No client_id
- Rest of the talk

[click]
- No token → 401
- resource_metadata

[click]
- PRM, RFC 9728
- Which AS
- Different companies OK

[click]
- RFC 8414
- issuer check
- CIMD supported
- jwks_uri

[click]
- PKCE, per attempt
- Loopback listener
- Nothing sent

[click]
- Front channel
- resource: RFC 8707
- Waiting…

[click]
- Not signed in → login

[click]
- Pre-filled login

[click]
- Session cookie

[click]
- Back to /authorize
- Validating the request

[click]
- CIMD
- Only outbound call
- Domain trust

[click]
- Verified domain
- Not self-asserted

[click]
- Allow → code
- 302 → loopback

[click]
- iss: mix-up

[click]
- code_verifier
- No secret
- resource again

[click]
- Courier: not for the agent
- aud = MCP server
- RS256

[click]
- Bearer token
- Waiting…

[click]
- Fetches JWKS once

[click]
- Local checks
- Any other aud: rejected

[click]
- tools/list

[click]
- Nothing MCP-specific
- A profile of RFCs
- Any API
-->
