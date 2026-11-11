import { gsap } from "gsap";
import type { Beat } from "./beat";
import {
  browser,
  expandedUrl,
  httpCard,
  lane,
  pathOf,
  person,
  visitStats,
  place,
  server,
  slot,
  tokenCard,
  detailCard,
  type Browser,
  type DetailCard,
  type UrlPart,
} from "./objects";
import { el, fadeIn, pointOnPath, ride, text, to, type Point, type View, type World } from "./world";

export type SceneCtx = {
  world: World;
  browser?: Browser;
  url?: { group: SVGGElement; box: SVGRectElement; parts: UrlPart[] };
  post?: DetailCard;
  apiCall?: DetailCard;
};

const FULL: View = { x: 960, y: 620, zoom: 0.88 };
const DETAIL: View = { x: 960, y: 480, zoom: 1.2 };

const POS = {
  botify: { x: 220, y: 840 },
  browser: { x: 960, y: 200 },
  jeanBob: { x: 400, y: 110 },
  postAtBotify: { x: 600, y: 670 },
  backSlot: { x: 920, y: 840 },
  token: { x: 470, y: 545 },
  apiAtBotify: { x: 480, y: 1010 },
  apiSlot: { x: 920, y: 1110 },
};

const TOKEN_VIEW: View = { x: 920, y: 840, zoom: 1.3 };
const SMALL = 0.5;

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
    d: "M220 776 Q220 200 656 200",
    arrow: "both" as const,
    label: { lines: ["front", "channel"], x: 130, y: 420 },
  },
  frontOut: {
    channel: "front" as const,
    d: "M1264 200 C1430 200 1380 740 1516 740",
    arrow: "both" as const,
    label: { lines: ["front", "channel"], x: 1470, y: 380 },
  },
  back: {
    channel: "back" as const,
    d: "M325 840 L1516 840",
    arrow: "end" as const,
  },
  api: {
    channel: "api" as const,
    d: "M130 905 Q130 1080 310 1080 L1516 1080",
    arrow: "end" as const,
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

const LANE_OFFSET: Record<keyof typeof LANES, Point> = {
  frontIn: { x: 140, y: 0 },
  frontOut: { x: -140, y: 0 },
  back: { x: 0, y: 0 },
  api: { x: 0, y: 0 },
};

const OUT_OF_FOCUS = ["botify", "visitstats", "jean-bob", "frontIn"];

function focus(world: World, opacity: number, instant: boolean) {
  return Promise.all(
    OUT_OF_FOCUS.filter((id) => world.has(id)).map((id) => to(world.get(id), { opacity, duration: 0.8 }, instant)),
  );
}

const OUT_OF_FOCUS_TOKEN = ["browser", "jean-bob", "frontIn", "frontOut"];

function dimAll(world: World, ids: string[], opacity: number, instant: boolean) {
  return Promise.all(ids.filter((id) => world.has(id)).map((id) => to(world.get(id), { opacity, duration: 0.8 }, instant)));
}

function applyCard(card: DetailCard) {
  card.inner.setAttribute("transform", `scale(${card.state.s * card.state.sx} ${card.state.s})`);
}

function cardTo(card: DetailCard, target: Point & { s: number }, instant: boolean, duration = 1.2): Promise<void> {
  if (instant) {
    gsap.set(card.group, { x: target.x, y: target.y });
    card.state.s = target.s;
    applyCard(card);
    return Promise.resolve();
  }
  return Promise.all([
    to(card.group, { x: target.x, y: target.y, duration, ease: "power2.inOut" }, false),
    new Promise<void>((resolve) =>
      gsap.to(card.state, { s: target.s, duration, ease: "power2.inOut", onUpdate: () => applyCard(card), onComplete: () => resolve() }),
    ),
  ]).then(() => undefined);
}

function turnOver(card: DetailCard) {
  card.faces[0].style.display = "none";
  card.faces[1].style.display = "";
}

async function flip(card: DetailCard, instant: boolean) {
  if (instant) {
    turnOver(card);
    return;
  }
  await new Promise<void>((resolve) =>
    gsap.to(card.state, { sx: 0, duration: 0.35, ease: "power2.in", onUpdate: () => applyCard(card), onComplete: () => resolve() }),
  );
  turnOver(card);
  await new Promise<void>((resolve) =>
    gsap.to(card.state, { sx: 1, duration: 0.35, ease: "power2.out", onUpdate: () => applyCard(card), onComplete: () => resolve() }),
  );
}

function worldPoint(world: World, node: SVGTextContentElement): Point {
  const start = node.getStartPositionOfChar(0);
  const matrix = world.root.getCTM()!.inverse().multiply(node.getCTM()!);
  const p = new DOMPoint(start.x, start.y).matrixTransform(matrix);
  return { x: p.x, y: p.y };
}

async function flyCode(world: World, from: SVGTSpanElement, target: SVGTSpanElement, targetFont: number, instant: boolean) {
  if (instant) {
    target.style.opacity = "1";
    return;
  }
  const a = worldPoint(world, from);
  const b = worldPoint(world, target);
  const flying = text(world.layers.objects, from.textContent ?? "", { class: "fly-code", x: a.x, y: a.y, "font-size": 20 });
  await to(flying, { attr: { x: b.x, y: b.y, "font-size": targetFont }, duration: 1.4, ease: "power2.inOut" }, false);
  target.style.opacity = "1";
  flying.remove();
}

function show(card: SVGGElement, at: Point, instant: boolean) {
  place(card, at.x, at.y);
  return fadeIn(card, instant, { duration: 0.4 });
}

function onLane(world: World, laneId: keyof typeof LANES, t: number) {
  return pointOnPath(pathOf(world, laneId), t, LANE_OFFSET[laneId]);
}

function showOnLane(world: World, card: SVGGElement, laneId: keyof typeof LANES, t: number, instant: boolean) {
  return show(card, onLane(world, laneId, t), instant);
}

function rideLane(world: World, id: string, laneId: keyof typeof LANES, from: number, until: number, instant: boolean) {
  return ride(world.get(id), pathOf(world, laneId), from, until, LANE_OFFSET[laneId], instant);
}

function ping(world: World, endpointId: string, instant: boolean) {
  const pill = world.get(endpointId).querySelector("rect");
  if (!pill || instant) return Promise.resolve();
  return to(pill, { strokeWidth: 7, duration: 0.25, yoyo: true, repeat: 1 }, false);
}

function pressButton(b: Browser, instant: boolean) {
  const button = b.page.querySelector(".page-button rect");
  if (!button || instant) return Promise.resolve();
  return to(button, { opacity: 0.4, duration: 0.15, yoyo: true, repeat: 1 }, false);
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
  text(page, "Signed in as jean-bob@acme.com", { class: "page-muted", x: -250, y: -28 });
  text(page, "Botify wants to read your visits", { class: "page-text", x: -250, y: 18 });
  const button = el("g", { class: "page-button" }, page);
  el("rect", { x: -250, y: 38, width: 120, height: 46, rx: 10 }, button);
  text(button, "Allow", { x: -190, y: 68, "text-anchor": "middle" });
}

function growFromAddressBar(node: SVGGElement, origin: Point, instant: boolean) {
  const scale = 15 / URL_FONT;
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

const TOKEN_FACES = [
  {
    lines: [
      [{ text: "POST /token" }],
      [{ text: "Host: visitstats.example" }],
      [{ text: "Authorization: " }, { text: "Basic Ym90aWZ5OnMzY3IzdA==", color: "#ffd166" }],
      [],
      [{ text: "grant_type=authorization_code", color: "#c7a3ff" }],
      [{ text: "&" }, { text: "code=SplxlOBeZQQYbYS6WxSbIA", cls: "url-code" }],
      [{ text: "&" }, { text: "redirect_uri=https://app.botify.example/cb", color: "#7ee0ff" }],
    ],
    notes: [
      { line: 2, text: "Botify proves who it is", color: "#ffd166" },
      { line: 4, text: "I'm trading a code", color: "#c7a3ff" },
      { line: 5, text: "from the redirect · single use", color: "var(--front)" },
      { line: 6, text: "must match the first request", color: "#7ee0ff" },
    ],
  },
  {
    lines: [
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
      { line: 6, text: "what Jean-Bob agreed to", color: "#ff8fab" },
    ],
  },
];

const API_FACES = [
  {
    lines: [
      [{ text: "GET /v1/visits?site=acme.com" }],
      [{ text: "Host: api.visitstats.example" }],
      [{ text: "Authorization: " }, { text: "Bearer eyJhbGciOi…", color: ACCESS_TOKEN }],
    ],
  },
  {
    lines: [[{ text: "HTTP/1.1 200 OK" }], [{ text: '{ "visits": 48213 }' }]],
  },
];

export const authCodeSceneBeats: Beat<SceneCtx>[] = [
  {
    id: "start",
    async run(ctx, instant) {
      const { world } = ctx;
      await world.look(FULL, true);
      server(world, "botify", { label: "Botify", role: "client", ...POS.botify, accent: true });
      visitStats(world, "visitstats", [
        { id: "ep-authorize", label: "/authorize", y: 740 },
        { id: "ep-token", label: "/token", y: 840 },
        { id: "ep-visits", label: "/v1/visits", y: 1080 },
      ]);
      person(world, "jean-bob", { label: "Jean-Bob", role: "resource owner", ...POS.jeanBob });
      ctx.browser = browser(world, "browser", POS.browser);
      ctx.browser.setUrl([{ text: "app.botify.example/settings/integrations" }]);
      botifyPage(ctx.browser.page, "connect");
      await fadeIn(world.layers.actors.children, instant, { duration: 0.6 });
    },
  },
  {
    id: "connect-click",
    async run(ctx, instant) {
      const { world } = ctx;
      await pressButton(ctx.browser!, instant);
      const card = httpCard(world, "msg", "front", [
        [{ text: "GET /connect/visitstats" }],
        [{ text: "Host: app.botify.example" }],
      ]);
      await drawLane(world, "frontIn", instant);
      await showOnLane(world, card, "frontIn", 0.84, instant);
    },
  },
  {
    id: "connect-to-botify",
    run: ({ world }, instant) => rideLane(world, "msg", "frontIn", 0.84, 0.06, instant),
  },
  {
    id: "302-appears",
    async run({ world }, instant) {
      await dismiss(world, "msg", instant);
      const card = httpCard(world, "msg", "front", [
        [{ text: "302 Found" }],
        [{ text: "Location: https://visitstats.example" }],
        [{ text: "  /authorize?response_type=code&…" }],
      ]);
      await showOnLane(world, card, "frontIn", 0.06, instant);
    },
  },
  {
    id: "302-to-browser",
    async run(ctx, instant) {
      await rideLane(ctx.world, "msg", "frontIn", 0.06, 0.84, instant);
      ctx.browser!.setUrl(AUTHORIZE_URL);
      ctx.browser!.page.replaceChildren();
      await fadeIn(ctx.browser!.url, instant, { duration: 0.4 });
    },
  },
  {
    id: "url-expand",
    async run(ctx, instant) {
      const { world } = ctx;
      void dismiss(world, "msg", instant);
      await Promise.all([world.look(DETAIL, instant), focus(world, 0.15, instant)]);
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
      await growFromAddressBar(ctx.url.group, ctx.browser!.urlOrigin, instant);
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
    async run({ world }, instant) {
      await dismiss(world, "url", instant);
      await Promise.all([world.look(FULL, instant), focus(world, 1, instant)]);
      const card = httpCard(world, "msg", "front", [
        [{ text: "GET /authorize?response_type=code&…" }],
        [{ text: "Host: visitstats.example" }],
      ]);
      await drawLane(world, "frontOut", instant);
      await showOnLane(world, card, "frontOut", 0.16, instant);
    },
  },
  {
    id: "authorize-to-as",
    async run({ world }, instant) {
      await rideLane(world, "msg", "frontOut", 0.16, 0.86, instant);
      await ping(world, "ep-authorize", instant);
    },
  },
  {
    id: "consent-page",
    async run(ctx, instant) {
      await dismiss(ctx.world, "msg", instant);
      consentPage(ctx.browser!.page);
      await fadeIn(ctx.browser!.page, instant, { duration: 0.6 });
    },
  },
  {
    id: "allow",
    async run(ctx, instant) {
      await pressButton(ctx.browser!, instant);
      const card = httpCard(ctx.world, "msg", "front", [
        [{ text: "302 Found" }],
        [{ text: "Location: https://app.botify.example/cb" }],
        [{ text: "  ?" }, { text: "code=SplxlOBeZQQYbYS6WxSbIA", cls: "url-code" }, { text: "&state=x7Kp2" }],
      ]);
      await showOnLane(ctx.world, card, "frontOut", 0.86, instant);
    },
  },
  {
    id: "302-code-to-browser",
    async run(ctx, instant) {
      await rideLane(ctx.world, "msg", "frontOut", 0.86, 0.16, instant);
      ctx.browser!.setUrl(CALLBACK_URL);
      ctx.browser!.page.replaceChildren();
      await fadeIn(ctx.browser!.url, instant, { duration: 0.4 });
    },
  },
  {
    id: "get-callback",
    async run(ctx, instant) {
      const { world } = ctx;
      await dismiss(world, "msg", instant);
      botifyPage(ctx.browser!.page, "loading");
      void fadeIn(ctx.browser!.page, instant, { duration: 0.4 });
      const card = httpCard(world, "msg", "front", [
        [{ text: "GET /cb?" }, { text: "code=SplxlOBeZQQYbYS6WxSbIA", cls: "url-code" }, { text: "&state=x7Kp2" }],
        [{ text: "Host: app.botify.example" }],
      ]);
      await showOnLane(world, card, "frontIn", 0.84, instant);
    },
  },
  {
    id: "callback-to-botify",
    run: ({ world }, instant) => rideLane(world, "msg", "frontIn", 0.84, 0.06, instant),
  },
  {
    id: "post-token",
    async run(ctx, instant) {
      const { world } = ctx;
      slot(world, "back-slot", {
        channel: "back",
        ...POS.backSlot,
        width: 1110,
        height: 340,
        label: { text: "back channel", x: POS.backSlot.x + 555, y: POS.backSlot.y + 202, anchor: "end" },
      });
      void fadeIn(world.get("back-slot"), instant, { duration: 0.6 });
      void drawLane(world, "back", instant);
      const card = detailCard(world, "post", "back", TOKEN_FACES, 1040);
      const code = card.faces[0].querySelector<SVGTSpanElement>("tspan.url-code")!;
      code.style.opacity = "0";
      await cardTo(card, { ...POS.postAtBotify, s: SMALL }, true);
      await fadeIn(card.group, instant, { duration: 0.5 });
      ctx.post = card;
      const from = world.get("msg").querySelector<SVGTSpanElement>("tspan.url-code")!;
      await flyCode(world, from, code, 22 * SMALL, instant);
      await dismiss(world, "msg", instant);
    },
  },
  {
    id: "post-token-to-slot",
    async run(ctx, instant) {
      const { world } = ctx;
      await Promise.all([
        world.look(TOKEN_VIEW, instant),
        dimAll(world, OUT_OF_FOCUS_TOKEN, 0.15, instant),
        cardTo(ctx.post!, { ...POS.backSlot, s: 1 }, instant),
      ]);
    },
  },
  ...[0, 1, 2, 3].map(
    (i): Beat<SceneCtx> => ({
      id: `token-request-note-${i}`,
      run: (ctx, instant) => fadeIn(ctx.post!.notes[0][i], instant, { duration: 0.5 }),
    }),
  ),
  {
    id: "token-flip",
    async run(ctx, instant) {
      await Promise.all([flip(ctx.post!, instant), ping(ctx.world, "ep-token", instant)]);
    },
  },
  ...[0, 1, 2, 3].map(
    (i): Beat<SceneCtx> => ({
      id: `token-response-note-${i}`,
      run: (ctx, instant) => fadeIn(ctx.post!.notes[1][i], instant, { duration: 0.5 }),
    }),
  ),
  {
    id: "token-response-to-botify",
    async run(ctx, instant) {
      const { world } = ctx;
      await Promise.all([
        world.look(FULL, instant),
        dimAll(world, OUT_OF_FOCUS_TOKEN, 1, instant),
        cardTo(ctx.post!, { ...POS.postAtBotify, s: SMALL }, instant),
      ]);
      botifyPage(ctx.browser!.page, "connected");
      await fadeIn(ctx.browser!.page, instant, { duration: 0.5 });
    },
  },
  {
    id: "token-stored",
    async run({ world }, instant) {
      void dismiss(world, "post", instant);
      const card = tokenCard(world, "token", [
        ["for", "VisitStats API"],
        ["scope", "visits:read"],
        ["expires", "in 1 h"],
      ]);
      await show(card, POS.token, instant);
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
      slot(world, "api-slot", {
        channel: "api",
        ...POS.apiSlot,
        width: 680,
        height: 170,
        label: { text: "API call", x: POS.apiSlot.x + 360, y: POS.apiSlot.y + 8 },
      });
      void fadeIn(world.get("api-slot"), instant, { duration: 0.6 });
      void drawLane(world, "api", instant);
      const card = detailCard(world, "api-call", "api", API_FACES, 640);
      await cardTo(card, { ...POS.apiAtBotify, s: SMALL }, true);
      ctx.apiCall = card;
      await fadeIn(card.group, instant, { duration: 0.5 });
    },
  },
  {
    id: "api-to-slot",
    run: (ctx, instant) => cardTo(ctx.apiCall!, { ...POS.apiSlot, s: 1 }, instant),
  },
  {
    id: "api-flip",
    async run(ctx, instant) {
      await Promise.all([flip(ctx.apiCall!, instant), ping(ctx.world, "ep-visits", instant)]);
    },
  },
  {
    id: "api-response-to-botify",
    async run(ctx, instant) {
      await cardTo(ctx.apiCall!, { ...POS.apiAtBotify, s: SMALL }, instant);
      reportPage(ctx.browser!.page, true);
      await fadeIn(ctx.browser!.page, instant, { duration: 0.6 });
    },
  },
];
