import { gsap } from "gsap";
import type { Beat } from "./beat";
import type { World } from "./world";

const SPEED = 1.6;

const STALE_AFTER = 8000;
const playing = new Map<object, number>();

export function isAnimating() {
  const now = performance.now();
  return [...playing.values()].some((since) => now - since < STALE_AFTER);
}

export function useScene<Ctx extends { world: World }>(beats: Beat<Ctx>[], makeCtx: () => Ctx) {
  let generation = 0;
  let previous: Ctx | undefined;
  const scene = {};
  gsap.globalTimeline.timeScale(SPEED);

  return async function show(clicks: number, animate: boolean) {
    const target = Math.max(0, Math.min(beats.length - 1, clicks));
    const current = ++generation;
    playing.delete(scene);
    previous?.world.dispose();

    const ctx = makeCtx();
    previous = ctx;
    for (let i = 0; i < target; i++) {
      await beats[i].run(ctx, true);
      if (current !== generation) return;
    }
    if (!animate) return beats[target].run(ctx, true);
    playing.set(scene, performance.now());
    try {
      await beats[target].run(ctx, false);
    } finally {
      if (current === generation) playing.delete(scene);
    }
  };
}
