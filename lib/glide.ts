// The way to a part of the same page after a tap (the menu's «قیمت» and «سفارش»; owner, 2026-12-26: «باید بره پایین»): the page glides there,
// up as well as down.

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

/** carries the page there: a soft start, a long soft end, 0.7 to 1.3 s by the length of the way; the goal is asked again at every step. A phone's own
    glide was not used: Safari covers a whole page in a fifth of a second, which reads as a jump. A finger or the wheel takes the page over */
function ride(el: Element, id: string) {
  const from = scrollY, goal = () => id === "top" ? 0 : Math.max(0, Math.min(scrollY + away(el), document.documentElement.scrollHeight - innerHeight)), ms = Math.min(1300, 700 + Math.abs(goal() - from) * .1), T0 = performance.now();
  let over = false; const take = () => { over = true; };
  addEventListener("pointerdown", take, { once: true, capture: true }); addEventListener("wheel", take, { once: true, passive: true });
  const step = (t: number) => {
    if (over) return; const x = Math.min(1, Math.max(0, (t - T0) / ms)), p = x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
    scrollTo({ top: from + (goal() - from) * p, behavior: "instant" }); if (x < 1) requestAnimationFrame(step); else { removeEventListener("pointerdown", take, { capture: true }); removeEventListener("wheel", take); }
  };
  requestAnimationFrame(step);
}

/** said on the document when a glide begins: parts that would rise only when they are reached stand at once, or the page would run past empty places and land on an empty card */
export const GLIDES = "leon-glides";

/** watches the taps on links to parts of this page. carry: moves the page in place of ride() (Lenis, where a wheel moves the page). Returns a function that stops it. */
export function glides(carry: () => ((el: Element, id: string) => void) | null) {
  const tap = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = (e.target as Element).closest?.("a[href^='#']")?.getAttribute("href")!.slice(1), el = id ? document.getElementById(id) : null; if (!id || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the browser goes straight there
    document.dispatchEvent(new Event(GLIDES)); e.preventDefault(); (carry() || ride)(el, id); if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    // photos and data that arrive on the way move the goal: put it right once the page stands
    stands(taken => { if (!taken && id !== "top" && Math.abs(away(el)) > 2) el.scrollIntoView({ block: "start" }); });
  };
  document.addEventListener("click", tap, true); return () => document.removeEventListener("click", tap, true); // capture: the menu sheet keeps its clicks to itself
}
