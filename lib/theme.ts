"use client";
// The page's theme, for pieces that have a dark-theme photo (owner, 2026-12-02: the studio made every showcase photo
// twice, `media` on cream for the light theme and `mediaDark` on black and gold for the dark one).
import { useEffect, useState } from "react";

export const isDarkTheme = () => typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";

// the photos to show: the dark set in the dark theme when the piece has one, else its own
export const mediaOf = <M,>(it: { media: M[]; mediaDark?: M[] }): M[] => (isDarkTheme() && it.mediaDark && it.mediaDark.length ? it.mediaDark : it.media);

// re-renders the caller when the theme switches, so the photos follow it at once
export function useThemeTick() {
  const [, set] = useState(0);
  useEffect(() => {
    const o = new MutationObserver(() => set(x => x + 1));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => o.disconnect();
  }, []);
}
