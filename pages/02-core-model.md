---
layout: full
clicks: 4
---

<StageScene scene="roles" />

<!--
Four roles. First, Bob: the resource owner. Whoever can grant access to the data.

[click] Botify: the client. The app that wants access. An app, not a user.

[click] VisitStats' authorization server: it issues tokens.

[click] And VisitStats' API, the resource server: it accepts them. Often the same company as the
authorization server, but two separate jobs.

[click] The authorization server is the only one that ever sees Bob's password, and turns it into a
token. The API only checks tokens.
-->

---
layout: full
clicks: 7
---

<StageScene scene="channels" />

<!--
Same picture, plus the browser. The most useful idea of the talk.

[click] The front channel: anything that goes through the browser. Redirects, URLs, query strings.

[click] Everything there leaks: browser history, server logs, the Referer header, extensions. It
can also be tampered with, and the client can't authenticate there.

[click] The back channel: a direct TLS call from Botify to VisitStats, where Botify proves who it is.
Real secrets only ever travel here.

[click] And it only goes one way. VisitStats can't call Botify: Botify may be a CLI on a laptop,
behind NAT, on an internal network.

[click] So anything VisitStats sends to Botify has to bounce through the browser, with a redirect.
That's why the flow goes through the browser at all. Rule: only short-lived, single-use,
useless-on-their-own things in the front channel.

[click] One endpoint per lane. /authorize is a web page Bob visits: login, consent. /token is an
API Botify calls. And the API, on the side.

[click] At /token, grant_type says what proof Botify brings in exchange for a token: a code, a
refresh token, its own credentials, a JWT… The list is extensible, that's how later RFCs keep
adding grants. Only one grant goes through /authorize at all. Same endpoint, different proof:
that's the pattern of the next section.
-->
