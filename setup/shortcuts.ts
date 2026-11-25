import { defineShortcutsSetup } from "@slidev/types";
import { isAnimating } from "../scene/useScene";

const NAVIGATION = new Set([
  "next_space",
  "prev_space",
  "next_right",
  "prev_left",
  "next_page_key",
  "prev_page_key",
  "next_down",
  "prev_up",
  "next_shift",
  "prev_shift",
]);

export default defineShortcutsSetup((_nav, shortcuts) =>
  shortcuts.map((shortcut) => {
    const { fn } = shortcut;
    if (!fn || !NAVIGATION.has(shortcut.name ?? "")) return shortcut;
    return { ...shortcut, fn: () => isAnimating() || fn() };
  }),
);
