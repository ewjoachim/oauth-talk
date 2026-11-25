import { gsap } from "gsap";
import { el, text, type World } from "./world";

export type Channel = "front" | "back" | "api";

export const CHANNEL_COLOR: Record<Channel, string> = {
  front: "var(--front)",
  back: "var(--back)",
  api: "var(--info)",
};

const MONO_ADVANCE = 0.6;

export function monoWidth(content: string, fontSize: number) {
  return content.length * fontSize * MONO_ADVANCE;
}

export function place(node: SVGGElement, x: number, y: number) {
  gsap.set(node, { x, y });
  return node;
}

export function serverIcon(parent: SVGGElement, x: number, y: number, scale: number) {
  const g = el("g", { class: "server", transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  for (let i = 0; i < 3; i++) {
    const uy = -59 + i * 42;
    el("rect", { class: "server-unit", x: -100, y: uy, width: 200, height: 34, rx: 6 }, g);
    el("circle", { class: "server-led", cx: -80, cy: uy + 17, r: 5 }, g);
    for (let v = 0; v < 4; v++) {
      el("line", { class: "server-vent", x1: 30 + v * 16, x2: 30 + v * 16, y1: uy + 9, y2: uy + 25 }, g);
    }
  }
  return g;
}

export type RoleKind = "user" | "client" | "as" | "api";

const ROLE_SHAPE = 10;

export function roleShape(parent: SVGElement, kind: RoleKind, cx: number, cy: number) {
  const r = ROLE_SHAPE;
  const attrs = { class: `role-shape ${kind}` };
  if (kind === "user") return el("circle", { ...attrs, cx, cy, r }, parent);
  if (kind === "client") return el("rect", { ...attrs, x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, rx: 2 }, parent);
  if (kind === "as") return el("path", { ...attrs, d: `M${cx} ${cy - r - 1} L${cx + r + 1} ${cy + r} L${cx - r - 1} ${cy + r} Z` }, parent);
  return el("path", { ...attrs, d: `M${cx} ${cy - r - 1} L${cx + r + 1} ${cy} L${cx} ${cy + r + 1} L${cx - r - 1} ${cy} Z` }, parent);
}

export function roleLabel(parent: SVGElement, content: string, x: number, y: number, kind?: RoleKind) {
  const g = el("g", { class: "role-label" }, parent);
  if (!kind) {
    text(g, content, { class: "role", "text-anchor": "middle", x, y });
    return g;
  }
  const label = text(g, content, { class: "role", "text-anchor": "middle", x: x + 14, y });
  const shape = roleShape(g, kind, 0, y - 9);
  const align = () => {
    const width = label.getComputedTextLength() || content.length * 11;
    gsap.set(shape, { x: x + 14 - width / 2 - 20 });
  };
  align();
  document.fonts.ready.then(align);
  return g;
}

export type Frame = { left: number; right: number; top: number; bottom: number };
export const DOCK = { width: 320, height: 140 };

export function provider(
  world: World,
  id: string,
  opts: {
    label: string;
    frame: Frame;
    accent?: boolean;
    headerRight?: boolean;
    divider?: number;
    roles: { text: string; x: number; y: number; kind?: RoleKind }[];
    endpoints: { id: string; label: string; x: number; y: number }[];
    docks: { id: string; x: number; y: number }[];
  },
) {
  const { left, right, top, bottom } = opts.frame;
  const g = el("g", { class: `provider${opts.accent ? " accent" : ""}` }, world.layers.actors);
  el("rect", { class: "provider-frame", x: left, y: top, width: right - left, height: bottom - top, rx: 24 }, g);
  if (opts.headerRight) {
    serverIcon(g, right - 58, top + 46, 0.36);
    text(g, opts.label, { class: "actor-label", x: right - 110, y: top + 58, "text-anchor": "end" });
  } else {
    serverIcon(g, left + 58, top + 46, 0.36);
    text(g, opts.label, { class: "actor-label", x: left + 110, y: top + 58 });
  }
  if (opts.divider) el("line", { class: "provider-divider", x1: left, x2: right, y1: opts.divider, y2: opts.divider }, g);
  for (const role of opts.roles) roleLabel(g, role.text, role.x, role.y, role.kind);
  world.add(id, g);
  for (const dock of opts.docks) {
    const d = el("g", { class: "dock" }, g);
    el("rect", { x: dock.x - DOCK.width / 2, y: dock.y - DOCK.height / 2, ...DOCK, rx: 22 }, d);
    world.add(dock.id, d);
  }
  for (const endpoint of opts.endpoints) {
    const pill = el("g", { class: "endpoint" }, g);
    el("rect", { x: endpoint.x - 90, y: endpoint.y - 24, width: 180, height: 48, rx: 24 }, pill);
    text(pill, endpoint.label, { x: endpoint.x, y: endpoint.y + 8, "text-anchor": "middle" });
    world.add(endpoint.id, pill);
  }
  return g;
}

export function person(world: World, id: string, opts: { label: string; role?: string; kind?: RoleKind; x: number; y: number }) {
  const g = place(el("g", { class: "person" }, world.layers.actors), opts.x, opts.y);
  el("circle", { cx: 0, cy: -34, r: 18 }, g);
  el("path", { d: "M-32 20 Q-32 -8 0 -8 Q32 -8 32 20 Z" }, g);
  text(g, opts.label, { class: "person-label", "text-anchor": "middle", y: 56 });
  if (opts.role) roleLabel(g, opts.role, 0, 86, opts.kind);
  return world.add(id, g);
}

export type UrlSegment = { text: string; cls?: string; color?: string };

export type Browser = {
  group: SVGGElement;
  page: SVGGElement;
  url: SVGTextElement;
  setUrl: (segments: UrlSegment[]) => void;
  urlOrigin: { x: number; y: number };
};

export const BROWSER = { width: 600, height: 300, urlFont: 22 };

export function browser(world: World, id: string, opts: { x: number; y: number; label?: string }): Browser {
  const { width, height } = BROWSER;
  const g = place(el("g", { class: "browser" }, world.layers.actors), opts.x, opts.y);
  el("rect", { class: "browser-frame", x: -width / 2, y: -height / 2, width, height, rx: 18 }, g);
  el("line", { class: "browser-divider", x1: -width / 2, x2: width / 2, y1: -height / 2 + 52, y2: -height / 2 + 52 }, g);
  for (const [i, color] of ["#ff5f57", "#febc2e", "#28c840"].entries()) {
    el("circle", { cx: -width / 2 + 26 + i * 22, cy: -height / 2 + 26, r: 7, fill: color }, g);
  }
  el("rect", { class: "address-bar", x: -width / 2 + 100, y: -height / 2 + 9, width: width - 120, height: 34, rx: 17 }, g);
  const urlX = -width / 2 + 116;
  const urlY = -height / 2 + 33;
  const url = el("text", { class: "url", x: urlX, y: urlY }, g);
  const page = el("g", { class: "page" }, g);
  text(g, opts.label ?? "browser", { class: "role", "text-anchor": "middle", y: height / 2 + 36 });
  world.add(id, g);

  return {
    group: g,
    page,
    url,
    urlOrigin: { x: opts.x + urlX, y: opts.y + urlY },
    setUrl(segments) {
      url.replaceChildren();
      for (const segment of segments) {
        const span = el("tspan", segment.cls ? { class: segment.cls } : {}, url);
        span.textContent = segment.text;
      }
    },
  };
}

export function lane(
  world: World,
  id: string,
  opts: { channel: Channel; d: string; arrow?: "start" | "end" | "both"; label?: { lines: string[]; x: number; y: number } },
) {
  const g = el("g", {}, world.layers.lanes);
  const path = el("path", { class: `lane ${opts.channel}`, d: opts.d }, g);
  if (opts.arrow === "end" || opts.arrow === "both") path.setAttribute("marker-end", world.url(`arrow-${opts.channel}`));
  if (opts.arrow === "start" || opts.arrow === "both") path.setAttribute("marker-start", world.url(`arrow-${opts.channel}`));
  if (opts.label) {
    opts.label.lines.forEach((line, i) => {
      text(g, line, {
        class: "lane-label",
        x: opts.label!.x,
        y: opts.label!.y + i * 28,
        "text-anchor": "middle",
        fill: CHANNEL_COLOR[opts.channel],
      });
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

export function tokenCard(world: World, id: string, fields: [string, string][]) {
  const g = el("g", { class: "token-card" }, world.layers.objects);
  g.setAttribute("opacity", "0");
  el("rect", { class: "card-body", x: -150, y: -95, width: 300, height: 190, rx: 18 }, g);
  el("rect", { class: "card-chip", x: -126, y: -70, width: 44, height: 34, rx: 6 }, g);
  text(g, "ACCESS TOKEN", { class: "card-title", x: -68, y: -45 });
  fields.forEach(([name, value], i) => {
    text(g, name, { class: "card-field", x: -126, y: i * 32 });
    text(g, value, { class: "card-value", x: -30, y: i * 32 });
  });
  return world.add(id, g);
}

export type UrlPart = { node: SVGTextElement; separator?: SVGTextElement; color: string; explanation: string };

export function expandedUrl(
  world: World,
  id: string,
  opts: {
    base: string;
    params: { text: string; color: string; explanation: string }[];
    lineBreaksBefore: number[];
    x: number;
    y: number;
    fontSize: number;
    lineHeight: number;
    box: { x: number; y: number; width: number; height: number };
  },
) {
  const g = el("g", { class: "expanded-url" }, world.layers.objects);
  const box = el("rect", { class: "url-box", rx: 20, ...opts.box }, g);
  const { fontSize } = opts;
  let x = opts.x;
  let y = opts.y;
  const base = text(g, opts.base, { x, y, class: "url-big" });
  x += monoWidth(opts.base, fontSize);
  const parts: UrlPart[] = opts.params.map((param, i) => {
    if (opts.lineBreaksBefore.includes(i)) {
      x = opts.x;
      y += opts.lineHeight;
    }
    const separator = text(g, i === 0 ? "?" : "&", { x, y, class: "url-big url-separator" });
    x += monoWidth("?", fontSize);
    const node = text(g, param.text, { x, y, class: "url-big" });
    x += monoWidth(param.text, fontSize);
    return { node, separator, color: param.color, explanation: param.explanation };
  });
  world.add(id, g);
  return { group: g, box, base, parts };
}

export type Note = { line: number; text: string; color: string };
export type CardFace = { brief: UrlSegment[][]; detail: UrlSegment[][]; notes?: Note[] };
type Size = { width: number; height: number };
export type ExchangeCard = {
  group: SVGGElement;
  inner: SVGGElement;
  frame: SVGRectElement;
  halo: SVGRectElement;
  faces: { root: SVGGElement; brief: SVGGElement; detail: SVGGElement; notes: SVGTextElement[] }[];
  size: { brief: Size; detail: Size };
  state: { sx: number; k: number; home: { x: number; y: number } };
};

export const BRIEF = { width: 290, height: 110, line: 36, font: 26 };
export const DETAIL_SCALE = 0.6;
const DETAIL_LINE = 36;
export const HALO = 40;

function segments(row: SVGTextElement, line: UrlSegment[]) {
  for (const segment of line) {
    const attrs: Record<string, string> = {};
    if (segment.cls) attrs.class = segment.cls;
    if (segment.color) attrs.fill = segment.color;
    el("tspan", attrs, row).textContent = segment.text;
  }
}

export function widthFor(lines: UrlSegment[][], fontSize = 22) {
  const longest = Math.max(...lines.map((line) => line.reduce((n, seg) => n + seg.text.length, 0)));
  return longest * fontSize * MONO_ADVANCE + 56;
}

export function rectFor(size: Size, margin = 0) {
  return { x: -size.width / 2 - margin, y: -size.height / 2 - margin, width: size.width + 2 * margin, height: size.height + 2 * margin };
}

export function exchangeCard(world: World, id: string, channel: Channel, faces: CardFace[], detailWidth?: number): ExchangeCard {
  const group = el("g", { class: "detail-card" }, world.layers.objects);
  group.setAttribute("opacity", "0");
  const inner = el("g", {}, group);
  const width = detailWidth ?? Math.max(...faces.map((face) => widthFor(face.detail)));
  const height = Math.max(...faces.map((face) => face.detail.length)) * DETAIL_LINE + 40;
  const brief = { width: BRIEF.width, height: BRIEF.height };
  const detail = {
    width: Math.max(brief.width, width * DETAIL_SCALE),
    height: Math.max(brief.height, height * DETAIL_SCALE),
  };
  const halo = el("rect", { class: "halo", rx: 40, filter: world.url("halo"), ...rectFor(brief, HALO) }, inner);
  const frame = el("rect", { class: "card", rx: 16, stroke: CHANNEL_COLOR[channel], ...rectFor(brief) }, inner);
  const built = faces.map((face, f) => {
    const root = el("g", {}, inner);
    if (f > 0) root.style.display = "none";
    const briefGroup = el("g", { class: "brief" }, root);
    face.brief.forEach((line, i) => {
      const y = -BRIEF.height / 2 + 46 + i * BRIEF.line + (face.brief.length === 1 ? BRIEF.line / 2 : 0);
      segments(el("text", { x: -BRIEF.width / 2 + 22, y, class: i === 0 ? "http-first" : "" }, briefGroup), line);
    });
    const detailGroup = el("g", { transform: `scale(${DETAIL_SCALE})`, opacity: 0 }, root);
    const lineY = (i: number) => -height / 2 + 46 + i * DETAIL_LINE;
    face.detail.forEach((line, i) => {
      segments(el("text", { x: -width / 2 + 24, y: lineY(i), class: i === 0 ? "http-first" : "" }, detailGroup), line);
    });
    const notes = (face.notes ?? []).map((note) =>
      text(detailGroup, note.text, { class: "detail-note", x: width / 2 - 380, y: lineY(note.line), style: `fill: ${note.color}`, opacity: 0 }),
    );
    return { root, brief: briefGroup, detail: detailGroup, notes };
  });
  world.add(id, group);
  return { group, inner, frame, halo, faces: built, size: { brief, detail }, state: { sx: 1, k: 1, home: { x: 0, y: 0 } } };
}
