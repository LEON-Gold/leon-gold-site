// @ts-nocheck
/* The move between pages inside «حساب من» and the ledger (SILK, 2026-12-25; before it the new page opened as a circle from the finger):
   one page dissolves into the next over the silk, and the new page's panes settle by a few pixels. Shared by Hesab.tsx and the ledger
   (copied in by offline/me-ledger.cjs). Use: MORPH.before(container) just before the content changes, MORPH.after(container) just after
   (same tick or the next layout effect). Under «reduce motion» the new page is simply there. */
const MORPH = (function () {
  let old = null;
  const E = "cubic-bezier(.35,0,.25,1)", still = () => typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate;
  const track = () => {};
  // keep what is on screen now, exactly where it is, without ids and out of reach
  const before = el => {
    if (old) { old.remove(); old = null; } if (!el || still()) return;
    const r = el.getBoundingClientRect(), copy = el.cloneNode(true), box = document.createElement("div");
    copy.removeAttribute("id"); copy.classList.remove("s-open"); copy.querySelectorAll(".s-open").forEach(n => n.classList.remove("s-open")); copy.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
    Object.assign(copy.style, { position: "absolute", top: r.top + "px", left: r.left + "px", width: r.width + "px", margin: "0", animation: "none" });
    box.className = "lg-old"; box.setAttribute("aria-hidden", "true"); box.inert = true; box.appendChild(copy); document.body.appendChild(box); old = box;
  };
  const after = el => {
    const box = old; old = null; if (!box) return false; if (!el) { box.remove(); return true; }
    // the new page's own parts (.s-open) would move once more under this move: they are at their place already
    if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(a => { if (/^s-(fade|settle)$/.test(a.animationName)) a.finish(); });
    const go = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: E, fill: "forwards" }); go.onfinish = go.oncancel = () => box.remove();
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: E }); let n = 0;
    for (const c of (el.children.length > 1 ? el : el.firstElementChild || el).children) if (n < 10 && c.offsetHeight && getComputedStyle(c).position !== "fixed") c.animate([{ transform: "translateY(14px)" }, { transform: "none" }], { duration: 620, delay: n++ * 26, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    return true;
  };
  return { track, before, after, go: el => after(el) };
})();
export default MORPH;
export const MORPH_CSS = `.lg-old{position:fixed;inset:0;z-index:15;pointer-events:none;overflow:hidden}`;
