// SILK, the shared movements (first made for LABS). Pure functions without any page's parts in them; the ledger gets a copy without «export».
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden || !document.documentElement.animate;

// a page that is only just coming in (html.s-wait, html.s-land: ../../lib/open.ts) puts itself in order without a show
const arriving = c => document.documentElement.classList.contains(c);

/** the lens of a menu springs from where it is to the item that opens: long and flat on its way, a little too far (never over 13 px), then at rest.
    nav: the menu; sel: the open item. Returns a function that stops watching. */
export function lens(nav, sel = '[aria-current="page"]') {
  const at = () => { const a = nav.querySelector(sel); if (!a || !a.offsetWidth) return null; const m = new DOMMatrix(getComputedStyle(a, "::before").transform); return { a, x: a.offsetLeft + a.offsetWidth / 2, y: a.offsetTop + a.offsetHeight / 2, e: m.e, f: m.f }; };
  let last = at();
  const move = () => {
    const now = at(), was = last; if (!now) return; if (was && now.a === was.a) { last = now; return; } last = now; if (!was || calm() || arriving("s-land")) return;
    const dx = was.x + was.e - now.x, dy = was.y + was.f - now.y, d = Math.hypot(dx, dy); if (d < 1) return;
    const past = Math.min(.15, 13 / d), z = -Math.log(past) / Math.hypot(Math.PI, Math.log(past)), T = 820, W = 13.5, wd = W * Math.sqrt(1 - z * z), flat = Math.abs(dx) > Math.abs(dy), far = Math.min(1, d / 110), N = 48;
    const p = t => 1 - Math.exp(-z * W * t) * (Math.cos(wd * t) + z * W / wd * Math.sin(wd * t)), top = W * Math.exp(-z / Math.sqrt(1 - z * z) * Math.acos(z));
    const frames = Array.from({ length: N + 1 }, (_, i) => { if (i === N) return "none"; const t = i / N * T / 1000, q = p(t), v = W * W / wd * Math.exp(-z * W * t) * Math.sin(wd * t) / top, s = (1 + .42 * far * Math.abs(v) ** 1.3) * (1 - .09 * far * Math.max(0, q - 1) / past), o = s ** -.5; return `translate(${(dx * (1 - q)).toFixed(2)}px,${(dy * (1 - q)).toFixed(2)}px) scale(${(flat ? s : o).toFixed(3)},${(flat ? o : s).toFixed(3)})`; });
    now.a.animate({ transform: frames }, { duration: T, pseudoElement: "::before" });
  };
  const o = new MutationObserver(move); o.observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current", "class"] });
  return () => o.disconnect();
}

/** something on the page changes in place (another category, another month): the new content fades in and settles. The same movement as .s-open. */
export function settle(el) {
  if (!el || calm() || arriving("s-wait")) return;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "cubic-bezier(.35, 0, .25, 1)" });
  el.animate([{ transform: "translateY(14px)" }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.22, 1, .36, 1)" });
}
