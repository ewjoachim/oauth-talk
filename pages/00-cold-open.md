---
layout: full
clicks: 1
---

<ColdOpen />

<!--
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
-->

---
layout: full
clicks: 3
---

<HotelKey />

<!--
The real world solved this a long time ago. Hotels. The master key opens every door, forever:
that's what the password is.

[click] You don't get the master key. The front desk checks who you are, then hands you a card.
It opens one door, it stops working at checkout.

[click] Map it: the front desk is the authorization server, the card is the access token, the
door is the API. The desk can cancel your card without
changing a single lock.

[click] That's OAuth in four words: delegated, scoped, time-limited, revocable. The rest of the
talk is how to do this on the web.
-->
