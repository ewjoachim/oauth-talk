import { defineShortcutsSetup } from "@slidev/types";
import type { NavOperations, ShortcutOptions } from "@slidev/types";

export default defineShortcutsSetup((nav: NavOperations, base: ShortcutOptions[]) =>
  base.map((shortcut) => {
    if (shortcut.name === "next_down") return { ...shortcut, fn: nav.next };
    if (shortcut.name === "prev_up") return { ...shortcut, fn: nav.prev };
    return shortcut;
  }),
);
