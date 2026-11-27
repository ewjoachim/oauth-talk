# OAuth talk — storyboard (draft 3)

Audience: Botify engineers. Goal: everyone comfortable with the concepts we use daily.
Length: 45 min slot = ~43 min of talk + 2 min Q&A. Delivered in English.
Section times below are at storyboard pace and add up to ~33 min, leaving room for a slower
delivery in English.

Priority: the base of the protocol (§0–§4) must be crystal clear, so it keeps its time. If
rehearsal runs long, trim from §5 onwards, never from §2.

## Cast

| Name | Role | Notes |
|---|---|---|
| **Bob** | Resource owner (the human) | SEO lead at *Acme*, a Botify customer |
| **Botify** | Client in parts 1–2, AS + RS in parts 3–4 | The arc flips halfway |
| **VisitStats** | AS + RS (fictional analytics provider) | Placeholder name |
| **Browser** | User agent | The front channel lives here |
| **Attacker** | Attacker, unnamed | Toggled on/off in demo beats |
| Acme dashboard, Acme CLI, AI agent | Clients of Botify in the second half | Confidential / public / MCP |
| CI job, cloud | Workload + relying party in 5.5 | GitHub Actions → AWS/GCP |

Recurring threads:
- **Front channel vs back channel.** The Stage always draws them as two different lanes.
- **`aud`, the audience.** "Who is this token for?" comes back in JWT, OIDC, workload identity
  and MCP.
- **The timeline.** Grey placeholders that fill in as we go.

Section dividers open sections 1 to 7 (none for the cold open or the wrap): the full list,
current one big, past ones ticked: 1 History · 2 OAuth · 3 JWT · 4 OpenID Connect · 5 OAuth 2.1 ·
6 New features · 7 MCP.

Each beat = one clicker press. **Screen** is what's shown; **Explain** is the point to get across.
⌨ marks a mouse/keyboard interaction.

---

## 0 · Cold open — 2'

**0.1 — The password form**
- Screen: a Botify-styled "Connect VisitStats" form asking for Bob's VisitStats email and password,
  empty. One click: a cursor fills in both fields and presses Connect.
- Explain: this was the norm until ~2008 (Yelp, Facebook asked for your Gmail password to "find
  your friends"). Ask the room: would you type it?

**0.2 — What goes wrong**
- Screen: nothing new, the filled-in form stays; the speaker says it.
- Explain: Botify gets *everything* Bob can do, not just reading visits. No expiry. Botify
  has to store the password in a recoverable form, so a Botify breach hands out full VisitStats
  accounts (and, with password reuse, often more).
  The only way to revoke is changing the password, which breaks every integration at once,
  including the legitimate ones. And it's incompatible with 2FA/SSO.

**0.3 — The hotel key card**
- Screen: a hotel front desk handing out a key card; master key crossed out.
- Explain: you don't get the master key. The front desk checks who you are, then issues a card
  that opens *one* door, expires at checkout, and can be cancelled at the desk without changing
  any lock. Map it: front desk = authorization server, door = API, card = access token.
  Title: **delegated · scoped · time-limited · revocable**.

## 1 · Origins — 1.5'

**1.1 — Before OAuth, and its birth (2006–2007)**
- Screen: boxes for Google AuthSub, Yahoo BBAuth, Flickr auth, AOL OpenAuth… plus the password
  form; then the timeline starts: Twitter + Ma.gnolia, OAuth Core 1.0 (Oct 2007).
- Explain: the problem was already solved, but every provider had its own proprietary scheme,
  so every client re-implemented N variants, and everyone else just asked for the password.
  OpenID (2005/2007) already existed: decentralized login where your identity is a URL. It is
  *not* OpenID Connect. It covers *who you are*, not *what an app may do for you*. Twitter and
  Ma.gnolia needed the latter, so a small group (Blaine Cook, Chris Messina, Larry Halff, later
  Google folks) wrote an open standard for it.

**1.2 — OAuth 1.0 and its first scar**
- Screen: three legs (request token → user authorizes → access token), a signed API call; a
  "1.0a (2009)" sticker lands on the last leg.
- Explain: same overall dance as today, but every API request carried an HMAC signature:
  works without TLS, miserable to implement. In 2009, a session fixation attack let an attacker
  finish a flow the victim had approved; 1.0a fixed it with a verifier code. Lesson that comes
  back with PKCE: bind the end of the flow to whoever started it.

**1.3 — OAuth 2.0 (2012)**
- Screen: RFC 6749 + 6750. Signatures crossed out, "TLS" + "Bearer" instead.
- Explain: built on WRAP (Microsoft/Google/Yahoo, 2009). Drop per-request signatures, rely on
  TLS, use short-lived *bearer* tokens plus refresh tokens. Separate the authorization server
  from the resource server. Add several "grant types" for different kinds of clients. Much
  simpler to implement, which is why it won.

**1.4 — "The Road to Hell"**
- Screen: quote from Eran Hammer's resignation post (July 2012).
- Explain: the lead editor quit, arguing 2.0 had become an enterprise-driven *framework* full of
  options rather than an interoperable *protocol*, and that security now depended on
  implementers making the right choices. He was partly right: the next 13 years are largely
  extensions and security patches. That's the rest of this talk.

**1.5 — The timeline ahead**
- Screen: future slots in grey (2014, 2015, … 2025).
- Explain: we'll fill these in as we go.

## 2 · Core concepts — 9'

Every slide carries the concept tracker (top right): servers, client, user & scopes,
2 channels, 2 endpoints, tokens, grant types, PKCE. The current one is highlighted,
earlier ones are ticked. Slide 1.3 shows the same list ("and brought"), minus PKCE,
which came in 2015.

**2.1 — The two parts of VisitStats**
- Screen: VisitStats' dashboard (Bob's visits) in a browser, next to the VisitStats box. The
  API (resource server) appears first, then the authorization server, then their two separate
  jobs: the AS turns a password into a token, the API only checks tokens.
- Explain: resource owner = whoever can grant access. Client = the app wanting access (an app,
  not a user). Authorization server = issues tokens. Resource server = the API that accepts
  them. AS and RS are often the same company but are separate *jobs*: the RS only needs to
  validate tokens, never to see passwords.

**2.2 — Client registration**
- Screen: a Botify developer fills VisitStats' developer portal form, clicks Register → gets
  `client_id`, `client_secret`, declares `redirect_uri`.
- Explain: before any flow, the AS knows the client. `client_id` is public. The secret proves
  the client is who it claims on the back channel. The registered `redirect_uri` is where codes
  may be sent: it's what stops an attacker from asking for codes to be delivered to *their*
  site. Keep in mind "registered beforehand, manually": section 7 is about breaking that.

**2.3 — Scopes and consent**
- Screen: Bob on Botify clicks "Connect with VisitStats" → VisitStats' consent screen
  ("Botify wants to: read your visit statistics") → Allow → back on Botify, connected.
- Explain: scopes limit *what* the token allows, independently of the user's own permissions.
  The user can only delegate what they themselves have. Scope names are free-form strings
  defined by each API; OAuth doesn't standardise them.

**2.4 — The two roads: front channel vs back channel**
- Screen: the Stage with Bob, his browser, Botify, VisitStats. Front-channel arrows go from the
  browser to each server; chips: Bob is there, "Server to browser: HTML & 302", and URLs leak below. Back channel, Botify →
  VisitStats; chips: leak-proof, "Server to server: JSON APIs". Then a NAT/firewall line around Botify, the
  browser and Bob: VisitStats' red arrow towards Botify stops at it ("VisitStats can't call
  Botify"). Then a 302 envelope bounces from VisitStats to the browser, bumps the address bar
  to Botify's host, and rides on to Botify. When the browser lands on `/authorize`, the scene
  dims and the request is spelled out, one colored parameter per line with its meaning:
  `response_type=code` (send me back a code), `client_id=botify` (who is asking),
  `redirect_uri` (where to send the answer), `scope` (what for). Same colors as the full flow. Each envelope carries its payload as colored pills (authorize params,
  then `code`); a pill appears on one click and only moves on the next. Botify holds its
  `client_id` and client secret from the start. VisitStats keeps the `redirect_uri` until Bob
  allows, sends it back with the code, and both fly into the address bar; the code stays with
  the envelope, which goes on as the GET to Botify. The code stays at Botify while Bob's browser
  spins; then the back channel: code + `client_id` + secret out, access + refresh token back;
  only then does Botify answer the browser ("connected").
- Explain: the most useful idea in the talk. The front channel goes *through the browser*
  (redirects, query strings): it ends up in history, logs and referrer headers, can be read by
  extensions, and can be tampered with. The client can't authenticate there. The back channel
  is a direct TLS call where the client proves its identity. Rule: only short-lived, single-use,
  useless-on-their-own things travel in the front channel. Real secrets stay in the back channel.
  Second asymmetry, direction: the back channel only goes client → AS. The AS can't call the
  client, which may be a CLI on a laptop, behind NAT, or on an internal network. The browser
  makes every front-channel call and can reach both, so anything the AS sends *to* the client
  rides back as a redirect. That's why the flow has to bounce through the browser at all.

**2.5 — The two doors: the endpoints**
- Screen: VisitStats alone, with one door per road. *Authorization endpoint* (`/authorize`,
  "HTML page, then 302") on the front channel: ● Allow → code. *Token endpoint* (`/token`,
  "JSON API") on the back channel: code + ■ client secret → access token + refresh token.
- Explain: the spec names the endpoints; the URLs are whatever the AS picks. The authorization
  endpoint is a web page the *user* visits: Bob authenticates there and consents. The token
  endpoint is an API the *client* calls: Botify authenticates there. Front channel =
  user-authenticated, back channel = client-authenticated.

**2.6 — The two types of token**
- Screen: refresh token, then access token; using the refresh token (`POST /token` with the
  refresh token and the client's id and secret) → 200 with a new access token and a new
  refresh token; then `Authorization: Bearer …` on an API call.
- Explain: the access token travels a lot (every API call), so it's short-lived to limit damage
  if leaked. The refresh token only ever goes to the AS, over the back channel, so it can live
  longer and gets new access tokens without bothering the user. Using it requires the client's
  credentials, so a leaked refresh token alone is useless. Rotation: each use returns a new one
  and kills the old. Revocation mostly happens on the refresh token. Both are *bearer* tokens
  (RFC 6750): whoever holds one can use it, no proof required. That's why TLS is mandatory and
  lifetimes are short. Back to 0.2: Botify stores refresh tokens, so a breach leaks them, but
  each one is useless without Botify's client credentials (kept elsewhere), only carries
  `visits:read`, and VisitStats can revoke everything issued to Botify at once. Bounded damage
  instead of whole accounts.

**2.7 — The many grants**
- Screen: the token endpoint alone. One box per `grant_type`, each copied from the one above:
  `authorization_code` (code + secret → access + refresh), `refresh_token` (refresh token +
  secret → access + refresh), `client_credentials` (secret alone → access token), then
  `grant_type=...`.
- Explain: `grant_type` says what proof the client brings in exchange for tokens. Client
  credentials: no user, the client acts for itself (cron job, service-to-service), and no
  refresh token since it can always ask again. `grant_type=...` is the cue, said aloud only:
  the list is extensible, later RFCs add grants named with URNs (JWT bearer, device code, token
  exchange).

**2.8 — OAuth under attack!: code injection** *(~1')*
- Screen: same stage, no PKCE yet. The attacker runs their own flow and VisitStats sends them a
  red code; a four-click exchange in speech bubbles ("Hey Bob!" / "Yeah?" / "Click that" /
  "Ok"), and they push their code into Bob's callback. Botify redeems it with its own client
  secret: ✓ code, ✓ secret, an access token comes back, and Bob's Botify is now connected to
  the attacker's account.
- Explain: the client secret doesn't help: Botify redeems the attacker's code with its own
  secret. The end of the flow isn't bound to whoever started it.

**2.9 — Proof Key for Code Exchange (PKCE)** *(~2')*
- Screen: same stage. When Bob clicks Connect, Botify mints a verifier and hashes it into the
  challenge. The challenge goes to `/authorize` (it may leak, said aloud: it's only a hash);
  VisitStats stores it and issues the code next to it, a bracket tying the pair. The code comes back (the
  attacker copies it), and the verifier goes to `/token`, where VisitStats checks the hash.
  Replay of 2.8: the attacker's red challenge is stored with their red code, two short bubbles
  ("Me again" / "Ok, I click"), they push the code into Bob's callback, and Botify redeems it with Bob's verifier, which doesn't hash to the
  attacker's challenge. Then code interception: the attacker redeems Bob's copied code with no
  verifier. Both end in `invalid_grant`.
- Explain: PKCE binds the end of the flow to its start, like 1.0a's verifier. RFC 7636, 2015:
  public clients (mobile, SPA, CLI) can't keep a secret, and a malicious app registered for the
  same custom URL scheme can grab the code. Only the hash travels in the front channel. Built
  for mobile, now required for everyone (security BCP, OAuth 2.1), because it also stops code
  injection, the CSRF that `state` used to cover. `state` is left out on purpose: with PKCE
  enforced, the BCP lets PKCE do that job.

**2.10 — No secret needed** *(to build)*
- Screen: back to 2.7's boxes. `authorization_code` gains the PKCE verifier; drop
  `client_credentials`, and the client secret can go: code + verifier → tokens; refresh with
  rotation.
- Explain: a public client can still do the whole flow. Without a secret, a stolen refresh
  token works for anyone, so public clients need rotation (or tokens bound to the client's
  key). Sets up MCP: agents are public clients.

**2.11 — Recap**
- Screen: the concept tracker, big, every item ticked.

## 3 · Grants — folded into §2

The end-to-end authorization-code pass moved to the MCP finale (§8), the first time the whole
flow is seen at once. Client credentials and refresh are covered by 2.6 and 2.7, PKCE by
2.9. The graveyard is cut (see Reserve beats).

## 4 · Interlude: JWT & JWKS — 3.5'

Driven by clicks like the rest of the deck (no live typing). The token is a real RS256 JWT
signed by a real key (`data/jwt.ts`): it decodes and verifies on jwt.io.

**4.1 — Opaque token vs self-contained token**
- Screen: two columns, same parties. Left, `<random string>`: the API calls `POST /introspect`
  (RFC 7662) on every check. Right, `<data> + <signature>`: the API reads the claims itself,
  with the AS's public key fetched once. Traits: a call per check / revoked instantly vs no
  call / valid until `exp`.
- Explain: OAuth doesn't define the token format. Opaque: revocation is instant, but each check
  costs a call. Self-contained: no call, but valid until it expires. Hence short lifetimes.

**4.2 — JWT anatomy**
- Screen: the full access token, then split into header / payload / signature and decoded.
  Claims annotated with role chips and tinted values (`iss` ▲, `sub` ●, `aud` ◆, `client_id` ■,
  readable dates for `iat`/`exp`). The signature: RS256 over header.payload with the private
  key, checked with the public key `kid`. Last click: an attacker edits `scope` to `visits:admin`,
  the payload re-encodes, the signature no longer matches.
- Explain: base64url is encoding, not encryption: anyone can read it. Re-encoding is easy;
  re-signing needs the private key.

**4.3 — One secret, or a key pair**
- Screen: HS256, the shared secret only at the AS (sign, verify); the APIs can't get it, so they
  delegate to VisitStats. RS256, private key at the AS (sign), public keys at the APIs (verify). Then the header's `kid` matching a key in
  `/.well-known/jwks.json`; rotation adds a new key and retires the old one.
- Explain: anyone can read, nobody can forge. APIs cache the JWKS and refetch on unknown `kid`.

**4.4 — Before you trust it**
- Screen: the API's checklist (signature with RS256 pinned, `iss`, `exp`, `aud`) run against
  three tokens: Bob's (all ✓), an attacker's `alg: none` (signature ✕), a real token meant for
  another API (`aud` ✕).
- Explain: pick the algorithm yourself; check the audience. RFC 9068 for JWT access tokens.

**4.5 — The road ahead**: JWT · JWKS lights up on the timeline.

## 5 · OIDC: verifiable identity — 4'

Thread of the section: OIDC's lasting contribution is a standard, signed statement, "issuer X
says subject Y, for audience Z, until T", that anyone can verify knowing only the issuer URL.
It was created for user login; workloads (CI, pods, cloud) reuse it, and that's the use we
rely on most at Botify.

**5.1 — Sign in with…**
- Screen: Botify login page gains a "Sign in with VisitStats" button. Behind it: the usual code
  flow, then `GET /me` → `{ "id": 42, … }`. Next to it, three providers' `/me`, `/user`,
  `/userinfo`, all different.
- Explain: once you hold a token, ask the provider "who is this?" and log the user in. Around
  2010–2013 every provider did it (Facebook, Twitter, Google buttons), each with its own
  endpoint and field names: N buttons, N integrations. And the access token itself says "may
  read visits", not "this is Bob, for you, logged in just now".

**5.2 — A signed identity statement**
- Screen: the ID token as a sentence: "*VisitStats* (`iss`) says *user 42* (`sub`), *for
  Botify* (`aud`), *until 10:36* (`exp`)", signed. Timeline: 2014.
- Explain: the OpenID Foundation (not IETF, hence no RFC numbers) standardises identity as a
  thin layer on OAuth 2.0. Its core product is the ID token: a signed JWT (section 4) stating
  who, according to whom, for whom, until when. Why a signed statement rather than a standard
  `/me`? `/me` only tells *you*, live, by calling the provider with a token. A signed
  statement can be verified by anyone, offline, with just the issuer's public keys: it can be
  handed around. Vocabulary: the issuer is the *OpenID Provider* (OP), the consumer the
  *Relying Party* (RP). Same brand as the OpenID of 1.1, but a full redesign on top of OAuth.

**5.3 — One URL, then everything else**
- Screen: issuer URL → `/.well-known/openid-configuration` → `jwks_uri` → public keys → ✓ on
  the ID token.
- Explain: the OP publishes its metadata (endpoints, supported algorithms) and its public keys
  at well-known URLs. A relying party needs no shared secret and no prior arrangement: configure
  an issuer URL, verify anything it signs. This is what makes the statement portable. Keep
  this "one URL, then everything else" pattern in mind: it comes back.

*User identity*

**5.4 — Identity token**
- Screen: `scope=openid` → token response includes `id_token`, decoded: `aud =
  botify-client-id`, `auth_time` (+ `acr`/`amr`), `iss`, `sub`, `exp`. Then the 5.1 providers
  collapse into one `/userinfo`.
- Explain: same code flow, one more token. Same `aud` rule as 4.4, different recipient: the access
  token is addressed to the API, which checks its `aud`; the ID token is addressed to the
  client, which checks its `aud`. **For the access token, the client is a courier; for the ID
  token, it's the recipient.** A courier must not open the parcel (the access token stays
  opaque, its format can change freely); a recipient must, so the ID token is always a signed
  JWT the client verifies. Corollary, a common mistake: sending the ID token to your own API
  as a bearer. Its `aud` is the client, so the API must reject it. `auth_time`, `acr`/`amr`
  say when and how (e.g. with 2FA). `sub` + `iss` is the stable user identifier (not the
  email). `/userinfo` is the standardised `/me`: optional, called with the access token, for
  extra or fresh claims (`email`, `name`…); its `sub` must match the ID token's.

*Workload identity*

**5.5 — No user at all: CI → cloud**
- Screen: a GitHub Actions job gets a JWT from `https://token.actions.githubusercontent.com`:
  `sub: repo:acme/infra:ref:refs/heads/main`, `aud: sts.amazonaws.com`. It presents it to AWS,
  whose trust configuration lists the issuer URL, the expected `aud` and a condition on `sub`
  → short-lived cloud credentials.
- Explain: same signed statement, the subject is a *job* instead of a person. No browser, no
  consent: the platform running the workload vouches for it (Kubernetes does the same for
  pods). AWS can't call a "GitHub `/me`" for a CI job, but it can verify a signed statement
  with GitHub's public keys (5.3). CI holds no long-lived cloud keys at all. (Trading one
  token for another like this is called token exchange, RFC 8693.) One warning: forget the
  `sub` condition and *any repository on GitHub* gets in with a perfectly valid token.
  Verifying a token proves who signed it; authorization is checking what it says.

**5.6 — The road ahead**: OpenID Connect lights up; the rail fills through PKCE and JWT · JWKS.

Built notes: VisitStats' `sub` is `bob` everywhere (access token, ID token, `/me`, `/userinfo`).
The ID token is a real JWT signed with the same key as section 4 (`data/jwt.ts`). The issuer URL
keeps a pink highlight from 5.3 to 5.5; 5.3 shows the slide-9 endpoint boxes next to the
discovery document's endpoints. 5.4's token response includes a refresh token.

## 6 · OAuth 2.1 — 1'

**6.1 — Ten years of Best Current Practices (BCP)**
- Screen: RFC cards: 6749, 6750, 6819, 7636, 8252, browser-apps BCP, 9700 (8628, device flow,
  left out: 2.1 doesn't fold it in). They pile up under an "OAuth 2.1" card, then a diff table 2.0 → 2.1.
- Explain: to implement 2.0 correctly, you had to read the core spec plus a stack of security
  documents that contradicted its original advice. 2.1 is not a new protocol, it's that stack
  folded in: PKCE required, implicit and password grants removed, exact redirect URI matching,
  no bearer tokens in query strings. Still an
  IETF draft (-16, Sept 2026), widely implemented already.

**6.2 — The road ahead**: BCP · OAuth 2.1 lights up.

## 7 · Clients in an open world — 3.5'

**7.1 — Now Botify issues the tokens**
- Screen: ■ Botify → ▲◆ VisitStats. VisitStats fades, Botify slides to its place and becomes
  ▲ authorization server + ◆ API. Then three clients arrow in: Acme dashboard (confidential:
  client secret, or a private key), Acme CLI and AI agent (public: PKCE · exact redirect URI).
- Explain: everything so far was Botify as a client. Now customers build on Botify data, and
  we're the ones issuing tokens. Same rules as section 2: confidential clients authenticate at
  `/token` (a secret, or better a key: `private_key_jwt`), public clients rely on PKCE and
  exact redirect URIs.

**7.2 — Nobody introduced them**
- Screen: Acme dashboard's config (endpoints, `client_id`, secret). Then the "by hand · in
  advance" sticker from 2.2, with a small Botify developer-portal window pointing at it. Then
  the portal goes and "Any tool" appears, with a single "API URL" field, dashed arrow to
  Botify. Two question pills: purple on the tool ("where do I get a token"), pink on Botify
  ("who is this tool").
- Explain: everything we've seen assumes the client and the server were introduced
  beforehand: a developer read Botify's docs, copied the endpoints, registered the app and got
  a `client_id`. That works for Acme's own dashboard. But more and more tools are generic:
  written once, by someone who has never heard of Botify, and pointed at whatever API their
  user chooses. Nobody introduced them. Two things are missing: the tool doesn't know where to
  get a token, and Botify doesn't know the tool. We'll take them one at a time.

**7.3 — Where is your front door?** (kicker: Protected Resource Metadata (PRM))
- Screen: a chain of two lookups; then, dimmed below the RFC 8414 JSON, the OIDC
  `openid-configuration` URL for comparison. The tool, knowing only `https://api.botify.example/`, calls it with no token and gets
  `401` with `WWW-Authenticate: Bearer resource_metadata="…/.well-known/oauth-protected-resource"`, then fetches
  `https://api.botify.example/.well-known/oauth-protected-resource` (RFC 9728) →
  `{ "resource": …, "authorization_servers": ["https://auth.botify.example"],
  "scopes_supported": […] }`. Then `https://auth.botify.example/.well-known/oauth-authorization-server`
  (RFC 8414) → `authorization_endpoint`, `token_endpoint`, `jwks_uri`…, with the mini doors from
  5.3 and a "same JSON as OIDC discovery" callback.
- Explain: the first question mark. The tool has only an API URL, and an API URL doesn't say
  who issues its tokens. RFC 9728 (2025), *Protected Resource Metadata*, lets the resource
  server publish that at a well-known address: "my tokens come from this AS, and I understand
  these scopes". From there, the AS's own metadata gives `/authorize` and `/token`: that's
  OIDC discovery (5.3) generalised to plain OAuth servers, RFC 8414. The
  tool went from one URL to everything it needs to run a code flow. (It's a companion spec,
  not part of OAuth 2.1.) The AS and the API can even be run by different companies.

**7.4 — Who is this tool?** (kicker: Dynamic Client Registration (DCR))
- Screen: grid 4 tools × 3 APIs, each cell a form icon ("N×M forms, by hand"). Then
  `POST /register` → `201 client_id`, the cells turn into random IDs. Then a "Botify"
  registration from evil.example, also 201 ("no auth, any name"). Then red "+312", "+7,820"…
  install counts on every cell ("+1 client per install, never cleaned up").
- Explain: the tool can now reach `/authorize`, but it has no `client_id`, and Botify has never
  heard of it. Nobody can fill in N×M forms. RFC 7591 (2015) lets the client register itself
  through an API: name, redirect URIs, logo → a `client_id`. But in an open ecosystem that
  endpoint must be unauthenticated, so anyone can register anything; name and logo are
  self-asserted, which makes consent-screen phishing easy; and every install registers a new
  client, so the table grows forever and the IDs mean nothing.

**7.5 — The client_id is a URL** (kicker: Client ID Metadata Documents (CIMD))
- Screen: `/authorize?client_id=https://notebook.example/oauth/client.json&redirect_uri=…`. Then
  Botify GETs that URL: the JSON (client_id, name, logo, redirect_uris), "only whoever controls
  notebook.example can publish this". Then the grid again, one green URL per tool spanning all
  APIs ("one ID per tool, everywhere · nothing stored"). Then the rule of thumb row.
- Explain: the `client_id` *is* an HTTPS URL. The AS fetches the JSON there (name, logo,
  `redirect_uris`, maybe `jwks_uri`). Trust is anchored in the domain: only whoever controls
  tool.example can publish that document, and codes only go to redirect URIs it lists. No
  registration call, nothing stored, the same ID works with every server. First time the AS
  calls out (exception to 2.5), but to a public document, not to the client itself, which can
  still be a local CLI. (Echo of 1.1:
  OpenID 1/2 did the same for users, where your identity was a URL the site fetched.) Cost for the AS:
  fetching arbitrary URLs safely (SSRF, timeouts, caching). Limit: localhost redirects for
  native apps can still be impersonated. Status: an IETF working-group draft (2026), young
  but already supported by real servers. Rule of thumb: pre-registration for known partners,
  CIMD for open ecosystems, DCR as fallback for servers that don't support CIMD yet.

**7.6 — The road ahead**: PRM · DCR · CIMD lights up.

## 8 · MCP: the live demo — 6.5'

The first time the whole authorization-code flow is seen end to end. One continuous, scripted demo: no step skipped, but no real servers. Each request and
response is abridged to the parameters and headers that matter, the new one highlighted;
PKCE values, the RSA key and the JWT signature are real, computed once and saved in
`data/mcpDemo.ts`. One slide, one click per step (`<McpDemo :step="$clicks + 1" />`). One request per click. As in
Botify's real app, `/oauth/authorize` is login-gated: the AS redirects to `/signin/` first and
only fetches the client's CIMD document when it validates the request after login. Layout: "What Bob sees"
(the agent's window or his browser) top left, the network log below it (every request,
whoever sends it), the selected request/response on the right. Each log line is tagged with
its spec. The demo signs tokens with RS256 (real Botify uses HS256) so the MCP server has a
JWKS to fetch.

Actors: Bob, his browser, the **agent**: Claude Code (MCP client, public, loopback redirect),
`claude.ai` hosting its real CIMD document (fetched 2026-11-27, no `logo_uri`), the Botify **MCP server** (RS, `mcp.botify.com`),
the Botify **AS** (`app.botify.com`). Hosts, scope and metadata are Botify's real public ones.

Shortcuts we still take: Bob's login is pre-filled; the agent's "brain" is a scripted
tool call, not an LLM.

**8.1 — Zero configuration**
- Screen: Bob pastes `https://mcp.botify.com/` into the agent. Empty log.
- Explain: the agent knows a URL and nothing else: no `client_id`, no endpoints, no
  pre-arrangement. Everything from the last 30 minutes is how it gets from here to a token.

**8.2 — `401` tells where to go**
- Screen: `POST https://mcp.botify.com/` (`initialize`) without a token → `401` +
  `WWW-Authenticate: Bearer scope="read_write", resource_metadata="https://mcp.botify.com/.well-known/oauth-protected-resource"`.
- Explain: the server says "you need a token, and here's where to learn how to get one".

**8.3 — Protected Resource Metadata**
- Screen: `GET https://mcp.botify.com/.well-known/oauth-protected-resource` →
  `{ "resource": "https://mcp.botify.com/", "authorization_servers": ["https://app.botify.com/"],
  "scopes_supported": ["read_write"] }`.
- Explain: RFC 9728 (7.3). The API publishes which AS it trusts. The RS and AS can be
  different services, even different companies.

**8.4 — AS metadata**
- Screen: `GET https://app.botify.com/.well-known/oauth-authorization-server` → `issuer`,
  `authorization_endpoint: …/oauth/authorize`, `token_endpoint: …/oauth/token/`,
  `code_challenge_methods_supported: ["S256"]`, `client_id_metadata_document_supported: true`,
  `registration_endpoint`.
- Explain: discovery again (5.3), RFC 8414 flavour. The agent checks that `issuer` matches the
  URL it came from, then knows the endpoints, and that this AS accepts CIMD, so no
  registration step is needed (a `registration_endpoint` is there too, for clients that only
  do DCR). `jwks_uri` is there: the MCP server will need it in 8.11.

**8.5 — The agent prepares**
- Screen: agent's local state: `code_verifier`, `code_challenge`; its `client_id` is
  `https://claude.ai/oauth/claude-code-client-metadata`.
- Explain: PKCE (2.9), generated per attempt. Nothing has left the agent yet.

**8.6 — To `/authorize`, through the browser**
- Screen: browser opens `https://app.botify.com/oauth/authorize?response_type=code&client_id=https://claude.ai/oauth/claude-code-client-metadata&redirect_uri=…&code_challenge=…&code_challenge_method=S256&scope=read_write&resource=https://mcp.botify.com/`.
- Explain: the front channel (2.4). New here: `resource` (RFC 8707) names the server the token
  is for, so its `aud` will be the MCP server.

**8.7 — The AS fetches the client's identity**
- Screen: AS → `GET https://claude.ai/oauth/claude-code-client-metadata` → `client_id`, `client_name`,
  `redirect_uris`, `logo_uri`. Checks light up: `client_id` in the document equals the URL;
  requested `redirect_uri` is listed.
- Explain: CIMD (7.5). The only time the AS calls out (2.4), and to a public document, not to
  the agent. Trust is anchored in whoever controls `claude.ai`. The MCP spec prefers CIMD
  and now marks DCR as deprecated, kept only for older servers.

**8.8 — Login and consent**
- Screen: Botify login (pre-filled), then consent: "*Agent* wants to connect to your Botify
  account", name and logo from the CIMD document, and under the name the verified domain
  `claude.ai`, prominent.
- Explain: the consent screen shows a domain the AS verified, not a self-asserted name (the
  DCR weakness of 7.4).

**8.9 — Code back**
- Screen: `302` → `redirect_uri?code=…`.
- Explain: the code comes back through the browser (2.4).

**8.10 — Code → token**
- Screen: `POST https://app.botify.com/oauth/token/` with `grant_type=authorization_code`, `code`, `code_verifier`,
  `client_id` (URL), `resource`; no client secret, no `redirect_uri` (an OAuth 2.0 check PKCE
  makes redundant). Response: `access_token`, `token_type`. Optional fields the story doesn't
  use are left out throughout the demo.
- Explain: public client (7.1): no secret, PKCE carries the proof (2.9, 2.10).

**8.11 — ⌨ Decode the access token, the MCP server validates it**
- Screen: decoded token: header `alg: RS256`, `kid`; claims `iss = https://app.botify.com/`, `sub`,
  `aud = https://mcp.botify.com/`, `client_id`, `scope = read_write`, `exp`. Then retry
  `POST https://mcp.botify.com/` with `Authorization: Bearer …`; the MCP server fetches the
  AS's JWKS, checks the RS256 signature with key `kid`, then `iss`, `aud`, `exp`, `scope` →
  `200` `initialize`, then `tools/list`.
- Explain: the agent itself doesn't need to read the token (courier, 5.4); we peek for the
  demo. Note `aud`: thanks to `resource`, it's bound to this MCP server only. The MCP server
  is an ordinary resource server (4.4): a token for any other audience, even from the same AS,
  is rejected. It only holds the public key, so it can check tokens but never mint them.

**8.12 — The whole picture** (same click as `tools/list`, the demo's last)
- Screen: the full network log; no spec list.
- Explain (said aloud): nothing MCP-specific was invented: MCP is a profile choosing which existing RFCs to
  require. Our MCP server works like any compliant one, and these pieces apply to any API
  that wants unknown clients to connect.

## 9 · Wrap — 1.5'

**9.1 — The questions we answered**
- Screen: the timeline from 1.5, complete. Each slot now shows its spec and the question it
  answers: OAuth 2.0 (2012) "let an app act for me without my password", PKCE (2015) "get
  the token safely without a secret", JWT/JWKS (2015) "trust a token without calling the
  issuer", OIDC (2014) "know who someone, or something, is", security BCP / OAuth 2.1
  "the right way today", PRM + CIMD (2025) "connect a client and a server that never met",
  MCP (2025) "all of it at once".
- Explain: walk the path once, from the password form of 0.1 to an agent connecting to an
  API it had never heard of. Each step was a small spec answering one question the previous
  one left open.

**9.2 — Questions**
- Screen: the timeline stays on screen.
- Explain: one sentence: OAuth isn't one big protocol, it's a stack of small specs, each
  answering one question. Next time you meet an acronym, ask which question it answers, and
  place it on this map. Then take questions; point at the timeline to anchor each answer.

---

## Verified (2026-10-26)

- OAuth 2.1: still an IETF draft, draft-ietf-oauth-v2-1-16 (Sept 2026); WG milestone: to the
  IESG by Dec 2026. https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/
- CIMD: draft-ietf-oauth-client-id-metadata-document-02 (July 2026), OAuth WG draft. AS must
  check that the document's `client_id` equals the URL, must not follow redirects, must not
  cache errors; advertises support with `client_id_metadata_document_supported`.
  https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/
- ID-JAG: "Identity Assertion JWT Authorization Grant",
  draft-ietf-oauth-identity-assertion-authz-grant-04 (May 2026), WG draft.
- History: OAuth started Nov 2006 (Blaine Cook, Chris Messina, David Recordon, Larry Halff);
  Core 1.0 final draft Oct 3, 2007; session fixation advisory Apr 23, 2009; 1.0a June 24,
  2009; Hammer's "Road to Hell" post July 2012. https://oauth.net/about/introduction/,
  https://oauth.net/advisories/2009-1
- MCP spec 2026-07-28: client registration priority = pre-registered → CIMD → DCR → ask the
  user; DCR is marked deprecated. 401 carries `WWW-Authenticate: Bearer
  resource_metadata="…", scope="…"`; without it, clients probe
  `/.well-known/oauth-protected-resource/<path>` then `/.well-known/oauth-protected-resource`.
  AS metadata: try RFC 8414 then OIDC discovery; `issuer` must equal the URL it was built
  from. `resource` (RFC 8707) required on both `/authorize` and `/token`. Servers must check
  the token's audience and "MUST NOT accept or transit any other tokens". New since 2025:
  clients validate the `iss` parameter in the authorization response (RFC 9207, mix-up
  protection). https://modelcontextprotocol.io/specification/latest/basic/authorization
- AWS outbound identity federation: Nov 19, 2025; `GetWebIdentityToken` gives AWS workloads
  signed JWTs for external services.
  https://aws.amazon.com/blogs/aws/simplify-access-to-external-services-using-aws-iam-outbound-identity-federation
- Botify's real MCP setup (public metadata, fetched 2026-10-26):
  - `https://mcp.botify.com/` → 401 `WWW-Authenticate: Bearer scope="mcp_read_write",
    resource_metadata="https://mcp.botify.com/.well-known/oauth-protected-resource"`
  - PRM: `resource: https://mcp.botify.com/`, `authorization_servers: ["https://app.botify.com/"]`,
    `scopes_supported: ["mcp_read_write"]`
  - The scope is being renamed to `read_write` before the talk; the demo uses `read_write`.
  - AS metadata at `https://app.botify.com/.well-known/oauth-authorization-server` (no OIDC
    discovery): `client_id_metadata_document_supported: true`, `registration_endpoint` (DCR),
    `code_challenge_methods_supported: ["S256"]`, `introspection_endpoint`,
    `authorization_response_iss_parameter_supported: true`, grants `authorization_code` +
    `refresh_token`. No `jwks_uri`, no token-exchange grant.
  - Access tokens are JWTs signed with HS256 (shared secret between AS and MCP server), per
    Joachim. Botify also has a custom `/profile` (`/me`-style) endpoint; not used in the demo.

## Reserve beats (cut for time)

**Graveyard** *(was 3.11; no time for dead grants)*
- Screen: two tombstones: *Implicit* (`response_type=token`, token in the URL) and *Password*
  (`grant_type=password`, the 0.1 form behind it).
- Explain: two grants from 2012, deprecated by the security BCP and removed in OAuth 2.1.
  Implicit put the access token straight in the redirect URL, because browsers couldn't call
  `/token` cross-origin before CORS; tokens in URLs leak. Password had the client collect the
  user's password and send it to `/token`: the cold-open anti-pattern with a standard label.
  Both are replaced by code + PKCE. Worth recognising in old code and docs, nothing more.

**Token exchange ①: the downstream problem** *(was 8.1)*
- Screen: Acme's dashboard calls Botify's *reports* API with Bob's token (`aud =
  reports`). To build the report, the reports API needs data from Botify's *crawl* API, a
  separate service. Arrow "pass the same token along?" with a ✗.
- Explain: APIs often need other APIs to do their job. The tempting shortcut is to forward the
  token you received. But that token is addressed to the reports API, so the crawl API would
  have to accept tokens meant for someone else, which is exactly the `aud` check we said every
  API must do (4.4). And the token carries everything Bob granted the dashboard, when
  the reports API only needs "read crawl data". If the reports API is compromised, every
  token passing through it opens everything those tokens can reach.

**Token exchange ②: RFC 8693, trading one token for another** *(was 8.2)*
- Screen: the reports API → `POST /token` with
  `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`, `subject_token=<Bob's
  token>`, `audience=crawl`, `scope=crawl:read` → a new token: `aud = crawl`, `sub: bob`,
  `act: {sub: reports-api}`.
- Explain: instead of forwarding, the reports API goes back to the AS and asks: "here is the
  token I received; give me one for the crawl API, with only this scope". It's just another
  `grant_type` on `/token` (2.7). The AS decides what's allowed. The new token has a different
  audience, fewer scopes, a shorter life, and each API keeps its strict `aud` check. The `act`
  (actor) claim records "the reports API, acting for Bob" (delegation), rather than just
  "Bob" (impersonation): better for audit and for policies. We've already seen one in
  5.5: a CI job's GitHub token traded for cloud credentials.

**Device authorization** *(was 3.13)*
- Screen: SSH box prints `user_code` + URL; Bob approves on his phone; CLI polls `/token`.
- Explain: RFC 8628, for devices that can't open a browser or receive a redirect (TV,
  headless servers). The login happens on another device; the device polls until approved.
  Risk: phishing with a code someone else generated.

**Choosing a registration method** *(was 7.9; now one sentence at the end of 7.5)*
- Screen: table pre-registered / DCR / CIMD × trust anchor, storage, effort, fit.

**MCP: calling downstream with token exchange** *(was 9.13, illustrative)*
- Screen: agent calls `tools/call get_crawl_stats`. Label: "pattern, not Botify's current
  setup". MCP server → `POST /token` with
  `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`, `subject_token`,
  `audience=https://api.botify.example` → new token with `act: {sub: mcp-server}` → API call →
  result back to the agent.
- Explain: the MCP spec forbids passing the agent's token along (token exchange ① above): servers "MUST NOT
  accept or transit any other tokens". Token exchange is the standard way to get a token for
  the API, scoped down, with delegation recorded (token exchange ② above). Botify's AS doesn't offer token
  exchange today.

**ID-JAG / Cross-App Access** *(was 8.4)*
- Screen: enterprise IdP between two SaaS apps.
- Explain: in companies with SSO, the IdP can issue (via token exchange) a signed assertion
  "Bob may use app B from app A", which app A presents to app B's AS. Admins approve
  app-to-app access centrally instead of every user clicking consent. Relevant for enterprise
  agents.

## App notes

- One beat = one clicker press, all reversible, each with a URL hash for rehearsal.
- The *Explain* text lives in the beat definitions; a `?print` view can produce a condensed
  one-pager from it.
- Visual components: Stage (actors + lanes + packets), HTTP inspector, JWT decoder, PKCE box,
  timeline, comparison table, grid.
- Style: Botify-ish palette and type; tokens to be pulled from botify.com at build time.
- Show, don't tell: no on-slide text whose job is to be read out by the speaker. Slides carry
  pictures, labels, code and short names; sentences and explanations live in the notes.
- Role code, everywhere a party is named: a coloured shape before the name (`RoleChip`).
  ● yellow = user, ■ purple = client, ▲ pink = authorization server, ◆ cyan = API / resource
  server. The shape follows the role, not the company: Botify is ■ in the first half and ▲/◆
  once the Stage flips. Kept clear of the channel colours (orange front, green back).
- Consent screens (2.3 VisitStats, 8.8 Botify): loosely modelled on Botify's real one,
  `design/botify-consent-screen.png`. Two-panel card: left, provider logo, client icon ⇄
  provider icon, client name in bold, "wants to connect to your … account" (8.8 adds the
  client's verified domain under the name, which the real screen doesn't show); right, a
  "PERMISSIONS" checklist (one line per scope, with a note in italics) and Deny / Allow.
  Purple accent on a lavender background.
