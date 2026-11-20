import { gsap } from "gsap";
import type { Beat } from "./beat";
import type { World } from "./world";

const SPEED = 1.6;

export function useScene<Ctx extends { world: World }>(beats: Beat<Ctx>[], makeCtx: () => Ctx) {
  let generation = 0;
  let previous: Ctx | undefined;
  gsap.globalTimeline.timeScale(SPEED);

  return async function show(clicks: number, animate: boolean) {
    const target = Math.max(0, Math.min(beats.length - 1, clicks));
    const current = ++generation;
    previous?.world.dispose();

    const ctx = makeCtx();
    previous = ctx;
    for (let i = 0; i < target; i++) {
      await beats[i].run(ctx, true);
      if (current !== generation) return;
    }
    await beats[target].run(ctx, !animate);
  };
}
