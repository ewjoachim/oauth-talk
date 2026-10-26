# OAuth talk — storyboard (draft 2)

Audience: Botify engineers. Goal: everyone comfortable with the concepts we use daily.
Length: ~50 min + Q&A at the end. Material in English, delivered EN or FR.

## Cast

| Name | Role | Notes |
|---|---|---|
| **Jean-Bob** | Resource owner (the human) | SEO lead at *Acme*, a Botify customer |
| **Botify** | Client in parts 1–2, AS + RS in parts 3–4 | The arc flips halfway |
| **VisitStats** | AS + RS (fictional analytics provider) | Placeholder name |
| **Browser** | User agent | The front channel lives here |
| **Mallory** | Attacker | Toggled on/off in demo beats |
| Acme dashboard, Acme CLI, AI agent | Clients of Botify in the second half | Confidential / public / MCP |
| CI job, cloud | Workload + relying party in 5.5–5.7 | GitHub Actions → AWS/GCP |

Recurring threads:
- **Front channel vs back channel.** The Stage always draws them as two different lanes.
- **`aud`, the audience.** "Who is this token for?" comes back in JWT, OIDC, workload identity,
  token exchange and MCP.
- **The timeline.** Grey placeholders that fill in as we go.

Each beat = one clicker press. **Screen** is what's shown; **Explain** is the point to get across.
⌨ marks a mouse/keyboard interaction.

---

## 0 · Cold open — 2'

**0.1 — The password form**
- Screen: a Botify-styled "Connect VisitStats" form asking for Jean-Bob's VisitStats email and password.
- Explain: this was the norm until ~2008 (Yelp, Facebook asked for your Gmail password to "find
  your friends"). Ask the room: would you type it?

**0.2 — What goes wrong**
- Screen: consequences fan out one by one.
- Explain: Botify gets *everything* Jean-Bob can do, not just reading visits. No expiry. Botify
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

## 1 · Origins — 3'

**1.1 — Before OAuth**
- Screen: logos/boxes for Google AuthSub, Yahoo BBAuth, Flickr auth, AOL OpenAuth… plus the password form.
- Explain: the problem was already solved, but every provider had its own proprietary scheme,
  so every client re-implemented N variants. Everyone else just asked for the password.

**1.2 — Birth (2006–2007)**
- Screen: timeline, Twitter + Ma.gnolia.
- Explain: OpenID (1.0 in 2005, 2.0 in 2007) already existed: decentralized login where your
  identity is a URL. It is *not* OpenID Connect and has nothing to do with OAuth. Twitter was
  adding OpenID login and wanted third-party apps to use its API without passwords. Ma.gnolia
  had the same need. OpenID covers *who you are*, not *what an app may do for you*, and there
  was no open standard for that. A small group (Blaine Cook, Chris Messina,
  Larry Halff, later Google folks) wrote one. OAuth Core 1.0 final: October 2007.

**1.3 — How OAuth 1.0 worked**
- Screen: three legs (request token → user authorizes → access token), then a signed API call.
- Explain: same overall dance as today. The difference: every API request carried an HMAC
  signature computed with the client secret + token secret over a normalised "signature base
  string" (method, URL, sorted params). Upside: works without TLS, and a stolen token alone is
  useless. Downside: miserable to implement and debug (one encoding difference = invalid
  signature), awkward for mobile/JS apps.

**1.4 — First scar: 1.0a (2009)**
- Screen: session fixation sketch.
- Explain: an attacker could start a flow, get the victim to approve the attacker's request,
  then finish it and receive the token. Fix in 1.0a: a verifier code returned to the client's
  callback. Lesson that comes back with PKCE: bind the end of the flow to whoever started it.
  Published as RFC 5849 in 2010.

**1.5 — OAuth 2.0 (2012)**
- Screen: RFC 6749 + 6750. Signatures crossed out, "TLS" + "Bearer" instead.
- Explain: built on WRAP (Microsoft/Google/Yahoo, 2009). Drop per-request signatures, rely on
  TLS, use short-lived *bearer* tokens plus refresh tokens. Separate the authorization server
  from the resource server. Add several "grant types" for different kinds of clients. Much
  simpler to implement, which is why it won.

**1.6 — "The Road to Hell"**
- Screen: quote from Eran Hammer's resignation post (July 2012).
- Explain: the lead editor quit, arguing 2.0 had become an enterprise-driven *framework* full of
  options rather than an interoperable *protocol*, and that security now depended on
  implementers making the right choices. He was partly right: the next 13 years are largely
  extensions and security patches. That's the rest of this talk.

**1.7 — The timeline ahead**
- Screen: future slots in grey (2014, 2015, … 2025).
- Explain: we'll fill these in as we go.

## 2 · Core model — 7'

**2.1 — Four roles**
- Screen: the Stage with Jean-Bob, Botify (client), VisitStats AS, VisitStats API (RS).
- Explain: resource owner = whoever can grant access. Client = the app wanting access (an app,
  not a user). Authorization server = issues tokens. Resource server = the API that accepts
  them. AS and RS are often the same company but are separate *jobs*: the RS only needs to
  validate tokens, never to see passwords.

**2.2 — Client registration**
- Screen: Botify fills a VisitStats developer portal form → gets `client_id`, `client_secret`, declares `redirect_uri`.
- Explain: before any flow, the AS knows the client. `client_id` is public. The secret proves
  the client is who it claims on the back channel. The registered `redirect_uri` is where codes
  may be sent: it's what stops an attacker from asking for codes to be delivered to *their*
  site. Keep in mind "registered beforehand, manually": section 7 is about breaking that.

**2.3 — Scopes and consent**
- Screen: consent screen "Botify wants to: read your visit statistics".
- Explain: scopes limit *what* the token allows, independently of the user's own permissions.
  The user can only delegate what they themselves have. Scope names are free-form strings
  defined by each API; OAuth doesn't standardise them.

**2.4 — Two tokens**
- Screen: access token (short-lived, goes to the API) and refresh token (long-lived, goes back to the AS only).
- Explain: the access token travels a lot (every API call), so it's short-lived to limit damage
  if leaked. The refresh token only ever goes to the AS, over the back channel, so it can live
  longer and gets new access tokens without bothering the user. Revocation mostly happens on
  the refresh token.

**2.5 — Front channel vs back channel**
- Screen: lanes split: browser lane (redirects, URLs) vs direct server-to-server lane.
- Explain: the most useful idea in the talk. The front channel goes *through the browser*
  (redirects, query strings): it ends up in history, logs and referrer headers, can be read by
  extensions, and can be tampered with. The client can't authenticate there. The back channel
  is a direct TLS call where the client proves its identity. Rule: only short-lived, single-use,
  useless-on-their-own things travel in the front channel. Real secrets stay in the back channel.
  Second asymmetry, direction: the back channel only goes client → AS. The AS can't call the
  client, which may be a CLI on a laptop, behind NAT, or on an internal network. The browser is
  the only party that can reach both, so anything the AS sends *to* the client has to go through
  a front-channel redirect. That's why the flow has to bounce through the browser at all.

**2.6 — Endpoints, `response_type`, `grant_type`**
- Screen: `/authorize` on the front lane with `response_type=` under it, `/token` on the back
  lane with `grant_type=` under it, API on the side.
- Explain: `/authorize` is a web page the *user* visits (login, consent). Its `response_type`
  says what the redirect should bring back (in practice: `code`). `/token` is an API the
  *client* calls. Its `grant_type` says what proof the client presents in exchange for a
  token. That proof is the *grant*: a code, a refresh token, the client's own credentials, a
  JWT… The list is extensible (URNs), which is how later RFCs keep adding grants. Only one
  grant goes through `/authorize` at all; the others are pure `/token` calls with a different
  `grant_type`. Same endpoint, different proof: that's the pattern of section 3.

**2.7 — Bearer tokens**
- Screen: inspector, `Authorization: Bearer eyJ…`.
- Explain: RFC 6750. Whoever holds the token can use it, no proof required, like cash. That's
  why TLS is mandatory and lifetimes are short.

## 3 · Grants — 9'

**3.1 — Auth code ①: redirect to /authorize**
- Screen: Jean-Bob clicks "Connect", 302 → `/authorize?response_type=code&client_id&redirect_uri&scope&state`.
- Explain: the client doesn't collect anything. It sends the user to the AS with a description
  of what it wants.

**3.2 — ② Login + consent**
- Screen: VisitStats' own login and consent pages.
- Explain: the password is typed on VisitStats' domain only. Botify never sees it, and
  VisitStats can use whatever login it likes (SSO, 2FA, passkeys) without Botify knowing.

**3.3 — ③ Code back via redirect**
- Screen: 302 → `redirect_uri?code=…&state=…`.
- Explain: the result travels on the front channel, so it is *not* a token: a code that lives
  ~1 minute, works once, and is useless without the client's credentials.

**3.4 — ④ Code → token on the back channel**
- Screen: `POST https://app.botify.com/oauth/token/` with `grant_type=authorization_code`, code, redirect_uri, client auth → JSON with `access_token`, `refresh_token`, `expires_in`, `scope`.
- Explain: Botify authenticates itself and redeems the code. The tokens never touch the browser.

**3.5 — ⑤ Calling the API**
- Screen: GET with bearer, response, recap overlay.
- Explain: recap of the whole flow: the front channel carries a code, the back channel turns
  it into tokens.

**3.6 — `state`**
- Screen: Mallory gets Jean-Bob's browser to land on Botify's callback with *her own* code; state check rejects it.
- Explain: CSRF on the callback. Without `state`, Jean-Bob's Botify account could end up
  connected to Mallory's VisitStats, so Jean-Bob's data might be sent to her. `state` is a
  random value tied to the user's session that must come back unchanged.

**3.7 — Public clients**
- Screen: SPA, mobile app, CLI. "Where would the secret go?"
- Explain: anything shipped to the user's device can be decompiled; a secret in it is not a
  secret. These are *public clients*: they authenticate nothing on the back channel. Step ④ is
  then "whoever has the code gets the token".

**3.8 — ⌨ Code interception**
- Screen: toggle Mallory on. A malicious app registered for the same custom URL scheme grabs the code and redeems it.
- Explain: this was a real attack on mobile (two apps claiming `myapp://`). With no client
  secret, nothing stops it.

**3.9 — ⌨ PKCE**
- Screen: interactive box: generate/type a `code_verifier`, live `code_challenge = BASE64URL(SHA256(verifier))` (real WebCrypto).
- Explain: the client invents a one-time secret per flow. It sends only the hash at the start
  (front channel, visible) and reveals the original at `/token` (back channel). The AS checks
  they match. Seeing the hash doesn't let you work back to the verifier. Like 1.0a's verifier:
  bind the end to the start.

**3.10 — Attack replayed with PKCE**
- Screen: Mallory has the code, calls `/token` without the verifier → `invalid_grant`.
- Explain: RFC 7636, 2015. Built for mobile, now required for everyone in 2.1, because it also
  stops code *injection* against confidential clients.

**3.11 — Client credentials**
- Screen: Botify backend → VisitStats bulk export, no Jean-Bob.
- Explain: no user involved; the client acts on its own behalf (a cron job, service-to-service).
  Just `/token` with client auth. Confidential clients only.

**3.12 — Refresh**
- Screen: API returns 401 expired → `grant_type=refresh_token` → new access token.
- Explain: the user isn't involved. Note the client authenticates here too. Back to 0.2: Botify
  stores refresh tokens, so a breach leaks them, but each one is useless without Botify's client
  credentials (kept elsewhere, e.g. a vault), only carries `visits:read`, and VisitStats can
  revoke everything issued to Botify at once. Bounded damage instead of whole accounts. Teaser: for public clients the refresh token is itself
  stealable, hence *rotation* (each use issues a new one and invalidates the old; reuse
  detection kills the family). Covered in 2.1.

**3.13 — Device authorization**
- Screen: SSH box prints `user_code` + URL; Jean-Bob approves on his phone; CLI polls `/token`.
- Explain: RFC 8628, for devices that can't open a browser or receive a redirect (TV,
  headless servers). The login happens on another device; the device polls until approved.
  Risk: phishing with a code someone else generated.

**3.14 — Graveyard**
- Screen: two tombstones: *Implicit* (`response_type=token`, token in the URL) and *Password*
  (`grant_type=password`, the 0.1 form behind it).
- Explain: two grants from 2012, deprecated by the security BCP and removed in OAuth 2.1.
  Implicit put the access token straight in the redirect URL, because browsers couldn't call
  `/token` cross-origin before CORS; tokens in URLs leak. Password had the client collect the
  user's password and send it to `/token`: the cold-open anti-pattern with a standard label.
  Both are replaced by code + PKCE. Worth recognising in old code and docs, nothing more.

## 4 · Interlude: JWT & JWKS — 4'

**4.1 — Opaque vs self-contained tokens**
- Screen: opaque string + API calling `/introspect` (RFC 7662) vs JWT verified locally.
- Explain: OAuth doesn't define the token format. An opaque token is a random reference: the
  API asks the AS what it means on every check (or caches). That costs a call, but revocation
  is instant. A self-contained token carries its own claims, signed: no call, but it stays
  valid until it expires. Hence short lifetimes. A real design trade-off we make.

**4.2 — ⌨ JWT anatomy**
- Screen: live decoder, `header.payload.signature`, claims `iss sub aud exp iat scope`.
- Explain: three base64url segments. Base64 is *encoding*, not encryption: anyone holding the
  token can read it. `iss` = who issued it, `sub` = who it's about, `aud` = who it's for,
  `exp` = expiry.

**4.3 — ⌨ Signatures**
- Screen: HS256 vs RS256/ES256; edit a claim → signature turns red.
- Explain: HS256 uses a shared secret, so whoever can verify can also forge, which doesn't scale
  past one party. Asymmetric: the AS signs with its private key, any API verifies with the public
  key. Anyone can read, nobody can forge.

**4.4 — JWKS**
- Screen: JSON at `jwks_uri`, header `kid` pointing to a key.
- Explain: the AS publishes its public keys at a URL. The `kid` in the token header says which
  key signed it. Rotation: publish the new key, start signing with it, remove the old one
  later. APIs cache the JWKS and refetch on unknown `kid`.

**4.5 — Validation checklist**
- Screen: checklist; `alg: none` story.
- Explain: verify signature with an algorithm *you* choose (not the one the token claims; old
  libraries accepted `alg: none` or confused RS/HS). Check `iss`, `exp`, and **`aud`**: a
  valid token from the right issuer but meant for another API must be rejected. RFC 9068
  standardises JWT access tokens.

## 5 · OIDC: verifiable identity — 7'

Thread of the section: OIDC's lasting contribution is a standard, signed statement, "issuer X
says subject Y, for audience Z, until T", that anyone can verify knowing only the issuer URL.
It was created for user login; workloads (CI, pods, cloud) reuse it, and that's the use we
rely on most at Botify.

**5.1 — "Sign in with X"**
- Screen: Botify login page gains a "Sign in with VisitStats" button. Behind it: the usual code
  flow, then `GET /me` → `{ "id": 42, … }`. Next to it, three providers' `/me`, `/user`,
  `/userinfo`, all different.
- Explain: OAuth delegates API calls. A natural side use: once you hold a token, ask the
  provider "who is this?" and log the user into your own system. Around 2010–2013 this was
  everywhere (Facebook, Twitter, Google buttons). But OAuth doesn't define identity, so every
  provider improvised its own endpoint, user ID and field names: N login buttons, N custom
  integrations. (Meanwhile OpenID 2.0, the actual login standard, was fading: complex,
  awkward for mobile and APIs.) And the access token itself says "may read visits", not
  "this is Jean-Bob, for you, logged in just now".

**5.2 — OpenID Connect: a signed identity statement**
- Screen: the ID token as a sentence: "*VisitStats* (`iss`) says *user 42* (`sub`), *for
  Botify* (`aud`), *until 10:36* (`exp`)", signed. Timeline: 2014.
- Explain: the OpenID Foundation (not IETF, hence no RFC numbers) standardises identity as a
  thin layer on OAuth 2.0. Its core product is the ID token: a signed JWT (section 4) stating
  who, according to whom, for whom, until when. Why a signed statement rather than a standard
  `/me`? `/me` only tells *you*, live, by calling the provider with a token. A signed
  statement can be verified by anyone, offline, with just the issuer's public keys: it can be
  handed around. Vocabulary: the issuer is the *OpenID Provider* (OP), the consumer the
  *Relying Party* (RP). Same brand as the OpenID of 1.2, but a full redesign on top of OAuth.

**5.3 — Discovery + JWKS: verifiable by anyone**
- Screen: issuer URL → `/.well-known/openid-configuration` → `jwks_uri` → public keys → ✓ on
  the ID token.
- Explain: the OP publishes its metadata (endpoints, supported algorithms) and its public keys
  at well-known URLs. A relying party needs no shared secret and no prior arrangement: configure
  an issuer URL, verify anything it signs. This is what makes the statement portable. Keep
  this "one URL, then everything else" pattern in mind: it comes back.

*User identity*

**5.4 — ⌨ Logging in: the ID token for the client**
- Screen: `scope=openid` → token response includes `id_token`, decoded: `aud =
  botify-client-id`, `auth_time` (+ `acr`/`amr`), `iss`, `sub`, `exp`. Then the 5.1 providers
  collapse into one `/userinfo`.
- Explain: same code flow, one more token. Same rule as 4.5, different recipient: the access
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

**5.5 — No user at all**
- Screen: a GitHub Actions job with `permissions: id-token: write` gets a JWT from
  `https://token.actions.githubusercontent.com`: `sub: repo:acme/infra:ref:refs/heads/main`,
  `aud: sts.amazonaws.com`, `repository`, `workflow`, `environment`.
- Explain: same statement, the subject is a *job* instead of a person. No browser, no
  `/authorize`, no consent: the platform running the workload is the OP and vouches for it.
  Kubernetes does the same for pods, cloud providers for their VMs/functions (AWS since late
  2025, "outbound identity federation"). Names vary
  (workload identity federation, web identity federation, "OIDC" in GitHub's docs); the
  building blocks are 5.2 and 5.3.

**5.6 — The cloud trusts the issuer, not a secret**
- Screen: AWS/GCP trust configuration: issuer URL, expected `aud`, conditions on `sub`; the job
  presents its JWT → short-lived cloud credentials.
- Explain: the cloud fetches GitHub's discovery document and JWKS, verifies the signature,
  `iss`, `aud`, `exp`, then matches claims against the role's conditions. (5.2's point in
  action: AWS can't call a "GitHub `/me`" for a CI job, but it can verify a signed statement.)
  The result: CI holds
  no long-lived cloud keys at all. Trading the JWT for credentials is token exchange (GCP's STS
  literally implements RFC 8693; AWS has its own API): section 8.

**5.7 — ⌨ Valid isn't allowed**
- Screen: toggle the `sub` condition off; Mallory's repository `repo:mallory/evil` presents its
  own (perfectly valid) GitHub token → assumes Acme's role.
- Explain: the classic misconfiguration. Signature valid, issuer right, audience right: and
  *any repository on GitHub* matches. Verifying a token proves who signed it; authorization is
  checking *what it says* (`sub`, `repository`, `environment`) against what you expect.

## 6 · OAuth 2.1 — 3'

**6.1 — Ten years of patches**
- Screen: RFC cards pile up: 6749, 6750, 6819, 7636, 8252, 8628, browser-apps BCP, 9700.
- Explain: to implement 2.0 correctly in 2024, you had to read the core spec plus a stack of
  security documents that contradicted its original advice (implicit, ROPC).

**6.2 — What 2.1 changes**
- Screen: diff table 2.0 → 2.1.
- Explain: not a new protocol, a consolidation. PKCE required for the code flow. Implicit and
  ROPC removed. Redirect URIs compared by exact string match (no wildcards or prefixes). No
  bearer tokens in query strings. Refresh tokens for public clients must be rotated or bound to
  the client. Implementing 2.1 = implementing 2.0 the way the security BCP (RFC 9700) says.
  Status: still an IETF draft (-16, Sept 2026), widely implemented already; the working group
  aims to send it for final review by end of 2026.

**6.3 — 2.1 vs OIDC**
- Screen: two axes: vertical 2.0 → 2.1 (hardening), horizontal OIDC (identity on top).
- Explain: they don't compete. OIDC is defined on 2.0 and works on 2.1 as long as you use the
  code flow (skip OIDC's implicit/hybrid variants). OIDC discovery was generalised as RFC 8414 (AS
  metadata, `/.well-known/oauth-authorization-server`) for non-OIDC servers.

## 7 · Clients in an open world — 7'

**7.1 — The Stage flips**
- Screen: Botify moves to the AS + RS side. Acme's dashboard, CLI, an AI agent appear as clients.
- Explain: everything so far was Botify as a client. Now customers build on Botify data, and
  we're the ones issuing tokens.

**7.2 — Confidential vs public, client authentication**
- Screen: Acme backend (confidential) vs Acme CLI/SPA (public); auth methods list.
- Explain: confidential clients authenticate at `/token`: shared secret (simple, but it's a
  password), `private_key_jwt` (client signs a short JWT with its own key; we only store its
  public key; section 4 again), or mTLS. Public clients authenticate nothing; PKCE and exact
  redirect URIs carry the security.

**7.3 — An open world**
- Screen: so far, each client was hand-configured: Acme's dashboard has Botify's endpoints and
  its `client_id` typed into a config file. Next to it, a generic tool (a notebook, a BI tool,
  an assistant) with a single empty field: "API URL". Two question marks appear: one above the
  tool ("where do I get a token?"), one above Botify ("who is this tool?").
- Explain: everything we've seen assumes the client and the server were introduced
  beforehand: a developer read Botify's docs, copied the endpoints, registered the app and got
  a `client_id`. That works for Acme's own dashboard. But more and more tools are generic:
  written once, by someone who has never heard of Botify, and pointed at whatever API their
  user chooses. Nobody introduced them. Two things are missing: the tool doesn't know where to
  get a token, and Botify doesn't know the tool. We'll take them one at a time.

**7.4 — Where do I get a token? The API says**
- Screen: the tool, knowing only `https://api.botify.example/`, fetches
  `https://api.botify.example/.well-known/oauth-protected-resource` →
  `{ "resource": …, "authorization_servers": ["https://auth.botify.example"],
  "scopes_supported": […] }`. Then, from that AS, the metadata we saw in 6.3.
- Explain: the first question mark. The tool has only an API URL, and an API URL doesn't say
  who issues its tokens. RFC 9728 (2025), *Protected Resource Metadata*, lets the resource
  server publish that at a well-known address: "my tokens come from this AS, and I understand
  these scopes". From there, the AS's own metadata (6.3) gives `/authorize` and `/token`. The
  tool went from one URL to everything it needs to run a code flow. (It's a companion spec,
  not part of OAuth 2.1.) The AS and the API can even be run by different companies.

**7.5 — Who is this tool? Registration doesn't scale**
- Screen: the second question mark. Grid N tools × M APIs, each cell a manual dev-portal form.
- Explain: the tool can now reach `/authorize`, but it has no `client_id`, and Botify has never
  heard of it. Pre-registration works when a few known apps talk to a few known APIs. When any
  tool should be able to talk to any API, nobody can fill in N×M forms.

**7.6 — Dynamic Client Registration**
- Screen: `POST /register` with metadata → `client_id`. Grid fills with random IDs.
- Explain: RFC 7591 (2015). The client registers itself through an API, sending its name,
  redirect URIs, logo; it gets back a `client_id` (and maybe a secret).

**7.7 — DCR's problems**
- Screen: open endpoint, fake "Acme Official" registration, client table growing.
- Explain: in open ecosystems the endpoint must be unauthenticated, so anyone can register
  anything. Name and logo are self-asserted, which makes consent-screen phishing easy. Every
  install on every machine registers a new client, so the table grows forever and the IDs mean
  nothing. Software statements (signed metadata) help only when there's a trusted signer.

**7.8 — Client ID Metadata Documents (CIMD)**
- Screen: `client_id = https://tool.example/oauth/client.json`; the AS fetches it. Grid collapses.
- Explain: the `client_id` *is* an HTTPS URL. The AS fetches the JSON there (name, logo,
  `redirect_uris`, maybe `jwks_uri`). Trust is anchored in the domain: only whoever controls
  tool.example can publish that document, and codes only go to redirect URIs it lists. No
  registration call, nothing stored, the same ID works with every server. First time the AS
  calls out (exception to 2.5), but to a public document, not to the client itself, which can
  still be a local CLI. (Echo of 1.2:
  OpenID 1/2 did the same for users, where your identity was a URL the site fetched.) Cost for the AS:
  fetching arbitrary URLs safely (SSRF, timeouts, caching). Limit: localhost redirects for
  native apps can still be impersonated. Status: an IETF working-group draft (2026), young
  but already supported by real servers.

**7.9 — Choosing**
- Screen: table pre-registered / DCR / CIMD × trust anchor, storage, effort, fit.
- Explain: pre-registration for known partners (and where a contract exists). CIMD for open
  ecosystems. DCR as fallback for servers that don't support CIMD yet.

## 8 · Token exchange — 4'

**8.1 — The downstream problem**
- Screen: Acme's dashboard calls Botify's *reports* API with Jean-Bob's token (`aud =
  reports`). To build the report, the reports API needs data from Botify's *crawl* API, a
  separate service. Arrow "pass the same token along?" with a ✗.
- Explain: APIs often need other APIs to do their job. The tempting shortcut is to forward the
  token you received. But that token is addressed to the reports API, so the crawl API would
  have to accept tokens meant for someone else, which is exactly the `aud` check we said every
  API must do (4.5). And the token carries everything Jean-Bob granted the dashboard, when
  the reports API only needs "read crawl data". If the reports API is compromised, every
  token passing through it opens everything those tokens can reach.

**8.2 — RFC 8693: trading one token for another**
- Screen: the reports API → `POST /token` with
  `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`, `subject_token=<Jean-Bob's
  token>`, `audience=crawl`, `scope=crawl:read` → a new token, `aud = crawl`.
- Explain: instead of forwarding, the reports API goes back to the AS and asks: "here is the
  token I received; give me one for the crawl API, with only this scope". It's just another
  `grant_type` on `/token` (2.6). The AS decides what's allowed. The new token has a different
  audience, fewer scopes, a shorter life. Each hop gets just what it needs, and each API keeps
  its strict `aud` check. We've already seen one in 5.6: a CI job's GitHub token traded for
  cloud credentials.

**8.3 — Delegation vs impersonation**
- Screen: the new token's claims: `sub: jean-bob`, `act: {sub: reports-api}`.
- Explain: there are two ways to write the new token. Impersonation: it just says
  "Jean-Bob", and the crawl API can't tell that someone else is calling on his behalf.
  Delegation: the `act` (actor) claim records "the reports API, acting for Jean-Bob", and it
  can nest when there are several hops. Delegation is better for audit and for policies like
  "the reports API may only read".

## 9 · MCP: the live demo — 8'

One continuous, scripted demo: no step skipped, but no real servers. Each request and
response is abridged to the parameters and headers that matter, the new one highlighted;
PKCE values and JWT signatures are computed for real (WebCrypto). Each clicker press sends
the next message. Layout: the Stage
(actors and lanes) on top, the network log below, the selected request/response expanded on
the side. Each log line is tagged with its RFC and the talk section where we saw it.

Actors: Jean-Bob, his browser, the **agent** (MCP client, public), the agent's website
(`agent.example`, hosting its CIMD document), the Botify **MCP server** (RS, `mcp.botify.com`),
the Botify **AS** (`app.botify.com`), the Botify **API**. Hosts, scope and metadata are Botify's
real public ones; 9.13 is the one illustrative step.

Shortcuts we still take: Jean-Bob's login is pre-filled; the agent's "brain" is a scripted
tool call, not an LLM.

**9.1 — Zero configuration**
- Screen: Jean-Bob pastes `https://mcp.botify.com/` into the agent. Empty log.
- Explain: the agent knows a URL and nothing else: no `client_id`, no endpoints, no
  pre-arrangement. Everything from the last 40 minutes is how it gets from here to a token.

**9.2 — `401` tells where to go**
- Screen: `POST https://mcp.botify.com/` (`initialize`) without a token → `401` +
  `WWW-Authenticate: Bearer scope="read_write", resource_metadata="https://mcp.botify.com/.well-known/oauth-protected-resource"`.
- Explain: the server says "you need a token, and here's where to learn how to get one".

**9.3 — Protected Resource Metadata**
- Screen: `GET https://mcp.botify.com/.well-known/oauth-protected-resource` →
  `{ "resource": "https://mcp.botify.com/", "authorization_servers": ["https://app.botify.com/"],
  "scopes_supported": ["read_write"] }`.
- Explain: RFC 9728 (7.4). The API publishes which AS it trusts. The RS and AS can be
  different services, even different companies.

**9.4 — AS metadata**
- Screen: `GET https://app.botify.com/.well-known/oauth-authorization-server` → `issuer`,
  `authorization_endpoint: …/oauth/authorize`, `token_endpoint: …/oauth/token/`,
  `code_challenge_methods_supported: ["S256"]`, `client_id_metadata_document_supported: true`,
  `registration_endpoint`.
- Explain: discovery again (5.3), RFC 8414 flavour. The agent checks that `issuer` matches the
  URL it came from, then knows the endpoints, and that this AS accepts CIMD, so no
  registration step is needed (a `registration_endpoint` is there too, for clients that only
  do DCR). Note what's *not* there: no `jwks_uri`. We'll see why in 9.12.

**9.5 — The agent prepares**
- Screen: agent's local state: `code_verifier`, `code_challenge`, `state`; its `client_id` is
  `https://agent.example/oauth/client.json`.
- Explain: PKCE (3.9) and `state` (3.6), generated per attempt. Nothing has left the agent yet.

**9.6 — To `/authorize`, through the browser**
- Screen: browser opens `https://app.botify.com/oauth/authorize?response_type=code&client_id=https://agent.example/oauth/client.json&redirect_uri=…&code_challenge=…&code_challenge_method=S256&state=…&scope=read_write&resource=https://mcp.botify.com/`.
- Explain: the front channel (2.5). New here: `resource` (RFC 8707) names the server the token
  is for, so its `aud` will be the MCP server.

**9.7 — The AS fetches the client's identity**
- Screen: AS → `GET https://agent.example/oauth/client.json` → `client_id`, `client_name`,
  `redirect_uris`, `logo_uri`. Checks light up: `client_id` in the document equals the URL;
  requested `redirect_uri` is listed.
- Explain: CIMD (7.8). The only time the AS calls out (2.5), and to a public document, not to
  the agent. Trust is anchored in whoever controls `agent.example`. The MCP spec prefers CIMD
  and now marks DCR as deprecated, kept only for older servers.

**9.8 — Login and consent**
- Screen: Botify login (pre-filled), then consent: "*Agent* (agent.example) wants to access your
  Botify data", name and logo from the CIMD document.
- Explain: the consent screen shows a domain the AS verified, not a self-asserted name (the
  DCR weakness of 7.7).

**9.9 — Code back, `state` checked**
- Screen: `302` → `redirect_uri?code=…&state=…`; agent compares `state` ✓.
- Explain: same as 3.3 and 3.6.

**9.10 — Code → token**
- Screen: `POST https://app.botify.com/oauth/token/` with `grant_type=authorization_code`, `code`, `code_verifier`,
  `redirect_uri`, `client_id` (URL), `resource`; no client secret. Response: `access_token`,
  `refresh_token`, `expires_in`.
- Explain: public client (7.2): no secret, PKCE carries the proof (3.10).

**9.11 — ⌨ Decode the access token**
- Screen: JWT decoder: header `alg: HS256`; claims `iss = https://app.botify.com/`, `sub`,
  `aud = https://mcp.botify.com/`, `client_id`, `scope = read_write`, `exp`.
- Explain: the agent itself doesn't need to read it (courier, 5.4); we peek for the demo.
  Note `aud`: thanks to `resource`, it's bound to this MCP server only.

**9.12 — The MCP server validates**
- Screen: retry `POST https://mcp.botify.com/` with `Authorization: Bearer …`; the MCP server
  checks the HS256 signature with the secret it shares with the AS, then `iss`, `aud`, `exp`,
  `scope` → `200` `initialize`, then `tools/list`.
- Explain: an ordinary resource server (4.5). A token for any other audience, even from the
  same AS, is rejected. And the missing `jwks_uri` from 9.4: the token is signed with a shared
  secret (4.3), so there's no public key to publish. A real design choice: simple, and fine
  here because the AS and the MCP server are run by the same company, but whoever holds the
  secret can also *mint* tokens. With an asymmetric key (RS256/ES256), only the AS could sign
  and anyone could verify.

**9.13 — Calling downstream: token exchange** *(illustrative)*
- Screen: agent calls `tools/call get_crawl_stats`. Label: "pattern, not Botify's current setup". MCP server → `POST /token` with
  `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`, `subject_token`,
  `audience=https://api.botify.example` → new token with `act: {sub: mcp-server}` → API call →
  result back to the agent.
- Explain: the MCP spec forbids passing the agent's token along (8.1): it says servers "MUST
  NOT accept or transit any other tokens". Token exchange is the standard way to get a token
  for the API, scoped down, with delegation recorded (8.3). Botify's AS doesn't offer token
  exchange today; this beat shows the pattern, not our implementation.

**9.14 — The whole picture**
- Screen: the full log, each line tagged: RFC 9728, 8414, CIMD, 7636, 8707, 6749, 7519,
  8693 (illustrative).
- Explain: nothing MCP-specific was invented: MCP is a profile choosing which existing RFCs to
  require. Our MCP server works like any compliant one, and these pieces apply to any API
  that wants unknown clients to connect.

## 10 · Wrap — 2'

**10.1 — The questions we answered**
- Screen: the timeline from 1.7, complete. Each slot now shows its spec and the question it
  answers: OAuth 2.0 (2012) "let an app act for me without my password", PKCE (2015) "get
  the token safely without a secret", JWT/JWKS (2015) "trust a token without calling the
  issuer", OIDC (2014) "know who someone, or something, is", security BCP / OAuth 2.1
  "the right way today", PRM + CIMD (2025) "connect a client and a server that never met",
  token exchange (2020) "carry a token across services", MCP (2025) "all of it at once".
- Explain: walk the path once, from the password form of 0.1 to an agent connecting to an
  API it had never heard of. Each step was a small spec answering one question the previous
  one left open.

**10.2 — Questions**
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

**ID-JAG / Cross-App Access** *(was 8.4)*
- Screen: enterprise IdP between two SaaS apps.
- Explain: in companies with SSO, the IdP can issue (via token exchange) a signed assertion
  "Jean-Bob may use app B from app A", which app A presents to app B's AS. Admins approve
  app-to-app access centrally instead of every user clicking consent. Relevant for enterprise
  agents.

## App notes

- One beat = one clicker press, all reversible, each with a URL hash for rehearsal.
- The *Explain* text lives in the beat definitions; a `?print` view can produce a condensed
  one-pager from it.
- Visual components: Stage (actors + lanes + packets), HTTP inspector, JWT decoder, PKCE box,
  timeline, comparison table, grid.
- Style: Botify-ish palette and type; tokens to be pulled from botify.com at build time.
