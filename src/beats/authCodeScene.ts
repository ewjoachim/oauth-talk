import { gsap } from "gsap";
import type { Beat } from "../engine/deck";
import {
  actor,
  browser,
  codeStub,
  dot,
  key,
  lane,
  magnifier,
  pathOf,
  person,
  tokenCard,
  type Browser,
  type Channel,
} from "../scene/objects";
import { el, fadeIn, text, to, travel, wait, type Hop, type View, type World } from "../scene/world";

export type SceneCtx = { world: World; browser?: Browser };

const FULL: View = { x: 960, y: 560, zoom: 0.9 };
const BROWSER_CLOSE: View = { x: 960, y: 440, zoom: 1.4 };

const POS = {
  botify: { x: 300, y: 620 },
  as: { x: 1620, y: 620 },
  api: { x: 1620, y: 940 },
  browser: { x: 960, y: 270 },
  jeanBob: { x: 520, y: 120 },
  codeAtBotify: { x: 600, y: 460 },
  cardAtBotify: { x: 640, y: 790 },
  cardAtApi: { x: 1250, y: 820 },
};

const SECTION_2 = "2 · Core model";
const SECTION_3 = "3 · Grants";

function hop(world: World, laneId: string, reverse = false): Hop {
  return { path: pathOf(world, laneId), reverse };
}

async function message(world: World, channel: Channel, hops: Hop[], instant: boolean) {
  if (instant) return;
  const d = dot(world, channel);
  await travel(d, hops, false);
  await to(d, { opacity: 0, duration: 0.3 }, false);
  d.remove();
}

async function drawLane(world: World, id: string, instant: boolean) {
  const group = world.get(id);
  const path = pathOf(world, id);
  const labels = group.querySelectorAll("text");
  if (instant) return;
  const length = path.getTotalLength();
  gsap.set(labels, { opacity: 0 });
  const dash = getComputedStyle(path).strokeDasharray;
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  await to(path, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, false);
  path.style.strokeDasharray = dash === "none" ? "" : dash;
  path.style.strokeDashoffset = "";
  await fadeIn(labels, false, { duration: 0.6 });
}

function consentPage(page: SVGGElement) {
  page.replaceChildren();
  text(page, "VisitStats", { class: "page-brand", x: -250, y: -76 });
  text(page, "Sign in as jean-bob@acme.com", { class: "page-muted", x: -250, y: -44 });
  el("rect", { class: "page-field", x: -250, y: -26, width: 300, height: 40, rx: 8 }, page);
  text(page, "••••••••••", { class: "page-muted", x: -234, y: 2 });
  text(page, "Botify wants to read your visits", { class: "page-text", x: -250, y: 60 });
  const button = el("g", { class: "page-button" }, page);
  el("rect", { x: -250, y: 82, width: 120, height: 44, rx: 10 }, button);
  text(button, "Allow", { x: -190, y: 111, "text-anchor": "middle" });
  return button;
}

function cardFaceVisible(card: SVGGElement, visible: boolean, instant: boolean) {
  const face = card.querySelector(".face");
  if (!face) return Promise.resolve();
  return to(face, { opacity: visible ? 1 : 0, duration: 0.5 }, instant);
}

export const authCodeSceneBeats: Beat<SceneCtx>[] = [
  {
    id: "2.1",
    section: SECTION_2,
    title: "Four roles",
    async run({ world }, instant) {
      await world.look(FULL, true);
      const nodes = [
        actor(world, "botify", { label: "Botify", role: "client", ...POS.botify, width: 260, accent: true }),
        actor(world, "as", { label: "VisitStats", role: "authorization server", ...POS.as, width: 300 }),
        actor(world, "api", { label: "VisitStats API", role: "resource server", ...POS.api, width: 300 }),
        person(world, "jean-bob", { label: "Jean-Bob", role: "resource owner", ...POS.jeanBob }),
      ];
      for (const node of nodes) {
        void fadeIn(node, instant);
        await wait(0.35, instant);
      }
    },
  },
  {
    id: "2.5",
    section: SECTION_2,
    title: "Front channel vs back channel",
    async run(ctx, instant) {
      const { world } = ctx;
      ctx.browser = browser(world, "browser", POS.browser);
      await fadeIn(ctx.browser.group, instant);
      lane(world, "front-in", { channel: "front", d: "M300 560 Q300 270 660 270" });
      lane(world, "front-out", {
        channel: "front",
        d: "M1260 270 Q1620 270 1620 560",
        label: { text: "front channel · through the browser", x: 960, y: 530 },
      });
      lane(world, "back", {
        channel: "back",
        d: "M430 620 L1470 620",
        arrow: true,
        label: { text: "back channel · direct", x: 950, y: 666 },
      });
      void drawLane(world, "front-in", instant);
      await drawLane(world, "front-out", instant);
      await drawLane(world, "back", instant);
    },
  },
  {
    id: "3.1",
    section: SECTION_3,
    title: "Send Jean-Bob to /authorize",
    async run(ctx, instant) {
      const { world } = ctx;
      const b = ctx.browser!;
      await message(world, "front", [hop(world, "front-in")], instant);
      const url = b.setUrl("visitstats.example/authorize?response_type=code&…");
      void fadeIn(url, instant, { duration: 0.4 });
      await world.look(BROWSER_CLOSE, instant);
      const mag = magnifier(world, "authorize-params", {
        x: 960,
        y: 480,
        width: 1080,
        from: { x: POS.browser.x, y: POS.browser.y + 170 },
        rows: [
          ["response_type=code", "send me back a code"],
          ["client_id=botify", "who is asking"],
          ["redirect_uri=app.botify.example/cb", "where to send the answer"],
          ["scope=visits:read", "what for"],
          ["state=x7Kp2", "ties the answer to this request"],
        ],
      });
      gsap.set(mag.rows, { opacity: 0 });
      await fadeIn(mag.group.querySelectorAll(".magnifier-panel, .magnifier-link"), instant, { duration: 0.5 });
      for (const row of mag.rows) {
        await fadeIn(row, instant, { duration: 0.5 });
        await wait(0.25, instant);
      }
    },
  },
  {
    id: "3.2",
    section: SECTION_3,
    title: "Jean-Bob logs in and consents",
    async run(ctx, instant) {
      const { world } = ctx;
      const b = ctx.browser!;
      await to(world.get("authorize-params"), { opacity: 0, duration: 0.5 }, instant);
      world.remove("authorize-params");
      await world.look(FULL, instant);
      await message(world, "front", [hop(world, "front-out")], instant);
      consentPage(b.page);
      await fadeIn(b.page, instant);
    },
  },
  {
    id: "3.3",
    section: SECTION_3,
    title: "A code comes back through the browser",
    async run(ctx, instant) {
      const { world } = ctx;
      const b = ctx.browser!;
      const button = b.page.querySelector(".page-button rect");
      if (button && !instant) {
        await to(button, { scale: 0.92, svgOrigin: "-190 104", duration: 0.12, yoyo: true, repeat: 1 }, false);
      }
      const stub = codeStub(world, "code");
      gsap.set(stub, { x: POS.as.x, y: POS.as.y - 100 });
      await fadeIn(stub, instant, { duration: 0.4 });
      await cardFaceVisible(stub, false, instant);
      await travel(stub, [hop(world, "front-out", true)], instant);
      const url = b.setUrl("app.botify.example/cb?code=SplxlOBe…&state=x7Kp2");
      void fadeIn(url, instant, { duration: 0.4 });
      await to(b.page, { opacity: 0.25, duration: 0.4 }, instant);
      await travel(stub, [hop(world, "front-in", true)], instant);
      await to(stub, { x: POS.codeAtBotify.x, y: POS.codeAtBotify.y, duration: 0.6 }, instant);
      await cardFaceVisible(stub, true, instant);
      const note = el("g", { class: "object-note" }, world.layers.objects);
      text(note, "short-lived · single use", { x: POS.codeAtBotify.x, y: POS.codeAtBotify.y + 56, "text-anchor": "middle" });
      world.add("code-note", note);
      await fadeIn(note, instant);
    },
  },
  {
    id: "3.4",
    section: SECTION_3,
    title: "Code → token, on the back channel",
    async run(ctx, instant) {
      const { world } = ctx;
      world.remove("code-note");
      const stub = world.get("code");
      const secret = key(world, "secret");
      gsap.set(secret, { x: POS.codeAtBotify.x + 84, y: POS.codeAtBotify.y });
      await fadeIn(secret, instant);
      await wait(0.4, instant);

      const bundle = el("g", {}, world.layers.objects);
      gsap.set(bundle, { x: POS.codeAtBotify.x, y: POS.codeAtBotify.y });
      gsap.set(stub, { x: 0, y: 0 });
      gsap.set(secret, { x: 84, y: 0 });
      bundle.append(stub, secret);
      await cardFaceVisible(stub, false, instant);
      await to(bundle, { x: 430, y: 620, duration: 0.5 }, instant);
      await travel(bundle, [hop(world, "back")], instant, 1.2);

      await to(bundle, { opacity: 0, scale: 0.4, duration: 0.4 }, instant);
      bundle.remove();
      world.remove("code");
      world.remove("secret");

      const card = tokenCard(world, "token", [
        ["for", "VisitStats API"],
        ["scope", "visits:read"],
        ["expires", "in 1 h"],
      ]);
      gsap.set(card.group, { x: 1470, y: 620, opacity: 0, scale: 0.4 });
      gsap.set(card.face, { opacity: 0 });
      await to(card.group, { opacity: 1, scale: 1, duration: 0.5 }, instant);
      await travel(card.group, [hop(world, "back", true)], instant, 1.2);
      await to(card.group, { x: POS.cardAtBotify.x, y: POS.cardAtBotify.y, duration: 0.6 }, instant);
      await cardFaceVisible(card.group, true, instant);
    },
  },
  {
    id: "3.5",
    section: SECTION_3,
    title: "Calling the API",
    async run({ world }, instant) {
      lane(world, "api", {
        channel: "api",
        d: "M200 680 Q200 940 460 940 L1470 940",
        arrow: true,
        label: { text: "API call", x: 950, y: 986 },
      });
      await drawLane(world, "api", instant);
      const card = world.get("token");
      await cardFaceVisible(card, false, instant);
      await to(card, { x: 200, y: 680, duration: 0.8 }, instant);
      await travel(card, [{ path: pathOf(world, "api") }], instant, 1.1);
      await to(card, { x: POS.cardAtApi.x, y: POS.cardAtApi.y, duration: 0.5 }, instant);
      await cardFaceVisible(card, true, instant);
      const box = world.get("api").querySelector("rect");
      if (box && !instant) await to(box, { strokeWidth: 6, duration: 0.3, yoyo: true, repeat: 1 }, false);
      await message(world, "api", [hop(world, "api", true)], instant);
    },
  },
];
