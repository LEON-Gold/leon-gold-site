// The story at the head of the home page (owner, 2026-12-29: the living ring for Leon's site): one true ring is the O of LEON, comes near, falls apart
// into balls of gold, the balls write the price of this hour and then lie down as the beaded rims around the real pieces.
// One number tells it, v, counted in screens. It follows the finger softly; at the price and at the showcase the scroll stands still first
// (on a phone by scroll snap, app/tale.css; for a wheel by brake.js). The story itself never moves the page while somebody scrolls.
// Nothing here is a picture; it draws only while it is on the screen. Without WebGL2 the caller shows the plain page (html.tale-flat).
import { RING3D } from "./ring";
import { GRAINS } from "./grains";
import { GATE } from "./brake";

const HALF = [[.06, .44], [2.18, 3.0], [3.27, 4.02]];         // the ways between two whole pictures: nobody is left standing in one of them (follow)
export const PRICE = 3.05, SHOW = 4.1, END = 4.4;           // the two stations and the end, in screens of the story; tale.css gives the page its length from END and --slow
const MANY = 2600, FLOAT = 90, FORM = { R: .86, T: .17, W: .28, flute: .017, line: 1, hammer: 0 }, GOLD = [1, .70, .27];
const clamp = x => Math.min(1, Math.max(0, x)), soft = x => (x = clamp(x), x * x * (3 - 2 * x)), part = (x, a, b) => clamp((x - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => { const o = { ...b }; for (const k in a) if (typeof a[k] === "number" && typeof b[k] === "number") o[k] = lerp(a[k], b[k], t); return o; };

/** box: the section · go: moves the page at once · lost: the graphics chip took the drawing away and does not give it back · gives back null when this browser cannot draw it */
export function tell(box, go, lost) {
  const $ = q => box.querySelector(q), pin = $(".tale-pin"), canvas = $("canvas"), word = $(".tale-word"), root = document.documentElement;
  let ring; try { ring = RING3D(canvas, { beads: FLOAT, grains: MANY }); } catch (e) { console.warn(e); } if (!ring) return null;
  const parts = [...box.querySelectorAll("[data-part]")], slow = parseFloat(getComputedStyle(box).getPropertyValue("--slow")) || 1.35, empty = new Float32Array(MANY * 3);
  let W = 0, H = 0, top = 0, m = 0, wide = false, O = null, y = 0, speed = 0, born = 9, words = [empty, empty, empty, empty], price = "", turned = 9, paper = null, seen = true, dead = false, raf = 0, hidden = 0;
  const C = document.documentElement.classList;             // the opening screen covers the story until its leaf flies off (lib/fill.js): three pictures warm it up, no more
  let dpr = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), fine = 1, last = 0, busy = 2, half = 0, time = 0, times = [], fx = -999, fy = -999, glide = 0, moved = 0, since = 0, rest = null, touching = false, size = "", was = {}, late = 0, share = 0, inside = true, vw = 0; const off = new AbortController();
  const wake = (s = 1.6) => { busy = Math.max(busy, s); }, once = (k, v, f) => { if (was[k] !== v) { was[k] = v; f(v); } }, light = () => root.dataset.theme === "light" ? 1 : 0;
  const place = () => clamp((scrollY - top) / (H * slow * END)) * END * H, page = v => top + v * H * slow /* v in screens */, at = e => { let x = 0, t = 0; for (let n = e; n && n !== pin; n = n.offsetParent) { x += n.offsetLeft; t += n.offsetTop; } return [x, t, e.offsetWidth, e.offsetHeight]; };      // where it stands in the layout, also while it is still moving in

  // ---------- where the balls lie ----------
  const letters = () => {                                    // L, E and N as they stand on the page; the O is the ring
    const spans = [...word.children], css = getComputedStyle(word), F = parseFloat(css.fontSize), c = document.createElement("canvas"), g = c.getContext("2d"), all = at(word), base = at(spans[4])[1] + at(spans[4])[3], k = 2; c.width = Math.ceil(all[2] * k); c.height = Math.ceil(F * 1.1 * k); if (!c.width || !c.height) return;
    const y0 = base - F * .95; g.scale(k, k); g.font = `${css.fontWeight} ${F}px Cinzel`; g.textAlign = "left"; g.direction = "ltr"; for (const i of [0, 1, 3]) g.fillText(spans[i].textContent, at(spans[i])[0] - all[0], base - y0);
    const o = g.measureText("O"), up = o.actualBoundingBoxAscent, down = o.actualBoundingBoxDescent; O = { x: at(spans[2])[0] + (o.actualBoundingBoxRight - o.actualBoundingBoxLeft) / 2, y: base - (up - down) / 2, r: (up + down) / 2 };
    return GRAINS(c, "", [all[0], y0, all[2], F * 1.1], MANY); };
  const digits = text => {                                   // as wide as its place; the balls lie on the very letters of the page, which shine through a little so that the price reads at a glance
    const el = $(".tale-gp"), b = el.querySelector("b"), foot = el.querySelector("i"), q = at(el), css = getComputedStyle(b), c = document.createElement("canvas"), g = c.getContext("2d"), face = F => { g.font = `${css.fontWeight} ${F}px Vazirmatn`; g.textAlign = "center"; g.direction = "ltr"; }; if (!q[2]) return empty;
    face(200); const n = g.measureText(text), F = Math.floor(Math.min(q[2] / n.width, q[3] / (n.actualBoundingBoxAscent + n.actualBoundingBoxDescent)) * 200); b.style.fontSize = F + "px"; const base = at(foot)[1] + at(foot)[3], y0 = base - F * 1.05, k = 2; c.width = Math.ceil(q[2] * k); c.height = Math.ceil(F * 1.45 * k); g.scale(k, k); face(F); g.fillText(text, at(b)[0] - q[0] + b.offsetWidth / 2, base - y0); return GRAINS(c, "", [q[0], y0, q[2], F * 1.45], MANY); };
  const rims = () => {                                       // one row of even beads that nearly touch, and a fine line of the smallest ones outside
    lain = spot(); const out = new Float32Array(MANY * 3), pics = [...box.querySelectorAll(".tale-rim")].map(at).filter(q => q[2]); if (!pics.length) return out; const each = Math.floor(MANY / pics.length); let i = 0;
    for (const [x, t, w] of pics) { const cx = x + w / 2, cy = t + w / 2, R = w / 2 + 5.5, fit = r => Math.floor(Math.PI * 2 * R / (r * 2.12)); let r = Math.max(2.1, w * .021); while (fit(r) > each * .4) r *= 1.1; const n = fit(r), n2 = Math.min(each - n, Math.floor(Math.PI * 2 * (R + r + 2.2) / 3.3));
      for (let a = 0; a < n; a++, i++) { const q = a / n * Math.PI * 2 - Math.PI / 2; out.set([cx + Math.cos(q) * R, cy + Math.sin(q) * R, r], i * 3); } for (let a = 0; a < n2; a++, i++) { const q = a / n2 * Math.PI * 2; out.set([cx + Math.cos(q) * (R + r + 2.2), cy + Math.sin(q) * (R + r + 2.2), .95], i * 3); } }
    return out; };
  // the balls of the price are sorted by size; the rims take them as they come: every ball gets its next place by where it lies, so they pour down and do not cross the whole screen
  const near = (from, to) => { const key = a => { const L = []; for (let i = 0; i < MANY; i++) L.push([a[i * 3 + 2] ? Math.round(a[i * 3 + 1] / 46) * 1e4 + a[i * 3] : 1e9 + i, i]); return L.sort((p, q) => p[0] - q[0]); }, A = key(from), B = key(to), out = new Float32Array(MANY * 3); A.forEach(([, i], n) => out.set(to.subarray(B[n][1] * 3, B[n][1] * 3 + 3), i * 3)); return out; };
  const give = () => { ring.words(words); wake(); };
  const build = () => {                                      // one after the other, so that the opening does not stumble
    const mine = ++late, step = [() => { words[0] = letters() || empty; }, () => { words[1] = words[2] = price ? digits(price) : empty; }, () => { words[3] = near(words[1], rims()); }]; step[0](); give();
    step.slice(1).forEach((f, i) => setTimeout(() => { if (mine === late && !dead) { f(); give(); } }, y > H ? 0 : 420 + i * 160)); };

  // the pictures of the showcase stand somewhere else than when the balls were given their places (a bar, a font, a larger text): the balls follow them
  const spot = () => { const e = box.querySelector(".tale-rim"); return e ? at(e).slice(0, 3).join() : ""; }; let lain = "";
  const again = () => { if (dead || !H || !lain || spot() === lain) return; words[3] = near(words[1], rims()); give(); };

  const measure = () => {
    const w = pin.clientWidth, h = pin.clientHeight, key = `${w}:${h}:${box.querySelectorAll(".tale-rim").length}`; if (!w || !h) return; const turn = H && inside && (w !== W || h !== H), v = turn ? share : H ? y / H : null; top = box.getBoundingClientRect().top + scrollY;
    if (key !== size) { size = key; W = w; H = h; wide = W >= 860 || (W >= 640 && H <= 520); m = Math.min(W, H * .9); vw = innerWidth; if (turn) go(Math.round(page(share))); y = v === null ? place() : v * H; speed = 0; rest = null; since = performance.now(); was = {}; build(); } wake(); };      // a phone turned in the middle of the story stays at the same place of it, not at the same number of points (the browsers move the page by themselves when it turns, so the place from before counts)

  // ---------- the poses of the ring ----------
  const pose = (x, v, r, o) => ({ x, y: v, eye: 6, f: r / 1.03 * 6, rx: 0, ry: 0, rz: 0, glow: 0, glowX: 0, ...o }), sway = () => .10 * Math.sin(time * .7), spin = () => time * .12;
  const KEYS = [
    [0, () => pose(O.x, O.y, O.r * 1.02, { rx: -.16 + sway() * .4, ry: .46 + sway(), rz: spin(), glow: .5 })],
    [.12, () => pose(O.x, O.y, O.r * 1.02, { rx: -.16 + sway() * .4, ry: .46 + sway(), rz: spin(), glow: .5 })],
    [.78, () => pose(W / 2, H * .43, m * .30, { rx: -.42, ry: .86 + sway(), rz: 1 + spin(), glow: .8 })],
    [1.28, () => pose(W * (wide ? .40 : .30), H * .47, m * (wide ? .86 : .98), { rx: -.22, ry: 1.18 + sway() * .4, rz: 1.9 + spin(), glow: .3 })],
    [1.72, () => pose(W * .52, H * .46, m * 1.18, { rx: -.10, ry: 1.42 + sway() * .4, rz: 2.8 + spin(), glow: .2 })],
    [2.28, () => pose(W / 2, H * (wide ? .45 : .43), m * .30, { rx: -.30, ry: .62, rz: 3.6 + spin(), glow: .7 })], [9, () => pose(W / 2, H * (wide ? .45 : .43), m * .30, { rx: -.30, ry: .62, rz: 3.6 + spin(), glow: 0 })]];
  const pick = v => { let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++; return mix(KEYS[i][1](), KEYS[i + 1][1](), soft(part(v, KEYS[i][0], KEYS[i + 1][0]))); };
  const gate = GATE({ height: () => H, follower: () => y, stops: () => [PRICE, SHOW].map(s => ({ v: s * H, px: Math.round(page(s)) })) });

  // ---------- the follower: about .95 screens in a second, a little faster only when it is far behind ----------
  const follow = (now, dt) => {
    const raw = place(); if (H && innerWidth === vw) { share = raw / H; inside = scrollY < page(END) + H * .5; } if (glide || !H) { y = raw; speed = 0; rest = null; return; }
    if (Math.abs(raw - moved) > .5) { moved = raw; since = now; }
    // the page rests between two pictures (balls in the air, rims without their pieces): the story goes on alone to the nearer one and waits there; the page is not moved
    if (rest && (raw <= rest.a || raw >= rest.b || (raw - rest.at) * (rest.e - rest.at) < 0 && Math.abs(raw - rest.at) > .08 * H)) rest = null;
    if (!rest && !touching && now - since > 220) { const z = HALF.find(([a, b]) => raw > a * H && raw < b * H); if (z) rest = { a: z[0] * H, b: z[1] * H, at: raw, e: (raw - z[0] * H < z[1] * H - raw ? z[0] : z[1]) * H }; }
    if (now - since <= 260) wake(.3);
    const to = rest ? rest.e : raw, d = y - to, late = raw > (SHOW + .06) * H && y < SHOW * H ? 3.2 : 1;      // late: the page is leaving already, the story ends in time
    const o = 2 / .30, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), cap = late * H * .95 * .30 * Math.max(1, Math.abs(d) / H * .8), c = Math.max(-cap, Math.min(cap, d)), t = (speed + o * c) * dt, n = y - c + (c + t) * e; speed = (speed - o * t) * e;
    if ((d > 0) === (n < to)) { y = to; speed = 0; } else y = n; if (Math.abs(d) > .4) wake(.3); };

  const paint = dt => {
    const v = y / H, dark = light(); paper = paper === null ? dark : paper + (dark - paper) * (1 - Math.exp(-dt * 5)); if (Math.abs(dark - paper) > .01) wake(.3); born += dt; if (born < 5.2) wake(.3);
    once("part", v < .20 ? "name" : v > .92 && v < 1.30 ? "near" : v > PRICE - .14 && v < PRICE + .24 ? "price" : v > SHOW - .22 ? "show" : "", p => parts.forEach(e => { const on = e.dataset.part === p; e.classList.toggle("on", on); e.inert = !on; }));
    // the letters: written by the balls, then solid; on the way out they loosen again
    const start = v < .42, leave = part(v, .10, .30), solid = born > 6 ? 1 : soft(part(born, 1.35, 2.1)), on = solid * (1 - leave); once("word", on.toFixed(2), a => { word.style.opacity = a; });
    const s = { ...pick(v), ...FORM, goldA: GOLD, goldB: GOLD, wave: 9, key: -.55 + .45 * Math.sin(time * .4) + v * .55, paper, floor: 0, shadow: 0, spill: 0, mirror: 0, alpha: 1, glowInk: [.34, .24, .08], floorAt: 1 }; s.glow *= .55 * (1 - paper);
    let form = 0, gather = 0, a = 0, b = 0, step = 0, grow = 1;
    if (start) { grow = born > 6 ? 1 : soft(part(born, 1.7, 3.0)); gather = born > 6 ? 0 : soft(part(born, 1.4, 2.5)) * (1 - soft(part(born, 2.9, 4.6))); form = born < 6 ? part(born, .1, 1.5) * (1 - soft(part(born, 2.6, 3.0))) : 0; if (leave) form = Math.max(form, (1 - part(v, .16, .42)) * part(v, .10, .13)); }
    else if (v > 2.1) { const q = v - 2.86; form = part(q, -.66, -.5); gather = 1 - soft(part(q, -.54, .12)); grow = 1 - soft(part(q, -.66, -.2)); s.alpha = soft(part(grow, .02, .5)); a = b = 1;       // the ring lets its gold go
      if (turned < 1) { a = 2; b = 1; step = turned; } if (v > PRICE + .22) { a = 1; b = 3; step = part(v, PRICE + .24, SHOW - .10); } if (!price) { a = b = 3; form *= part(v, PRICE + .1, SHOW - .1); } }
    if (turned < 1) { turned = Math.min(1, turned + dt / 1.5); wake(.3); }
    const span = s.f / s.eye * 2 / W; fine = span > 1.2 ? .7 : span < 1.05 ? 1 : fine; s.grow = grow; s.glow *= s.alpha; if (!grow) s.alpha = 0; const d = Math.max(1, dpr * fine), cw = canvas.clientWidth, ch = canvas.clientHeight; if (was.canvas !== cw + ":" + ch + ":" + d) { was.canvas = cw + ":" + ch + ":" + d; ring.size(cw, ch, d); }
    ring.draw(s, { time, scroll: v * .5, gather, form, a, b, step, thin: 1 - .75 * soft(part(v, SHOW - .5, SHOW)), fx, fy, paper });
    once("rim", v > SHOW - .16, x => { box.classList.toggle("tale-set", x); if (x) again(); }); once("late", place() > (SHOW + .06) * H, x => box.classList.toggle("tale-late", x)); once("lamp", (Math.sin(s.key) * 60).toFixed(0), k => { box.style.setProperty("--lamp", k + "%"); }); };

  // ---------- the loop: only while the story is on the screen; every other picture when nothing happens ----------
  const step = now => {
    raf = dead || !seen ? 0 : requestAnimationFrame(step); if (!raf || document.hidden || ring.gl.isContextLost() || !O) { last = 0; return; } const gone = last ? (now - last) / 1000 : .016; if (gone < .004) return; if (C.contains("s-fill") && !["s-fly", "s-home", "s-leave", "s-skip"].some(c => C.contains(c)) && ++hidden > 3) return; busy = Math.max(0, busy - gone); if (!busy && (half = 1 - half)) return; last = now; const dt = Math.min(.05, gone);
    if (busy && gone < .25 && now > 3000 && times.push(gone) === 16) { const mid = times.sort((p, q) => p - q)[8], even = Math.max(...times) - Math.min(...times) < .006 && mid > .0315 && mid < .0355; if (mid > .0205 && !even && dpr > 1) { dpr = Math.max(1, dpr * .8); if (dpr < 1.35) box.classList.add("tale-calm"); } times = []; }      // too slow: fewer points, plain glass (an even 30 a second is only a phone that saves its battery)
    time += dt; follow(now, dt); paint(dt); };
  const io = new IntersectionObserver(L => { seen = L[L.length - 1].isIntersecting; if (!seen && H) { y = place(); speed = 0; rest = null; } if (seen && !raf) { last = 0; wake(); raf = requestAnimationFrame(step); } }), sizes = new ResizeObserver(() => { clearTimeout(sizes.t); sizes.t = setTimeout(measure, 120); });
  const on = (t, f) => addEventListener(t, f, { passive: true, signal: off.signal }); on("scroll", () => wake(.6)); on("resize", () => { clearTimeout(sizes.a); sizes.a = setTimeout(again, 160); }); on("pointermove", e => { const p = pin.getBoundingClientRect(); fx = e.clientX - p.left; fy = e.clientY - p.top; wake(.8); }); on("pointerup", e => { if (e.pointerType !== "mouse") { fx = fy = -999; wake(); } }); on("touchstart", () => { touching = true; }); on("touchend", e => { touching = e.touches.length > 0; since = performance.now(); wake(.6); }); on("touchcancel", () => { touching = false; wake(.6); }); on("pointercancel", () => { fx = fy = -999; }); on("pageshow", e => { if (e.persisted) { H = 0; size = ""; measure(); } });
  const gone = () => { if (dead) return; if (document.hidden) setTimeout(gone, 1000); else if (ring.gl.isContextLost()) lost(); }; canvas.addEventListener("webglcontextlost", () => setTimeout(gone, 1500), { signal: off.signal }); canvas.addEventListener("webglcontextrestored", () => { was = {}; give(); }, { signal: off.signal });
  return {
    /** the fonts are here: measure, and with `fresh` the balls write the name first */
    start(fresh) { measure(); if (fresh && y < H * .1) born = 0; else born = 9; sizes.observe(pin); io.observe(box); if (!raf) raf = requestAnimationFrame(step); },
    /** the price as it is written; a new one is rebuilt out of the old one */
    price(text) { if (text === price) return; const had = price; price = text; if (!H) return; if (!text) { words[1] = words[2] = empty; turned = 9; give(); return; } const next = digits(text); if (had && y > H * 2) { words[2] = words[1]; turned = 0; } else words[2] = next; words[1] = next; words[3] = near(next, rims()); give(); },
    /** the pictures of the showcase arrived or changed */
    rims() { size = ""; measure(); },
    /** a tap carries the page through: the story goes with it, without a brake */
    glide(x) { glide = x ? 1 : 0; wake(); },
    /** how much of a push of the wheel may pass (Motion.tsx asks) */
    gate,
    /** is the visitor in the story, or already below it? */
    get inside() { return inside; }, get place() { return y / (H || 1); }, get words() { return words; },
    stop() { dead = true; cancelAnimationFrame(raf); io.disconnect(); sizes.disconnect(); off.abort(); ring.gl.getExtension("WEBGL_lose_context")?.loseContext(); parts.forEach(e => { const n = e.dataset.part === "name"; e.classList.toggle("on", n); e.inert = false; }); word.style.opacity = ""; box.classList.remove("tale-on", "tale-set", "tale-calm"); } };
}
