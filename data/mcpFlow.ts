import { MCP } from "./mcpDemo";

export type Role = "user" | "client" | "as" | "api";
export type Actor = "browser" | "agent" | "site" | "as" | "mcp";

export const ACTORS: { id: Actor; name: string; host: string; role: Role }[] = [
  { id: "browser", name: "Bob's browser", host: "", role: "user" },
  { id: "agent", name: "Claude Code", host: "127.0.0.1:33418", role: "client" },
  { id: "site", name: "Claude Code's website", host: "claude.ai", role: "client" },
  { id: "as", name: "Botify auth server", host: "app.botify.com", role: "as" },
  { id: "mcp", name: "Botify MCP server", host: "mcp.botify.com", role: "api" },
];

export const SHORT: Record<Actor, string> = {
  browser: "Browser",
  agent: "Claude",
  site: "Claude",
  as: "Botify AS",
  mcp: "Botify MCP",
};

export const ROLE: Record<Actor, Role> = Object.fromEntries(ACTORS.map((a) => [a.id, a.role])) as Record<Actor, Role>;

export type View = "config" | "http" | "local" | "decoded" | "summary";

export type Exchange = {
  id: string;
  from: Actor;
  to: Actor;
  method: string;
  url: string;
  status: string;
  at: number;
  doneAt?: number;
  request: string[];
  response: string[];
  checks?: string[];
};

const MCP_URL = "https://mcp.botify.com/";
const AS_URL = "https://app.botify.com/";
const CLIENT_ID = "https://claude.ai/oauth/claude-code-client-metadata";
const REDIRECT = "http://127.0.0.1:33418/callback";
const JWKS_URL = "https://app.botify.com/.well-known/jwks.json";
const TOKEN = `${MCP.segments.header}.${MCP.segments.payload}.${MCP.segments.signature}`;
const SHORT_TOKEN = `${TOKEN.slice(0, 28)}…`;

export const EXCHANGES: Exchange[] = [
  {
    id: "unauthorized",
    from: "agent",
    to: "mcp",
    method: "POST",
    url: MCP_URL,
    status: "401",
    at: 2,
    request: [`POST ${MCP_URL}`, "Content-Type: application/json", "", '{ "jsonrpc": "2.0", "id": 1, "method": "initialize", … }'],
    response: [
      "**401 Unauthorized**",
      "WWW-Authenticate: Bearer scope=**\"read_write\"**,",
      "  resource_metadata=",
      "    **\"https://mcp.botify.com/.well-known/oauth-protected-resource\"**",
    ],
  },
  {
    id: "prm",
    from: "agent",
    to: "mcp",
    method: "GET",
    url: "https://mcp.botify.com/.well-known/oauth-protected-resource",
    status: "200",
    at: 3,
    request: ["GET https://mcp.botify.com**/.well-known/oauth-protected-resource**"],
    response: [
      "200 OK",
      "",
      `{ "resource": "${MCP_URL}",`,
      `  "authorization_servers": [ **"${AS_URL}"** ],`,
      '  "scopes_supported": [ "read_write" ] }',
    ],
  },
  {
    id: "as-metadata",
    from: "agent",
    to: "as",
    method: "GET",
    url: "https://app.botify.com/.well-known/oauth-authorization-server",
    status: "200",
    at: 4,
    request: ["GET https://app.botify.com**/.well-known/oauth-authorization-server**"],
    response: [
      "200 OK",
      "",
      `{ "issuer": **"${AS_URL}"**,`,
      '  "authorization_endpoint": **"https://app.botify.com/oauth/authorize"**,',
      '  "token_endpoint": **"https://app.botify.com/oauth/token/"**,',
      `  "jwks_uri": "${JWKS_URL}",`,
      '  "code_challenge_methods_supported": [ **"S256"** ],',
      '  "client_id_metadata_document_supported": **true**,',
      '  "authorization_response_iss_parameter_supported": true,',
      '  "registration_endpoint": "https://app.botify.com/oauth/register/",',
      "  … }",
    ],
    checks: ["issuer = the URL we came from"],
  },
  {
    id: "pkce",
    from: "agent",
    to: "agent",
    method: "—",
    url: "generate PKCE",
    status: "",
    at: 5,
    request: [],
    response: [],
  },
  {
    id: "authorize",
    from: "browser",
    to: "as",
    method: "GET",
    url: "https://app.botify.com/oauth/authorize?response_type=code&client_id=…",
    status: "302",
    at: 6,
    doneAt: 7,
    request: [
      "GET https://app.botify.com/oauth/authorize",
      "  ?response_type=code",
      `  &client_id=**${CLIENT_ID}**`,
      `  &redirect_uri=${REDIRECT}`,
      "  &scope=read_write",
      `  &code_challenge=${MCP.challenge}`,
      "  &code_challenge_method=S256",
      `  &resource=**${MCP_URL}**`,
    ],
    response: ["**302 Found**", "Location: **/signin/?next=/oauth/authorize?response_type=code…**"],
  },
  {
    id: "login-page",
    from: "browser",
    to: "as",
    method: "GET",
    url: "https://app.botify.com/signin/?next=/oauth/authorize…",
    status: "200",
    at: 8,
    request: ["GET https://app.botify.com/signin/?next=/oauth/authorize…"],
    response: ["200 OK", "", "(Botify login page)"],
  },
  {
    id: "login",
    from: "browser",
    to: "as",
    method: "POST",
    url: "https://app.botify.com/signin/",
    status: "302",
    at: 9,
    request: ["POST https://app.botify.com/signin/", "", "email=bob@botify.com&password=••••••••", "&next=/oauth/authorize?response_type=code…"],
    response: ["302 Found", "Set-Cookie: session=…", "Location: /oauth/authorize?response_type=code…"],
  },
  {
    id: "consent-page",
    from: "browser",
    to: "as",
    method: "GET",
    url: "https://app.botify.com/oauth/authorize?response_type=code&client_id=…",
    status: "200",
    at: 10,
    doneAt: 12,
    request: [
      "GET https://app.botify.com/oauth/authorize",
      "  ?response_type=code",
      `  &client_id=**${CLIENT_ID}**`,
      `  &redirect_uri=${REDIRECT}`,
      "  &scope=read_write",
      `  &code_challenge=${MCP.challenge}`,
      "  &code_challenge_method=S256",
      `  &resource=${MCP_URL}`,
      "Cookie: **session=…**",
    ],
    response: ["200 OK", "", "(consent page: Claude Code · claude.ai · read_write)"],
  },
  {
    id: "cimd",
    from: "as",
    to: "site",
    method: "GET",
    url: CLIENT_ID,
    status: "200",
    at: 11,
    request: [`GET **${CLIENT_ID}**`],
    response: [
      "200 OK",
      "",
      `{ "client_id": **"${CLIENT_ID}"**,`,
      '  "client_name": "Claude Code",',
      '  "client_uri": "https://claude.ai",',
      '  "redirect_uris": [ "http://localhost/callback",',
      '                     **"http://127.0.0.1/callback"** ],',
      '  "grant_types": [ "authorization_code", "refresh_token" ],',
      '  "response_types": [ "code" ],',
      '  "token_endpoint_auth_method": "none" }',
    ],
    checks: ["client_id = this document's URL", "redirect_uri is listed (loopback: any port)"],
  },
  {
    id: "consent",
    from: "browser",
    to: "as",
    method: "POST",
    url: "https://app.botify.com/oauth/authorize",
    status: "302",
    at: 13,
    request: ["POST https://app.botify.com/oauth/authorize", "", "**allow=yes**"],
    response: ["302 Found", `Location: ${REDIRECT}?code=…`],
  },
  {
    id: "callback",
    from: "browser",
    to: "agent",
    method: "GET",
    url: `${REDIRECT}?code=…`,
    status: "200",
    at: 14,
    request: [
      `GET ${REDIRECT}`,
      `  ?code=**${MCP.code}**`,
      `  &iss=**${AS_URL}**`,
    ],
    response: ["200 OK", "", "(Connected! You can close this tab.)"],
    checks: ["iss = the AS we chose (no mix-up)"],
  },
  {
    id: "token",
    from: "agent",
    to: "as",
    method: "POST",
    url: "https://app.botify.com/oauth/token/",
    status: "200",
    at: 15,
    request: [
      "POST https://app.botify.com/oauth/token/",
      "Content-Type: application/x-www-form-urlencoded",
      "",
      "grant_type=authorization_code",
      `&code=**${MCP.code}**`,
      `&redirect_uri=${REDIRECT}`,
      `&client_id=${CLIENT_ID}`,
      `&code_verifier=**${MCP.verifier}**`,
      `&resource=**${MCP_URL}**`,
    ],
    response: [
      "200 OK",
      `{ "access_token": **"${SHORT_TOKEN}"**,`,
      '  "token_type": "Bearer",',
      '  "expires_in": 3600,',
      `  "refresh_token": "${MCP.refreshToken}",`,
      '  "scope": "read_write" }',
    ],
    checks: ["SHA-256(code_verifier) = code_challenge", "no client secret: public client"],
  },
  {
    id: "retry",
    from: "agent",
    to: "mcp",
    method: "POST",
    url: MCP_URL,
    status: "200",
    at: 17,
    doneAt: 19,
    request: [`POST ${MCP_URL}`, `Authorization: Bearer **${SHORT_TOKEN}**`, "", '{ "jsonrpc": "2.0", "id": 1, "method": "initialize", … }'],
    response: ["200 OK", "", '{ "jsonrpc": "2.0", "id": 1,', '  "result": { "serverInfo": { "name": "Botify" }, … } }'],
    checks: [`signature: key ${MCP.header.kid} from the JWKS`, `iss = ${AS_URL}`, `aud = ${MCP_URL} (me)`, "exp: still valid", "scope: read_write"],
  },
  {
    id: "jwks",
    from: "mcp",
    to: "as",
    method: "GET",
    url: JWKS_URL,
    status: "200",
    at: 18,
    request: ["GET https://app.botify.com**/.well-known/jwks.json**"],
    response: [
      "200 OK",
      "",
      `{ "keys": [ { "kid": **"${MCP.jwk.kid}"**, "kty": "RSA", "alg": "RS256",`,
      `              "n": "${MCP.jwk.n.slice(0, 24)}…", "e": "AQAB" } ] }`,
    ],
  },
  {
    id: "tools",
    from: "agent",
    to: "mcp",
    method: "POST",
    url: MCP_URL,
    status: "200",
    at: 20,
    request: [`POST ${MCP_URL}`, `Authorization: Bearer ${SHORT_TOKEN}`, "", '{ "jsonrpc": "2.0", "id": 2, "method": **"tools/list"** }'],
    response: ["200 OK", "", '{ "result": { "tools": [ "list_projects", "site_crawler_list", … ] } }'],
  },
];

export const STEPS: Record<number, { view: View; exchange?: string }> = {
  1: { view: "config" },
  2: { view: "http", exchange: "unauthorized" },
  3: { view: "http", exchange: "prm" },
  4: { view: "http", exchange: "as-metadata" },
  5: { view: "local", exchange: "pkce" },
  6: { view: "http", exchange: "authorize" },
  7: { view: "http", exchange: "authorize" },
  8: { view: "http", exchange: "login-page" },
  9: { view: "http", exchange: "login" },
  10: { view: "http", exchange: "consent-page" },
  11: { view: "http", exchange: "cimd" },
  12: { view: "http", exchange: "consent-page" },
  13: { view: "http", exchange: "consent" },
  14: { view: "http", exchange: "callback" },
  15: { view: "http", exchange: "token" },
  16: { view: "decoded", exchange: "token" },
  17: { view: "http", exchange: "retry" },
  18: { view: "http", exchange: "jwks" },
  19: { view: "http", exchange: "retry" },
  20: { view: "http", exchange: "tools" },
  21: { view: "summary" },
};

export const LOCAL = [
  `code_verifier  = **${MCP.verifier}**`,
  "                 (32 random bytes, kept here)",
  `code_challenge = **${MCP.challenge}**`,
  "                 = BASE64URL(SHA-256(code_verifier))",
  `client_id      = ${CLIENT_ID}`,
  `redirect_uri   = ${REDIRECT}`,
  "                 (now listening on 127.0.0.1:33418)",
];

export const CONFIG = ['{ "mcpServers": {', '    "botify": {', '      "type": "http",', `      "url": **"${MCP_URL}"**`, "} } }"];

export const SUMMARY: [string, string][] = [
  ["RFC 9728", "PRM: which AS protects this server"],
  ["RFC 8414", "AS metadata: where the endpoints are"],
  ["CIMD", "the client_id is a URL"],
  ["RFC 7636", "PKCE: proof without a secret"],
  ["RFC 8707", "resource: a token for this server only"],
  ["RFC 6749", "the authorization code flow"],
  ["RFC 9207", "iss: no mix-up between servers"],
  ["RFC 9068 · 7517", "JWT access token, checked with the JWKS"],
];

export const DECODED = {
  header: MCP.header,
  payload: MCP.payload,
};

export type Page = "loading" | "login" | "consent" | "connected";

export const BROWSER: Record<number, { page: Page; url: string }> = {
  6: { page: "loading", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  7: { page: "loading", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  8: { page: "login", url: "app.botify.com/signin/?next=/oauth/authorize…" },
  9: { page: "login", url: "app.botify.com/signin/?next=/oauth/authorize…" },
  10: { page: "loading", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  11: { page: "loading", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  12: { page: "consent", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  13: { page: "consent", url: "app.botify.com/oauth/authorize?response_type=code&client_id=…" },
  14: { page: "connected", url: "127.0.0.1:33418/callback?code=…" },
};

export const CHAT: { at: number; who: "bob" | "agent"; text: string }[] = [
  { at: 1, who: "bob", text: "Hello Claude, please connect to https://mcp.botify.com/" },
  { at: 1, who: "agent", text: "Connecting to botify…" },
  { at: 2, who: "agent", text: "botify needs you to sign in." },
  { at: 3, who: "agent", text: "Looking up who issues its tokens…" },
  { at: 5, who: "agent", text: "Opening your browser…" },
  { at: 15, who: "agent", text: "Got the code, getting a token…" },
  { at: 16, who: "agent", text: "✓ Signed in to Botify" },
  { at: 20, who: "agent", text: "✓ botify connected · 14 tools" },
  { at: 21, who: "bob", text: "List my projects" },
  { at: 21, who: "agent", text: "→ list_projects()" },
];
