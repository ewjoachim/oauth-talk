import { gsap } from "gsap";
import type { Beat } from "./beat";
import { monoWidth, pathOf, provider, roleShape, type Browser } from "./objects";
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
      const asSide = [miniPassword(jobs, 1600, 770), el("path", { class: "jobs-arrow", d: "M1690 770 L1740 770", "marker-end": world.url("arrow-muted") }, jobs), miniToken(jobs, 1800, 770)];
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
    { id: "trait-visible", label: "Bob is there" },
  ],
  [{ id: "trait-html", label: "302 & HTML" }],
];

const BACK_TRAITS: Trait[][] = [
  [
    { id: "trait-sealed", label: "leak-proof" },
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

const CHANNELS_VIEW = { ...FULL, y: 596 };

const FIREWALL_X = 1200;
const FIREWALL_PATH = `M2200 500 L${FIREWALL_X + 30} 500 Q${FIREWALL_X} 500 ${FIREWALL_X} 530 L${FIREWALL_X} 1300`;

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
      const firewall = el("g", { class: "firewall" }, world.layers.lanes);
      world.add("firewall", firewall);
      el("path", { class: "firewall-inside", d: `${FIREWALL_PATH} L-400 1300 L-400 -200 L2200 -200 Z` }, firewall);
      el("path", { class: "firewall-line", d: FIREWALL_PATH }, firewall);
      text(firewall, "NAT / firewall", { x: FIREWALL_X - 16, y: 1160, "text-anchor": "end" });
      gsap.set(firewall, { opacity: 0 });
      await to(firewall, { opacity: 1, duration: 0.6 }, instant);
      const g = el("g", { class: "one-way" }, world.layers.objects);
      world.add("one-way", g);
      el("path", { class: "one-way-path", d: `M1436 720 L${FIREWALL_X + 48} 720`, "marker-end": world.url("arrow-blocked") }, g);
      const cross = el("g", { class: "one-way-cross", transform: `translate(${FIREWALL_X} 720)` }, g);
      el("path", { d: "M-34 -34 L34 34 M34 -34 L-34 34" }, cross);
      gsap.set(g, { opacity: 0 });
      gsap.set(cross, { scale: 0, transformOrigin: "50% 50%" });
      await to(g, { opacity: 1, duration: 0.5 }, instant);
      await to(cross, { scale: 1, duration: 0.4, ease: "back.out(2)" }, instant);
      const pill = chip(world, "cant-call", "VisitStats can't call Botify", FIREWALL_X, 636, "danger");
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
];

const DOORS_BOX = { left: 880, right: 1760, top: 300, divider: 840, bottom: 960 };
const DOOR = { width: 400, height: 96 };
const DOOR_Y = { authorization: 480, token: 700 };
const IN_LEFT = 1110;
const OUT_LEFT = 1480;

const DOOR_LANES: Record<string, LaneSpec> = {
  front: { channel: "front", d: `M-20 ${DOOR_Y.authorization} L${DOORS_BOX.left - DOOR.width / 2 - 4} ${DOOR_Y.authorization}`, arrow: "end", label: { lines: ["front channel"], x: 340, y: DOOR_Y.authorization + 46 } },
  back: { channel: "back", d: `M-20 ${DOOR_Y.token} L${DOORS_BOX.left - DOOR.width / 2 - 4} ${DOOR_Y.token}`, arrow: "end", label: { lines: ["back channel"], x: 340, y: DOOR_Y.token + 46 } },
};

function door(world: World, id: string, name: string, url: string, y: number) {
  const x = DOORS_BOX.left;
  const g = el("g", { class: "door" }, world.layers.objects);
  el("rect", { x: x - DOOR.width / 2, y: y - DOOR.height / 2, ...DOOR, rx: 24 }, g);
  text(g, name, { class: "door-name", x, y: y - 6, "text-anchor": "middle" });
  text(g, url, { class: "door-url", x, y: y + 26, "text-anchor": "middle" });
  return world.add(id, g);
}

function leftChip(world: World, id: string, label: string, left: number, y: number, cls: string) {
  return chip(world, id, label, left + (monoWidth(label, 22) + 36) / 2, y, cls);
}

function exchangeArrow(world: World, y: number) {
  return el("path", { class: "jobs-arrow", d: `M1370 ${y} L${OUT_LEFT - 30} ${y}`, "marker-end": world.url("arrow-muted") }, world.layers.objects);
}

function allowButton(world: World, left: number, y: number) {
  const g = el("g", { class: "mini-allow" }, world.layers.objects);
  el("circle", { class: "role-shape user", cx: left + 10, cy: y, r: 10 }, g);
  el("rect", { x: left + 35, y: y - 26, width: 130, height: 52, rx: 10 }, g);
  text(g, "Allow", { x: left + 100, y: y + 8, "text-anchor": "middle" });
  return g;
}

function clientChip(world: World, id: string, label: string, left: number, y: number) {
  const width = monoWidth(label, 22) + 66;
  const g = el("g", { class: "stage-chip client" }, world.layers.objects);
  gsap.set(g, { x: left + width / 2, y });
  el("rect", { x: -width / 2, y: -24, width, height: 48, rx: 24 }, g);
  roleShape(g, "client", -width / 2 + 28, 0);
  text(g, label, { x: -width / 2 + 48, y: 8 });
  return world.add(id, g);
}

async function revealDoor(world: World, lane: string, node: SVGGElement, trait: SVGGElement, instant: boolean) {
  gsap.set([node, trait], { opacity: 0 });
  await revealLane(world, lane, DOOR_LANES[lane], instant);
  await to(node, { opacity: 1, duration: 0.5 }, instant);
  await to(trait, { opacity: 1, duration: 0.4 }, instant);
}

function doorTrait(world: World, id: string, label: string, y: number, cls: string) {
  return chip(world, id, label, DOORS_BOX.left, y + DOOR.height / 2 + 38, cls);
}

export const endpointsBeats: Beat<CoreCtx>[] = [
  {
    id: "stage",
    async run({ world }, instant) {
      await world.look({ x: 960, y: 540, zoom: 1 }, true);
      const center = (DOORS_BOX.left + DOORS_BOX.right) / 2;
      provider(world, "visitstats", {
        label: "VisitStats",
        frame: DOORS_BOX,
        divider: DOORS_BOX.divider,
        roles: [
          { text: "authorization server", x: center, y: DOORS_BOX.divider - 20, kind: "as" },
          { text: "API · resource server", x: center, y: DOORS_BOX.bottom - 20, kind: "api" },
        ],
        endpoints: [],
        docks: [],
      });
      await fadeIn([world.layers.actors], instant);
    },
  },
  {
    id: "authorization-endpoint",
    async run({ world }, instant) {
      const y = DOOR_Y.authorization;
      await revealDoor(world, "front", door(world, "door-authorization", "authorization endpoint", "/authorize", y), doorTrait(world, "authorization-trait", "HTML page, then 302", y, "leak"), instant);
    },
  },
  {
    id: "consent-for-code",
    async run({ world }, instant) {
      const y = DOOR_Y.authorization;
      const parts = [allowButton(world, IN_LEFT, y), exchangeArrow(world, y), leftChip(world, "auth-code", "code", OUT_LEFT, y, "leak")];
      gsap.set(parts, { opacity: 0 });
      await to(parts, { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
    },
  },
  {
    id: "token-endpoint",
    async run({ world }, instant) {
      const y = DOOR_Y.token;
      await revealDoor(world, "back", door(world, "door-token", "token endpoint", "/token", y), doorTrait(world, "token-trait", "JSON API", y, "secret"), instant);
    },
  },
  {
    id: "code-for-tokens",
    async run({ world }, instant) {
      const y = DOOR_Y.token;
      const input = [leftChip(world, "token-code", "code", IN_LEFT, y - 30, "leak"), clientChip(world, "client-secret", "client secret", IN_LEFT, y + 30)];
      const tokens = [leftChip(world, "access", "access token", OUT_LEFT, y - 30, "access"), leftChip(world, "refresh", "refresh token", OUT_LEFT, y + 30, "refresh")];
      const parts = [input, exchangeArrow(world, y), tokens];
      gsap.set(parts.flat(), { opacity: 0 });
      await to(parts, { opacity: 1, duration: 0.5, stagger: 0.3 }, instant);
    },
  },
];

type RowItem = { kind: "label" | "chip" | "client" | "arrow"; text?: string; cls?: string; x: number; y: number };
type RowSpec = Record<string, RowItem>;

const GRANTS_BOX = { left: DOORS_BOX.left, right: DOORS_BOX.right, top: 240, bottom: 1040 };
const GRANT_DOOR_Y = 718;
const GRANT_ROW_Y = [458, 718, 948];
const ROW_BOX = { left: 1090, right: 1712 };

const grantLabel = (text: string, y = -70): RowItem => ({ kind: "label", text, x: IN_LEFT, y });
const secretInput = (y: number): RowItem => ({ kind: "client", text: "client secret", x: IN_LEFT, y });
const rowArrow = (y: number): RowItem => ({ kind: "arrow", x: 1370, y });
const accessOut = (y: number): RowItem => ({ kind: "chip", text: "access token", cls: "access", x: OUT_LEFT, y });
const refreshOut: RowItem = { kind: "chip", text: "refresh token", cls: "refresh", x: OUT_LEFT, y: 30 };

const GRANT_ROWS: RowSpec[] = [
  {
    label: grantLabel("authorization_code"),
    input: { kind: "chip", text: "code", cls: "leak", x: IN_LEFT, y: -30 },
    secret: secretInput(30),
    arrow: rowArrow(0),
    access: accessOut(-30),
    refresh: refreshOut,
  },
  {
    label: grantLabel("refresh_token"),
    input: { kind: "chip", text: "refresh token", cls: "refresh", x: IN_LEFT, y: -30 },
    secret: secretInput(30),
    arrow: rowArrow(0),
    access: accessOut(-30),
    refresh: refreshOut,
  },
  {
    label: grantLabel("client_credentials", -40),
    secret: secretInput(0),
    arrow: rowArrow(0),
    access: accessOut(0),
  },
];

const EXTENSIONS = ["jwt-bearer", "device_code", "token-exchange"];

function renderItem(parent: SVGGElement, world: World, item: RowItem) {
  const g = el("g", {}, parent);
  gsap.set(g, { x: item.x, y: item.y });
  const content = item.text ?? "";
  if (item.kind === "label") {
    const label = el("text", { class: "grant-label" }, g);
    el("tspan", { class: "grant-key" }, label).textContent = "grant_type=";
    el("tspan", { class: "grant-value" }, label).textContent = content;
  } else if (item.kind === "arrow") {
    el("path", { class: "jobs-arrow", d: `M0 0 L${OUT_LEFT - 30 - item.x} 0`, "marker-end": world.url("arrow-muted") }, g);
  } else {
    const client = item.kind === "client";
    const width = monoWidth(content, 22) + (client ? 66 : 36);
    g.setAttribute("class", `stage-chip ${client ? "client" : item.cls}`);
    el("rect", { x: 0, y: -24, width, height: 48, rx: 24 }, g);
    if (client) roleShape(g, "client", 28, 0);
    text(g, content, client ? { x: 48, y: 8 } : { x: width / 2, y: 8, "text-anchor": "middle" });
  }
  return g;
}

function rowBox(spec: RowSpec) {
  const top = spec.label.y - 44;
  const bottom = Math.max(...Object.values(spec).map((item) => item.y)) + 52;
  return { x: ROW_BOX.left, y: top, width: ROW_BOX.right - ROW_BOX.left, height: bottom - top };
}

function renderRow(world: World, spec: RowSpec, y: number) {
  const g = el("g", { class: "grant-row" }, world.layers.objects);
  gsap.set(g, { y });
  el("rect", { class: "grant-box", rx: 18, ...rowBox(spec) }, g);
  const nodes = Object.fromEntries(Object.entries(spec).map(([key, item]) => [key, renderItem(g, world, item)]));
  return { g, nodes };
}

async function duplicateRow(world: World, index: number, instant: boolean) {
  const into = GRANT_ROWS[index];
  if (instant) {
    renderRow(world, into, GRANT_ROW_Y[index]);
    return;
  }
  const g = el("g", { class: "grant-row" }, world.layers.objects);
  gsap.set(g, { y: GRANT_ROW_Y[index - 1] });
  const box = el("rect", { class: "grant-box", rx: 18, ...rowBox(GRANT_ROWS[index - 1]) }, g);
  await Promise.all([
    to(g, { y: GRANT_ROW_Y[index], duration: 0.8, ease: "power2.inOut" }, false),
    to(box, { attr: rowBox(into), duration: 0.8, ease: "power2.inOut" }, false),
  ]);
  const items = Object.values(into).map((item) => renderItem(g, world, item));
  gsap.set(items, { opacity: 0 });
  await to(items, { opacity: 1, duration: 0.4, stagger: 0.12 }, false);
}

export const grantsBeats: Beat<CoreCtx>[] = [
  {
    id: "token-endpoint",
    async run({ world }, instant) {
      await world.look({ x: 960, y: 540, zoom: 1 }, true);
      provider(world, "visitstats", {
        label: "VisitStats",
        frame: GRANTS_BOX,
        roles: [],
        endpoints: [],
        docks: [],
      });
      const y = GRANT_DOOR_Y;
      await revealLane(world, "back", { ...DOOR_LANES.back, d: `M-20 ${y} L${DOORS_BOX.left - DOOR.width / 2 - 4} ${y}`, label: { lines: ["back channel"], x: 340, y: y + 46 } }, true);
      door(world, "door-token", "token endpoint", "/token", y);
      renderRow(world, GRANT_ROWS[0], GRANT_ROW_Y[0]);
      await fadeIn([world.root], instant);
    },
  },
  { id: "refresh-token", run: ({ world }, instant) => duplicateRow(world, 1, instant) },
  { id: "client-credentials", run: ({ world }, instant) => duplicateRow(world, 2, instant) },
  {
    id: "extensions",
    async run({ world }, instant) {
      const g = el("g", { class: "grant-extensions" }, world.layers.objects);
      EXTENSIONS.forEach((name, i) => {
        const label = el("text", { class: "grant-label grant-ext", x: 120, y: 900 + i * 32 }, g);
        el("tspan", { class: "grant-key" }, label).textContent = "grant_type=";
        el("tspan", { class: "grant-urn" }, label).textContent = "urn:ietf:params:oauth:grant-type:";
        el("tspan", { class: "grant-value" }, label).textContent = name;
      });
      gsap.set(g, { opacity: 0 });
      await to(g, { opacity: 1, duration: 0.6 }, instant);
    },
  },
];
