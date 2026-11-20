---
layout: full
clicks: 11
---

<Origins />

<!--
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
TLS protects everything, tokens are short-lived bearer tokens plus refresh tokens, the server
issuing tokens is separate from the API, and there are several grant types for different kinds
of clients. Much simpler to implement, which is why it won.

[click] July 2012, a few months before the RFC came out, the lead editor quit. His point: 2.0 had become a
framework full of options rather than a protocol, and security now depended on implementers
making the right choices. He was partly right. (WS-*: the 2000s' bloated SOAP/XML enterprise
standards, the card at the bottom.)

[click] The next 13 years are mostly extensions and security patches. That's the rest of this
talk: we'll fill in these slots as we go.
-->
