import { gsap } from "gsap";
import { el, text, type World } from "./world";

export type Channel = "front" | "back" | "api";

export const CHANNEL_COLOR: Record<Channel, string> = {
  front: "var(--front)",
  back: "var(--back)",
  api: "var(--info)",
};

function place(node: SVGGElement, x: number, y: number) {
  gsap.set(node, { x, y });
  return node;
}

export function actor(
  world: World,
  id: string,
  opts: { label: string; role: string; x: number; y: number; width: number; accent?: boolean },
) {
  const g = place(el("g", { class: "actor" }, world.layers.actors), opts.x, opts.y);
  el(
    "rect",
    {
      class: `actor-box${opts.accent ? " accent" : ""}`,
      x: -opts.width / 2,
      y: -60,
      width: opts.width,
      height: 120,
      rx: 20,
    },
    g,
  );
  text(g, opts.label, { class: "actor-label", "text-anchor": "middle", y: 11 });
  text(g, opts.role, { class: "role", "text-anchor": "middle", y: 100 });
  return world.add(id, g);
}

export function person(world: World, id: string, opts: { label: string; role: string; x: number; y: number }) {
  const g = place(el("g", { class: "person" }, world.layers.actors), opts.x, opts.y);
  el("circle", { cx: 0, cy: -34, r: 18 }, g);
  el("path", { d: "M-32 20 Q-32 -8 0 -8 Q32 -8 32 20 Z" }, g);
  text(g, opts.label, { class: "person-label", "text-anchor": "middle", y: 56 });
  text(g, opts.role, { class: "role", "text-anchor": "middle", y: 86 });
  return world.add(id, g);
}

export type Browser = {
  group: SVGGElement;
  setUrl: (url: string) => SVGTextElement;
  page: SVGGElement;
  addressBar: { x: number; y: number };
};

export const BROWSER_SIZE = { width: 600, height: 340 };

export function browser(world: World, id: string, opts: { x: number; y: number }): Browser {
  const { width, height } = BROWSER_SIZE;
  const g = place(el("g", { class: "browser" }, world.layers.actors), opts.x, opts.y);
  el("rect", { class: "browser-frame", x: -width / 2, y: -height / 2, width, height, rx: 18 }, g);
  el("line", { class: "browser-divider", x1: -width / 2, x2: width / 2, y1: -height / 2 + 52, y2: -height / 2 + 52 }, g);
  for (const [i, color] of ["#ff5f57", "#febc2e", "#28c840"].entries()) {
    el("circle", { cx: -width / 2 + 26 + i * 22, cy: -height / 2 + 26, r: 7, fill: color }, g);
  }
  el(
    "rect",
    { class: "address-bar", x: -width / 2 + 100, y: -height / 2 + 12, width: width - 120, height: 28, rx: 14 },
    g,
  );
  const urlLayer = el("g", {}, g);
  const page = el("g", { class: "page" }, g);
  text(g, "browser", { class: "role", "text-anchor": "middle", y: height / 2 + 40 });
  world.add(id, g);

  return {
    group: g,
    page,
    addressBar: { x: opts.x, y: opts.y - height / 2 + 26 },
    setUrl(url: string) {
      urlLayer.replaceChildren();
      return text(urlLayer, url, { class: "url", x: -width / 2 + 116, y: -height / 2 + 32 });
    },
  };
}

export function lane(
  world: World,
  id: string,
  opts: { channel: Channel; d: string; arrow?: boolean; label?: { text: string; x: number; y: number } },
) {
  const g = el("g", {}, world.layers.lanes);
  const path = el("path", { class: `lane ${opts.channel}`, d: opts.d }, g);
  if (opts.arrow) path.setAttribute("marker-end", `url(#arrow-${opts.channel})`);
  if (opts.label) {
    text(g, opts.label.text, {
      class: "lane-label",
      x: opts.label.x,
      y: opts.label.y,
      "text-anchor": "middle",
      fill: CHANNEL_COLOR[opts.channel],
    });
  }
  world.add(id, g);
  return { group: g, path };
}

export function pathOf(world: World, id: string) {
  const path = world.get(id).querySelector("path");
  if (!path) throw new Error(`lane ${id} has no path`);
  return path;
}

export function dot(world: World, channel: Channel) {
  const g = el("g", { class: "dot" }, world.layers.objects);
  el("circle", { r: 22, fill: CHANNEL_COLOR[channel], opacity: 0.25 }, g);
  el("circle", { r: 10, fill: CHANNEL_COLOR[channel] }, g);
  return g;
}

export function codeStub(world: World, id: string) {
  const g = el("g", { class: "code-stub" }, world.layers.objects);
  el("path", { d: "M-46 -24 H46 V-8 A8 8 0 0 0 46 8 V24 H-46 V8 A8 8 0 0 0 -46 -8 Z" }, g);
  const face = el("g", { class: "face" }, g);
  text(face, "code", { "text-anchor": "middle", y: 8 });
  return world.add(id, g);
}

export function key(world: World, id: string) {
  const g = el("g", { class: "key" }, world.layers.objects);
  el("circle", { cx: -16, cy: 0, r: 14 }, g);
  el("path", { d: "M-2 0 H34 M24 0 V12 M32 0 V9" }, g);
  return world.add(id, g);
}

export type TokenCard = { group: SVGGElement; face: SVGGElement; fields: SVGTextElement[] };

export function tokenCard(world: World, id: string, fields: [string, string][]): TokenCard {
  const g = el("g", { class: "token-card" }, world.layers.objects);
  el("rect", { class: "card-body", x: -150, y: -95, width: 300, height: 190, rx: 18 }, g);
  el("rect", { class: "card-chip", x: -126, y: -70, width: 44, height: 34, rx: 6 }, g);
  const face = el("g", { class: "face" }, g);
  text(face, "ACCESS TOKEN", { class: "card-title", x: -68, y: -45 });
  const rows = fields.map(([name, value], i) => {
    text(face, name, { class: "card-field", x: -126, y: 0 + i * 32 });
    return text(face, value, { class: "card-value", x: -30, y: 0 + i * 32 });
  });
  world.add(id, g);
  return { group: g, face, fields: rows };
}

export function magnifier(
  world: World,
  id: string,
  opts: { x: number; y: number; width: number; rows: [string, string][]; from: { x: number; y: number } },
) {
  const g = el("g", { class: "magnifier" }, world.layers.overlay);
  const height = 56 + opts.rows.length * 46;
  const top = opts.y;
  const left = opts.x - opts.width / 2;
  el("path", { class: "magnifier-link", d: `M${opts.from.x} ${opts.from.y} L${opts.x} ${top}` }, g);
  el("rect", { class: "magnifier-panel", x: left, y: top, width: opts.width, height, rx: 20 }, g);
  const rows = opts.rows.map(([code, meaning], i) => {
    const row = el("g", {}, g);
    const y = top + 56 + i * 46;
    text(row, code, { class: "magnifier-code", x: left + 36, y });
    text(row, meaning, { class: "magnifier-meaning", x: left + opts.width * 0.56, y });
    return row;
  });
  world.add(id, g);
  return { group: g, rows };
}
