---
layout: full
---

<SectionDivider :current="7" />

---
layout: full
---

<SlideTitle kicker="MCP · step 1 of 13" title="Zero configuration" />
<McpDemo :step="1" />

<!--
- Only a URL
- No client_id
- Rest of the talk
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 2 of 13" title="401 tells where to go" />
<McpDemo :step="2" />

<!--
- No token → 401
- resource_metadata
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 3 of 13" title="Protected Resource Metadata" />
<McpDemo :step="3" />

<!--
- PRM, RFC 9728
- Which AS
- Different companies OK
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 4 of 13" title="Authorization server metadata" />
<McpDemo :step="4" />

<!--
- RFC 8414
- issuer check
- CIMD supported
- jwks_uri
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 5 of 13" title="The agent prepares" />
<McpDemo :step="5" />

<!--
- PKCE, per attempt
- Loopback listener
- Nothing sent
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 6 of 13" title="To /authorize, through the browser" />
<McpDemo :step="6" />

<!--
- Front channel
- resource: RFC 8707
- Waiting…
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 7 of 13" title="The AS fetches the client's identity" />
<McpDemo :step="7" />

<!--
- CIMD
- Only outbound call
- Domain trust
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 8 of 13" title="Login and consent" />
<McpDemo :step="8" />

<!--
- Pre-filled login
- Verified domain
- Not self-asserted
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 9 of 13" title="Code back" />
<McpDemo :step="9" />

<!--
- 302 → loopback
- state check
- iss: mix-up
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 10 of 13" title="Code → token" />
<McpDemo :step="10" />

<!--
- code_verifier
- No secret
- resource again
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 11 of 13" title="Decode the access token" />
<McpDemo :step="11" />

<!--
- Courier: not for the agent
- aud = MCP server
- RS256
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 12 of 13" title="The MCP server checks it" />
<McpDemo :step="12" />

<!--
- Fetches JWKS once
- Local checks
- Any other aud: rejected
- tools/list
-->

---
layout: full
---

<SlideTitle kicker="MCP · step 13 of 13" title="The whole picture" />
<McpDemo :step="13" />

<!--
- Nothing MCP-specific
- A profile of RFCs
- Any API
-->
