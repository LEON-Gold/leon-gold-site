"use client";
// The motion layer. The jewel's own big-to-small entrance and the rosette rings behind it are CSS (site.css .jw,
// .hero-rose), played once from first paint so the largest paint does not wait for this script; by the time this
// loads they've already settled. Scrolling then turns the jewel once about its upright axis, then the names and
// the actions rise. The hero holds still (sticky in its tall track, site.css .hero-track) for that turn. After that, every section's parts rise in turn as
// they enter, the rosettes drift against the scroll, and the plaques tip toward the pointer.
// A wheel or trackpad scroll is eased by Lenis, slower than the native step, so even a hard flick moves the page
// (and everything tied to it) in one smooth glide. Touch keeps the phone's own momentum (no Lenis there).
// GSAP, ScrollTrigger and Lenis are fetched only once the hydrated page leaves the phone idle,
// so their parsing does not block the first paint; until then html.mo-wait (site.css) holds the intro's parts hidden.
import { useEffect } from "react";
import { GLIDES, glides, wheel } from "@/lib/glide";
import "lenis/dist/lenis.css";

export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("mo-wait");
    // the jewel waits big in the middle of the hero: measure the drop from its place to there now, not on idle
    const jewel = document.querySelector<HTMLElement>(".hero-jewel");
    const measure = () => {
      const hero = jewel?.closest<HTMLElement>(".hero"), inner = jewel?.offsetParent as HTMLElement | null;
      if (!jewel || !hero || !inner || hero.getBoundingClientRect().top < -10) return;
      const h = hero.getBoundingClientRect(), mid = inner.getBoundingClientRect().top + jewel.offsetTop + jewel.offsetHeight / 2;
      jewel.style.setProperty("--jy", Math.round(h.top + h.height * 0.47 - mid) + "px");
    };
    measure(); document.fonts?.ready.then(measure); addEventListener("resize", measure);
    let undo = () => {}, dead = false, carry: ((el: Element, id: string) => void) | null = null;
    const unglide = glides(() => carry);
    const idle = new Promise((ok) => ("requestIdleCallback" in window ? requestIdleCallback(ok, { timeout: 700 }) : setTimeout(ok, 200)));
    idle.then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")])).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      if (dead) return;
      root.classList.remove("mo-wait");
      undo = start(gsap, ScrollTrigger, Lenis, (f) => { carry = f; });
    }, () => { root.classList.remove("mo-wait"); jewel?.style.setProperty("--jp", "1"); }); // no motion script: the jewel settles in place
    return () => { dead = true; unglide(); root.classList.remove("mo-wait"); removeEventListener("resize", measure); undo(); };
  }, []);
  return null;
}

type G = typeof import("gsap")["gsap"];
type ST = typeof import("gsap/ScrollTrigger")["ScrollTrigger"];
type L = typeof import("lenis")["default"];

function start(gsap: G, ScrollTrigger: ST, Lenis: L, carries: (f: ((el: Element, id: string) => void) | null) => void) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Lenis only eases wheels and trackpads; on a touch-only phone it would run every frame for nothing. allowNestedScroll:
    // any box that scrolls on its own (a side menu, a sheet, a modal) keeps the wheel and trackpad, not just .sheet/.case
    const own = (n: EventTarget) => n instanceof HTMLElement && n !== document.body && n !== document.documentElement && (n.matches(".sheet, .case") || n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)); // scrolls by itself: no business of the story's brake
    const lenis: InstanceType<L> | null = matchMedia("(hover: hover) and (pointer: fine)").matches ? new Lenis({ lerp: 0.075, wheelMultiplier: 0.8, allowNestedScroll: true, prevent: (n) => !!n.closest?.(".sheet, .case"),
      virtualScroll: (d) => { const e = d.event as WheelEvent; if (!wheel.gate || !lenis || e.type !== "wheel" || e.ctrlKey || Math.abs(d.deltaX) > Math.abs(d.deltaY) || e.composedPath().some(own)) return true; const g = wheel.gate(d.deltaY, lenis.targetScroll); if (g === d.deltaY) return true; if (d.event.cancelable) d.event.preventDefault(); d.deltaY = g; return g !== 0; } }) : null;
    lenis?.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis!.raf(t * 1000);
    if (lenis) { gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); wheel.put = (y) => lenis.scrollTo(y, { immediate: true, force: true });
      // a tap on a link to a part of the page (lib/glide.ts): longer for a longer way, never dull
      carries((el, id) => lenis.scrollTo(id === "top" ? 0 : (el as HTMLElement), { duration: Math.min(1.5, 0.7 + Math.abs(el.getBoundingClientRect().top) / 6000), easing: (t) => 1 - Math.pow(1 - t, 4) }));
    }

    // the rosette rings (.hero-rose r1/r2) open by CSS now (site.css), not here, so this timeline doesn't fade them
    // in a second time
    // the home page's vault hero gave way to the shop banner (owner, 2026-11-26): its timelines run only where it still is
    const hasHero = !!document.querySelector(".hero-track");
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    if (hasHero) tl.from(".hero-cue", { opacity: 0, duration: 1 }, 1.4)
      .from(".hero .corner", { opacity: 0, scale: 0.6, duration: 1, stagger: 0.06 }, 1.1);

    // the molten-gold clip loads and plays only while it is on screen
    const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { rootMargin: "200px" });
    document.querySelectorAll("video[data-lazy]").forEach((v) => io.observe(v));

    // the lamp follows the pointer
    const hero = document.querySelector<HTMLElement>(".hero");
    const lamp = (e: PointerEvent) => { const r = hero!.getBoundingClientRect(); hero!.style.setProperty("--mx", e.clientX - r.left + "px"); hero!.style.setProperty("--my", e.clientY - r.top + "px"); };
    hero?.addEventListener("pointermove", lamp);

    // the jewel waits big in the middle (site.css .hero-jewel, from the first paint); the scroll turns it once while
    // it shrinks into its place above the name, then the names and actions rise
    const words = [".hero-latin", ".hero-name", ".hero-cta .btn"];
    if (hasHero) gsap.set(words, { opacity: 0, y: 30 });
    if (hasHero) gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".hero-track", start: "top top", end: "bottom bottom", scrub: 1.2, invalidateOnRefresh: true } })
      .to(".hero-cue", { opacity: 0, duration: 0.08 }, 0)
      .fromTo(".hero-jewel", { "--jp": 0 }, { "--jp": 1, duration: 0.6, ease: "power1.inOut" }, 0)
      .fromTo(".jw", { rotationY: 0 }, { rotationY: 360, duration: 0.6, ease: "power1.inOut" }, 0)
      .to(words, { opacity: 1, y: 0, duration: 0.2, stagger: 0.07, ease: "power2.out" }, 0.55)
      .to({}, { duration: 0.1 });

    // what is on the screen already (the page was opened at #order, or the visitor was quicker than this script) stays as it is: it would
    // vanish and come a second time. Only what is still to come rises
    const rise: ReturnType<G["from"]>[] = [];
    const seen = (el: Element) => el.getBoundingClientRect().top < innerHeight * 0.85;
    document.querySelectorAll<HTMLElement>("[data-rise]").forEach((sec) => {
      if (seen(sec)) return;
      const parts = sec.matches("ul, ol") ? sec.children : sec.querySelectorAll(":scope > *");
      rise.push(gsap.from(parts, { y: 36, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.09, scrollTrigger: { trigger: sec, start: "top 85%", once: true } }));
    });
    const pp = document.querySelector(".pp");
    if (pp && !seen(pp)) rise.push(gsap.from(".plaque, .calc, .pp-board", { y: 40, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: ".pp", start: "top 85%", once: true } }));
    const all = () => rise.splice(0).forEach((a) => { a.scrollTrigger?.kill(); a.progress(1); });
    document.addEventListener(GLIDES, all);

    document.querySelectorAll<HTMLElement>(".order-rose, .foot-rose").forEach((r) => {
      gsap.fromTo(r, { y: -60 }, { y: 60, ease: "none", scrollTrigger: { trigger: r.parentElement, start: "top bottom", end: "bottom top", scrub: 1 } });
    });
    // fonts and photos arriving late move everything down; measure again so no part waits forever unrevealed
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => { removeEventListener("load", refresh); document.removeEventListener(GLIDES, all); carries(null); wheel.put = null; if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); } };
  });

  // plaques and exhibit frames tip toward a mouse pointer
  mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
    const els = document.querySelectorAll<HTMLElement>(".plaque, .ex-frame");
    const off: (() => void)[] = [];
    els.forEach((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(el, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 900, duration: 0.6, ease: "power2.out" });
      };
      const leave = () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.9, ease: "power3.out" });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      off.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    });
    return () => off.forEach((f) => f());
  });

  // a silent loop is decoration: with reduced motion it rests on its poster
  mm.add("(prefers-reduced-motion: reduce)", () => { document.querySelectorAll("video").forEach((v) => v.pause()); });
  return () => mm.revert();
}
