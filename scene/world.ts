import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

const SVG_NS = "http://www.w3.org/2000/svg";

export type Attrs = Record<string, string | number>;
export type Vars = gsap.TweenVars;

export function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  parent?: SVGElement,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  parent?.append(node);
  return node;
}

export function text(parent: SVGElement, content: string, attrs: Attrs): SVGTextElement {
  const node = el("text", attrs, parent);
  node.textContent = content;
  return node;
}

export function to(target: gsap.TweenTarget, vars: Vars, instant: boolean): Promise<void> {
  if (instant) {
    const { duration: _d, ease: _e, delay: _l, stagger: _s, ...rest } = vars;
    gsap.set(target, rest);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    gsap.to(target, { duration: 0.6, ease: "power2.out", ...vars, onComplete: () => resolve() });
  });
}

export function fadeIn(target: gsap.TweenTarget, instant: boolean, vars: Vars = {}): Promise<void> {
  gsap.set(target, { opacity: 0 });
  return to(target, { opacity: 1, duration: 0.8, ...vars }, instant);
}

export type Point = { x: number; y: number };

export function along(
  target: SVGGElement,
  path: SVGPathElement,
  reverse: boolean,
  destination: Point,
  instant: boolean,
  duration = 1.2,
): Promise<void> {
  if (instant) {
    gsap.set(target, { x: destination.x, y: destination.y });
    return Promise.resolve();
  }
  const length = path.getTotalLength();
  const at = (t: number) => path.getPointAtLength((reverse ? 1 - t : t) * length);
  const start = { x: Number(gsap.getProperty(target, "x")), y: Number(gsap.getProperty(target, "y")) };
  const first = at(0);
  const last = at(1);
  const fromOffset = { x: start.x - first.x, y: start.y - first.y };
  const toOffset = { x: destination.x - last.x, y: destination.y - last.y };
  const points: Point[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const p = at(t);
    points.push({
      x: p.x + fromOffset.x + (toOffset.x - fromOffset.x) * t,
      y: p.y + fromOffset.y + (toOffset.y - fromOffset.y) * t,
    });
  }
  return new Promise((resolve) => {
    gsap.to(target, {
      duration,
      ease: "power1.inOut",
      motionPath: { path: points, curviness: 1 },
      onComplete: () => resolve(),
    });
  });
}

export function pointOnPath(path: SVGPathElement, t: number, offset: Point = { x: 0, y: 0 }): Point {
  const p = path.getPointAtLength(t * path.getTotalLength());
  return { x: p.x + offset.x, y: p.y + offset.y };
}

export function ride(
  target: SVGGElement,
  path: SVGPathElement,
  from: number,
  until: number,
  offset: Point,
  instant: boolean,
  duration = 1.2,
): Promise<void> {
  if (instant) {
    gsap.set(target, pointOnPath(path, until, offset));
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    gsap.to(target, {
      duration,
      ease: "power1.inOut",
      motionPath: { path, start: from, end: until, offsetX: offset.x, offsetY: offset.y },
      onComplete: () => resolve(),
    });
  });
}

export type View = { x: number; y: number; zoom: number };

export class World {
  private static count = 0;
  readonly uid = `w${++World.count}`;
  readonly svg: SVGSVGElement;
  readonly root: SVGGElement;
  readonly layers: Record<"lanes" | "actors" | "objects" | "overlay", SVGGElement>;
  private readonly registry = new Map<string, SVGGElement>();
  private readonly camera: View = { x: 960, y: 540, zoom: 1 };

  constructor(container: HTMLElement) {
    container.replaceChildren();
    this.svg = el("svg", { class: "world", viewBox: "0 0 1920 1080" });
    const defs = el("defs", {}, this.svg);
    const halo = el("filter", { id: this.ref("halo"), x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    el("feGaussianBlur", { stdDeviation: 22 }, halo);
    for (const [name, color] of [
      ["front", "var(--front)"],
      ["back", "var(--back)"],
      ["api", "var(--info)"],
      ["blocked", "var(--danger)"],
      ["muted", "var(--muted)"],
    ]) {
      const marker = el(
        "marker",
        {
          id: this.ref(`arrow-${name}`),
          viewBox: "0 0 10 10",
          refX: 8,
          refY: 5,
          markerWidth: 8,
          markerHeight: 8,
          orient: "auto-start-reverse",
        },
        defs,
      );
      el("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, marker);
    }
    this.root = el("g", {}, this.svg);
    this.layers = {
      actors: el("g", {}, this.root),
      lanes: el("g", {}, this.root),
      objects: el("g", {}, this.root),
      overlay: el("g", {}, this.root),
    };
    container.append(this.svg);
  }

  dispose() {
    gsap.killTweensOf([this.camera, ...this.svg.querySelectorAll("*")]);
  }

  ref(name: string) {
    return `${this.uid}-${name}`;
  }

  url(name: string) {
    return `url(#${this.ref(name)})`;
  }

  add(id: string, node: SVGGElement) {
    this.registry.set(id, node);
    return node;
  }

  get(id: string): SVGGElement {
    const node = this.registry.get(id);
    if (!node) throw new Error(`unknown object ${id}`);
    return node;
  }

  has(id: string) {
    return this.registry.has(id);
  }

  remove(id: string) {
    this.registry.get(id)?.remove();
    this.registry.delete(id);
  }

  look(view: View, instant: boolean, duration = 1.4): Promise<void> {
    const apply = () => {
      const { x, y, zoom } = this.camera;
      this.root.setAttribute("transform", `translate(${960 - x * zoom} ${540 - y * zoom}) scale(${zoom})`);
    };
    if (instant) {
      Object.assign(this.camera, view);
      apply();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      gsap.to(this.camera, { ...view, duration, ease: "power2.inOut", onUpdate: apply, onComplete: () => resolve() });
    });
  }
}
