import { gsap } from "gsap";
import type { Beat } from "./beat";
import {
  BRIEF,
  BROWSER,
  HALO,
  browser,
  exchangeCard,
  expandedUrl,
  lane,
  pathOf,
  person,
  place,
  provider,
  rectFor,
  tokenCard,
  type Browser,
  type CardFace,
  type Channel,
  type ExchangeCard,
  type UrlPart,
} from "./objects";
import { along, el, fadeIn, text, to, type Point, type View, type World } from "./world";

export type SceneCtx = {
  world: World;
  browser?: Browser;
  url?: { group: SVGGElement; box: SVGRectElement; parts: UrlPart[] };
  cards: Record<string, ExchangeCard>;
};

const FULL: View = { x: 960, y: 620, zoom: 0.88 };
const DETAIL: View = { x: 960, y: 480, zoom: 1.2 };
const ENLARGE = 2.5;

const BOTIFY = { left: -60, right: 480, top: 600, bottom: 1180 };
const VISITSTATS = { left: 1440, right: 1980, top: 600, divider: 900, bottom: 1180 };

const DOCKS = {
  botify: { x: 110, y: 780 },
  as: { x: 1810, y: 760 },
  api: { x: 1810, y: 1030 },
};

const POS = {
  browser: { x: 960, y: 200 },
  bob: { x: 400, y: 110 },
  nearBrowserLeft: { x: 830, y: 225 },
  nearBrowserRight: { x: 1090, y: 225 },
  postAtBotify: { x: 670, y: 730 },
  apiAtBotify: { x: 670, y: 960 },
  token: { x: 150, y: 975 },
};

const URL_FONT = 30;
const URL_ORIGIN = { x: 465, y: 450 };
const LIST = { x: 505, y: 540, step: 56, explanationX: 1150 };
const URL_BOX = { x: 425, y: 394, width: 1070, height: 196 };
const LIST_BOX = { x: 425, y: 394, width: 1255, height: 410 };

const PARAMS = [
  { text: "response_type=code", color: "#c7a3ff", explanation: "send me back a code" },
  { text: "client_id=botify", color: "#ffd166", explanation: "who is asking" },
  { text: "redirect_uri=app.botify.example/cb", color: "#7ee0ff", explanation: "where to send the answer" },
  { text: "scope=visits:read", color: "#ff8fab", explanation: "what for" },
  { text: "state=x7Kp2", color: "#b8f2a0", explanation: "ties the answer to this request" },
];

const LANES = {
  frontIn: {
    channel: "front" as const,
    d: "M656 200 Q110 200 110 704",
    arrow: "both" as const,
    label: { lines: ["front", "channel"], x: 40, y: 420 },
  },
  frontOut: {
    channel: "front" as const,
    d: "M1264 200 Q1810 200 1810 684",
    arrow: "both" as const,
    label: { lines: ["front", "channel"], x: 1880, y: 420 },
  },
  back: {
    channel: "back" as const,
    d: "M484 800 L1436 800",
    arrow: "end" as const,
    label: { lines: ["back channel"], x: 960, y: 846 },
  },
  api: {
    channel: "api" as const,
    d: "M484 1030 L1436 1030",
    arrow: "end" as const,
    label: { lines: ["API call"], x: 960, y: 1076 },
  },
};

async function drawLane(world: World, id: keyof typeof LANES, instant: boolean) {
  const { group, path } = lane(world, id, LANES[id]);
  if (instant) return;
  const labels = group.querySelectorAll("text");
  const length = path.getTotalLength();
  const maskId = `reveal-${id}`;
  const mask = el(
    "mask",
    { id: maskId, maskUnits: "userSpaceOnUse", x: -1000, y: -1000, width: 4000, height: 3000 },
    world.svg.querySelector("defs")!,
  );
  const reveal = el(
    "path",
    { d: path.getAttribute("d")!, fill: "none", stroke: "white", "stroke-width": 48, "stroke-dasharray": length, "stroke-dashoffset": length },
    mask,
  );
  path.setAttribute("mask", `url(#${maskId})`);
  gsap.set(labels, { opacity: 0 });
  await to(reveal, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, false);
  path.removeAttribute("mask");
  mask.remove();
  await fadeIn(labels, false, { duration: 0.5 });
}

async function dismiss(world: World, id: string, instant: boolean) {
  if (!world.has(id)) return;
  await to(world.get(id), { opacity: 0, duration: 0.4 }, instant);
  world.remove(id);
}

const OUT_OF_FOCUS = ["botify", "visitstats", "bob", "frontIn"];

function focus(world: World, opacity: number, instant: boolean) {
  return Promise.all(
    OUT_OF_FOCUS.filter((id) => world.has(id)).map((id) => to(world.get(id), { opacity, duration: 0.8 }, instant)),
  );
}

function dimScene(world: World, opacity: number, instant: boolean) {
  const { actors, lanes, objects } = world.layers;
  return to([actors, lanes, objects], { opacity, duration: 0.8 }, instant);
}

function applyFlip(card: ExchangeCard) {
  const { sx, k } = card.state;
  card.inner.setAttribute("transform", `scale(${sx * k} ${k})`);
}

function scaleCard(card: ExchangeCard, k: number, instant: boolean): Promise<void> {
  if (instant) {
    card.state.k = k;
    applyFlip(card);
    return Promise.resolve();
  }
  return new Promise((resolve) =>
    gsap.to(card.state, { k, duration: 1, ease: "power2.inOut", onUpdate: () => applyFlip(card), onComplete: () => resolve() }),
  );
}

function turnOver(card: ExchangeCard) {
  card.faces[0].root.style.display = "none";
  card.faces[1].root.style.display = "";
}

async function flip(card: ExchangeCard, instant: boolean) {
  if (instant) {
    turnOver(card);
    return;
  }
  await new Promise<void>((resolve) =>
    gsap.to(card.state, { sx: 0, duration: 0.35, ease: "power2.in", onUpdate: () => applyFlip(card), onComplete: () => resolve() }),
  );
  turnOver(card);
  await new Promise<void>((resolve) =>
    gsap.to(card.state, { sx: 1, duration: 0.35, ease: "power2.out", onUpdate: () => applyFlip(card), onComplete: () => resolve() }),
  );
}

async function resize(card: ExchangeCard, mode: "brief" | "detail", instant: boolean) {
  const size = card.size[mode];
  const shown = card.faces.map((face) => (mode === "brief" ? face.brief : face.detail));
  const hidden = card.faces.map((face) => (mode === "brief" ? face.detail : face.brief));
  await to(hidden, { opacity: 0, duration: 0.3 }, instant);
  await Promise.all([
    to(card.frame, { attr: rectFor(size), duration: 0.9, ease: "power2.inOut" }, instant),
    to(card.halo, { attr: rectFor(size, HALO), opacity: mode === "brief" ? 1 : 0, duration: 0.9, ease: "power2.inOut" }, instant),
  ]);
  await to(shown, { opacity: 1, duration: 0.4 }, instant);
}

function cardPosition(card: ExchangeCard): Point {
  return { x: Number(gsap.getProperty(card.group, "x")), y: Number(gsap.getProperty(card.group, "y")) };
}

async function zoomIn(ctx: SceneCtx, id: string, instant: boolean) {
  const { world } = ctx;
  const card = ctx.cards[id];
  card.state.home = cardPosition(card);
  world.layers.overlay.append(card.group);
  await Promise.all([
    to(card.group, { x: FULL.x, y: FULL.y, duration: 1, ease: "power2.inOut" }, instant),
    scaleCard(card, ENLARGE, instant),
    dimScene(world, 0.15, instant),
    resize(card, "detail", instant),
  ]);
}

async function zoomOut(ctx: SceneCtx, id: string, instant: boolean) {
  const { world } = ctx;
  const card = ctx.cards[id];
  await Promise.all([
    to(card.group, { ...card.state.home, duration: 1, ease: "power2.inOut" }, instant),
    scaleCard(card, 1, instant),
    dimScene(world, 1, instant),
    resize(card, "brief", instant),
  ]);
  world.layers.objects.append(card.group);
}

function worldPoint(world: World, node: SVGTextContentElement): Point {
  const start = node.getStartPositionOfChar(0);
  const matrix = world.root.getCTM()!.inverse().multiply(node.getCTM()!);
  const p = new DOMPoint(start.x, start.y).matrixTransform(matrix);
  return { x: p.x, y: p.y };
}

async function flyText(world: World, content: string, from: Point, target: SVGTSpanElement, color: string, instant: boolean) {
  if (instant) {
    target.style.opacity = "1";
    return;
  }
  const b = worldPoint(world, target);
  const flying = text(world.layers.overlay, content, { class: "fly-code", x: from.x, y: from.y, "font-size": BRIEF.font, style: `fill: ${color}` });
  await to(flying, { attr: { x: b.x, y: b.y }, duration: 1.4, ease: "power2.inOut" }, false);
  target.style.opacity = "1";
  flying.remove();
}

function onLane(world: World, laneId: keyof typeof LANES) {
  return pathOf(world, laneId);
}

function ping(world: World, endpointId: string, instant: boolean) {
  const pill = world.get(endpointId).querySelector("rect");
  if (!pill || instant) return Promise.resolve();
  return to(pill, { strokeWidth: 7, duration: 0.25, yoyo: true, repeat: 1 }, false);
}

async function pressButton(b: Browser, instant: boolean) {
  const button = b.page.querySelector<SVGRectElement>(".page-button rect");
  if (!button || instant) return;
  const box = button.getBBox();
  const target = { x: box.x + box.width * 0.6, y: box.y + box.height * 0.6 };
  const cursor = el("path", { class: "cursor", d: "M0 0 L0 30 L8 23 L14 36 L20 33 L14 21 L24 21 Z" }, b.group);
  gsap.set(cursor, { x: target.x + 120, y: target.y + 90, opacity: 0 });
  await to(cursor, { opacity: 1, duration: 0.2 }, false);
  await to(cursor, { x: target.x, y: target.y, duration: 0.7, ease: "power2.inOut" }, false);
  await Promise.all([
    to(cursor, { scale: 0.85, duration: 0.12, yoyo: true, repeat: 1 }, false),
    to(button, { opacity: 0.4, duration: 0.15, yoyo: true, repeat: 1 }, false),
  ]);
  await to(cursor, { opacity: 0, duration: 0.3 }, false);
  cursor.remove();
}

function spinnerPage(page: SVGGElement) {
  page.replaceChildren();
  const g = el("g", { transform: "translate(0 30)" }, page);
  el("circle", { class: "spinner", cx: 0, cy: 0, r: 26 }, g);
}

function botifyPage(page: SVGGElement, state: "connect" | "loading" | "connected") {
  page.replaceChildren();
  if (state === "loading") {
    text(page, "Loading…", { class: "page-muted", x: -250, y: -40 });
    return;
  }
  text(page, "Botify", { class: "page-brand", x: -250, y: -58 });
  text(page, "Settings › Integrations", { class: "page-muted", x: -250, y: -28 });
  if (state === "connected") {
    text(page, "VisitStats connected ✓", { class: "page-text page-success", x: -250, y: 22 });
    return;
  }
  text(page, "VisitStats analytics", { class: "page-text", x: -250, y: 18 });
  const button = el("g", { class: "page-button accent" }, page);
  el("rect", { x: -250, y: 38, width: 250, height: 46, rx: 10 }, button);
  text(button, "Connect VisitStats", { x: -125, y: 68, "text-anchor": "middle" });
}

const VISITS_BARS = [38, 52, 45, 61, 70, 58, 76];

function reportPage(page: SVGGElement, loaded: boolean) {
  page.replaceChildren();
  text(page, "Botify", { class: "page-brand", x: -250, y: -58 });
  text(page, "Reports › Traffic", { class: "page-muted", x: -250, y: -28 });
  text(page, "Visits (from VisitStats)", { class: "page-text", x: -250, y: 14 });
  if (!loaded) {
    text(page, "Loading…", { class: "page-muted", x: -250, y: 52 });
    return;
  }
  text(page, "48 213", { class: "page-figure", x: -250, y: 72 });
  VISITS_BARS.forEach((height, i) => {
    el("rect", { class: "page-bar", x: 20 + i * 34, y: 110 - height, width: 24, height, rx: 4 }, page);
  });
}

function consentPage(page: SVGGElement) {
  page.replaceChildren();
  text(page, "VisitStats", { class: "page-brand", x: -250, y: -58 });
  text(page, "Signed in as bob@acme.com", { class: "page-muted", x: -250, y: -28 });
  text(page, "Botify wants to read your visits", { class: "page-text", x: -250, y: 18 });
  const button = el("g", { class: "page-button" }, page);
  el("rect", { x: -250, y: 38, width: 120, height: 46, rx: 10 }, button);
  text(button, "Allow", { x: -190, y: 68, "text-anchor": "middle" });
}

function growFromAddressBar(node: SVGGElement, origin: Point, scale: number, instant: boolean) {
  const state = { s: scale };
  const apply = () => {
    const k = (state.s - scale) / (1 - scale);
    const tx = (origin.x - scale * URL_ORIGIN.x) * (1 - k);
    const ty = (origin.y - scale * URL_ORIGIN.y) * (1 - k);
    node.setAttribute("transform", `translate(${tx} ${ty}) scale(${state.s})`);
  };
  if (instant) {
    state.s = 1;
    apply();
    return Promise.resolve();
  }
  apply();
  return new Promise<void>((resolve) => {
    gsap.to(state, { s: 1, duration: 1.2, ease: "power2.inOut", onUpdate: apply, onComplete: () => resolve() });
  });
}

const AUTHORIZE_URL = [{ text: "visitstats.example/authorize?response_type=code&…" }];
const CALLBACK_URL = [
  { text: "app.botify.example/cb?" },
  { text: "code=SplxlOBe…", cls: "url-code" },
  { text: "&state=x7Kp2" },
];

const ACCESS_TOKEN = "var(--accent-soft)";
const CODE = "code=SplxlOBeZQQYbYS6WxSbIA";


const CONNECT_FACES: CardFace[] = [
  {
    brief: [[{ text: "GET /connect" }]],
    detail: [[{ text: "GET /connect/visitstats" }], [{ text: "Host: app.botify.example" }]],
  },
  {
    brief: [[{ text: "302 Found" }], [{ text: "→ /authorize" }]],
    detail: [
      [{ text: "HTTP/1.1 302 Found" }],
      [{ text: "Location: https://visitstats.example" }],
      [{ text: "  /authorize?response_type=code&…" }],
    ],
  },
];

const AUTHORIZE_FACES: CardFace[] = [
  {
    brief: [[{ text: "GET /authorize" }]],
    detail: [[{ text: "GET /authorize?response_type=code&…" }], [{ text: "Host: visitstats.example" }]],
  },
  {
    brief: [[{ text: "200 OK" }], [{ text: "login form" }]],
    detail: [[{ text: "HTTP/1.1 200 OK" }], [{ text: "<form> sign in · consent </form>" }]],
  },
];

const CONSENT_FACES: CardFace[] = [
  {
    brief: [[{ text: "POST /authorize" }], [{ text: "consent=allow" }]],
    detail: [[{ text: "POST /authorize" }], [{ text: "Host: visitstats.example" }], [{ text: "consent=allow" }]],
  },
  {
    brief: [[{ text: "302 Found" }], [{ text: "→ /cb?" }, { text: "code=…", cls: "url-code" }]],
    detail: [
      [{ text: "HTTP/1.1 302 Found" }],
      [{ text: "Location: https://app.botify.example/cb" }],
      [{ text: "  ?" }, { text: CODE, cls: "url-code" }, { text: "&state=x7Kp2" }],
    ],
  },
];

const CALLBACK_FACES: CardFace[] = [
  {
    brief: [[{ text: "GET /cb?" }, { text: "code=…", cls: "url-code" }]],
    detail: [
      [{ text: "GET /cb?" }, { text: CODE, cls: "url-code" }, { text: "&state=x7Kp2" }],
      [{ text: "Host: app.botify.example" }],
    ],
  },
  {
    brief: [[{ text: "200 OK" }], [{ text: "connected ✓" }]],
    detail: [[{ text: "HTTP/1.1 200 OK" }], [{ text: "<p>VisitStats connected ✓</p>" }]],
  },
];

const TOKEN_FACES: CardFace[] = [
  {
    brief: [[{ text: "POST /token" }], [{ text: "code=…", cls: "url-code" }]],
    detail: [
      [{ text: "POST /token" }],
      [{ text: "Host: visitstats.example" }],
      [{ text: "Authorization: " }, { text: "Basic Ym90aWZ5OnMzY3IzdA==", color: "#ffd166" }],
      [{ text: "  = base64(" }, { text: "client_id", color: "#ffd166" }, { text: ":" }, { text: "client_secret", color: "#ffd166" }, { text: ")" }],
      [{ text: "grant_type=authorization_code", color: "#c7a3ff" }],
      [{ text: "&" }, { text: CODE, cls: "url-code" }],
      [{ text: "&" }, { text: "redirect_uri=https://app.botify.example/cb", color: "#7ee0ff" }],
    ],
    notes: [
      { line: 3, text: "Botify proves who it is", color: "#ffd166" },
      { line: 4, text: "I'm trading a code", color: "#c7a3ff" },
      { line: 5, text: "from the redirect · single use", color: "var(--front)" },
      { line: 6, text: "must match the first request", color: "#7ee0ff" },
    ],
  },
  {
    brief: [[{ text: "200 OK" }], [{ text: "access_token", color: ACCESS_TOKEN }]],
    detail: [
      [{ text: "HTTP/1.1 200 OK" }],
      [{ text: "{" }],
      [{ text: '  "access_token": "eyJhbGciOi…",', color: ACCESS_TOKEN }],
      [{ text: '  "token_type": "Bearer",' }],
      [{ text: '  "expires_in": 3600,', color: "#ffd166" }],
      [{ text: '  "refresh_token": "8xLOxBtZp8",', color: "#7ee0ff" }],
      [{ text: '  "scope": "visits:read"', color: "#ff8fab" }],
      [{ text: "}" }],
    ],
    notes: [
      { line: 2, text: "the key card for the API", color: ACCESS_TOKEN },
      { line: 4, text: "valid for one hour", color: "#ffd166" },
      { line: 5, text: "to get a new one later", color: "#7ee0ff" },
      { line: 6, text: "what Bob agreed to", color: "#ff8fab" },
    ],
  },
];

const API_FACES: CardFace[] = [
  {
    brief: [[{ text: "GET /v1/visits" }], [{ text: "Bearer eyJ…", color: ACCESS_TOKEN, cls: "bearer" }]],
    detail: [
      [{ text: "GET /v1/visits?site=acme.com" }],
      [{ text: "Host: api.visitstats.example" }],
      [{ text: "Authorization: " }, { text: "Bearer eyJhbGciOi…", color: ACCESS_TOKEN }],
    ],
  },
  {
    brief: [[{ text: "200 OK" }], [{ text: "visits: 48213" }]],
    detail: [[{ text: "HTTP/1.1 200 OK" }], [{ text: '{ "visits": 48213 }' }]],
  },
];

async function newCard(
  ctx: SceneCtx,
  id: string,
  channel: Channel,
  faces: CardFace[],
  at: Point,
  instant: boolean,
  opts: { detailWidth?: number; hide?: string } = {},
) {
  const card = exchangeCard(ctx.world, id, channel, faces, opts.detailWidth);
  ctx.cards[id] = card;
  place(card.group, at.x, at.y);
  if (opts.hide) card.faces[0].brief.querySelector<SVGTSpanElement>(opts.hide)!.style.opacity = "0";
  await fadeIn(card.group, instant, { duration: 0.4 });
  return card;
}

function travel(ctx: SceneCtx, id: string, laneId: keyof typeof LANES, reverse: boolean, target: Point, instant: boolean) {
  return along(ctx.cards[id].group, onLane(ctx.world, laneId), reverse, target, instant);
}

async function arrive(ctx: SceneCtx, id: string, laneId: keyof typeof LANES, reverse: boolean, dock: Point, endpoint: string, instant: boolean) {
  await travel(ctx, id, laneId, reverse, dock, instant);
  await ping(ctx.world, endpoint, instant);
  await zoomIn(ctx, id, instant);
}

function exchangeAtServer(name: string, id: string): Beat<SceneCtx>[] {
  return [
    { id: `${name}-flip`, run: (ctx, instant) => flip(ctx.cards[id], instant) },
    { id: `${name}-zoom-out`, run: (ctx, instant) => zoomOut(ctx, id, instant) },
  ];
}

export const authCodeSceneBeats: Beat<SceneCtx>[] = [
  {
    id: "start",
    async run(ctx, instant) {
      const { world } = ctx;
      await world.look(FULL, true);
      provider(world, "botify", {
        label: "Botify",
        frame: BOTIFY,
        accent: true,
        headerRight: true,
        roles: [{ text: "client", x: (BOTIFY.left + BOTIFY.right) / 2, y: BOTIFY.bottom - 20, kind: "client" }],
        endpoints: [
          { id: "ep-connect", label: "/connect", x: 380, y: 740 },
          { id: "ep-cb", label: "/cb", x: 380, y: 820 },
        ],
        docks: [{ id: "dock-botify", ...DOCKS.botify }],
      });
      const center = (VISITSTATS.left + VISITSTATS.right) / 2;
      provider(world, "visitstats", {
        label: "VisitStats",
        frame: VISITSTATS,
        divider: VISITSTATS.divider,
        roles: [
          { text: "authorization server", x: center, y: VISITSTATS.divider - 20, kind: "as" },
          { text: "API · resource server", x: center, y: VISITSTATS.bottom - 20, kind: "api" },
        ],
        endpoints: [
          { id: "ep-authorize", label: "/authorize", x: 1540, y: 720 },
          { id: "ep-token", label: "/token", x: 1540, y: 800 },
          { id: "ep-visits", label: "/v1/visits", x: 1540, y: 1030 },
        ],
        docks: [
          { id: "dock-as", ...DOCKS.as },
          { id: "dock-api", ...DOCKS.api },
        ],
      });
      person(world, "bob", { label: "Bob", role: "resource owner", kind: "user", ...POS.bob });
      ctx.browser = browser(world, "browser", POS.browser);
      ctx.browser.setUrl([{ text: "app.botify.example/settings/integrations" }]);
      botifyPage(ctx.browser.page, "connect");
      await fadeIn(world.layers.actors.children, instant, { duration: 0.6 });
    },
  },
  {
    id: "connect-click",
    async run(ctx, instant) {
      await pressButton(ctx.browser!, instant);
      await drawLane(ctx.world, "frontIn", instant);
      await newCard(ctx, "connect", "front", CONNECT_FACES, POS.nearBrowserLeft, instant);
    },
  },
  {
    id: "connect-to-botify",
    run: (ctx, instant) => arrive(ctx, "connect", "frontIn", false, DOCKS.botify, "ep-connect", instant),
  },
  ...exchangeAtServer("connect", "connect"),
  {
    id: "302-to-browser",
    async run(ctx, instant) {
      await travel(ctx, "connect", "frontIn", true, POS.nearBrowserLeft, instant);
      ctx.browser!.setUrl(AUTHORIZE_URL);
      spinnerPage(ctx.browser!.page);
      await Promise.all([
        fadeIn(ctx.browser!.url, instant, { duration: 0.4 }),
        fadeIn(ctx.browser!.page, instant, { duration: 0.4 }),
        dismiss(ctx.world, "connect", instant),
      ]);
    },
  },
  {
    id: "url-expand",
    async run(ctx, instant) {
      const { world } = ctx;
      await focus(world, 0.15, instant);
      const k = DETAIL.zoom / FULL.zoom;
      const wrapper = el(
        "g",
        { transform: `translate(${FULL.x} ${FULL.y}) scale(${k}) translate(${-DETAIL.x} ${-DETAIL.y})` },
        world.layers.objects,
      );
      ctx.url = expandedUrl(world, "url", {
        base: "https://visitstats.example/authorize",
        params: PARAMS,
        lineBreaksBefore: [1, 3],
        x: URL_ORIGIN.x,
        y: URL_ORIGIN.y,
        fontSize: URL_FONT,
        lineHeight: 54,
        box: URL_BOX,
      });
      wrapper.append(ctx.url.group);
      world.add("url", wrapper);
      const origin = ctx.browser!.urlOrigin;
      const prefix = "https://".length * BROWSER.urlFont * 0.6;
      await growFromAddressBar(
        ctx.url.group,
        { x: (origin.x - prefix - FULL.x) / k + DETAIL.x, y: (origin.y - FULL.y) / k + DETAIL.y },
        BROWSER.urlFont / (URL_FONT * k),
        instant,
      );
    },
  },
  {
    id: "url-colour",
    async run(ctx, instant) {
      await Promise.all(ctx.url!.parts.map((part) => to(part.node, { fill: part.color, duration: 0.6 }, instant)));
    },
  },
  {
    id: "url-list",
    async run(ctx, instant) {
      const { parts } = ctx.url!;
      await Promise.all([
        to(ctx.url!.box, { attr: LIST_BOX, duration: 1, ease: "power2.inOut" }, instant),
        ...parts.map((part) => to(part.separator!, { opacity: 0, duration: 0.4 }, instant)),
        ...parts.map((part, i) =>
          to(part.node, { attr: { x: LIST.x, y: LIST.y + i * LIST.step }, duration: 1, ease: "power2.inOut" }, instant),
        ),
      ]);
    },
  },
  ...PARAMS.map(
    (param, i): Beat<SceneCtx> => ({
      id: `explain-${param.text.split("=")[0]}`,
      async run(ctx, instant) {
        const note = text(ctx.url!.group, param.explanation, {
          class: "url-explanation",
          x: LIST.explanationX,
          y: LIST.y + i * LIST.step,
          fill: param.color,
        });
        await fadeIn(note, instant, { duration: 0.5 });
      },
    }),
  ),
  {
    id: "get-authorize",
    async run(ctx, instant) {
      const { world } = ctx;
      await dismiss(world, "url", instant);
      await focus(world, 1, instant);
      await drawLane(world, "frontOut", instant);
      await newCard(ctx, "authorize", "front", AUTHORIZE_FACES, POS.nearBrowserRight, instant);
    },
  },
  {
    id: "authorize-to-as",
    run: (ctx, instant) => arrive(ctx, "authorize", "frontOut", false, DOCKS.as, "ep-authorize", instant),
  },
  ...exchangeAtServer("authorize", "authorize"),
  {
    id: "login-page-to-browser",
    async run(ctx, instant) {
      await travel(ctx, "authorize", "frontOut", true, POS.nearBrowserRight, instant);
      consentPage(ctx.browser!.page);
      await Promise.all([fadeIn(ctx.browser!.page, instant, { duration: 0.6 }), dismiss(ctx.world, "authorize", instant)]);
    },
  },
  {
    id: "allow",
    async run(ctx, instant) {
      await pressButton(ctx.browser!, instant);
      await newCard(ctx, "consent", "front", CONSENT_FACES, POS.nearBrowserRight, instant);
    },
  },
  {
    id: "consent-to-as",
    run: (ctx, instant) => arrive(ctx, "consent", "frontOut", false, DOCKS.as, "ep-authorize", instant),
  },
  ...exchangeAtServer("consent", "consent"),
  {
    id: "302-code-to-browser",
    async run(ctx, instant) {
      await travel(ctx, "consent", "frontOut", true, POS.nearBrowserRight, instant);
      ctx.browser!.setUrl(CALLBACK_URL);
      spinnerPage(ctx.browser!.page);
      await Promise.all([
        fadeIn(ctx.browser!.url, instant, { duration: 0.4 }),
        fadeIn(ctx.browser!.page, instant, { duration: 0.4 }),
        dismiss(ctx.world, "consent", instant),
      ]);
    },
  },
  {
    id: "get-callback",
    async run(ctx, instant) {
      await newCard(ctx, "cb", "front", CALLBACK_FACES, POS.nearBrowserLeft, instant);
    },
  },
  {
    id: "callback-to-botify",
    run: (ctx, instant) => arrive(ctx, "cb", "frontIn", false, DOCKS.botify, "ep-cb", instant),
  },
  {
    id: "callback-park",
    run: (ctx, instant) => zoomOut(ctx, "cb", instant),
  },
  {
    id: "post-token",
    async run(ctx, instant) {
      const { world } = ctx;
      await drawLane(world, "back", instant);
      const card = await newCard(ctx, "post", "back", TOKEN_FACES, POS.postAtBotify, instant, {
        detailWidth: 1040,
        hide: "tspan.url-code",
      });
      const code = card.faces[0].brief.querySelector<SVGTSpanElement>("tspan.url-code")!;
      const from = ctx.cards.cb.faces[0].brief.querySelector<SVGTSpanElement>("tspan.url-code")!;
      await flyText(world, from.textContent ?? "", worldPoint(world, from), code, "var(--front)", instant);
    },
  },
  {
    id: "post-token-to-as",
    run: (ctx, instant) => arrive(ctx, "post", "back", false, DOCKS.as, "ep-token", instant),
  },
  ...[0, 1, 2, 3].map(
    (i): Beat<SceneCtx> => ({
      id: `token-request-note-${i}`,
      run: (ctx, instant) => fadeIn(ctx.cards.post.faces[0].notes[i], instant, { duration: 0.5 }),
    }),
  ),
  {
    id: "token-flip",
    run: (ctx, instant) => flip(ctx.cards.post, instant),
  },
  ...[0, 1, 2, 3].map(
    (i): Beat<SceneCtx> => ({
      id: `token-response-note-${i}`,
      run: (ctx, instant) => fadeIn(ctx.cards.post.faces[1].notes[i], instant, { duration: 0.5 }),
    }),
  ),
  {
    id: "token-zoom-out",
    run: (ctx, instant) => zoomOut(ctx, "post", instant),
  },
  {
    id: "token-response-to-botify",
    run: (ctx, instant) => travel(ctx, "post", "back", true, POS.postAtBotify, instant),
  },
  {
    id: "token-stored",
    async run(ctx, instant) {
      const card = tokenCard(ctx.world, "token", [
        ["for", "VisitStats API"],
        ["scope", "visits:read"],
        ["expires", "in 1 h"],
      ]);
      place(card, POS.token.x, POS.token.y);
      await to(ctx.cards.post.group, { ...POS.token, duration: 1, ease: "power2.inOut" }, instant);
      await Promise.all([dismiss(ctx.world, "post", instant), fadeIn(card, instant, { duration: 0.5 })]);
    },
  },
  {
    id: "callback-zoom-in",
    run: (ctx, instant) => zoomIn(ctx, "cb", instant),
  },
  ...exchangeAtServer("callback", "cb"),
  {
    id: "connected-page-to-browser",
    async run(ctx, instant) {
      await travel(ctx, "cb", "frontIn", true, POS.nearBrowserLeft, instant);
      botifyPage(ctx.browser!.page, "connected");
      await Promise.all([fadeIn(ctx.browser!.page, instant, { duration: 0.5 }), dismiss(ctx.world, "cb", instant)]);
    },
  },
  {
    id: "call-api",
    async run(ctx, instant) {
      const { world, browser } = ctx;
      browser!.setUrl([{ text: "app.botify.example/reports/traffic" }]);
      reportPage(browser!.page, false);
      void fadeIn(browser!.url, instant, { duration: 0.4 });
      void fadeIn(browser!.page, instant, { duration: 0.4 });
      await drawLane(world, "api", instant);
      const card = await newCard(ctx, "api-call", "api", API_FACES, POS.apiAtBotify, instant, { hide: "tspan.bearer" });
      const bearer = card.faces[0].brief.querySelector<SVGTSpanElement>("tspan.bearer")!;
      await flyText(world, bearer.textContent ?? "", { x: POS.token.x - 110, y: POS.token.y + 10 }, bearer, ACCESS_TOKEN, instant);
    },
  },
  {
    id: "api-to-visitstats",
    run: (ctx, instant) => arrive(ctx, "api-call", "api", false, DOCKS.api, "ep-visits", instant),
  },
  ...exchangeAtServer("api", "api-call"),
  {
    id: "api-response-to-botify",
    async run(ctx, instant) {
      await travel(ctx, "api-call", "api", true, POS.apiAtBotify, instant);
      reportPage(ctx.browser!.page, true);
      await fadeIn(ctx.browser!.page, instant, { duration: 0.6 });
    },
  },
];
