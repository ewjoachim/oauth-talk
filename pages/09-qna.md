---
layout: full
---

<QnaAnswer question="What are we going to build with that?">

- **AI assistants on Botify**: the MCP server already speaks OAuth (PRM, CIMD, DCR)
- **Integrations that act for a user**: consent and scopes, never their password
- **Developer tools**: a CLI with PKCE and a loopback redirect, no secret to ship
- **Partner apps on our API**: scoped, revocable tokens instead of API keys
- **CI without stored secrets**: workload identity for deploys

</QnaAnswer>
