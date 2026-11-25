import { gsap } from "gsap";
import type { Browser } from "./objects";
import { el, text, to } from "./world";

export async function pressButton(b: Browser, instant: boolean) {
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

export function botifyPage(page: SVGGElement, state: "connect" | "loading" | "waiting" | "connected") {
  page.replaceChildren();
  if (state === "loading") {
    text(page, "Loading…", { class: "page-muted", x: -250, y: -40 });
    return;
  }
  text(page, "botify", { class: "page-brand botify", x: -250, y: -58 });
  text(page, "Settings › Integrations", { class: "page-muted", x: -250, y: -28 });
  if (state === "waiting") {
    el("circle", { class: "spinner", cx: -224, cy: 30, r: 22 }, page);
    return;
  }
  if (state === "connected") {
    text(page, "VisitStats connected ✓", { class: "page-text page-success", x: -250, y: 22 });
    return;
  }
  text(page, "VisitStats analytics", { class: "page-text", x: -250, y: 18 });
  const button = el("g", { class: "page-button connect" }, page);
  el("rect", { x: -250, y: 38, width: 300, height: 46, rx: 10 }, button);
  text(button, "Connect with VisitStats", { x: -100, y: 68, "text-anchor": "middle" });
}

export function consentPage(page: SVGGElement) {
  page.replaceChildren();
  el("path", { class: "page-sheet", d: "M-298 -97 H298 V132 Q298 148 282 148 H-282 Q-298 148 -298 132 Z" }, page);
  text(page, "VisitStats", { class: "page-brand visitstats", x: -250, y: -58 });
  text(page, "Signed in as bob@acme.com", { class: "page-muted on-light", x: -250, y: -28 });
  text(page, "Botify wants to read your visits", { class: "page-text on-light", x: -250, y: 18 });
  const button = el("g", { class: "page-button allow" }, page);
  el("rect", { x: -250, y: 38, width: 120, height: 46, rx: 10 }, button);
  text(button, "Allow", { x: -190, y: 68, "text-anchor": "middle" });
}
