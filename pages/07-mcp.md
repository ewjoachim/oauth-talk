---
layout: full
---

<SectionDivider :current="7" />

---
layout: full
clicks: 12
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
- CIMD
- Only outbound call
- Domain trust

[click]
- Pre-filled login
- Verified domain
- Not self-asserted

[click]
- 302 → loopback
- state check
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
- Fetches JWKS once
- Local checks
- Any other aud: rejected
- tools/list

[click]
- Nothing MCP-specific
- A profile of RFCs
- Any API
-->
