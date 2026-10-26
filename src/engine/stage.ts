import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

const SVG_NS = "http://www.w3.org/2000/svg";

export type Channel = "front" | "back" | "api";

export type ActorDef = {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  kind?: "client" | "server" | "browser";
};

export type LaneDef = {
  id: string;
  channel: Channel;
  d: string;
  label?: { text: string; x: number; y: number };
  arrow?: boolean;
};

export type Message = {
  channel: Channel;
  caption: string;
  lines: string[];
};

export type Hop = { lane: string; reverse?: boolean };

const CHANNEL_COLOR: Record<Channel, string> = {
  front: "var(--front)",
  back: "var(--back)",
  api: "var(--info)",
};

const CHANNEL_CAPTION: Record<Channel, string> = {
  front: "front channel",
  back: "back channel",
  api: "API call",
};

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  return el;
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderLine(line: string) {
  return escapeHtml(line)
    .replace(/==(.+?)==/g, "<mark>$1</mark>")
    .replace(/~~(.+?)~~/g, '<span class="dim">$1</span>');
}

export class Stage {
  private readonly svgRoot: SVGSVGElement;
  private readonly laneLayer: SVGGElement;
  private readonly labelLayer: SVGGElement;
  private readonly actorLayer: SVGGElement;
  private readonly packetLayer: SVGGElement;
  private readonly overlay: HTMLDivElement;
  private readonly actors = new Map<string, SVGGElement>();
  private readonly lanes = new Map<string, { path: SVGPathElement; group: SVGGElement }>();
  private inspector: HTMLDivElement | null = null;

  constructor(private readonly root: HTMLElement) {
    root.replaceChildren();
    this.svgRoot = svg("svg", { class: "stage", viewBox: "0 0 1920 1080" });
    const defs = svg("defs");
    for (const channel of ["front", "back", "api"] as const) {
      const marker = svg("marker", {
        id: `arrow-${channel}`,
        viewBox: "0 0 10 10",
        refX: 8,
        refY: 5,
        markerWidth: 5,
        markerHeight: 5,
        orient: "auto-start-reverse",
      });
      marker.append(svg("path", { d: "M0 0 L10 5 L0 10 z", fill: CHANNEL_COLOR[channel] }));
      defs.append(marker);
    }
    this.laneLayer = svg("g");
    this.labelLayer = svg("g");
    this.actorLayer = svg("g");
    this.packetLayer = svg("g");
    this.svgRoot.append(defs, this.laneLayer, this.actorLayer, this.labelLayer, this.packetLayer);
    this.overlay = document.createElement("div");
    root.append(this.svgRoot, this.overlay);
  }

  header(section: string, title: string) {
    const header = document.createElement("div");
    header.className = "header";
    header.innerHTML = `<div class="section">${escapeHtml(section)}</div><div class="title">${escapeHtml(title)}</div>`;
    this.overlay.append(header);
  }

  actor(def: ActorDef, instant: boolean) {
    const height = def.height ?? 120;
    const group = svg("g", { transform: `translate(${def.x} ${def.y})` });
    group.append(
      svg("rect", {
        class: `actor-box ${def.kind ?? "server"}`,
        x: -def.width / 2,
        y: -height / 2,
        width: def.width,
        height,
        rx: 18,
      }),
    );
    const label = svg("text", { class: "actor-label", "text-anchor": "middle", y: def.sub ? -4 : 10 });
    label.textContent = def.label;
    group.append(label);
    if (def.sub) {
      const sub = svg("text", { class: "actor-sub", "text-anchor": "middle", y: 30 });
      sub.textContent = def.sub;
      group.append(sub);
    }
    this.actorLayer.append(group);
    this.actors.set(def.id, group);
    if (!instant) gsap.from(group, { opacity: 0, y: "+=12", duration: 1, ease: "power1.out" });
  }

  lane(def: LaneDef, instant: boolean) {
    const group = svg("g");
    const path = svg("path", { class: `lane ${def.channel}`, d: def.d });
    if (def.arrow) path.setAttribute("marker-end", `url(#arrow-${def.channel})`);
    group.append(path);
    if (def.label) {
      const text = svg("text", {
        class: "lane-label",
        x: def.label.x,
        y: def.label.y,
        "text-anchor": "middle",
        fill: CHANNEL_COLOR[def.channel],
      });
      text.textContent = def.label.text;
      group.append(text);
    }
    this.laneLayer.append(group);
    this.lanes.set(def.id, { path, group });
    if (!instant) {
      const length = path.getTotalLength();
      const dash = path.style.strokeDasharray;
      gsap.fromTo(
        path,
        { strokeDasharray: `${length}`, strokeDashoffset: length },
        {
          strokeDashoffset: 0,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: () => {
            path.style.strokeDasharray = dash;
            path.style.strokeDashoffset = "";
          },
        },
      );
      gsap.from(group.querySelectorAll("text"), { opacity: 0, duration: 0.4, delay: 0.5 });
    }
  }

  async packet(label: string, channel: Channel, hops: Hop[], instant: boolean) {
    const paths = hops.map((hop) => {
      const lane = this.lanes.get(hop.lane);
      if (!lane) throw new Error(`unknown lane ${hop.lane}`);
      return lane.path;
    });

    this.labelLayer.replaceChildren();
    const first = paths[0];
    const anchor = first.getPointAtLength(first.getTotalLength() / 2);
    const tag = svg("g", { class: "message-label", transform: `translate(${anchor.x} ${anchor.y})` });
    const width = label.length * 12.5 + 32;
    tag.append(
      svg("rect", { x: -width / 2, y: -20, width, height: 40, rx: 20, stroke: CHANNEL_COLOR[channel] }),
    );
    const text = svg("text", { "text-anchor": "middle", y: 7 });
    text.textContent = label;
    tag.append(text);
    this.labelLayer.append(tag);
    if (instant) return;

    gsap.from(tag, { opacity: 0, duration: 0.3 });
    const dot = svg("g", { class: "packet" });
    dot.append(
      svg("circle", { r: 20, fill: CHANNEL_COLOR[channel], opacity: 0.25 }),
      svg("circle", { r: 9, fill: CHANNEL_COLOR[channel] }),
    );
    this.packetLayer.append(dot);

    const timeline = gsap.timeline();
    hops.forEach((hop, i) => {
      timeline.to(dot, {
        duration: 0.9,
        ease: "power1.inOut",
        motionPath: { path: paths[i], start: hop.reverse ? 1 : 0, end: hop.reverse ? 0 : 1 },
      });
    });
    timeline.to(dot, { opacity: 0, duration: 0.25 });
    await timeline.then();
    dot.remove();
  }

  inspect(message: Message, instant: boolean) {
    this.inspector?.remove();
    const panel = document.createElement("div");
    panel.className = "inspector";
    panel.innerHTML =
      `<div class="caption"><span class="channel-${message.channel}">${CHANNEL_CAPTION[message.channel]}</span> · ${escapeHtml(message.caption)}</div>` +
      message.lines.map(renderLine).join("\n");
    this.overlay.append(panel);
    this.inspector = panel;
    if (!instant) gsap.from(panel, { opacity: 0, x: 12, duration: 1, ease: "power1.out" });
  }

  card(html: string, style: Partial<CSSStyleDeclaration>, instant: boolean) {
    const el = document.createElement("div");
    el.className = "callout";
    el.innerHTML = html;
    Object.assign(el.style, style);
    this.overlay.append(el);
    if (!instant) gsap.from(el, { opacity: 0, y: 8, duration: 1, ease: "power1.out" });
    return el;
  }

  note(html: string, style: Partial<CSSStyleDeclaration>, instant: boolean) {
    this.overlay.querySelectorAll(".callout.note").forEach((el) => el.remove());
    this.card(html, style, instant).classList.add("note");
  }

  clearCards() {
    this.overlay.querySelectorAll(".callout").forEach((el) => el.remove());
  }

  highlight(actorId: string, instant: boolean) {
    const group = this.actors.get(actorId);
    if (!group) throw new Error(`unknown actor ${actorId}`);
    const box = group.querySelector("rect");
    if (!box) return;
    if (instant) return;
    gsap.fromTo(box, { strokeWidth: 6 }, { strokeWidth: 2, duration: 0.8, ease: "power2.out" });
  }

  dispose() {
    this.root.replaceChildren();
  }
}
