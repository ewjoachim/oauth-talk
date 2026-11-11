export type Beat<Ctx> = {
  id: string;
  run: (ctx: Ctx, instant: boolean) => void | Promise<void>;
};
