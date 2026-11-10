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

export function wait(seconds: number, instant: boolean): Promise<void> {
  if (instant) return Promise.resolve();
  return new Promise((resolve) => gsap.delayedCall(seconds, () => resolve()));
}

export type Hop = { path: SVGPathElement; reverse?: boolean };

export function endOf(hop: Hop) {
  return hop.path.getPointAtLength(hop.reverse ? 0 : hop.path.getTotalLength());
}

export async function travel(target: SVGGElement, hops: Hop[], instant: boolean, duration = 1) {
  if (instant) {
    const end = endOf(hops[hops.length - 1]);
    gsap.set(target, { x: end.x, y: end.y });
    return;
  }
  const timeline = gsap.timeline();
  for (const hop of hops) {
    timeline.to(target, {
      duration,
      ease: "power1.inOut",
      motionPath: { path: hop.path, start: hop.reverse ? 1 : 0, end: hop.reverse ? 0 : 1 },
    });
  }
  await timeline.then();
}

export type View = { x: number; y: number; zoom: number };

export class World {
  readonly svg: SVGSVGElement;
  readonly root: SVGGElement;
  readonly layers: Record<"lanes" | "actors" | "objects" | "overlay", SVGGElement>;
  private readonly registry = new Map<string, SVGGElement>();
  private readonly camera: View = { x: 960, y: 540, zoom: 1 };

  constructor(container: HTMLElement) {
    container.replaceChildren();
    this.svg = el("svg", { class: "world", viewBox: "0 0 1920 1080" });
    const defs = el("defs", {}, this.svg);
    for (const [name, color] of [
      ["front", "var(--front)"],
      ["back", "var(--back)"],
      ["api", "var(--info)"],
    ]) {
      const marker = el(
        "marker",
        {
          id: `arrow-${name}`,
          viewBox: "0 0 10 10",
          refX: 8,
          refY: 5,
          markerWidth: 5,
          markerHeight: 5,
          orient: "auto-start-reverse",
        },
        defs,
      );
      el("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, marker);
    }
    this.root = el("g", {}, this.svg);
    this.layers = {
      lanes: el("g", {}, this.root),
      actors: el("g", {}, this.root),
      objects: el("g", {}, this.root),
      overlay: el("g", {}, this.root),
    };
    container.append(this.svg);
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
