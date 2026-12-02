---
layout: full
---

<QnaAnswer question="Is the real Botify setup different?">

- Same shape: `mcp.botify.com` answers **401** → PRM → AS at `app.botify.com`
- The AS advertises **CIMD**, **DCR** and **PKCE** (S256)
- One scope: `read_write`
- Access tokens are **JWTs signed with HS256**: one secret shared by the AS and the MCP server, no JWKS
- No OIDC discovery; a custom `/profile` instead of `/userinfo`

</QnaAnswer>
