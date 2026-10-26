export type Beat<Ctx> = {
  id: string;
  section: string;
  title: string;
  run: (ctx: Ctx, instant: boolean) => void | Promise<void>;
};

const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"]);
const PREV_KEYS = new Set(["ArrowLeft", "ArrowUp", "PageUp", "Backspace"]);
const BLACKOUT_KEYS = new Set(["b", "B", "."]);

export class Deck<Ctx> {
  private index = 0;
  private generation = 0;

  constructor(
    private readonly beats: Beat<Ctx>[],
    private readonly makeCtx: () => Ctx,
    private readonly onChange: (beat: Beat<Ctx>, index: number, total: number) => void,
    private readonly finishAnimations: () => void,
  ) {}

  start() {
    window.addEventListener("keydown", (event) => this.onKey(event));
    window.addEventListener("hashchange", () => this.goTo(this.indexFromHash(), false));
    this.goTo(this.indexFromHash(), false);
  }

  private onKey(event: KeyboardEvent) {
    if (NEXT_KEYS.has(event.key)) {
      event.preventDefault();
      this.goTo(this.index + 1, true);
    } else if (PREV_KEYS.has(event.key)) {
      event.preventDefault();
      this.goTo(this.index - 1, false);
    } else if (event.key === "Home") {
      this.goTo(0, false);
    } else if (event.key === "End") {
      this.goTo(this.beats.length - 1, false);
    } else if (BLACKOUT_KEYS.has(event.key)) {
      document.body.classList.toggle("is-blackout");
    } else if (event.key === "f" || event.key === "F5") {
      event.preventDefault();
      void document.documentElement.requestFullscreen?.();
    }
  }

  private indexFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const found = this.beats.findIndex((beat) => beat.id === id);
    return found === -1 ? 0 : found;
  }

  private async goTo(target: number, animate: boolean) {
    const index = Math.max(0, Math.min(this.beats.length - 1, target));
    if (index === this.index && this.generation > 0) return;
    const generation = ++this.generation;
    this.finishAnimations();

    const animateLast = animate && index === this.index + 1;
    this.index = index;
    const beat = this.beats[index];
    history.replaceState(null, "", `#${encodeURIComponent(beat.id)}`);

    const ctx = this.makeCtx();
    for (let i = 0; i < index; i++) {
      await this.beats[i].run(ctx, true);
      if (generation !== this.generation) return;
    }
    this.onChange(beat, index, this.beats.length);
    await beat.run(ctx, !animateLast);
  }
}
