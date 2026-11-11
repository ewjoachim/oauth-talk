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

export function server(
  world: World,
  id: string,
  opts: { label: string; role: string; x: number; y: number; accent?: boolean },
) {
  const g = place(el("g", { class: `server${opts.accent ? " accent" : ""}` }, world.layers.actors), opts.x, opts.y);
  for (let i = 0; i < 3; i++) {
    const y = -59 + i * 42;
    el("rect", { class: "server-unit", x: -100, y, width: 200, height: 34, rx: 6 }, g);
    el("circle", { class: "server-led", cx: -80, cy: y + 17, r: 5 }, g);
    el("circle", { class: "server-led dim", cx: -64, cy: y + 17, r: 5 }, g);
    for (let v = 0; v < 4; v++) {
      el("line", { class: "server-vent", x1: 30 + v * 16, x2: 30 + v * 16, y1: y + 9, y2: y + 25 }, g);
    }
  }
  text(g, opts.label, { class: "actor-label", "text-anchor": "middle", y: 98 });
  text(g, opts.role, { class: "role", "text-anchor": "middle", y: 128 });
  return world.add(id, g);
}

export const VISITSTATS = { left: 1500, right: 1880, top: 630, divider: 935, bottom: 1170 };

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

export function visitStats(world: World, id: string, endpoints: { id: string; label: string; y: number }[]) {
  const { left, right, top, divider, bottom } = VISITSTATS;
  const center = (left + right) / 2;
  const g = el("g", { class: "visitstats" }, world.layers.actors);
  el("rect", { class: "provider-frame", x: left, y: top, width: right - left, height: bottom - top, rx: 24 }, g);
  serverIcon(g, left + 58, top + 46, 0.36);
  text(g, "VisitStats", { class: "actor-label", x: left + 110, y: top + 58 });
  el("line", { class: "provider-divider", x1: left, x2: right, y1: divider, y2: divider }, g);
  text(g, "authorization server", { class: "role", "text-anchor": "middle", x: center, y: divider - 20 });
  text(g, "API · resource server", { class: "role", "text-anchor": "middle", x: center, y: bottom - 20 });
  world.add(id, g);
  for (const endpoint of endpoints) {
    const pill = el("g", { class: "endpoint" }, g);
    el("rect", { x: left + 20, y: endpoint.y - 24, width: 200, height: 48, rx: 24 }, pill);
    text(pill, endpoint.label, { x: left + 120, y: endpoint.y + 8, "text-anchor": "middle" });
    world.add(endpoint.id, pill);
  }
  return g;
}

export function person(world: World, id: string, opts: { label: string; role: string; x: number; y: number }) {
  const g = place(el("g", { class: "person" }, world.layers.actors), opts.x, opts.y);
  el("circle", { cx: 0, cy: -34, r: 18 }, g);
  el("path", { d: "M-32 20 Q-32 -8 0 -8 Q32 -8 32 20 Z" }, g);
  text(g, opts.label, { class: "person-label", "text-anchor": "middle", y: 56 });
  text(g, opts.role, { class: "role", "text-anchor": "middle", y: 86 });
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

export const BROWSER = { width: 600, height: 300, urlFont: 15 };

export function browser(world: World, id: string, opts: { x: number; y: number }): Browser {
  const { width, height } = BROWSER;
  const g = place(el("g", { class: "browser" }, world.layers.actors), opts.x, opts.y);
  el("rect", { class: "browser-frame", x: -width / 2, y: -height / 2, width, height, rx: 18 }, g);
  el("line", { class: "browser-divider", x1: -width / 2, x2: width / 2, y1: -height / 2 + 52, y2: -height / 2 + 52 }, g);
  for (const [i, color] of ["#ff5f57", "#febc2e", "#28c840"].entries()) {
    el("circle", { cx: -width / 2 + 26 + i * 22, cy: -height / 2 + 26, r: 7, fill: color }, g);
  }
  el("rect", { class: "address-bar", x: -width / 2 + 100, y: -height / 2 + 12, width: width - 120, height: 28, rx: 14 }, g);
  const urlX = -width / 2 + 116;
  const urlY = -height / 2 + 32;
  const url = el("text", { class: "url", x: urlX, y: urlY }, g);
  const page = el("g", { class: "page" }, g);
  text(g, "browser", { class: "role", "text-anchor": "middle", y: height / 2 + 36 });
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
  if (opts.arrow === "end" || opts.arrow === "both") path.setAttribute("marker-end", `url(#arrow-${opts.channel})`);
  if (opts.arrow === "start" || opts.arrow === "both") path.setAttribute("marker-start", `url(#arrow-${opts.channel})`);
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

export function httpCard(world: World, id: string, channel: Channel, lines: UrlSegment[][]) {
  const g = el("g", { class: "http-card" }, world.layers.objects);
  g.setAttribute("opacity", "0");
  const fontSize = 20;
  const longest = Math.max(...lines.map((line) => line.reduce((n, s) => n + s.text.length, 0)));
  const width = longest * fontSize * MONO_ADVANCE + 48;
  const height = lines.length * 32 + 28;
  el("rect", { class: "halo", x: -width / 2 - 40, y: -height / 2 - 40, width: width + 80, height: height + 80, rx: 40 }, g);
  el("rect", { class: "card", x: -width / 2, y: -height / 2, width, height, rx: 14, stroke: CHANNEL_COLOR[channel] }, g);
  lines.forEach((line, i) => {
    const row = el("text", { x: -width / 2 + 24, y: -height / 2 + 40 + i * 32, class: i === 0 ? "http-first" : "" }, g);
    for (const segment of line) {
      const span = el("tspan", segment.cls ? { class: segment.cls } : {}, row);
      span.textContent = segment.text;
    }
  });
  return world.add(id, g);
}

export function tokenCard(world: World, id: string, fields: [string, string][]) {
  const g = el("g", { class: "token-card" }, world.layers.objects);
  g.setAttribute("opacity", "0");
  el("rect", { class: "halo", x: -190, y: -135, width: 380, height: 270, rx: 50 }, g);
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
export type Face = { lines: UrlSegment[][]; notes?: Note[] };
export type DetailCard = {
  group: SVGGElement;
  inner: SVGGElement;
  faces: SVGGElement[];
  notes: SVGTextElement[][];
  state: { s: number; sx: number };
};

const DETAIL_LINE = 36;

function segments(row: SVGTextElement, line: UrlSegment[]) {
  for (const segment of line) {
    const attrs: Record<string, string> = {};
    if (segment.cls) attrs.class = segment.cls;
    if (segment.color) attrs.fill = segment.color;
    el("tspan", attrs, row).textContent = segment.text;
  }
}

export function detailCard(world: World, id: string, channel: Channel, faces: Face[], width: number): DetailCard {
  const group = el("g", { class: "detail-card" }, world.layers.objects);
  group.setAttribute("opacity", "0");
  const inner = el("g", {}, group);
  const height = Math.max(...faces.map((face) => face.lines.length)) * DETAIL_LINE + 40;
  el("rect", { class: "halo", x: -width / 2 - 40, y: -height / 2 - 40, width: width + 80, height: height + 80, rx: 40 }, inner);
  el("rect", { class: "card", x: -width / 2, y: -height / 2, width, height, rx: 16, stroke: CHANNEL_COLOR[channel] }, inner);
  const faceGroups: SVGGElement[] = [];
  const notes: SVGTextElement[][] = [];
  faces.forEach((face, f) => {
    const g = el("g", {}, inner);
    if (f > 0) g.style.display = "none";
    const lineY = (i: number) => -height / 2 + 46 + i * DETAIL_LINE;
    face.lines.forEach((line, i) => {
      segments(el("text", { x: -width / 2 + 24, y: lineY(i), class: i === 0 ? "http-first" : "" }, g), line);
    });
    notes.push(
      (face.notes ?? []).map((note) =>
        text(g, note.text, { class: "detail-note", x: width / 2 - 380, y: lineY(note.line), style: `fill: ${note.color}`, opacity: 0 }),
      ),
    );
    faceGroups.push(g);
  });
  world.add(id, group);
  return { group, inner, faces: faceGroups, notes, state: { s: 1, sx: 1 } };
}

export function slot(
  world: World,
  id: string,
  opts: { channel: Channel; x: number; y: number; width: number; height: number; label: { text: string; x: number; y: number; anchor?: string } },
) {
  const g = el("g", { class: "slot" }, world.layers.actors);
  el(
    "rect",
    { x: opts.x - opts.width / 2, y: opts.y - opts.height / 2, width: opts.width, height: opts.height, rx: 24, stroke: CHANNEL_COLOR[opts.channel] },
    g,
  );
  text(g, opts.label.text, {
    class: "lane-label",
    x: opts.label.x,
    y: opts.label.y,
    "text-anchor": opts.label.anchor ?? "start",
    fill: CHANNEL_COLOR[opts.channel],
  });
  return world.add(id, g);
}
