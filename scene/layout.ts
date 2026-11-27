import { gsap } from "gsap";
import { browser, lane, person, provider, type Browser, type Channel } from "./objects";
import { el, fadeIn, to, type View, type World } from "./world";

export const FULL: View = { x: 960, y: 620, zoom: 0.88 };

export const BOTIFY = { left: -60, right: 480, top: 600, bottom: 1180 };
export const VISITSTATS = { left: 1440, right: 1980, top: 600, divider: 900, bottom: 1180 };
export const BOTIFY_SHORT = { ...BOTIFY, bottom: 1000 };
export const VISITSTATS_SHORT = { ...VISITSTATS, bottom: 1000 };
export const SHORT_VIEW: View = { ...FULL, y: 450 };
export const BOB_AT = { x: 1425, y: 137 };
export const BROWSER_AT = { x: 960, y: 240 };

type Endpoint = { id: string; label: string; x: number; y: number };
type Dock = { id: string; x: number; y: number };
type Frame = { left: number; right: number; top: number; bottom: number };
type Extras = { endpoints?: Endpoint[]; docks?: Dock[]; short?: boolean; frame?: Frame };

export function botifyActor(world: World, extras: Extras = {}) {
  const frame = extras.frame ?? (extras.short ? BOTIFY_SHORT : BOTIFY);
  return provider(world, "botify", {
    label: "Botify",
    frame,
    accent: true,
    headerRight: true,
    roles: [{ text: "client", x: (frame.left + frame.right) / 2, y: frame.bottom - 20, kind: "client" }],
    endpoints: extras.endpoints ?? [],
    docks: extras.docks ?? [],
  });
}

export function visitstatsActor(world: World, extras: Extras = {}) {
  const frame = extras.short ? VISITSTATS_SHORT : VISITSTATS;
  const center = (frame.left + frame.right) / 2;
  return provider(world, "visitstats", {
    label: "VisitStats",
    frame,
    divider: frame.divider,
    roles: [
      { text: "authorization server", x: center, y: frame.divider - 20, kind: "as" },
      { text: "API · resource server", x: center, y: frame.bottom - 20, kind: "api" },
    ],
    endpoints: extras.endpoints ?? [],
    docks: extras.docks ?? [],
  });
}

export function bobActor(world: World) {
  return person(world, "bob", { label: "Bob", role: "resource owner", kind: "user", ...BOB_AT });
}

export function browserActor(world: World): Browser {
  return browser(world, "browser", { ...BROWSER_AT, label: "Bob's browser" });
}

export type LaneSpec = {
  channel: Channel;
  d: string;
  arrow?: "start" | "end" | "both";
  label?: { lines: string[]; x: number; y: number };
};

export async function revealLane(world: World, id: string, spec: LaneSpec, instant: boolean) {
  const { group, path } = lane(world, id, spec);
  if (instant) return;
  const labels = group.querySelectorAll("text");
  const length = path.getTotalLength();
  const maskId = world.ref(`reveal-${id}`);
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
