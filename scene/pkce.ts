import { gsap } from "gsap";
import type { Beat } from "./beat";
import { chip, LANES, type CoreCtx } from "./coreModel";
import { BOB_AT, BOTIFY_SHORT, SHORT_VIEW, VISITSTATS_SHORT as VISITSTATS_BOX, bobActor, botifyActor, browserActor, revealLane } from "./layout";
import { monoWidth, pathOf, person, provider } from "./objects";
import { botifyPage } from "./pages";
import { along, el, fadeIn, text, to, type Point, type World } from "./world";

const VISITSTATS_SHORT = { ...VISITSTATS_BOX, left: VISITSTATS_BOX.left - 30 };
const BOTIFY_WIDE = { ...BOTIFY_SHORT, left: BOTIFY_SHORT.left - 30 };
const AT_BOTIFY = { x: 170, y: 556 };
const BROWSER_LEFT = { x: 656, y: 300 };
const BROWSER_RIGHT = { x: 1264, y: 300 };
const AT_VISITSTATS = { x: 1840, y: 556 };
const STACK = 56;

const KEPT = { x: 130, verifier: 765, challenge: 865 };
const RETURNED_CODE = { x: 410, y: KEPT.verifier };
const VS = { x: 1610, verifier: KEPT.verifier, challenge: KEPT.challenge };
const ISSUED = { x: 1890, y: VS.challenge };
const REDEEMED = { x: ISSUED.x, y: VS.verifier };
const CODE_OK = { x: ISSUED.x + 65, y: (ISSUED.y + REDEEMED.y) / 2 };
const CHALLENGE_OK = { x: 1800, y: CODE_OK.y };
const ATTACKER = { x: 960, y: 640 };
const SNATCHED = { x: ATTACKER.x + 190, y: ATTACKER.y - 30 };
const FORGED_AT = { x: ATTACKER.x - 150, y: ATTACKER.y - 30 };
const BROWSER_MIDDLE = { x: 960, y: 300 };
const BACK_Y = 880;
const BACK_LANE = { ...LANES.back, d: `M484 ${BACK_Y} L${VISITSTATS_SHORT.left - 4} ${BACK_Y}`, label: { lines: ["back channel"], x: 960, y: BACK_Y + 46 } };

type Item = { id: string; label: string; cls: string };

function carrier(world: World, id: string, items: Item[], at: Point) {
  const g = el("g", { class: "carrier" }, world.layers.overlay);
  gsap.set(g, at);
  items.forEach((item, i) => {
    const node = chip(world, item.id, item.label, 0, 0, item.cls);
    g.append(node);
    gsap.set(node, { x: 0, y: (i - (items.length - 1) / 2) * STACK });
  });
  return world.add(id, g);
}

function drop(world: World, id: string, from: SVGGElement) {
  const node = world.get(id);
  const x = Number(gsap.getProperty(from, "x")) + Number(gsap.getProperty(node, "x"));
  const y = Number(gsap.getProperty(from, "y")) + Number(gsap.getProperty(node, "y"));
  world.layers.objects.append(node);
  gsap.set(node, { x, y });
  return node;
}

const chipEdge = (label: string) => (monoWidth(label, 22) + 36) / 2;

function hashArrow(world: World, id: string, x: number, from: number, until: number, label = true) {
  const g = el("g", { class: "hash" }, world.layers.objects);
  const start = x + chipEdge("verifier") + 6;
  const end = x + chipEdge("challenge") + 12;
  const bend = end + 26;
  const radius = (until - from) / 2;
  const d = `M${start} ${from} L${bend} ${from} A${radius} ${radius} 0 0 1 ${bend} ${until} L${end} ${until}`;
  el("path", { class: "jobs-arrow", d, "marker-end": world.url("arrow-muted") }, g);
  if (label) text(g, "SHA-256", { class: "hash-label", x: bend + radius + 22, y: (from + until) / 2 + 9 });
  return world.add(id, g);
}

function pkceBrace(world: World, id: string, x: number, from: number, until: number, owner?: string) {
  const g = el("g", { class: "pkce-brace" }, world.layers.objects);
  const edge = x - chipEdge("challenge") - 14;
  const top = from - 24;
  const bottom = until + 24;
  const middle = (top + bottom) / 2 + 8;
  el("path", { d: `M${edge + 12} ${top} L${edge} ${top} L${edge} ${bottom} L${edge + 12} ${bottom}` }, g);
  if (owner) text(g, owner, { x: edge - 12, y: middle - 16, "text-anchor": "end" });
  const label = { right: edge - 4, y: owner ? middle + 20 : middle, width: monoWidth("PKCE", 24) + 14 };
  el("rect", { class: "pkce-pill", x: label.right - label.width, y: label.y - 24, width: label.width, height: 34, rx: 17 }, g);
  text(g, "PKCE", { x: label.right - label.width / 2, y: label.y, "text-anchor": "middle" });
  return world.add(id, g);
}

const OWN_FLOW = { y: 740, attacker: ATTACKER.x + 85, visitstats: VISITSTATS_SHORT.left - 16 };

async function ownFlow(world: World, instant: boolean) {
  const d = `M${OWN_FLOW.attacker} ${OWN_FLOW.y} L${OWN_FLOW.visitstats} ${OWN_FLOW.y}`;
  const marker = world.url("arrow-front");
  const path = el("path", { class: "attack-path own-flow", d, "marker-start": marker, "marker-end": marker }, world.layers.lanes);
  world.add("own-flow", path as unknown as SVGGElement);
  await appear(path as unknown as SVGGElement, instant);
}

async function travel(node: SVGGElement, from: number, until: number, end: Point, instant: boolean) {
  if (!instant) {
    await to(node, { x: from, y: OWN_FLOW.y, duration: 0.4 }, false);
    await to(node, { x: until, duration: 0.9, ease: "power1.inOut" }, false);
  }
  await to(node, { ...end, duration: 0.4 }, instant);
}

function pairLink(world: World, id: string, from = VS.x, until = ISSUED.x, y = ISSUED.y, side = 1) {
  const top = y + side * 32;
  const bottom = top + side * 16;
  const d = `M${from} ${top} L${from} ${bottom} L${until} ${bottom} L${until} ${top}`;
  const path = el("path", { class: "pair-link", d }, world.layers.objects);
  return world.add(id, path as unknown as SVGGElement);
}

function value(world: World, id: string, content: string, y: number) {
  const node = text(world.layers.objects, content, { class: "random-value", x: KEPT.x, y: y + 50, "text-anchor": "middle" });
  return world.add(id, node as unknown as SVGGElement);
}

function verdict(world: World, id: string, ok: boolean, at: Point) {
  const g = el("g", { class: ok ? "verdict ok" : "verdict no" }, world.layers.overlay);
  gsap.set(g, at);
  if (ok) text(g, "✓", { class: "jobs-check", x: 0, y: 16, "text-anchor": "middle" });
  else el("path", { d: "M-20 -20 L20 20 M20 -20 L-20 20" }, g);
  return world.add(id, g);
}

function face(world: World, who: string, mood: "happy" | "sad") {
  const g = el("g", { class: "face" }, world.get(who));
  el("path", { d: mood === "happy" ? "M-9 -32 Q0 -19 9 -32" : "M-9 -27 Q0 -40 9 -27" }, g);
  return world.add(`${who}-face`, g);
}

async function pop(node: SVGGElement, instant: boolean) {
  gsap.set(node, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });
  await to(node, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, instant);
}

function settle(instant: boolean) {
  return instant ? Promise.resolve() : new Promise<void>((resolve) => gsap.delayedCall(0.5, resolve));
}

function fadeAway(world: World, ids: string[], instant: boolean) {
  return to(ids.filter((id) => world.has(id)).map((id) => world.get(id)), { opacity: 0, duration: 0.4 }, instant);
}

async function redeem(code: SVGGElement, verifier: SVGGElement, instant: boolean, proofX = VS.x) {
  const lane = { x: 560, y: BACK_Y };
  await Promise.all([
    to(code, { x: lane.x, y: lane.y - STACK / 2, duration: 0.5 }, instant),
    to(verifier, { x: lane.x, y: lane.y + STACK / 2, duration: 0.5 }, instant),
  ]);
  await to([code, verifier], { x: 1340, duration: 1.2, ease: "power1.inOut" }, instant);
  await Promise.all([
    to(code, { ...REDEEMED, duration: 0.5 }, instant),
    to(verifier, { x: proofX, y: VS.verifier, duration: 0.5 }, instant),
  ]);
}

const BUBBLE = { height: 96, font: 46 };

function bubble(world: World, id: string, at: Point, speaker: Point) {
  const g = el("g", { class: "speech" }, world.layers.overlay);
  gsap.set(g, { ...at, opacity: 0 });
  const length = Math.hypot(speaker.x - at.x, speaker.y - at.y);
  g.dataset.ux = String((speaker.x - at.x) / length);
  g.dataset.uy = String((speaker.y - at.y) / length);
  el("path", {}, g);
  el("rect", { y: -BUBBLE.height / 2, height: BUBBLE.height, rx: BUBBLE.height / 2 }, g);
  text(g, "", { x: 0, y: BUBBLE.font * 0.36, "text-anchor": "middle" });
  return world.add(id, g);
}

function write(g: SVGGElement, words: string) {
  const width = words.length * BUBBLE.font * 0.56 + 80;
  g.querySelector("text")!.textContent = words;
  const box = g.querySelector("rect")!;
  box.setAttribute("x", String(-width / 2));
  box.setAttribute("width", String(width));
  const [ux, uy] = [Number(g.dataset.ux), Number(g.dataset.uy)];
  const edge = Math.min(Math.abs(width / 2 / ux), Math.abs(BUBBLE.height / 2 / uy)) - 10;
  const side = { x: -uy * 20, y: ux * 20 };
  const tip = { x: ux * (edge + 56), y: uy * (edge + 56) };
  g.querySelector("path")!.setAttribute("d", `M${ux * edge + side.x} ${uy * edge + side.y} L${tip.x} ${tip.y} L${ux * edge - side.x} ${uy * edge - side.y} Z`);
}

async function say(world: World, id: string, words: string, instant: boolean) {
  const g = world.get(id);
  if (instant || Number(gsap.getProperty(g, "opacity")) === 0) {
    write(g, words);
    return pop(g, instant);
  }
  await to(g, { opacity: 0, duration: 0.15 }, false);
  write(g, words);
  await to(g, { opacity: 1, duration: 0.2 }, false);
}

async function appear(node: SVGGElement, instant: boolean) {
  gsap.set(node, { opacity: 0 });
  await to(node, { opacity: 1, duration: 0.4 }, instant);
}

async function stage(ctx: CoreCtx, instant: boolean) {
  const { world } = ctx;
  await world.look(SHORT_VIEW, true);
  bobActor(world);
  ctx.browser = browserActor(world);
  botifyActor(world, { frame: BOTIFY_WIDE });
  provider(world, "visitstats", {
    label: "VisitStats",
    frame: VISITSTATS_SHORT,
    roles: [{ text: "authorization server", x: (VISITSTATS_SHORT.left + VISITSTATS_SHORT.right) / 2, y: VISITSTATS_SHORT.bottom - 20, kind: "as" }],
    endpoints: [],
    docks: [],
  });
  for (const id of ["frontIn", "frontOut"]) await revealLane(world, id, LANES[id], true);
  await revealLane(world, "back", BACK_LANE, true);
  person(world, "attacker", { label: "Attacker", ...ATTACKER }).classList.add("attacker");
  await fadeIn([world.layers.actors, world.layers.lanes], instant);
}

async function deliverForged(world: World, instant: boolean) {
  await fadeAway(world, ["attacker-says", "bob-says"], instant);
  const forged = world.get("forged");
  if (instant) gsap.set(forged, AT_BOTIFY);
  else {
    await to(forged, { x: BROWSER_LEFT.x + 60, y: 400, duration: 0.9, ease: "power1.inOut" }, false);
    await to(forged, { ...BROWSER_LEFT, duration: 0.3 }, false);
    await along(forged, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
  }
  return drop(world, "forged-code", forged);
}

function bubbles(world: World) {
  bubble(world, "attacker-says", { x: 720, y: 470 }, { x: ATTACKER.x - 10, y: ATTACKER.y - 40 });
  bubble(world, "bob-says", { x: 1720, y: 110 }, { x: BOB_AT.x + 20, y: BOB_AT.y - 40 });
}

const bubbleBeats: Beat<CoreCtx>[] = [
  {
    id: "hey-bob",
    async run({ world }, instant) {
      bubbles(world);
      await say(world, "attacker-says", "Hey Bob!", instant);
    },
  },
  { id: "yeah", run: ({ world }, instant) => say(world, "bob-says", "Yeah?", instant) },
  { id: "click-that", run: ({ world }, instant) => say(world, "attacker-says", "Click that", instant) },
  { id: "ok", run: ({ world }, instant) => say(world, "bob-says", "Ok", instant) },
];

const ACCOUNTS_LEFT = KEPT.x + 40 - chipEdge("attacker's account");
const TOKEN_LEFT = ACCOUNTS_LEFT - 48;
const STOLEN_TOKEN = { x: TOKEN_LEFT + chipEdge("access token"), y: KEPT.verifier };
const SECRET_AT = VS.x - 20;

function tree(world: World, id: string) {
  const trunk = TOKEN_LEFT + 24;
  const tip = ACCOUNTS_LEFT - 8;
  const [first, second] = [KEPT.verifier + STACK, KEPT.verifier + STACK * 2];
  const d = `M${trunk} ${KEPT.verifier + 24} V${second} H${tip} M${trunk} ${first} H${tip}`;
  const path = el("path", { class: "pair-link", d }, world.layers.objects);
  return world.add(id, path as unknown as SVGGElement);
}

export const attackBeats: Beat<CoreCtx>[] = [
  { id: "stage", run: (ctx, instant) => stage(ctx, instant) },
  {
    id: "attacker-code",
    async run({ world }, instant) {
      await ownFlow(world, instant);
      await appear(chip(world, "attacker-issued", "code", ISSUED.x, ISSUED.y, "danger"), instant);
      await settle(instant);
      const forged = carrier(world, "forged", [{ id: "forged-code", label: "code", cls: "danger" }], ISSUED);
      await travel(forged, OWN_FLOW.visitstats - 40, OWN_FLOW.attacker + 40, FORGED_AT, instant);
      await fadeAway(world, ["own-flow"], instant);
    },
  },
  ...bubbleBeats,
  {
    id: "forged-callback",
    async run({ world }, instant) {
      const code = await deliverForged(world, instant);
      await to(code, { ...RETURNED_CODE, duration: 0.6 }, instant);
      await appear(chip(world, "sent-secret", "client secret", KEPT.x, KEPT.verifier, "client"), instant);
    },
  },
  {
    id: "redeem",
    async run({ world }, instant) {
      await redeem(world.get("forged-code"), world.get("sent-secret"), instant, SECRET_AT);
      await pop(verdict(world, "forged-code-ok", true, CODE_OK), instant);
      await pop(verdict(world, "secret-ok", true, { x: SECRET_AT + chipEdge("client secret") + 36, y: VS.verifier }), instant);
      await settle(instant);
      await appear(chip(world, "stolen-token", "access token", VS.x, VS.challenge, "danger"), instant);
    },
  },
  {
    id: "connected",
    async run(ctx, instant) {
      const { world } = ctx;
      const token = world.get("stolen-token");
      if (instant) gsap.set(token, STOLEN_TOKEN);
      else {
        await to(token, { x: 1340, y: BACK_Y - STACK / 2, duration: 0.5 }, false);
        await to(token, { x: 560, duration: 1.2, ease: "power1.inOut" }, false);
        await to(token, { ...STOLEN_TOKEN, duration: 0.5 }, false);
      }
      const page = ctx.browser!.page;
      botifyPage(page, "connected");
      await appear(page, instant);
      await appear(tree(world, "token-tree"), instant);
      await appear(chip(world, "bobs-botify", "Bob's Botify account", ACCOUNTS_LEFT + chipEdge("Bob's Botify account"), KEPT.verifier + STACK, "user"), instant);
      await appear(chip(world, "whose-token", "Attacker's VisitStats account", ACCOUNTS_LEFT + chipEdge("Attacker's VisitStats account"), KEPT.verifier + STACK * 2, "danger"), instant);
      await settle(instant);
      const smile = face(world, "attacker", "happy");
      await appear(smile, instant);
    },
  },
];

export const pkceBeats: Beat<CoreCtx>[] = [
  { id: "stage", run: (ctx, instant) => stage(ctx, instant) },
  {
    id: "verifier",
    async run({ world }, instant) {
      const verifier = chip(world, "verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      const random = value(world, "verifier-value", "dBjftJeZ4CVP", KEPT.verifier);
      gsap.set([verifier, random], { opacity: 0 });
      await to(verifier, { opacity: 1, duration: 0.5 }, instant);
      await to(random, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "challenge",
    async run({ world }, instant) {
      const arrow = hashArrow(world, "botify-hash", KEPT.x, KEPT.verifier, KEPT.challenge);
      const challenge = chip(world, "challenge", "challenge", KEPT.x, KEPT.challenge, "challenge");
      const brace = pkceBrace(world, "botify-pkce", KEPT.x, KEPT.verifier, KEPT.challenge, "Bob's");
      gsap.set([arrow, challenge, brace], { opacity: 0 });
      await to([arrow, challenge], { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
      await settle(instant);
      await to(brace, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "to-authorize",
    async run({ world }, instant) {
      const out = carrier(world, "out", [{ id: "out-challenge", label: "challenge", cls: "challenge" }], { x: KEPT.x, y: KEPT.challenge });
      await to(out, { ...AT_BOTIFY, duration: 0.6, ease: "power1.inOut" }, instant);
      await settle(instant);
      if (instant) gsap.set(out, AT_VISITSTATS);
      else {
        await along(out, pathOf(world, "frontIn"), true, BROWSER_LEFT, false, 0.9);
        await to(out, { ...BROWSER_RIGHT, duration: 0.5, ease: "none" }, false);
        await along(out, pathOf(world, "frontOut"), false, AT_VISITSTATS, false, 0.9);
      }
      const kept = drop(world, "out-challenge", out);
      await to(kept, { x: VS.x, y: VS.challenge, duration: 0.6 }, instant);
    },
  },
  {
    id: "callback",
    async run({ world }, instant) {
      const back = world.get("out");
      const issued = chip(world, "issued-code", "code", ISSUED.x, ISSUED.y, "leak");
      await appear(issued, instant);
      await appear(pairLink(world, "issued-link"), instant);
      await settle(instant);
      const code = chip(world, "code", "code", 0, 0, "leak");
      back.append(code);
      gsap.set(code, { x: ISSUED.x - AT_VISITSTATS.x, y: ISSUED.y - AT_VISITSTATS.y });
      await to(code, { x: 0, y: 0, duration: 0.6 }, instant);
      await settle(instant);
      const copy = carrier(world, "snatched-code", [{ id: "snatched-code-chip", label: "code", cls: "leak" }], BROWSER_MIDDLE);
      if (instant) {
        gsap.set(back, AT_BOTIFY);
        gsap.set(copy, SNATCHED);
      } else {
        gsap.set(copy, { opacity: 0 });
        await along(back, pathOf(world, "frontOut"), true, BROWSER_RIGHT, false, 0.9);
        await to(back, { ...BROWSER_MIDDLE, duration: 0.3, ease: "none" }, false);
        gsap.set(copy, { opacity: 1 });
        await to(copy, { ...SNATCHED, duration: 0.9, ease: "power2.inOut" }, false);
        await settle(false);
        await to(back, { ...BROWSER_LEFT, duration: 0.3, ease: "none" }, false);
        await along(back, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
      }
      const kept = drop(world, "code", back);
      await to(kept, { ...RETURNED_CODE, duration: 0.6 }, instant);
      await appear(pairLink(world, "botify-link", KEPT.x, RETURNED_CODE.x, RETURNED_CODE.y, -1), instant);
    },
  },
  {
    id: "token",
    async run({ world }, instant) {
      const verifier = chip(world, "sent-verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      await fadeAway(world, ["botify-link"], instant);
      await redeem(world.get("code"), verifier, instant);
      await pop(verdict(world, "code-ok", true, CODE_OK), instant);
      await settle(instant);
      const arrow = hashArrow(world, "vs-hash", VS.x, VS.verifier, VS.challenge, false);
      const brace = pkceBrace(world, "vs-pkce", VS.x, VS.verifier, VS.challenge);
      gsap.set([arrow, brace], { opacity: 0 });
      await to(arrow, { opacity: 1, duration: 0.4 }, instant);
      await pop(verdict(world, "challenge-ok", true, CHALLENGE_OK), instant);
      await to(brace, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "stolen-code",
    async run({ world }, instant) {
      await fadeAway(world, ["out", "code", "issued-code", "out-challenge", "sent-verifier", "vs-hash", "vs-pkce", "challenge-ok", "code-ok", "issued-link"], instant);
      const stolen = world.get("snatched-code");
      const y = ATTACKER.y + 60;
      const path = el("path", { class: "attack-path", d: `M${ATTACKER.x + 90} ${y} L${VISITSTATS_SHORT.left - 50} ${y}`, "marker-end": world.url("arrow-blocked") }, world.layers.lanes);
      world.add("steal-path", path as unknown as SVGGElement);
      gsap.set(path, { opacity: 0 });
      await to(path, { opacity: 1, duration: 0.4 }, instant);
      await to(stolen, { x: VISITSTATS_SHORT.left - 140, y, duration: 1.1, ease: "power1.inOut" }, instant);
      const missing = chip(world, "missing-verifier", "verifier", VISITSTATS_SHORT.left - 140, y + STACK, "secret missing");
      const cross = el("path", { class: "missing-cross", d: "M-40 -20 L40 20 M40 -20 L-40 20" }, missing);
      gsap.set(cross, { scale: 0, transformOrigin: "50% 50%" });
      if (instant) gsap.set(cross, { scale: 1 });
      else {
        gsap.set(missing, { opacity: 0 });
        await to(missing, { opacity: 1, duration: 0.25, repeat: 4, yoyo: true }, false);
        await to(cross, { scale: 1, duration: 0.4, ease: "back.out(2)" }, false);
      }
      await pop(verdict(world, "steal-no", false, { x: VISITSTATS_SHORT.left - 4, y }), instant);
      await appear(chip(world, "steal-pill", "no verifier: invalid_grant", 1240, y + STACK + 66, "danger"), instant);
    },
  },
  {
    id: "attacker-flow",
    async run({ world }, instant) {
      await fadeAway(world, ["snatched-code", "steal-path", "missing-verifier", "steal-no", "steal-pill"], instant);
      await appear(chip(world, "attacker-challenge", "challenge", FORGED_AT.x, FORGED_AT.y, "danger"), instant);
    },
  },
  {
    id: "attacker-code",
    async run({ world }, instant) {
      await ownFlow(world, instant);
      await travel(world.get("attacker-challenge"), OWN_FLOW.attacker + 60, OWN_FLOW.visitstats - 60, { x: VS.x, y: VS.challenge }, instant);
      await settle(instant);
      await appear(chip(world, "attacker-issued", "code", ISSUED.x, ISSUED.y, "danger"), instant);
      await appear(pairLink(world, "attacker-link"), instant);
      await settle(instant);
      const forged = carrier(world, "forged", [{ id: "forged-code", label: "code", cls: "danger" }], ISSUED);
      await travel(forged, OWN_FLOW.visitstats - 40, OWN_FLOW.attacker + 40, FORGED_AT, instant);
      await fadeAway(world, ["own-flow"], instant);
      bubbles(world);
      await say(world, "attacker-says", "Me again", instant);
      await settle(instant);
      await say(world, "bob-says", "Ok, I click", instant);
    },
  },
  {
    id: "forged-callback",
    async run({ world }, instant) {
      const code = await deliverForged(world, instant);
      const verifier = chip(world, "forged-verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      await redeem(code, verifier, instant);
      await pop(verdict(world, "forged-code-ok", true, CODE_OK), instant);
      await settle(instant);
      const arrow = hashArrow(world, "forged-hash", VS.x, VS.verifier, VS.challenge, false);
      await appear(arrow, instant);
      await pop(verdict(world, "forged-no", false, CHALLENGE_OK), instant);
      await appear(chip(world, "forged-pill", "wrong verifier: invalid_grant", 1190, 790, "danger"), instant);
      await settle(instant);
      const faces = [face(world, "attacker", "sad"), face(world, "bob", "happy")];
      gsap.set(faces, { opacity: 0 });
      await to(faces, { opacity: 1, duration: 0.5 }, instant);
    },
  },
];
