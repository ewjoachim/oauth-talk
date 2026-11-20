import { gsap } from "gsap";
import type { Beat } from "./beat";
import { monoWidth, pathOf } from "./objects";
import { FULL, bobActor, botifyActor, browserActor, revealLane, visitstatsActor, type LaneSpec } from "./layout";
import { along, el, fadeIn, text, to, type World } from "./world";

export type CoreCtx = { world: World };

function chip(world: World, id: string, label: string, x: number, y: number, cls: string) {
  const width = monoWidth(label, 22) + 36;
  const g = el("g", { class: `stage-chip ${cls}` }, world.layers.objects);
  gsap.set(g, { x, y });
  el("rect", { x: -width / 2, y: -24, width, height: 48, rx: 24 }, g);
  text(g, label, { x: 0, y: 8, "text-anchor": "middle" });
  return world.add(id, g);
}

function miniPassword(parent: SVGGElement, x: number, y: number) {
  const g = el("g", { class: "mini-password", transform: `translate(${x} ${y})` }, parent);
  el("rect", { x: -70, y: -22, width: 140, height: 44, rx: 10 }, g);
  text(g, "••••••", { x: 0, y: 9, "text-anchor": "middle" });
  return g;
}

function miniToken(parent: SVGGElement, x: number, y: number) {
  const g = el("g", { class: "mini-token", transform: `translate(${x} ${y})` }, parent);
  el("rect", { x: -48, y: -32, width: 96, height: 64, rx: 10 }, g);
  el("rect", { class: "stripe", x: -48, y: -20, width: 96, height: 14 }, g);
  return g;
}

function hidden(nodes: Element[]) {
  gsap.set(nodes, { opacity: 0 });
  return nodes;
}

export const rolesBeats: Beat<CoreCtx>[] = [
  {
    id: "user",
    async run({ world }, instant) {
      await world.look(FULL, true);
      await fadeIn(bobActor(world), instant);
    },
  },
  {
    id: "client",
    run: ({ world }, instant) => fadeIn(botifyActor(world), instant),
  },
  {
    id: "authorization-server",
    async run({ world }, instant) {
      const visitstats = visitstatsActor(world);
      hidden([visitstats.querySelectorAll(".role-label")[1], visitstats.querySelector(".provider-divider")!]);
      await fadeIn(visitstats, instant);
    },
  },
  {
    id: "resource-server",
    async run({ world }, instant) {
      const visitstats = world.get("visitstats");
      await to([visitstats.querySelectorAll(".role-label")[1], visitstats.querySelector(".provider-divider")!], { opacity: 1, duration: 0.8 }, instant);
    },
  },
  {
    id: "separate-jobs",
    async run({ world }, instant) {
      const jobs = el("g", { class: "jobs" }, world.layers.objects);
      world.add("jobs", jobs);
      const asSide = [miniPassword(jobs, 1600, 770), el("path", { class: "jobs-arrow", d: "M1690 770 L1740 770", "marker-end": world.url("arrow-api") }, jobs), miniToken(jobs, 1800, 770)];
      const apiSide = [miniToken(jobs, 1710, 1030), text(jobs, "✓", { class: "jobs-check", x: 1790, y: 1046 })];
      gsap.set([...asSide, ...apiSide], { opacity: 0 });
      await to(asSide, { opacity: 1, duration: 0.5, stagger: 0.25 }, instant);
      await to(apiSide, { opacity: 1, duration: 0.5, stagger: 0.25 }, instant);
    },
  },
];

const LANES: Record<string, LaneSpec> = {
  frontIn: { channel: "front", d: "M656 200 Q170 200 170 592", arrow: "both", label: { lines: ["front", "channel"], x: 70, y: 380 } },
  frontOut: { channel: "front", d: "M1264 200 Q1760 200 1760 690", arrow: "both", label: { lines: ["front", "channel"], x: 1560, y: 380 } },
  back: { channel: "back", d: "M484 800 L1656 800", arrow: "end", label: { lines: ["back channel"], x: 960, y: 846 } },
  api: { channel: "api", d: "M484 1030 L1656 1030", arrow: "end", label: { lines: ["API call"], x: 960, y: 1076 } },
};

const LEAKS = [
  { id: "leak-history", label: "history", x: 700 },
  { id: "leak-logs", label: "server logs", x: 880 },
  { id: "leak-referer", label: "Referer", x: 1060 },
  { id: "leak-extensions", label: "extensions", x: 1230 },
];

const GRANT_TYPES = [
  "authorization_code",
  "refresh_token",
  "client_credentials",
  "urn:ietf:params:oauth:grant-type:jwt-bearer",
  "urn:ietf:params:oauth:grant-type:device_code",
  "urn:ietf:params:oauth:grant-type:token-exchange",
];

function endpoint(world: World, id: string, label: string, x: number, y: number) {
  const pill = el("g", { class: "endpoint" }, world.get("visitstats"));
  el("rect", { x: x - 90, y: y - 24, width: 180, height: 48, rx: 24 }, pill);
  text(pill, label, { x, y: y + 8, "text-anchor": "middle" });
  return world.add(id, pill);
}

export const channelsBeats: Beat<CoreCtx>[] = [
  {
    id: "stage",
    async run({ world }, instant) {
      await world.look(FULL, true);
      bobActor(world);
      browserActor(world);
      botifyActor(world);
      visitstatsActor(world);
      await fadeIn([world.layers.actors], instant);
    },
  },
  {
    id: "front-channel",
    async run({ world }, instant) {
      await Promise.all([revealLane(world, "frontIn", LANES.frontIn, instant), revealLane(world, "frontOut", LANES.frontOut, instant)]);
    },
  },
  {
    id: "front-leaks",
    async run({ world }, instant) {
      const chips = LEAKS.map((leak) => chip(world, leak.id, leak.label, leak.x, 450, "leak"));
      gsap.set(chips, { opacity: 0, y: 420 });
      await to(chips, { opacity: 1, y: 450, duration: 0.5, stagger: 0.2 }, instant);
    },
  },
  {
    id: "back-channel",
    async run({ world }, instant) {
      await to(LEAKS.map((leak) => world.get(leak.id)), { opacity: 0, duration: 0.4 }, instant);
      await revealLane(world, "back", LANES.back, instant);
      const secret = chip(world, "secret", "client_secret", 0, 0, "secret");
      gsap.set(secret, { x: 600, y: 760, opacity: 0 });
      await to(secret, { opacity: 1, duration: 0.3 }, instant);
      await to(secret, { x: 1480, duration: 1.4, ease: "power1.inOut" }, instant);
    },
  },
  {
    id: "one-way",
    async run({ world }, instant) {
      await to(world.get("secret"), { opacity: 0, duration: 0.3 }, instant);
      const g = el("g", { class: "one-way" }, world.layers.objects);
      world.add("one-way", g);
      el("path", { class: "one-way-path", d: "M1430 720 L500 720", "marker-end": world.url("arrow-blocked") }, g);
      const cross = el("g", { class: "one-way-cross", transform: "translate(960 720)" }, g);
      el("path", { d: "M-34 -34 L34 34 M34 -34 L-34 34" }, cross);
      gsap.set(g, { opacity: 0 });
      gsap.set(cross, { scale: 0, transformOrigin: "50% 50%" });
      await to(g, { opacity: 1, duration: 0.5 }, instant);
      await to(cross, { scale: 1, duration: 0.4, ease: "back.out(2)" }, instant);
    },
  },
  {
    id: "bounce",
    async run({ world }, instant) {
      const envelope = el("g", { class: "envelope" }, world.layers.objects);
      world.add("envelope", envelope);
      el("rect", { x: -30, y: -21, width: 60, height: 42, rx: 6 }, envelope);
      el("path", { d: "M-30 -19 L0 4 L30 -19" }, envelope);
      gsap.set(envelope, { x: 1760, y: 690, opacity: 0 });
      if (instant) {
        gsap.set(envelope, { x: 170, y: 560, opacity: 1 });
        return;
      }
      await to(envelope, { opacity: 1, duration: 0.3 }, false);
      await along(envelope, pathOf(world, "frontOut"), true, { x: 1264, y: 200 }, false, 1.2);
      await to(envelope, { x: 656, duration: 0.8, ease: "power1.inOut" }, false);
      await along(envelope, pathOf(world, "frontIn"), false, { x: 170, y: 560 }, false, 1.2);
    },
  },
  {
    id: "endpoints",
    async run({ world }, instant) {
      await to([world.get("one-way"), world.get("envelope")], { opacity: 0, duration: 0.4 }, instant);
      const authorize = endpoint(world, "ep-authorize", "/authorize", 1760, 720);
      const token = endpoint(world, "ep-token", "/token", 1760, 800);
      const visits = endpoint(world, "ep-visits", "/v1/visits", 1760, 1030);
      gsap.set([authorize, token, visits], { opacity: 0 });
      await to(authorize, { opacity: 1, duration: 0.5 }, instant);
      await to(token, { opacity: 1, duration: 0.5 }, instant);
      await revealLane(world, "api", LANES.api, instant);
      await to(visits, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "grant-type",
    async run({ world }, instant) {
      const card = el("g", { class: "grant-card" }, world.layers.objects);
      world.add("grant-card", card);
      const lineHeight = 40;
      const height = (GRANT_TYPES.length + 1) * lineHeight + 40;
      el("rect", { x: 520, y: 400, width: 880, height, rx: 20 }, card);
      text(card, "POST /token", { class: "grant-first", x: 556, y: 450 });
      const lines = GRANT_TYPES.map((value, i) => {
        const row = el("text", { x: 556, y: 450 + (i + 1) * lineHeight }, card);
        el("tspan", { class: "grant-key" }, row).textContent = "grant_type=";
        el("tspan", { class: "grant-value" }, row).textContent = value;
        return row;
      });
      gsap.set(card, { opacity: 0 });
      gsap.set(lines, { opacity: 0 });
      await to(card, { opacity: 1, duration: 0.4 }, instant);
      await to(lines, { opacity: 1, duration: 0.3, stagger: 0.35 }, instant);
    },
  },
];
