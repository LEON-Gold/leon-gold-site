// The way to a part of the same page after a tap (the menu's «قیمت» and «سفارش»; owner, 2026-12-26: «باید بره پایین»): the page glides there,
// up as well as down. A phone does it by itself (html { scroll-behavior: smooth }); a page moved by a wheel is carried by Lenis (components/Motion.tsx).

/** calls back once the page has stood still for a moment, or when a finger or the wheel takes it over (then with true) */
export function stands(done: (taken: boolean) => void) {
  const T0 = performance.now(); let y = scrollY, since = T0, over = false;
  const take = () => { over = true; }, evs = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
  evs.forEach(e => addEventListener(e, take, { once: true, passive: true, capture: true }));
  const turn = (t: number) => {
    if (Math.abs(scrollY - y) > .5) { y = scrollY; since = t; }
    if (!over && t - T0 < 4000 && (t - T0 < 260 || t - since < 140)) { requestAnimationFrame(turn); return; }
    evs.forEach(e => removeEventListener(e, take, { capture: true })); done(over);
  };
  requestAnimationFrame(turn);
}

/** how far a part still is from where it should stand: under the bar at the top */
export const away = (el: Element) => el.getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);

/** watches the taps on links to parts of this page. carry: moves the page itself (desktop); without it the browser does. Returns a function that stops it. */
export function glides(carry: () => ((el: Element, id: string) => void) | null) {
  const tap = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = (e.target as Element).closest?.("a[href^='#']")?.getAttribute("href")!.slice(1), el = id ? document.getElementById(id) : null; if (!id || !el) return;
    const by = carry(); if (by) { e.preventDefault(); by(el, id); if (location.hash !== "#" + id) history.pushState(null, "", "#" + id); }
    // photos and data that arrive on the way move the goal: put it right once the page stands
    stands(taken => { if (!taken && id !== "top" && Math.abs(away(el)) > 2) el.scrollIntoView({ block: "start" }); });
  };
  document.addEventListener("click", tap, true); return () => document.removeEventListener("click", tap, true); // capture: the menu sheet keeps its clicks to itself
}
