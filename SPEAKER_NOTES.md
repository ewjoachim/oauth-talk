# Speaker notes (full prose)

The full notes as they stood before the slides switched to short reminders. `[click]` starts
the part for the next click.

## 1. TitleSlide

Welcome. From why OAuth exists to how an AI agent connects to our MCP server.
Questions at the end.

## 2. ColdOpen

Meet Bob, SEO lead at Acme, a Botify customer. Acme's visit data lives at VisitStats, and Bob
wants Botify to import it. Until around 2008, this is what that looked like: Yelp, Facebook
asked for your Gmail password to "find your friends".

[click] Bob types his VisitStats email and password into Botify, and connects. Remember 2008?
Show of hands: who would have typed their password here?

Botify now gets everything Bob can do, not just reading visits. Forever: there is no expiry.
Botify has to store the actual password, in a form it can read back: a Botify breach hands out
full VisitStats accounts, and with password reuse, often more than that. The only way to
revoke: change the password, which breaks every integration at once. And it can't work with
2FA or SSO: Botify can't type Bob's 2FA code.

## 3. HotelKey

The real world solved this a long time ago. Hotels. The master key opens every door, forever:
that's what the password is.

[click] You don't get the master key. The front desk checks who you are, then hands you a card.
It opens one door, it stops working at checkout.

[click] Map it: the front desk is the authorization server, the card is the access token, the
door is the API. The desk can cancel your card without
changing a single lock.

[click] That's OAuth in four words: delegated, scoped, time-limited, revocable. The rest of the
talk is how to do this on the web.

## 4. SectionDivider

_(no notes)_

## 5. Origins

2006. The problem was already solved, several times. Google, Yahoo, Flickr, AOL each had their
own delegation scheme. Every client had to implement each one. Everyone else just asked for
the password.

[click] OpenID already existed: decentralized login, your identity is a URL. Not OpenID Connect,
which comes much later, and built on a scary XML stack. OpenID is authentication: who you are.
Nothing open for authorization: what an app may do for you. Twitter wanted third-party apps on
its API without passwords, Ma.gnolia had the same need.

[click] A small group wrote an open standard for that: OAuth Core 1.0, October 2007.

[click] Same overall dance as today: get a request token, send the user to approve, swap it for
an access token. The difference: every API call is signed with HMAC.

[click] Upside: it works without TLS. In 2007, certificates cost money and HTTPS was "slow".

[click] And a stolen token alone is useless: you also need the secret to sign.

[click] Downside: miserable to implement. One encoding difference and the signature is invalid.

[click] April 2009: a security hole. (It's called session fixation, no need to name it.) An
attacker starts a flow, gets a victim to approve it, then finishes it and gets a token to the
victim's account.

[click] June 2009: the fix, 1.0a. The protocol had to change. That's the pattern for the rest of
the talk: someone finds a hole, the protocol evolves.

[click] 2012, OAuth 2.0. Built on WRAP, from Microsoft, Google and Yahoo. No more signatures:
TLS protects everything. Much simpler to implement, which is why it won. And it brought a
vocabulary: these seven. The next part ticks them off, one by one.

[click] July 2012, a few months before the RFC came out, the lead editor quit. His point: 2.0 had become a
framework full of options rather than a protocol, and security now depended on implementers
making the right choices. He was partly right. (WS-*: the 2000s' bloated SOAP/XML enterprise
standards, the card at the bottom.)

[click] The next 13 years are mostly extensions and security patches. That's the rest of this
talk: we'll fill in these slots as we go.

## 6. SectionDivider

_(no notes)_

## 7. The two parts of VisitStats

VisitStats: the website Bob uses, and behind it an API. That's the resource server: it holds
Bob's data.

[click] OAuth adds a second job: the authorization server, which issues tokens. Often the same
company as the API, but two separate jobs.

[click] The authorization server is the only one that ever sees Bob's password, and turns it into a
token. The API only checks tokens.

## 8. ClientRegistration

Before any flow, the authorization server has to know the client. Botify registers on VisitStats'
developer portal.

[click] It gets a client_id, which is public, and a client_secret, which proves on the back channel
that Botify is Botify. And it declares its redirect URI: where codes may be sent.

[click] That's what stops an attacker from asking for codes to be delivered to their own site.
Anything else than the registered URI is refused.

[click] Keep this in mind: registered beforehand, by hand. Section 7 is about breaking that.

[click] Botify keeps its client_id and client_secret. That's the client box you'll see on every
diagram from now on.

## 9. ScopesConsent

Bob is the resource owner: whoever can grant access to the data. What he sees: the same Botify
page as in 2008, but no password field any more. One button.

[click] He clicks, and lands on VisitStats. VisitStats asks him: Botify wants to read your visit
statistics.

[click] That line is a scope. Scopes limit what the token allows.

[click] Independently of what Bob himself can do. Bob can do a lot. The token only gets what he
agreed to, and he can only delegate what he has.

[click] Scope names are free-form strings, defined by each API. OAuth doesn't standardise them.

[click] Bob clicks Allow, and he's back on Botify, connected. He never typed his VisitStats
password into Botify. How the token got there is section 3.

## 10. The two roads

Same picture, plus the browser. Botify holds its client_id and client secret, from the
registration. The most useful idea of the talk.

[click] The front channel: anything that goes through the browser. Redirects, URLs, query strings.
What it's like there: Bob is there, and can act: log in, consent. It speaks 302 redirects and
HTML pages, made for a person, not JSON for a program. And URLs leak: browser history, server
logs, the Referer header, extensions. It can also be tampered with, and Botify can't prove who
it is there.

[click] The back channel: a direct TLS call from Botify to VisitStats, where Botify proves who it
is. Leak-proof, and JSON, for programs.

[click] Real secrets only ever travel here.

[click] Botify may be a CLI on Bob's laptop, or installed on his company's network: behind NAT and
a firewall. Calls going out are fine, so Botify can call VisitStats, and VisitStats answers. But
VisitStats can never call Botify first. Bob's browser is inside too: it can reach Botify.

[click] So how does anything get across? The browser makes every call. Bob is on Botify's
integrations page.

[click] He clicks Connect: the browser asks Botify, which answers with a 302 redirect. In it,
the request for VisitStats: client_id, redirect_uri, scope.

[click] The redirect lands in the address bar: we're on VisitStats' authorization page now. That
URL, spelled out. response_type=code: send me back a code. client_id: who is
asking, the ID Botify got when it registered. redirect_uri: where to send the answer, one of the
URIs Botify registered. scope: what for. Everything is in the URL, so everything is in the front
channel: visible, and leakable.

[click] So the browser sends all of it to VisitStats.

[click] VisitStats keeps the redirect_uri for later, and answers with a page: the consent screen.

[click] Bob clicks Allow: the browser posts it to VisitStats, which answers with another 302. In
it, the redirect_uri it kept, and a code.

[click] The redirect_uri becomes the address, and the code rides in the URL: back to Botify,
the browser is about to carry it there.

[click] Botify keeps the code, and Bob waits. That's why the flow goes through the browser at all. Rule: only
short-lived, single-use, useless-on-their-own things in the front channel.

[click] Last step, on the back channel. Botify takes the code, adds its client_id and its client
secret: this time, it proves who it is.

[click] VisitStats checks both, and answers with JSON: an access token and a refresh token.

[click] Botify keeps them. The secret and the tokens never touched the browser.

[click] Only now does Botify answer Bob's browser: VisitStats is connected.

## 11. The two doors

VisitStats opens one door per road. The spec names them; the URLs are whatever VisitStats picks.

[click] The authorization endpoint, on the front channel. A web page Bob's browser visits: login,
consent.

[click] What goes in is Bob saying yes. What comes out is a code, sent back through the browser.

[click] The token endpoint, on the back channel. An API that only Botify calls.

[click] Botify brings that code, and gets tokens back: an access token and a refresh token.

## 12. TwoTokens

Two tokens. The refresh token only ever goes back to the authorization server, over the back
channel. It stays home, so it can live long, and gets new access tokens without bothering Bob.
Revocation mostly happens on the refresh token.

[click] The access token goes to the API, on every single call. It travels a lot, so it's
short-lived: if it leaks, the damage is limited in time.

[click] Using the refresh token: Botify also has to prove it's Botify, with its client_id and
secret, on the back channel. A leaked refresh token alone is useless. (Apps that can't keep a
secret, mobile or single-page apps, rely on rotating refresh tokens instead.)

[click] Back comes a fresh access token, good for an hour, and often a new refresh token: the old
one is then dead. That's rotation. Look at the access token: it's the one we'll use next.

[click] Using the access token: you send it, alone. Whoever holds it gets the data. That's what
"bearer" means, RFC 6750.

## 13. The many grants

Back to the token endpoint. One endpoint, and grant_type says what Botify brings as proof.

[click] A code that Bob approved, plus Botify's own secret: that's the flow of the next section.

[click] A refresh token, plus the secret, as we saw: same tokens back.

[click] Or Botify's own credentials alone, when there's no Bob at all. No Bob, so no refresh
token: Botify can always ask again.

[click] And the list is extensible: later RFCs add their own, named with URNs like
urn:ietf:params:oauth:grant-type:jwt-bearer. A signed
assertion, a code typed on another device, another token. Same endpoint, different proof: that's
the pattern of the next section.

## 14. OAuth under attack!

Same picture, plus an attacker, who would love a way in. When Bob clicks Connect, before anything
leaves, Botify makes up a secret for this one attempt.

[click] The verifier: a random string, new for every attempt. It stays at Botify.

[click] From the verifier, Botify computes its SHA-256 hash: the challenge. That pair is PKCE,
Proof Key for Code Exchange. You can't work back from the hash to the verifier.

[click] The challenge rides the front channel to the authorization endpoint. The attacker is
watching: URLs leak, so they get a copy. It doesn't help them: it's a hash. VisitStats keeps the
challenge next to the code it's about to issue.

[click] VisitStats issues a code, keeps a copy, and sends it back through the browser. The
attacker copies the code on its way: it's in the URL.

[click] At the token endpoint, Botify sends the code and, for the first time, the verifier, on
the back channel. VisitStats checks the code is one it issued, then hashes the verifier: same
challenge. Whoever redeems the code is whoever started the flow.

[click] First attack. The attacker logs in to Botify as themselves and clicks Connect, like Bob
did. A new attempt, with its own verifier and challenge.

[click] The challenge goes to VisitStats; the attacker logs in to their own VisitStats account
and allows. VisitStats issues a code for the attacker's account, tied to the attacker's
challenge. The code comes back in a redirect to Botify's callback, and the attacker stops there:
they keep the URL.

[click] Now they need Bob to open it. "Hey Bob!"

[click] "Yeah?"

[click] "Click that."

[click] "OK."

[click] Bob's browser lands on Botify's callback with the attacker's code: a link, an iframe.
Botify takes it, as if Bob had just connected, and redeems it with the verifier from Bob's
session. The code is genuine, but Bob's verifier doesn't hash to the attacker's challenge:
invalid_grant. Without PKCE, Bob's Botify would now be wired to the attacker's account.

[click] Second attack: the code they copied from Bob's flow. On a phone, a malicious app
registered for the same redirect gets it just as easily. Without a client secret, nothing else
stops them. With PKCE they have the code but not the verifier: invalid_grant. Built for mobile in
2015, required for everyone today. The attacker leaves empty-handed; Bob's data stays his.

## 15. RoadAhead

That was PKCE, 2015: its slot on the road lights up.

## 16. div

That's the vocabulary. Everything from here on is built from these pieces.

## 17. SectionDivider

_(no notes)_

## 18. Opaque token vs self-contained token

OAuth doesn't say what an access token looks like. Two families. First, an opaque token: a
random reference, meaningless on its own.

[click] The API has to ask the authorization server what it means: token introspection, RFC 7662.
On every check, or with a cache.

[click] It costs a call, but revoking is instant: the next check says "inactive".

[click] The other family: a self-contained token, a JWT. The token carries its own claims, signed.

[click] The API reads it itself and checks the signature with VisitStats' public key, fetched once
and cached.

[click] No call. But it stays valid until it expires, whatever happens. Hence short lifetimes:
that one-hour access token from earlier. We make this choice in our own services.

## 19. JWT anatomy

That access token from earlier, in full. A JWT, RFC 7519.

[click] JSON Web Token.

[click] Three parts, separated by two dots. Each is base64url.

[click] The header: how it's signed, RS256, and with which key.

[click] The payload: the claims. Base64 is encoding, not encryption: anyone holding the token can
read this. Never put secrets in it.

[click] Three-letter names, to keep tokens small. iss, the issuer: VisitStats. sub, the subject,
who it's about: Bob. aud, the audience, who it's for: the VisitStats API, remember aud, it comes
back. client_id: Botify. exp, the expiration time: it dies an hour after iat, issued at.

[click] The signature: computed over header and payload with VisitStats' private key. The API
checks it with the public key.

[click] An attacker has a copy and edits the scope to admin. Re-encoding is easy, anyone can do it.
But the signature was made over the old bytes, and they can't make a new one without the private
key. Rejected.

## 20. One secret, or a key pair

Who can sign? With HS256, one shared secret: VisitStats signs and verifies with it. We can't
hand that secret to the APIs, especially a partner's: whoever can verify can also sign, and forge
a token for anyone. So the APIs treat the token as if it were opaque and ask VisitStats.

[click] HS256 is HMAC with SHA-256: a hash keyed with the secret. Fine with one party, doesn't
scale past it.

[click] RS256, or ES256: a key pair. Only VisitStats holds the private key and signs. The APIs only
get the public key: they can verify, they can't forge. Anyone can read, nobody can forge.

[click] RS256 is an RSA signature over a SHA-256 hash.

[click] Where do the APIs get the public key? VisitStats publishes its keys at a URL. The token's
header says which key signed it: kid. APIs cache the set.

[click] That set is the JWKS: a JSON Web Key Set.

[click] Rotation: publish the new key first, start signing with it, drop the old one later. An API
that sees an unknown kid refetches the set.

## 21. Before you trust it

What an API checks before trusting a JWT. The signature, with an algorithm you chose. The issuer.
The expiry. And the audience: is this token for me? Bob's token passes all four.

[click] An attacker sends a token with alg "none" and no signature at all. The spec allows "none" for
already-protected contexts, and old libraries believed the header and skipped the check. If you
pin the algorithm yourself, RS256, it fails right there. Same family: libraries tricked into
checking an RS256 token as HS256, with the public key as the secret.

[click] A real token, signed by VisitStats, not expired, but issued for the Partner API. Signature,
issuer, expiry: all fine. Only aud stops it. Without that check, any API that receives tokens can
replay them against yours. RFC 9068 pins all of this down for JWT access tokens.

## 22. RoadAhead

That was JWT and JWKS, 2015: tokens anyone can read and check, nobody can forge.

## 23. SectionDivider

_(no notes)_

## 24. Sign in with…

Botify could let Bob log in with his VisitStats account. OAuth gives Botify a token; then it asks
VisitStats: who is this?

[click] VisitStats has a /me endpoint: the token's owner is bob. Log him in.

[click] Around 2010 every provider did this: Facebook, GitHub, Twitter. Each its own endpoint,
its own field names. N buttons, N integrations. And the access token itself says "may read
visits", not "this is Bob, for you, logged in just now".

## 25. A signed identity statement

2014: OpenID Connect, from the OpenID Foundation, not the IETF, so no RFC numbers. A thin layer
on OAuth 2.0. Its core product is one sentence: VisitStats says this is Bob, for Botify, until
08:05.

[click] Written as a JWT, section 4: iss, sub, aud, exp, signed by VisitStats. That's the ID token. Why a signed statement rather than a standard /me? /me only tells
you, live, by calling the provider. A signed statement can be checked by anyone, offline, with
the issuer's public keys: it can be handed around.

[click] Vocabulary: the issuer is the OpenID Provider, the consumer is the Relying Party. Same
brand as the OpenID of 2007, but a full redesign on top of OAuth.

## 26. One URL, then everything else

How does a relying party trust this, with no prior arrangement? It's configured with one thing:
the issuer URL.

[click] Discovery: a well-known URL under the issuer gives the metadata. Endpoints, supported
algorithms, and jwks_uri.

[click] The JWKS from section 4: the public keys.

[click] The ID token's kid points at one of them: verified. No shared secret, no prior deal:
configure an issuer URL, verify anything it signs. Keep this "one URL, then everything else"
pattern in mind: it comes back with MCP.

## 27. Identity token

Logging in is the same code flow, with scope=openid. The token response looks like before: an
access token, a refresh token.

[click] Plus one more: the ID token.

[click] Two tokens, two recipients. The access token is for the API: its aud is the API, and the
API checks it. Botify is only the courier: it must not open the parcel, the format can change
any time. The ID token is for Botify: aud is botify, Botify is the recipient, so it's always a
signed JWT Botify verifies.

[click] Inside: iss and sub, the stable user id (not the email). aud: Botify. auth_time and amr:
when and how Bob logged in, here a password plus 2FA, a minute ago.

[click] A common mistake: sending the ID token to your own API as a bearer. Its aud is Botify,
not the API: the API must reject it.

[click] And the N different /me endpoints from before become one: /userinfo, called with the
access token, for extra or fresh claims. Its sub must match the ID token's.

## 28. No user at all

The same signed statement, with a job instead of a person. A GitHub Actions deploy job needs AWS
credentials. No browser, no consent: the platform running the job vouches for it.

[click] GitHub issues the job an ID token: iss is GitHub, sub says which repository and branch,
aud says AWS.

[click] The job hands it to AWS. AWS can't call a "GitHub /me" for a CI job, but it can verify
the signature with GitHub's public keys, discovery and JWKS, like before. Then what AWS was told
to require: this issuer, this audience, this repository and branch. (How you write that is
AWS's own syntax, a trust policy; the spec doesn't say.) Out come credentials valid for an hour. CI holds no
long-lived cloud keys at all. (Trading one token for another is called token exchange, RFC 8693.)

[click] An attacker runs a job in their own repository. GitHub signs their token too: it's genuine. But
sub says attacker/evil: rejected. Forget to check sub, and any repository on GitHub gets in with
a perfectly valid token. Verifying a token proves who signed it; authorization is checking what
it says.

## 29. RoadAhead

That was OpenID Connect, 2014: know who someone, or something, is.

## 30. SectionDivider

_(no notes)_

## 31. Ten years of Best Current Practices (BCP)

To implement OAuth 2.0 correctly in 2024, you read the 2012 core, then a stack of documents that
corrected its original advice: bearer tokens, the threat model, PKCE, native apps, the security
Best Current Practices, "BCP" for short, and one more BCP for browser apps.

[click] OAuth 2.1 is that stack, folded into one document. Not a new protocol: the same one,
with the patches applied. Still an IETF draft, number 16, widely implemented already.

[click] What changes. PKCE is required for every code flow. Two insecure grants are gone, implicit
and password: we never even showed them, and that's the point. Redirect URIs match exactly. No tokens in
query strings.

## 32. RoadAhead

That was the security BCP and OAuth 2.1: the right way, today.

## 33. SectionDivider

_(no notes)_

## 34. Now Botify issues the tokens

Everything so far: Botify as a client of VisitStats.

[click] Now flip it. Customers build on Botify data, and we're the ones issuing tokens: Botify
is the authorization server and the API.

[click] Our clients follow the same rules as section 2. Acme's dashboard runs on a server: a
confidential client, it authenticates at /token with a secret, or better a private key
(private_key_jwt). The CLI and an AI agent can't keep a secret: public clients, they rely on
PKCE and exact redirect URIs.

## 35. Nobody introduced them

Everything we've seen assumes the client and the server were introduced beforehand. Acme's
dashboard knows Botify's endpoints and has a client_id and a secret.

[click] Where from? A developer at Acme read Botify's docs, copied the endpoints, and registered
the app on Botify's developer portal, like Botify did with VisitStats in section 2. By hand, in
advance. Fine for Acme's own dashboard.

[click] But more and more tools are generic: a notebook, a BI tool, an assistant. Written once,
by someone who has never heard of Botify, and pointed at whatever API their user types in.

[click] Two things are missing. The tool doesn't know where to get a token. And Botify doesn't
know the tool. One at a time.

## 36. Where is your front door?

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

## 37. Who is this tool?

Registration, from section 2, was a form on a developer portal. Every tool, times every API.
Nobody fills in N times M forms.

[click] RFC 7591, 2015: the tool registers itself through an API. Name, redirect URIs, logo, and
back comes a client_id. Every pair gets its own random ID.

[click] But in an open world that endpoint can't require authentication, so anyone registers
anything. Name and logo are self-asserted: "Botify" is accepted, and shows up on the
consent screen. Phishing made easy.

[click] And every install registers again: the client table grows forever, and the IDs mean
nothing.

## 38. The client_id is a URL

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

## 39. RoadAhead

That was Protected Resource Metadata, Dynamic Client Registration and Client ID Metadata Documents: a client and a server
that never met. One left: all of it at once.

## 40. SectionDivider

_(no notes)_
