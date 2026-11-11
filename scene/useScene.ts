import { gsap } from "gsap";
import type { Beat } from "./beat";

const SPEED = 1.6;

export function useScene<Ctx>(beats: Beat<Ctx>[], makeCtx: () => Ctx) {
  let generation = 0;
  gsap.globalTimeline.timeScale(SPEED);

  return async function show(clicks: number, animate: boolean) {
    const target = Math.max(0, Math.min(beats.length - 1, clicks));
    const current = ++generation;
    gsap.globalTimeline.clear();

    const ctx = makeCtx();
    for (let i = 0; i < target; i++) {
      await beats[i].run(ctx, true);
      if (current !== generation) return;
    }
    await beats[target].run(ctx, !animate);
  };
}
