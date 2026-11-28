import { gsap } from "gsap";
import type { Beat } from "./beat";
import { BROWSER, monoWidth, pathOf, provider, roleShape, type Browser } from "./objects";
import { botifyPage, consentPage, pressButton } from "./pages";
import { FULL, SHORT_VIEW, bobActor, botifyActor, browserActor, revealLane, visitstatsActor, type LaneSpec } from "./layout";
import { along, el, fadeIn, text, to, type World } from "./world";

export type CoreCtx = { world: World; browser?: Browser };

export function chip(world: World, id: string, label: string, x: number, y: number, cls: string) {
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

export const LANES: Record<string, LaneSpec> = {
  frontIn: { channel: "front", d: "M656 300 Q170 300 170 592", arrow: "end", label: { lines: ["front", "channel"], x: 360, y: 440 } },
  frontOut: { channel: "front", d: "M1264 300 Q1840 300 1840 596", arrow: "end", label: { lines: ["front", "channel"], x: 1560, y: 440 } },
  back: { channel: "back", d: "M484 800 L1436 800", arrow: "end", label: { lines: ["back channel"], x: 960, y: 846 } },
};

type Trait = { id: string; label: string };

const FRONT_TRAITS: Trait[][] = [
  [
    { id: "trait-visible", label: "Bob is there" },
    { id: "trait-html", label: "Server to browser: HTML & 302" },
  ],
  [{ id: "trait-leaks", label: "URLs leak" }],
];

const BACK_TRAITS: Trait[][] = [
  [
    { id: "trait-sealed", label: "leak-proof" },
    { id: "trait-json", label: "Server to server: JSON APIs" },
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


const FIREWALL_X = 1200;
const FIREWALL_PATH = `M2200 500 L${FIREWALL_X + 30} 500 Q${FIREWALL_X} 500 ${FIREWALL_X} 530 L${FIREWALL_X} 1300`;

const BROWSER_EDGE = { botify: { x: 656, y: 300 }, visitstats: { x: 1264, y: 300 } };
const AT_SERVER = { botify: { x: 170, y: 560 }, visitstats: { x: 1840, y: 560 } };
const INSIDE = { botify: { x: 330, y: 700 }, visitstats: { x: 1700, y: 700 } };
const CREDENTIALS = { x: 80, y: 770 };
const LAUNCH = { botify: { x: 560, y: 330 }, visitstats: { x: 1360, y: 330 } };
const LANE_TO = { botify: "frontIn", visitstats: "frontOut" } as const;
type Side = keyof typeof LANE_TO;
const AT_ADDRESS_BAR = { x: 960, y: 150 };
const BOTIFY_URL = [{ text: "app.botify.example", cls: "url-host" }, { text: "/integrations" }];
const AUTHORIZE_URL = [{ text: "visitstats.example", cls: "url-host" }, { text: "/authorize?…" }];
const CALLBACK_URL = [
  { text: "app.botify.example", cls: "url-host" },
  { text: "/cb?" },
  { text: "code=SplxlO…", cls: "url-code" },
];

function settle(instant: boolean) {
  return instant ? Promise.resolve() : new Promise<void>((resolve) => gsap.delayedCall(0.5, resolve));
}


function envelope(world: World, tag: string) {
  const g = el("g", { class: "envelope" }, world.layers.overlay);
  el("rect", { x: -40, y: -28, width: 80, height: 56, rx: 8 }, g);
  el("path", { d: "M-40 -26 L0 0 L40 -26" }, g);
  const label = text(g, tag, { class: "envelope-tag", x: 0, y: 21, "text-anchor": "middle" });
  return { g, label };
}

type Payload = { label: string; color: string }[];

const PAYLOAD = {
  client: { label: "client_id", color: "var(--c-client-id)" },
  redirect: { label: "redirect_uri", color: "var(--c-redirect)" },
  scope: { label: "scope", color: "var(--c-scope)" },
  code: { label: "code", color: "var(--c-code)" },
  secret: { label: "client secret", color: "var(--c-secret)" },
  access: { label: "access token", color: "var(--c-access)" },
  refresh: { label: "refresh token", color: "var(--c-refresh)" },
};
const AUTHORIZE_PAYLOAD = [PAYLOAD.client, PAYLOAD.redirect, PAYLOAD.scope];
const PAYLOAD_STEP = 54;
const PAYLOAD_DX = { botify: 0, visitstats: 0 };

function payloadChip(parent: SVGGElement, item: Payload[number], y: number) {
  const width = monoWidth(item.label, 22) + 36;
  const row = el("g", { class: "stage-chip", "data-item": item.label, transform: `translate(0 ${y})` }, parent);
  el("rect", { x: -width / 2, y: -22, width, height: 44, rx: 22, style: `stroke: ${item.color}` }, row);
  text(row, item.label, { x: 0, y: 8, "text-anchor": "middle", style: `fill: ${item.color}` });
  return row;
}

function payload(parent: SVGGElement, items: Payload, direction = 1, dx = 0) {
  const g = el("g", { class: "payload", transform: `translate(${dx} 0)` }, parent);
  items.forEach((item, i) => payloadChip(g, item, direction * (72 + i * PAYLOAD_STEP)));
  return g;
}

async function swapPayload(g: SVGGElement, label: SVGTextElement, response: string, items: Payload, instant: boolean, direction = 1, dx = 0) {
  const old = g.querySelector(".payload");
  await to([label, ...(old ? [old] : [])], { opacity: 0, duration: 0.15 }, instant);
  old?.remove();
  label.textContent = response;
  const next = payload(g, items, direction, dx);
  gsap.set(next, { opacity: 0 });
  await to([label, next], { opacity: 1, duration: 0.25 }, instant);
}

function launch(world: World, side: Side, tag: string, items: Payload, instant: boolean) {
  const { g } = envelope(world, tag);
  payload(g, items, 1, PAYLOAD_DX[side]);
  gsap.set(g, LAUNCH[side]);
  world.add("in-flight", g);
  return fadeIn(g, instant, { duration: 0.3 });
}

function payloadRow(g: SVGGElement, item: Payload[number]) {
  return g.querySelector<SVGGElement>(`[data-item="${item.label}"]`)!;
}

async function toServer(world: World, side: Side, instant: boolean, keep?: Payload[number]) {
  const g = world.get("in-flight");
  await along(g, pathOf(world, LANE_TO[side]), false, AT_SERVER[side], instant, 1.1);
  await to(g, { ...INSIDE[side], duration: 0.5, ease: "power1.out" }, instant);
  if (!keep) return;
  const row = payloadRow(g, keep);
  const rowY = Number(gsap.getProperty(row, "y"));
  const kept = keepAt(world, side, keep);
  row.remove();
  if (instant) return;
  gsap.set(kept, { x: INSIDE[side].x + PAYLOAD_DX[side], y: INSIDE[side].y + rowY });
  await to(kept, { ...KEPT_AT[side], duration: 0.7, ease: "power2.inOut" }, false);
}

async function answer(world: World, side: Side, tag: string, items: Payload, instant: boolean, returning?: Payload[number]) {
  const g = world.get("in-flight");
  if (returning) {
    const slot = { x: INSIDE[side].x + PAYLOAD_DX[side], y: INSIDE[side].y + 72 + items.indexOf(returning) * PAYLOAD_STEP };
    await to(world.get(`kept-${returning.label}`), { ...slot, duration: 0.7, ease: "power2.inOut" }, instant);
  }
  await swapPayload(g, g.querySelector(".envelope-tag") as SVGTextElement, tag, items, instant, 1, PAYLOAD_DX[side]);
  if (returning) world.remove(`kept-${returning.label}`);
}

async function toBrowser(world: World, side: Side, instant: boolean) {
  const g = world.get("in-flight");
  await to(g, { ...AT_SERVER[side], duration: 0.5, ease: "power1.in" }, instant);
  await along(g, pathOf(world, LANE_TO[side]), true, BROWSER_EDGE[side], instant, 1.1);
}

const BACK_ENVELOPE = { botify: { x: 640, y: 740 }, visitstats: { x: 1270, y: 740 } };
const KEPT_AT = { botify: { x: 330, y: 860 }, visitstats: { x: 1560, y: 780 } };

function credentials(world: World) {
  const g = el("g", { class: "kept" }, world.layers.objects);
  payloadChip(g, PAYLOAD.client, 0);
  payloadChip(g, PAYLOAD.secret, PAYLOAD_STEP);
  gsap.set(g, CREDENTIALS);
  return world.add("credentials", g);
}

function keepAt(world: World, side: Side, item: Payload[number]) {
  const g = el("g", { class: "kept" }, world.layers.objects);
  payloadChip(g, item, 0);
  gsap.set(g, KEPT_AT[side]);
  return world.add(`kept-${item.label}`, g);
}

function tokensAtBotify(world: World) {
  const g = el("g", { class: "kept" }, world.layers.objects);
  payloadChip(g, PAYLOAD.refresh, 0);
  payloadChip(g, PAYLOAD.access, PAYLOAD_STEP);
  gsap.set(g, { x: KEPT_AT.botify.x, y: KEPT_AT.botify.y - PAYLOAD_STEP / 2 });
  return world.add("kept-tokens", g);
}

function backEnvelope(world: World, tag: string) {
  const g = el("g", { class: "envelope back" }, world.layers.overlay);
  el("rect", { x: -40, y: -28, width: 80, height: 56, rx: 8 }, g);
  el("path", { d: "M-40 -26 L0 0 L40 -26" }, g);
  text(g, tag, { class: "envelope-tag", x: 0, y: 21, "text-anchor": "middle" });
  gsap.set(g, BACK_ENVELOPE.botify);
  return world.add("token-trip", g);
}

async function tokenReady(world: World, instant: boolean) {
  const g = backEnvelope(world, "POST");
  const kept = world.get("kept-code");
  const outgoing = payload(g, [PAYLOAD.code, PAYLOAD.client, PAYLOAD.secret], -1);
  const [code, ...added] = [...outgoing.children];
  const appearing = [...g.children].filter((child) => child !== outgoing).concat(added);
  if (instant) {
    kept.remove();
    return;
  }
  const frame = appearing.filter((node) => !added.includes(node));
  gsap.set([...frame, ...added, code], { opacity: 0 });
  const copies = [PAYLOAD.client, PAYLOAD.secret].map((item, i) => {
    const copy = el("g", { class: "kept" }, world.layers.objects);
    payloadChip(copy, item, 0);
    gsap.set(copy, { x: CREDENTIALS.x, y: CREDENTIALS.y + i * PAYLOAD_STEP });
    return copy;
  });
  await Promise.all([
    to(kept, { x: BACK_ENVELOPE.botify.x, y: BACK_ENVELOPE.botify.y - 72, duration: 0.8, ease: "power2.inOut" }, false),
    ...copies.map((copy, i) =>
      to(copy, { x: BACK_ENVELOPE.botify.x, y: BACK_ENVELOPE.botify.y - 72 - (i + 1) * PAYLOAD_STEP, duration: 0.8, ease: "power2.inOut" }, false),
    ),
  ]);
  gsap.set([code, ...added], { opacity: 1 });
  kept.remove();
  copies.forEach((copy) => copy.remove());
  await to(frame, { opacity: 1, duration: 0.4 }, false);
}

async function tokenRequest(world: World, instant: boolean) {
  const g = world.get("token-trip");
  await to(g, { ...BACK_ENVELOPE.visitstats, duration: 1.2, ease: "power1.inOut" }, instant);
  await swapPayload(g, g.querySelector(".envelope-tag") as SVGTextElement, "JSON", [PAYLOAD.access, PAYLOAD.refresh], instant, -1);
}

async function tokenResponse(world: World, instant: boolean) {
  const g = world.get("token-trip");
  await to(g, { ...BACK_ENVELOPE.botify, duration: 1.2, ease: "power1.inOut" }, instant);
  const tokens = tokensAtBotify(world);
  g.querySelector(".payload")?.remove();
  if (instant) {
    world.remove("token-trip");
    return;
  }
  gsap.set(tokens, { x: BACK_ENVELOPE.botify.x, y: BACK_ENVELOPE.botify.y - 72 - PAYLOAD_STEP });
  await Promise.all([
    to(tokens, { x: KEPT_AT.botify.x, y: KEPT_AT.botify.y - PAYLOAD_STEP / 2, duration: 0.8, ease: "power2.inOut" }, false),
    to(g, { opacity: 0, duration: 0.4 }, false),
  ]);
  world.remove("token-trip");
}

async function arrive(g: SVGGElement, instant: boolean) {
  await to(g, { opacity: 0, duration: 0.3 }, instant);
  g.remove();
}

async function redirect(world: World, browser: Browser, url: typeof AUTHORIZE_URL, instant: boolean) {
  const g = world.get("in-flight");
  if (instant) {
    browser.page.replaceChildren();
    browser.setUrl(url);
    g.remove();
    return;
  }
  await to(g, { ...AT_ADDRESS_BAR, duration: 0.6, ease: "power2.inOut" }, false);
  browser.page.replaceChildren();
  browser.setUrl(url);
  await Promise.all([bumpHost(world, browser), to(g, { opacity: 0, duration: 0.4, delay: 0.2 }, false)]);
  g.remove();
}

function urlSpot(browser: Browser, url: typeof CALLBACK_URL, index: number) {
  const before = url.slice(0, index).reduce((width, segment) => width + monoWidth(segment.text, BROWSER.urlFont), 0);
  return { x: browser.urlOrigin.x + before + monoWidth(url[index].text, BROWSER.urlFont) / 2, y: browser.urlOrigin.y - 7 };
}

async function intoUrl(node: SVGGElement, spot: { x: number; y: number }) {
  gsap.set(node, { transformOrigin: "50% 50%" });
  await to(node, { ...spot, scale: 0.6, opacity: 0, duration: 0.5, ease: "power2.in" }, false);
  node.remove();
}

async function callbackRedirect(world: World, browser: Browser, instant: boolean) {
  const g = world.get("in-flight");
  if (instant) {
    browser.page.replaceChildren();
    browser.setUrl(CALLBACK_URL);
    world.remove("in-flight");
    return launch(world, "botify", "GET", [PAYLOAD.code], true);
  }
  await to(g, { ...AT_ADDRESS_BAR, duration: 0.6, ease: "power2.inOut" }, false);
  const destination = payloadRow(g, PAYLOAD.redirect);
  const code = payloadRow(g, PAYLOAD.code);
  const codeY = Number(gsap.getProperty(code, "y"));
  const codeCopy = code.cloneNode(true) as SVGGElement;
  world.layers.overlay.append(codeCopy);
  gsap.set(codeCopy, { x: AT_ADDRESS_BAR.x, y: AT_ADDRESS_BAR.y + codeY });
  const destinationY = Number(gsap.getProperty(destination, "y"));
  world.layers.overlay.append(destination);
  gsap.set(destination, { x: AT_ADDRESS_BAR.x, y: AT_ADDRESS_BAR.y + destinationY });
  await Promise.all([intoUrl(destination, urlSpot(browser, CALLBACK_URL, 0)), intoUrl(codeCopy, urlSpot(browser, CALLBACK_URL, 2))]);
  browser.page.replaceChildren();
  browser.setUrl(CALLBACK_URL);
  await bumpHost(world, browser);
  await Promise.all([
    to(g, { ...LAUNCH.botify, duration: 0.7, ease: "power2.inOut" }, false),
    to(code, { y: 72, duration: 0.7, ease: "power2.inOut" }, false),
  ]);
  const label = g.querySelector(".envelope-tag") as SVGTextElement;
  await to(label, { opacity: 0, duration: 0.15 }, false);
  label.textContent = "GET";
  await to(label, { opacity: 1, duration: 0.25 }, false);
}

const AUTHORIZE_PARAMS = [
  { text: "response_type=code", color: "#c7a3ff", explanation: "send me back a code" },
  { text: "client_id=botify", color: "var(--c-client-id)", explanation: "who is asking" },
  { text: "redirect_uri=https://app.botify.example/cb", color: "var(--c-redirect)", explanation: "where to send the answer" },
  { text: "scope=visits:read", color: "var(--c-scope)", explanation: "what for" },
];
const REQUEST_BOX = { x: 290, y: 330, width: 1360, height: 400 };
const REQUEST_ROW = { x: 360, first: 410, step: 64, explanationX: 1210 };

function addressBar(browser: Browser) {
  return { x: browser.urlOrigin.x - 16, y: browser.urlOrigin.y - 24, width: BROWSER.width - 120, height: 34, rx: 17 };
}

async function showAuthorizeRequest(world: World, browser: Browser, instant: boolean) {
  const g = el("g", { class: "authorize-request" }, world.layers.overlay);
  world.add("authorize-request", g);
  const dim = el("rect", { class: "request-dim", x: -200, y: -200, width: 2400, height: 1600 }, g);
  const box = el("rect", { class: "url-box", ...addressBar(browser) }, g);
  const content = el("g", {}, g);
  authorizeContent(content);
  gsap.set([dim, content], { opacity: 0 });
  await Promise.all([to(dim, { opacity: 0.8, duration: 0.5 }, instant), to(box, { attr: { ...REQUEST_BOX, rx: 20 }, duration: 0.7, ease: "power2.inOut" }, instant)]);
  await to(content, { opacity: 1, duration: 0.4 }, instant);
}

function authorizeContent(g: SVGGElement) {
  const head = text(g, "", { class: "url-big", x: REQUEST_ROW.x, y: REQUEST_ROW.first });
  el("tspan", { "font-weight": "700" }, head).textContent = "GET ";
  el("tspan", {}, head).textContent = "https://visitstats.example/authorize";
  AUTHORIZE_PARAMS.forEach((param, i) => {
    const y = REQUEST_ROW.first + (i + 1) * REQUEST_ROW.step;
    const row = text(g, "", { class: "url-big", x: REQUEST_ROW.x + 36, y });
    el("tspan", { class: "url-separator" }, row).textContent = i === 0 ? "?" : "&";
    el("tspan", { fill: param.color }, row).textContent = param.text;
    text(g, param.explanation, { class: "url-explanation", x: REQUEST_ROW.explanationX, y, fill: param.color });
  });
}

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

const SCAFFOLDING = [
  ...[...FRONT_TRAITS, ...BACK_TRAITS].flat().map((trait) => trait.id),
  "cant-call",
  "one-way",
  "firewall",
  "firewall-inside",
];

export const channelsBeats: Beat<CoreCtx>[] = [
  {
    id: "stage",
    async run(ctx, instant) {
      const { world } = ctx;
      await world.look(SHORT_VIEW, true);
      bobActor(world);
      ctx.browser = browserActor(world);
      botifyActor(world, { short: true });
      visitstatsActor(world, { short: true });
      const creds = credentials(world);
      await fadeIn([world.layers.actors, creds], instant);
    },
  },
  {
    id: "front-channel",
    async run({ world }, instant) {
      await Promise.all([revealLane(world, "frontIn", LANES.frontIn, instant), revealLane(world, "frontOut", LANES.frontOut, instant)]);
      await showTraits(world, FRONT_TRAITS, [480, 544], "leak", instant);
    },
  },
  {
    id: "back-channel",
    async run({ world }, instant) {
      await revealLane(world, "back", LANES.back, instant);
      await showTraits(world, BACK_TRAITS, [912], "secret", instant);
    },
  },
  {
    id: "back-envelope",
    async run({ world }, instant) {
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
      const inside = el("path", { class: "firewall-inside", d: `${FIREWALL_PATH} L-400 1300 L-400 -200 L2200 -200 Z` }, world.root);
      world.root.prepend(inside);
      world.add("firewall-inside", inside as unknown as SVGGElement);
      el("path", { class: "firewall-line", d: FIREWALL_PATH }, firewall);
      text(firewall, "NAT / firewall", { x: FIREWALL_X - 16, y: 1030, "text-anchor": "end" });
      gsap.set([firewall, inside], { opacity: 0 });
      await to([firewall, inside], { opacity: 1, duration: 0.6 }, instant);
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
    id: "connect",
    async run({ world, browser }, instant) {
      if (!browser) return;
      const scaffolding = SCAFFOLDING.filter((id) => world.has(id)).map((id) => world.get(id));
      await to(scaffolding, { opacity: 0, duration: 0.5 }, instant);
      SCAFFOLDING.forEach((id) => world.remove(id));
      browser.setUrl(BOTIFY_URL);
      botifyPage(browser.page, "connect");
      await fadeIn(browser.page, instant, { duration: 0.4 });
    },
  },
  {
    id: "press-connect",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await pressButton(browser, instant);
      await launch(world, "botify", "GET", [], instant);
      await toServer(world, "botify", instant);
      await answer(world, "botify", "302", AUTHORIZE_PAYLOAD, instant);
    },
  },
  {
    id: "follow-authorize",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await toBrowser(world, "botify", instant);
      await redirect(world, browser, AUTHORIZE_URL, instant);
      await settle(instant);
      await showAuthorizeRequest(world, browser, instant);
    },
  },
  {
    id: "get-authorize",
    async run({ world }, instant) {
      await to(world.get("authorize-request"), { opacity: 0, duration: 0.4 }, instant);
      world.remove("authorize-request");
      await launch(world, "visitstats", "GET", AUTHORIZE_PAYLOAD, instant);
    },
  },
  {
    id: "consent-page",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await toServer(world, "visitstats", instant, PAYLOAD.redirect);
      await answer(world, "visitstats", "HTML", [], instant);
      await toBrowser(world, "visitstats", instant);
      await arrive(world.get("in-flight"), instant);
      consentPage(browser.page);
      await fadeIn(browser.page, instant, { duration: 0.4 });
    },
  },
  {
    id: "allow",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await pressButton(browser, instant);
      await launch(world, "visitstats", "POST", [], instant);
      await toServer(world, "visitstats", instant);
      await answer(world, "visitstats", "302", [PAYLOAD.redirect, PAYLOAD.code], instant, PAYLOAD.redirect);
    },
  },
  {
    id: "follow-callback",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await toBrowser(world, "visitstats", instant);
      await callbackRedirect(world, browser, instant);
    },
  },
  {
    id: "code-delivered",
    async run({ world, browser }, instant) {
      if (!browser) return;
      botifyPage(browser.page, "waiting");
      await fadeIn(browser.page, instant, { duration: 0.4 });
      await toServer(world, "botify", instant, PAYLOAD.code);
    },
  },
  { id: "token-ready", run: ({ world }, instant) => tokenReady(world, instant) },
  { id: "token-request", run: ({ world }, instant) => tokenRequest(world, instant) },
  { id: "token-response", run: ({ world }, instant) => tokenResponse(world, instant) },
  {
    id: "connected",
    async run({ world, browser }, instant) {
      if (!browser) return;
      await answer(world, "botify", "HTML", [], instant);
      await toBrowser(world, "botify", instant);
      await arrive(world.get("in-flight"), instant);
      botifyPage(browser.page, "connected");
      await fadeIn(browser.page, instant, { duration: 0.4 });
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

const ARROW_GAP = 22;

function exchangeArrow(world: World, y: number, from = 1370) {
  return el("path", { class: "jobs-arrow", d: `M${from} ${y} L${OUT_LEFT - 30} ${y}`, "marker-end": world.url("arrow-muted") }, world.layers.objects);
}

const ALLOW = { offset: 35, width: 130 };

function allowButton(world: World, left: number, y: number) {
  const g = el("g", { class: "mini-allow" }, world.layers.objects);
  el("circle", { class: "role-shape user", cx: left + 10, cy: y, r: 10 }, g);
  el("rect", { x: left + ALLOW.offset, y: y - 26, width: ALLOW.width, height: 52, rx: 10 }, g);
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
      const parts = [allowButton(world, IN_LEFT, y), exchangeArrow(world, y, IN_LEFT + ALLOW.offset + ALLOW.width + ARROW_GAP), leftChip(world, "auth-code", "code", OUT_LEFT, y, "leak")];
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
const GRANT_DOOR_Y = 670;
const GRANT_ROW_Y = [454, 670, 856, 971];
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
  { label: grantLabel("...", 0) },
];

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
  const top = spec.label.y - 40;
  const items = Object.values(spec).filter((item) => item.kind !== "label");
  const bottom = items.length ? Math.max(...items.map((item) => item.y)) + 48 : spec.label.y + 29;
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
      await fadeIn([world.root], instant);
    },
  },
  {
    id: "authorization-code",
    async run({ world }, instant) {
      const { g } = renderRow(world, GRANT_ROWS[0], GRANT_ROW_Y[0]);
      await fadeIn(g, instant, { duration: 0.5 });
    },
  },
  { id: "refresh-token", run: ({ world }, instant) => duplicateRow(world, 1, instant) },
  { id: "client-credentials", run: ({ world }, instant) => duplicateRow(world, 2, instant) },
  { id: "more", run: ({ world }, instant) => duplicateRow(world, 3, instant) },
];
