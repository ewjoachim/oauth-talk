import { gsap } from "gsap";
import type { Beat } from "./beat";
import { chip, LANES, type CoreCtx } from "./coreModel";
import { SHORT_VIEW, VISITSTATS_SHORT, bobActor, botifyActor, browserActor, revealLane } from "./layout";
import { monoWidth, pathOf, person, provider } from "./objects";
import { along, el, fadeIn, text, to, type Point, type World } from "./world";

const AT_BOTIFY = { x: 170, y: 556 };
const BROWSER_LEFT = { x: 656, y: 300 };
const BROWSER_RIGHT = { x: 1264, y: 300 };
const AT_VISITSTATS = { x: 1840, y: 556 };
const STACK = 56;

const KEPT = { x: 130, state: 715, verifier: 815, challenge: 915 };
const COMPARED = 340;
const LIFT = 50;
const RETURNED_CODE = { x: 410, y: 935 };
const VS = { x: 1610, verifier: KEPT.verifier - LIFT, challenge: KEPT.challenge - LIFT };
const ISSUED = { x: 1820, y: 655 };
const REDEEMED = { x: ISSUED.x, y: 740 };
const ATTACKER = { x: 960, y: 640 };
const SNATCHED = { x: ATTACKER.x + 190, y: ATTACKER.y - 30 };
const SNATCHED_CODE = { x: SNATCHED.x, y: SNATCHED.y + STACK * 1.5 };
const BROWSER_MIDDLE = { x: 960, y: 300 };
const BACK_Y = 880;
const BACK_LANE = { ...LANES.back, d: `M484 ${BACK_Y} L1436 ${BACK_Y}`, label: { lines: ["back channel"], x: 960, y: BACK_Y + 46 } };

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

function hashArrow(world: World, id: string, x: number, from: number, until: number) {
  const g = el("g", { class: "hash" }, world.layers.objects);
  const start = x + chipEdge("verifier") + 6;
  const end = x + chipEdge("challenge") + 12;
  const bend = end + 26;
  const radius = (until - from) / 2;
  const d = `M${start} ${from} L${bend} ${from} A${radius} ${radius} 0 0 1 ${bend} ${until} L${end} ${until}`;
  el("path", { class: "jobs-arrow", d, "marker-end": world.url("arrow-muted") }, g);
  text(g, "SHA-256", { class: "hash-label", x: bend + radius + 22, y: (from + until) / 2 + 9 });
  return world.add(id, g);
}

function pkceBrace(world: World, id: string, x: number, from: number, until: number) {
  const g = el("g", { class: "pkce-brace" }, world.layers.objects);
  const edge = x - chipEdge("challenge") - 14;
  const top = from - 24;
  const bottom = until + 24;
  el("path", { d: `M${edge + 12} ${top} L${edge} ${top} L${edge} ${bottom} L${edge + 12} ${bottom}` }, g);
  text(g, "PKCE", { x: edge - 12, y: (top + bottom) / 2 + 8, "text-anchor": "end" });
  return world.add(id, g);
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

export const pkceBeats: Beat<CoreCtx>[] = [
  {
    id: "stage",
    async run({ world }, instant) {
      await world.look(SHORT_VIEW, true);
      bobActor(world);
      browserActor(world);
      botifyActor(world, { short: true });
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
    },
  },
  {
    id: "mint",
    async run({ world }, instant) {
      const state = chip(world, "state", "state", KEPT.x, KEPT.state, "leak");
      const verifier = chip(world, "verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      const values = [value(world, "state-value", "af0ifjsl", KEPT.state), value(world, "verifier-value", "dBjftJeZ4CVP", KEPT.verifier)];
      gsap.set([state, verifier, ...values], { opacity: 0 });
      await to([state, verifier], { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
      await to(values, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "challenge",
    async run({ world }, instant) {
      const arrow = hashArrow(world, "botify-hash", KEPT.x, KEPT.verifier, KEPT.challenge);
      const challenge = chip(world, "challenge", "challenge", KEPT.x, KEPT.challenge, "challenge");
      const brace = pkceBrace(world, "botify-pkce", KEPT.x, KEPT.verifier, KEPT.challenge);
      gsap.set([arrow, challenge, brace], { opacity: 0 });
      await to([arrow, challenge], { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
      await settle(instant);
      await to(brace, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "to-authorize",
    async run({ world }, instant) {
      const out = carrier(world, "out", [
        { id: "out-state", label: "state", cls: "leak" },
        { id: "out-challenge", label: "challenge", cls: "challenge" },
      ], AT_BOTIFY);
      gsap.set(out, { opacity: 0 });
      await to(out, { opacity: 1, duration: 0.3 }, instant);
      await settle(instant);
      const copy = carrier(world, "snatched", [
        { id: "snatched-state", label: "state", cls: "leak" },
        { id: "snatched-challenge", label: "challenge", cls: "challenge" },
      ], BROWSER_RIGHT);
      const leak = chip(world, "leak-pill", "URLs leak", ATTACKER.x, ATTACKER.y - 120, "leak");
      gsap.set([copy, leak], { opacity: 0 });
      if (instant) {
        gsap.set(out, AT_VISITSTATS);
        gsap.set(copy, { ...SNATCHED, opacity: 1 });
        gsap.set(leak, { opacity: 1 });
      } else {
        await along(out, pathOf(world, "frontIn"), true, BROWSER_LEFT, false, 0.9);
        await to(out, { ...BROWSER_RIGHT, duration: 0.5, ease: "none" }, false);
        gsap.set(copy, { opacity: 1 });
        await to(copy, { ...SNATCHED, duration: 0.9, ease: "power2.inOut" }, false);
        await to(leak, { opacity: 1, duration: 0.4 }, false);
        await settle(false);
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
      gsap.set(issued, { opacity: 0 });
      await to(issued, { opacity: 1, duration: 0.4 }, instant);
      await settle(instant);
      const code = chip(world, "code", "code", 0, 0, "leak");
      back.append(code);
      gsap.set(world.get("out-state"), { y: -STACK / 2 });
      gsap.set(code, { x: ISSUED.x - AT_VISITSTATS.x, y: ISSUED.y - AT_VISITSTATS.y });
      await to(code, { x: 0, y: STACK / 2, duration: 0.6 }, instant);
      await settle(instant);
      const copy = carrier(world, "snatched-code", [{ id: "snatched-code-chip", label: "code", cls: "leak" }], { x: BROWSER_MIDDLE.x, y: BROWSER_MIDDLE.y + STACK / 2 });
      if (instant) {
        gsap.set(back, AT_BOTIFY);
        gsap.set(copy, SNATCHED_CODE);
      } else {
        gsap.set(copy, { opacity: 0 });
        await along(back, pathOf(world, "frontOut"), true, BROWSER_RIGHT, false, 0.9);
        await to(back, { ...BROWSER_MIDDLE, duration: 0.3, ease: "none" }, false);
        gsap.set(copy, { opacity: 1 });
        await to(copy, { ...SNATCHED_CODE, duration: 0.9, ease: "power2.inOut" }, false);
        await settle(false);
        await to(back, { ...BROWSER_LEFT, duration: 0.3, ease: "none" }, false);
        await along(back, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
      }
      const state = drop(world, "out-state", back);
      const kept = drop(world, "code", back);
      await Promise.all([
        to(state, { x: COMPARED, y: KEPT.state, duration: 0.6 }, instant),
        to(kept, { ...RETURNED_CODE, duration: 0.6 }, instant),
      ]);
      await pop(verdict(world, "state-ok", true, { x: (KEPT.x + COMPARED) / 2 + 8, y: KEPT.state }), instant);
    },
  },
  {
    id: "token",
    async run({ world }, instant) {
      await to(["state", "state-value", "out-state", "state-ok"].map((id) => world.get(id)), { opacity: 0, duration: 0.6 }, instant);
      const pkce = ["verifier", "verifier-value", "botify-hash", "challenge", "botify-pkce"].map((id) => world.get(id));
      await to(pkce, { y: `-=${LIFT}`, duration: 0.8, ease: "power2.inOut" }, instant);
      const code = world.get("code");
      const verifier = chip(world, "sent-verifier", "verifier", KEPT.x, KEPT.verifier - LIFT, "secret");
      const lane = { x: 560, y: BACK_Y };
      await Promise.all([
        to(code, { x: lane.x, y: lane.y - STACK / 2, duration: 0.5 }, instant),
        to(verifier, { x: lane.x, y: lane.y + STACK / 2, duration: 0.5 }, instant),
      ]);
      await to([code, verifier], { x: 1340, duration: 1.2, ease: "power1.inOut" }, instant);
      await Promise.all([
        to(code, { ...REDEEMED, duration: 0.5 }, instant),
        to(verifier, { x: VS.x, y: VS.verifier, duration: 0.5 }, instant),
      ]);
      await pop(verdict(world, "code-ok", true, { x: ISSUED.x + 95, y: (ISSUED.y + REDEEMED.y) / 2 }), instant);
      await settle(instant);
      const arrow = hashArrow(world, "vs-hash", VS.x, VS.verifier, VS.challenge);
      const brace = pkceBrace(world, "vs-pkce", VS.x, VS.verifier, VS.challenge);
      gsap.set([arrow, brace], { opacity: 0 });
      await to(arrow, { opacity: 1, duration: 0.4 }, instant);
      await pop(verdict(world, "challenge-ok", true, { x: VS.x + 240, y: VS.challenge }), instant);
      await to(brace, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "forged-callback",
    async run({ world }, instant) {
      await fadeAway(world, ["out-state", "state-ok", "code", "sent-verifier", "vs-hash", "vs-pkce", "challenge-ok", "code-ok"], instant);
      const start = { x: ATTACKER.x - 150, y: ATTACKER.y - 30 };
      const path = el("path", { class: "attack-path", d: `M${start.x} ${start.y - 30} L${BROWSER_LEFT.x + 60} 400` }, world.layers.lanes);
      world.add("csrf-path", path as unknown as SVGGElement);
      gsap.set(path, { opacity: 0 });
      await to(path, { opacity: 1, duration: 0.5 }, instant);
      const forged = carrier(world, "forged", [
        { id: "forged-state", label: "state", cls: "danger" },
        { id: "forged-code", label: "code", cls: "danger" },
      ], start);
      gsap.set(world.get("forged-state"), { y: -STACK });
      gsap.set(world.get("forged-code"), { y: 0 });
      if (instant) gsap.set(forged, AT_BOTIFY);
      else {
        await pop(forged, false);
        await settle(false);
        await to(forged, { x: BROWSER_LEFT.x + 60, y: 400, duration: 0.9, ease: "power1.inOut" }, false);
        await to(forged, { ...BROWSER_LEFT, duration: 0.3 }, false);
        await along(forged, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
      }
      await pop(verdict(world, "csrf-no", false, { x: AT_BOTIFY.x + 90, y: AT_BOTIFY.y - STACK / 2 }), instant);
      const pill = chip(world, "csrf-pill", "no matching state", 460, 530, "danger");
      gsap.set(pill, { opacity: 0 });
      await to(pill, { opacity: 1, duration: 0.4 }, instant);
    },
  },
  {
    id: "stolen-code",
    async run({ world }, instant) {
      const stolen = world.get("snatched-code");
      const y = ATTACKER.y + 60;
      const path = el("path", { class: "attack-path", d: `M${ATTACKER.x + 90} ${y} L${VISITSTATS_SHORT.left - 50} ${y}`, "marker-end": world.url("arrow-blocked") }, world.layers.lanes);
      world.add("steal-path", path as unknown as SVGGElement);
      gsap.set(path, { opacity: 0 });
      world.get("snatched-code-chip").setAttribute("class", "stage-chip danger");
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
      const pill = chip(world, "steal-pill", "no verifier: invalid_grant", 1240, y + STACK + 66, "danger");
      gsap.set(pill, { opacity: 0 });
      await to(pill, { opacity: 1, duration: 0.4 }, instant);
      await settle(instant);
      const faces = [face(world, "attacker", "sad"), face(world, "bob", "happy")];
      gsap.set(faces, { opacity: 0 });
      await to(faces, { opacity: 1, duration: 0.5 }, instant);
    },
  },
];
