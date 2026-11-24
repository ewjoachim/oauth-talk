import { gsap } from "gsap";
import type { Beat } from "./beat";
import { chip, LANES, type CoreCtx } from "./coreModel";
import { SHORT_VIEW, VISITSTATS_SHORT, bobActor, botifyActor, browserActor, revealLane } from "./layout";
import { pathOf, person, provider } from "./objects";
import { along, el, fadeIn, text, to, type Point, type World } from "./world";

const AT_BOTIFY = { x: 170, y: 556 };
const BROWSER_LEFT = { x: 656, y: 300 };
const BROWSER_RIGHT = { x: 1264, y: 300 };
const AT_VISITSTATS = { x: 1840, y: 556 };
const STACK = 56;

const KEPT = { x: 130, state: 720, verifier: 815, challenge: 925 };
const COMPARED = 340;
const VS = { x: 1610, verifier: 815, challenge: 925, code: 1840 };
const MALLORY = { x: 960, y: 640 };
const SNATCHED = { x: MALLORY.x + 190, y: MALLORY.y - 30 };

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

function hashArrow(world: World, id: string, x: number, from: number, until: number) {
  const g = el("g", { class: "hash" }, world.layers.objects);
  el("path", { class: "jobs-arrow", d: `M${x} ${from} L${x} ${until}`, "marker-end": world.url("arrow-muted") }, g);
  text(g, "SHA-256", { class: "hash-label", x: x + 16, y: (from + until) / 2 + 7 });
  return world.add(id, g);
}

function verdict(world: World, id: string, ok: boolean, at: Point) {
  const g = el("g", { class: ok ? "verdict ok" : "verdict no" }, world.layers.overlay);
  gsap.set(g, at);
  if (ok) text(g, "✓", { class: "jobs-check", x: 0, y: 16, "text-anchor": "middle" });
  else el("path", { d: "M-20 -20 L20 20 M20 -20 L-20 20" }, g);
  return world.add(id, g);
}

async function pop(node: SVGGElement, instant: boolean) {
  gsap.set(node, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });
  await to(node, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, instant);
}

async function frontToVisitStats(world: World, node: SVGGElement, instant: boolean) {
  if (instant) return gsap.set(node, AT_VISITSTATS);
  await along(node, pathOf(world, "frontIn"), true, BROWSER_LEFT, false, 0.9);
  await to(node, { ...BROWSER_RIGHT, duration: 0.5, ease: "none" }, false);
  await along(node, pathOf(world, "frontOut"), false, AT_VISITSTATS, false, 0.9);
}

async function frontToBotify(world: World, node: SVGGElement, instant: boolean) {
  if (instant) return gsap.set(node, AT_BOTIFY);
  await along(node, pathOf(world, "frontOut"), true, BROWSER_RIGHT, false, 0.9);
  await to(node, { ...BROWSER_LEFT, duration: 0.5, ease: "none" }, false);
  await along(node, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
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
      for (const id of ["frontIn", "frontOut", "back"]) await revealLane(world, id, LANES[id], true);
      await fadeIn([world.layers.actors, world.layers.lanes], instant);
    },
  },
  {
    id: "mint",
    async run({ world }, instant) {
      const state = chip(world, "state", "state", KEPT.x, KEPT.state, "leak");
      const verifier = chip(world, "verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      const values = el("g", { class: "random-values" }, world.layers.objects);
      world.add("random-values", values);
      text(values, "af0ifjsl", { class: "random-value", x: KEPT.x, y: KEPT.state + 46, "text-anchor": "middle" });
      text(values, "dBjftJeZ4CVP…", { class: "random-value", x: KEPT.x, y: KEPT.verifier + 46, "text-anchor": "middle" });
      gsap.set([state, verifier, values], { opacity: 0 });
      await to([state, verifier], { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
      await to(values, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "challenge",
    async run({ world }, instant) {
      await to(world.get("random-values"), { opacity: 0, duration: 0.4 }, instant);
      const arrow = hashArrow(world, "botify-hash", KEPT.x, KEPT.verifier + 30, KEPT.challenge - 32);
      const challenge = chip(world, "challenge", "challenge", KEPT.x, KEPT.challenge, "challenge");
      gsap.set([arrow, challenge], { opacity: 0 });
      await to([arrow, challenge], { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
    },
  },
  {
    id: "to-authorize",
    async run({ world }, instant) {
      const out = carrier(world, "out", [
        { id: "out-state", label: "state", cls: "leak" },
        { id: "out-challenge", label: "challenge", cls: "challenge" },
      ], AT_BOTIFY);
      const mallory = person(world, "mallory", { label: "Mallory", role: "attacker", ...MALLORY });
      mallory.classList.add("mallory");
      gsap.set([out, mallory], { opacity: 0 });
      await to(mallory, { opacity: 1, duration: 0.4 }, instant);
      await to(out, { opacity: 1, duration: 0.3 }, instant);
      await settle(instant);
      const copy = carrier(world, "snatched", [
        { id: "snatched-state", label: "state", cls: "leak" },
        { id: "snatched-challenge", label: "challenge", cls: "challenge" },
      ], BROWSER_RIGHT);
      const leak = chip(world, "leak-pill", "URLs leak", MALLORY.x, MALLORY.y - 120, "leak");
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
      const code = chip(world, "code", "code", 0, 0, "leak");
      back.append(code);
      gsap.set(world.get("out-state"), { y: -STACK / 2 });
      gsap.set(code, { x: 0, y: STACK / 2, opacity: 0 });
      await to(code, { opacity: 1, duration: 0.4 }, instant);
      await settle(instant);
      await frontToBotify(world, back, instant);
      const state = drop(world, "out-state", back);
      const kept = drop(world, "code", back);
      await Promise.all([
        to(state, { x: COMPARED, y: KEPT.state, duration: 0.6 }, instant),
        to(kept, { x: COMPARED, y: KEPT.verifier, duration: 0.6 }, instant),
      ]);
      await pop(verdict(world, "state-ok", true, { x: (KEPT.x + COMPARED) / 2 + 8, y: KEPT.state }), instant);
    },
  },
  {
    id: "token",
    async run({ world }, instant) {
      const code = world.get("code");
      const verifier = chip(world, "sent-verifier", "verifier", KEPT.x, KEPT.verifier, "secret");
      const lane = { x: 560, y: 800 };
      await Promise.all([
        to(code, { x: lane.x, y: lane.y - STACK / 2, duration: 0.5 }, instant),
        to(verifier, { x: lane.x, y: lane.y + STACK / 2, duration: 0.5 }, instant),
      ]);
      await to([code, verifier], { x: 1340, duration: 1.2, ease: "power1.inOut" }, instant);
      await Promise.all([
        to(code, { x: VS.code, y: 720, duration: 0.5 }, instant),
        to(verifier, { x: VS.x, y: VS.verifier, duration: 0.5 }, instant),
      ]);
      const arrow = hashArrow(world, "vs-hash", VS.x, VS.verifier + 30, VS.challenge - 32);
      gsap.set(arrow, { opacity: 0 });
      await to(arrow, { opacity: 1, duration: 0.4 }, instant);
      await pop(verdict(world, "challenge-ok", true, { x: VS.x + 120, y: VS.challenge }), instant);
    },
  },
  {
    id: "forged-callback",
    async run({ world }, instant) {
      await fadeAway(world, ["out-state", "state-ok", "code", "sent-verifier", "vs-hash", "challenge-ok", "snatched", "leak-pill"], instant);
      const start = { x: MALLORY.x - 150, y: MALLORY.y - 30 };
      const path = el("path", { class: "attack-path", d: `M${start.x} ${start.y - 30} L${BROWSER_LEFT.x + 60} 400` }, world.layers.lanes);
      world.add("csrf-path", path as unknown as SVGGElement);
      gsap.set(path, { opacity: 0 });
      await to(path, { opacity: 1, duration: 0.5 }, instant);
      const forged = carrier(world, "forged", [{ id: "forged-code", label: "code", cls: "danger" }], start);
      if (instant) gsap.set(forged, AT_BOTIFY);
      else {
        await pop(forged, false);
        await settle(false);
        await to(forged, { x: BROWSER_LEFT.x + 60, y: 400, duration: 0.9, ease: "power1.inOut" }, false);
        await to(forged, { ...BROWSER_LEFT, duration: 0.3 }, false);
        await along(forged, pathOf(world, "frontIn"), false, AT_BOTIFY, false, 0.9);
      }
      await pop(verdict(world, "csrf-no", false, { x: AT_BOTIFY.x + 90, y: AT_BOTIFY.y }), instant);
      const pill = chip(world, "csrf-pill", "no matching state", 460, 530, "danger");
      gsap.set(pill, { opacity: 0 });
      await to(pill, { opacity: 1, duration: 0.4 }, instant);
    },
  },
  {
    id: "stolen-code",
    async run({ world }, instant) {
      await fadeAway(world, ["forged", "csrf-no", "csrf-pill", "csrf-path"], instant);
      const stolen = carrier(world, "stolen", [{ id: "stolen-code", label: "code", cls: "leak" }], { x: 300, y: 340 });
      const path = el("path", { class: "attack-path", d: `M${MALLORY.x + 90} ${MALLORY.y + 60} L${VISITSTATS_SHORT.left - 4} ${MALLORY.y + 60}`, "marker-end": world.url("arrow-blocked") }, world.layers.lanes);
      world.add("steal-path", path as unknown as SVGGElement);
      gsap.set(path, { opacity: 0 });
      await pop(stolen, instant);
      await settle(instant);
      await to(stolen, { ...SNATCHED, duration: 1, ease: "power2.inOut" }, instant);
      world.get("stolen-code").setAttribute("class", "stage-chip danger");
      await to(path, { opacity: 1, duration: 0.4 }, instant);
      await to(stolen, { x: VISITSTATS_SHORT.left - 90, y: MALLORY.y + 60, duration: 1.1, ease: "power1.inOut" }, instant);
      await pop(verdict(world, "steal-no", false, { x: VISITSTATS_SHORT.left - 4, y: MALLORY.y + 60 }), instant);
      const pill = chip(world, "steal-pill", "no verifier: invalid_grant", 1230, MALLORY.y - 30, "danger");
      gsap.set(pill, { opacity: 0 });
      await to(pill, { opacity: 1, duration: 0.4 }, instant);
    },
  },
];
