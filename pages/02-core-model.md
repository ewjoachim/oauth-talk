---
layout: full
---

<SectionDivider :current="2" />

---
layout: full
clicks: 2
---

<SlideTitle kicker="Servers" title="The two parts of VisitStats" />
<StageScene scene="roles" />
<VisitStatsSite class="absolute left-[120px] top-[250px] w-[900px] h-[755px]" />
<ConceptTrack current="servers" />

<!--
VisitStats: the website Bob uses, and behind it an API. That's the resource server: it holds
Bob's data.

[click] OAuth adds a second job: the authorization server, which issues tokens. Often the same
company as the API, but two separate jobs.

[click] The authorization server is the only one that ever sees Bob's password, and turns it into a
token. The API only checks tokens.
-->

---
layout: full
clicks: 4
---

<ClientRegistration />
<ConceptTrack current="registration" />

<!--
Before any flow, the authorization server has to know the client. Botify registers on VisitStats'
developer portal.

[click] It gets a client_id, which is public, and a client_secret, which proves on the back channel
that Botify is Botify. And it declares its redirect URI: where codes may be sent.

[click] That's what stops an attacker from asking for codes to be delivered to their own site.
Anything else than the registered URI is refused.

[click] Keep this in mind: registered beforehand, by hand. Section 7 is about breaking that.

[click] Botify keeps its client_id and client_secret. That's the client box you'll see on every
diagram from now on.
-->

---
layout: full
clicks: 5
---

<ScopesConsent />
<ConceptTrack current="consent" />

<!--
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
-->

---
layout: full
clicks: 16
---

<SlideTitle kicker="Channels" title="The two roads" />
<StageScene scene="channels" />
<ConceptTrack current="channels" />

<!--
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
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Endpoints" title="The two doors" />
<StageScene scene="endpoints" />
<ConceptTrack current="endpoints" />

<!--
VisitStats opens one door per road. The spec names them; the URLs are whatever VisitStats picks.

[click] The authorization endpoint, on the front channel. A web page Bob's browser visits: login,
consent.

[click] What goes in is Bob saying yes. What comes out is a code, sent back through the browser.

[click] The token endpoint, on the back channel. An API that only Botify calls.

[click] Botify brings that code, and gets tokens back: an access token and a refresh token.
-->

---
layout: full
clicks: 4
---

<TwoTokens />
<ConceptTrack current="tokens" />

<!--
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
-->

---
layout: full
clicks: 4
---

<SlideTitle kicker="Grant types" title="The many grants" />
<StageScene scene="grants" />
<ConceptTrack current="grant-types" />

<!--
Back to the token endpoint. One endpoint, and grant_type says what Botify brings as proof.

[click] A code that Bob approved, plus Botify's own secret: that's the flow of the next section.

[click] A refresh token, plus the secret, as we saw: same tokens back.

[click] Or Botify's own credentials alone, when there's no Bob at all. No Bob, so no refresh
token: Botify can always ask again.

[click] And the list is extensible: later RFCs add their own, named with URNs like
urn:ietf:params:oauth:grant-type:jwt-bearer. A signed
assertion, a code typed on another device, another token. Same endpoint, different proof: that's
the pattern of the next section.
-->

---
layout: full
clicks: 13
---

<SlideTitle kicker="PKCE" title="OAuth under attack!" />
<StageScene scene="pkce" />
<ConceptTrack current="pkce" />

<!--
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
-->

---
layout: full
---

<RoadAhead arriving="PKCE" />

<!--
That was PKCE, 2015: its slot on the road lights up.
-->

---
layout: full
---

<div class="absolute inset-0 grid place-items-center">
  <ConceptTrack current="done" big />
</div>

<!--
That's the vocabulary. Everything from here on is built from these pieces.
-->
