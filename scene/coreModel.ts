import { gsap } from "gsap";
import type { Beat } from "./beat";
import { monoWidth, pathOf, type Browser } from "./objects";
import { FULL, bobActor, botifyActor, browserActor, revealLane, visitstatsActor, type LaneSpec } from "./layout";
import { along, el, fadeIn, text, to, type World } from "./world";

export type CoreCtx = { world: World; browser?: Browser };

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

const VISITSTATS_CLOSE = { x: 1334, y: 823, zoom: 1.3 };

export const rolesBeats: Beat<CoreCtx>[] = [
  {
    id: "resource-server",
    async run({ world }, instant) {
      await world.look(VISITSTATS_CLOSE, true);
      const visitstats = visitstatsActor(world);
      hidden([visitstats.querySelectorAll(".role-label")[0], visitstats.querySelector(".provider-divider")!]);
      await fadeIn(visitstats, instant);
    },
  },
  {
    id: "authorization-server",
    async run({ world }, instant) {
      const visitstats = world.get("visitstats");
      await to([visitstats.querySelectorAll(".role-label")[0], visitstats.querySelector(".provider-divider")!], { opacity: 1, duration: 0.8 }, instant);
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
  frontIn: { channel: "front", d: "M656 300 Q170 300 170 592", arrow: "both", label: { lines: ["front", "channel"], x: 360, y: 440 } },
  frontOut: { channel: "front", d: "M1264 300 Q1840 300 1840 596", arrow: "both", label: { lines: ["front", "channel"], x: 1560, y: 440 } },
  back: { channel: "back", d: "M484 800 L1436 800", arrow: "end", label: { lines: ["back channel"], x: 960, y: 846 } },
};

type Trait = { id: string; label: string };

const FRONT_TRAITS: Trait[][] = [
  [
    { id: "trait-leaks", label: "URLs leak" },
    { id: "trait-two-way", label: "either side dials" },
    { id: "trait-network", label: "works with VPN" },
  ],
  [
    { id: "trait-visible", label: "Bob is there" },
    { id: "trait-html", label: "302 & HTML" },
  ],
];

const BACK_TRAITS: Trait[][] = [
  [
    { id: "trait-sealed", label: "leak-proof" },
    { id: "trait-one-way", label: "Botify dials" },
    { id: "trait-json", label: "JSON APIs" },
  ],
];

const TRAIT_GAP = 24;
function traitPlaces(rows: Trait[][], ys: number[]) {
  return rows.flatMap((row, r) => {
    const widths = row.map((trait) => monoWidth(trait.label, 22) + 36);
    let left = 960 - (widths.reduce((sum, width) => sum + width, 0) + TRAIT_GAP * (widths.length - 1)) / 2;
    return widths.map((width) => {
      const x = left + width / 2;
      left += width + TRAIT_GAP;
      return { x, y: ys[r] };
    });
  });
}

async function showTraits(world: World, rows: Trait[][], ys: number[], cls: string, instant: boolean) {
  const places = traitPlaces(rows, ys);
  const chips = rows.flat().map((trait, i) => chip(world, trait.id, trait.label, places[i].x, places[i].y, cls));
  chips.forEach((c, i) => gsap.set(c, { opacity: 0, y: places[i].y - 30 }));
  await to(chips, { opacity: 1, y: (i: number) => places[i].y, duration: 0.5, stagger: 0.2 }, instant);
}

function hideTraits(world: World, rows: Trait[][], instant: boolean) {
  return to(rows.flat().map((trait) => world.get(trait.id)), { opacity: 0, duration: 0.4 }, instant);
}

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

const CHANNELS_VIEW = { ...FULL, y: 596 };

const IN_BROWSER = { x: 960, y: 270 };
const AT_ADDRESS_BAR = 150;
const AUTHORIZE_URL = [{ text: "visitstats.example", cls: "url-host" }, { text: "/authorize?…" }];
const CALLBACK_URL = [
  { text: "app.botify.example", cls: "url-host" },
  { text: "/cb?" },
  { text: "code=SplxlOBe…", cls: "url-code" },
];

async function bumpHost(world: World, browser: Browser) {
  const host = browser.url.querySelector(".url-host");
  if (!host?.textContent) return;
  host.setAttribute("fill-opacity", "0");
  const copy = text(world.layers.overlay, host.textContent, { class: "url url-host", x: browser.urlOrigin.x, y: browser.urlOrigin.y });
  gsap.set(copy, { transformOrigin: "50% 50%", scale: 1.8, rotation: -12 });
  await to(copy, { scale: 1, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" }, false);
  copy.remove();
  host.removeAttribute("fill-opacity");
}

export const channelsBeats: Beat<CoreCtx>[] = [
  {
    id: "stage",
    async run(ctx, instant) {
      const { world } = ctx;
      await world.look(CHANNELS_VIEW, true);
      bobActor(world);
      ctx.browser = browserActor(world);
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
    id: "front-traits",
    async run({ world }, instant) {
      await showTraits(world, FRONT_TRAITS, [480, 544], "leak", instant);
    },
  },
  {
    id: "back-channel",
    async run({ world }, instant) {
      await revealLane(world, "back", LANES.back, instant);
      await showTraits(world, BACK_TRAITS, [912], "secret", instant);
      const secret = el("g", { class: "envelope back" }, world.layers.objects);
      world.add("secret", secret);
      el("rect", { x: -30, y: -21, width: 60, height: 42, rx: 6 }, secret);
      el("path", { d: "M-30 -19 L0 4 L30 -19" }, secret);
      gsap.set(secret, { x: 560, y: 750, opacity: 0 });
      await to(secret, { opacity: 1, duration: 0.4 }, instant);
      await to(secret, { x: 1360, duration: 1.4, delay: 0.5, ease: "power1.inOut" }, instant);
    },
  },
  {
    id: "one-way",
    async run({ world }, instant) {
      await to(world.get("secret"), { opacity: 0, duration: 0.3 }, instant);
      const g = el("g", { class: "one-way" }, world.layers.objects);
      world.add("one-way", g);
      el("path", { class: "one-way-path", d: "M1436 720 L488 720", "marker-end": world.url("arrow-blocked") }, g);
      const cross = el("g", { class: "one-way-cross", transform: "translate(960 720)" }, g);
      el("path", { d: "M-34 -34 L34 34 M34 -34 L-34 34" }, cross);
      gsap.set(g, { opacity: 0 });
      gsap.set(cross, { scale: 0, transformOrigin: "50% 50%" });
      await to(g, { opacity: 1, duration: 0.5 }, instant);
      await to(cross, { scale: 1, duration: 0.4, ease: "back.out(2)" }, instant);
      const pill = chip(world, "cant-dial", "VisitStats can't dial", 960, 636, "danger");
      gsap.set(pill, { opacity: 0 });
      await to(pill, { opacity: 1, duration: 0.4 }, instant);
    },
  },
  {
    id: "bounce-in",
    async run({ world, browser }, instant) {
      browser?.setUrl(AUTHORIZE_URL);
      const envelope = el("g", { class: "envelope" }, world.layers.overlay);
      world.add("envelope", envelope);
      el("rect", { x: -40, y: -28, width: 80, height: 56, rx: 8 }, envelope);
      el("path", { d: "M-40 -26 L0 0 L40 -26" }, envelope);
      text(envelope, "302", { class: "envelope-tag", x: 0, y: 21, "text-anchor": "middle" });
      gsap.set(envelope, { x: 1840, y: 596, opacity: 0 });
      if (instant) {
        gsap.set(envelope, { ...IN_BROWSER, opacity: 1 });
        return;
      }
      await to(envelope, { opacity: 1, duration: 0.3 }, false);
      await along(envelope, pathOf(world, "frontOut"), true, { x: 1264, y: 300 }, false, 1.2);
      await to(envelope, { ...IN_BROWSER, duration: 0.6, ease: "power1.out" }, false);
    },
  },
  {
    id: "redirect",
    async run({ world, browser }, instant) {
      const envelope = world.get("envelope");
      if (instant) {
        browser?.setUrl(CALLBACK_URL);
        return;
      }
      await to(envelope, { y: AT_ADDRESS_BAR, duration: 0.35, ease: "power2.in" }, false);
      browser?.setUrl(CALLBACK_URL);
      await Promise.all([
        browser ? bumpHost(world, browser) : Promise.resolve(),
        to(envelope, { y: IN_BROWSER.y, duration: 0.5, ease: "back.out(2)" }, false),
      ]);
    },
  },
  {
    id: "bounce-out",
    async run({ world }, instant) {
      const envelope = world.get("envelope");
      if (instant) {
        gsap.set(envelope, { x: 170, y: 560 });
        return;
      }
      await to(envelope, { x: 656, y: 300, duration: 0.6, ease: "power1.in" }, false);
      await along(envelope, pathOf(world, "frontIn"), false, { x: 170, y: 560 }, false, 1.2);
    },
  },
  {
    id: "endpoints",
    async run({ world }, instant) {
      await Promise.all([
        to([world.get("one-way"), world.get("cant-dial"), world.get("envelope")], { opacity: 0, duration: 0.4 }, instant),
        hideTraits(world, [...FRONT_TRAITS, ...BACK_TRAITS], instant),
      ]);
      const authorize = endpoint(world, "ep-authorize", "/authorize", 1840, 652);
      const token = endpoint(world, "ep-token", "/token", 1540, 800);
      gsap.set([authorize, token], { opacity: 0 });
      await to(authorize, { opacity: 1, duration: 0.5 }, instant);
      await to(token, { opacity: 1, duration: 0.5 }, instant);
    },
  },
  {
    id: "grant-type",
    async run({ world }, instant) {
      const card = el("g", { class: "grant-card" }, world.layers.objects);
      world.add("grant-card", card);
      const lineHeight = 40;
      const height = (GRANT_TYPES.length + 1) * lineHeight + 40;
      el("rect", { x: 520, y: 440, width: 880, height, rx: 20 }, card);
      text(card, "POST /token", { class: "grant-first", x: 556, y: 490 });
      const lines = GRANT_TYPES.map((value, i) => {
        const row = el("text", { x: 556, y: 490 + (i + 1) * lineHeight }, card);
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
