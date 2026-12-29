"use client";
// The head of the home page (owner, 2026-12-29: the living ring, made for Leon). The words and links are plain markup, so they are there without any
// script; the engine (lib/tale/, about 20 KB over the line) is fetched after the first paint, behind the opening screen. Where it cannot run (no WebGL2,
// «reduce motion») the section is one plain screen and the strip of categories under it shows as before.
import { useEffect, useRef } from "react";
import { link, pic, useShop } from "@/components/HomeShop";
import { faDigits } from "@/lib/hesab";
import { GLIDES, put, stands, wheel } from "@/lib/glide";
import { toman, usePrice } from "@/lib/price";
import "@/app/tale.css";

/** places where a finger may leave the page, in screens of the story: everywhere, close together, and on into the first screens of the shop; only at the two stations (PRICE and SHOW of lib/tale/story.js) it must stop */
const STATIONS = [3.05, 4.1], MARKS = [...Array.from({ length: 116 }, (_, i) => i < 88 ? Math.round(i * 5) / 100 : Math.round(44 + i - 88) / 10).filter(v => !STATIONS.includes(v)), ...STATIONS].sort((a, b) => a - b);
type Story = { start(fresh: boolean): void; price(t: string): void; rims(): void; glide(on: boolean): void; gate(delta: number, target: number): number; stop(): void; inside: boolean };

export default function Tale() {
  const box = useRef<HTMLElement>(null), story = useRef<Story | null>(null), text = useRef("");
  const { catTiles, all } = useShop(), { feed } = usePrice();
  const gp = feed?.gp ? toman(feed.gp) : "", tiles = catTiles.filter(c => c.it).slice(0, 8), names = tiles.map(c => c.name).join();

  useEffect(() => {
    const el = box.current!, quiet = matchMedia("(prefers-reduced-motion: reduce)"); let dead = false, told: Story | null = null;
    // the brake at the price and at the showcase: a wheel asks the story, a finger gets the browser's own scroll snap (app/tale.css). Safari wants snapping to be on
    // before the finger comes, so it is on while the page stands in the story, or came up to it, and only for whoever scrolls with a finger: a wheel, a key,
    // the focus or a jump further down (a screen reader, a search in the page) ends it until the next touch. From the showcase down the page is free
    let finger = false, down = false, up = false, from: number | null = null, still = 0, one = 1;
    const at = () => (scrollY - el.offsetTop) / one, hold = () => { document.documentElement.classList.toggle("tale-hold", finger && !!told && !dead && (up ? at() < 7 : at() < STATIONS[1] - .02)); };
    const unit = () => { one = (el.querySelector(".tale-pin")!.clientHeight || 1) * (parseFloat(getComputedStyle(el).getPropertyValue("--slow")) || 1); }, free = () => { clearTimeout(still); finger = false; hold(); };
    const settle = () => { clearTimeout(still); if (!down) still = window.setTimeout(() => { unit(); hold(); }, 300); };
    const touch = (e: TouchEvent) => {
      down = e.touches.length > 0; if (!down) { settle(); return; } clearTimeout(still); if (e.touches.length > 1) { from = null; free(); return; }
      const y = e.touches[0].clientY; if (e.type === "touchstart") { from = y; finger = true; up = up && at() < 7; unit(); hold(); } else if (from !== null && Math.abs(y - from) > 4) { up = y > from; from = null; hold(); } };
    const off = new AbortController(), on = (t: string, f: (e: never) => void) => addEventListener(t, f as EventListener, { passive: true, signal: off.signal });
    on("touchstart", touch); on("touchmove", touch); on("touchend", touch); on("touchcancel", touch); on("wheel", free); on("keydown", free);
    on("focusin", (e: FocusEvent) => { if (!el.contains(e.target as Node)) free(); }); on("scroll", () => { if (!down && at() > (up ? 7.05 : STATIONS[1] + .1)) hold(); settle(); });
    const brakes = (x: boolean) => { wheel.gate = x && told ? told.gate : null; finger = x && !matchMedia("(hover: hover) and (pointer: fine)").matches; up = false; unit(); hold(); };
    // the plain screen: whoever is already in the shop stays where they read, whoever stands in the story comes to its head
    const plain = () => {
      if (dead) return; dead = true; brakes(false); const next = el.nextElementSibling!, y0 = next.getBoundingClientRect().top, within = told ? told.inside : y0 >= innerHeight * .9; told?.stop(); story.current = null;
      document.documentElement.classList.add("tale-off"); el.classList.add("tale-flat"); if (scrollY > 0) put(!within ? scrollY + next.getBoundingClientRect().top - y0 : Math.min(scrollY, el.offsetTop));
    };
    if (quiet.matches) { plain(); return; }
    quiet.addEventListener("change", plain);
    const splash = document.querySelector<HTMLElement>(".s-splash"), gone = () => !splash || /\bs-(fly|home|leave|done)\b/.test(document.documentElement.className) || getComputedStyle(splash).display === "none" || +getComputedStyle(splash).opacity < .5, wait = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms));
    const slow = setTimeout(plain, 9000);                                            // a very slow line: the shop is worth more than the ring
    (async () => {
      const { tell } = await import("@/lib/tale/story"); await Promise.race([wait(2500), Promise.all([document.fonts.load("400 90px Cinzel", "LEON"), document.fonts.load("700 60px Vazirmatn", "۰۱۲")]).catch(() => 0)]);
      if (dead) return; clearTimeout(slow); const s = tell(el, put, plain) as Story | null; if (!s) { plain(); return; }
      told = story.current = s; el.classList.add("tale-on"); brakes(true); if (text.current) s.price(text.current);
      const early = !gone(); s.start(false); if (!early) return;                       // the page was quicker than the engine: the name stands, only the ring comes
      while (!gone()) await wait(60); if (!dead) s.start(true);
    })().catch(e => { console.warn(e); plain(); });
    const ride = () => { if (!story.current) return; brakes(false); story.current.glide(true); stands(() => { if (story.current) { story.current.glide(false); brakes(true); } }); };
    document.addEventListener(GLIDES, ride);
    return () => { dead = true; brakes(false); off.abort(); clearTimeout(slow); quiet.removeEventListener("change", plain); document.removeEventListener(GLIDES, ride); told?.stop(); story.current = null; };
  }, []);
  useEffect(() => { text.current = gp; story.current?.price(gp); }, [gp]);
  useEffect(() => { if (names) story.current?.rims(); }, [names]);
  useEffect(() => { document.documentElement.classList.toggle("tale-more", catTiles.length > tiles.length); }, [catTiles.length, tiles.length]); // a category without a place here: the strip under the story stays

  return (
    <section className="tale" ref={box} aria-label="لئون گلد">
      <div className="tale-marks" aria-hidden>{MARKS.map(v => <i key={v} className={STATIONS.includes(v) ? "stop" : undefined} style={{ "--v": v } as React.CSSProperties} />)}</div>
      <div className="tale-pin">
        <p className="tale-word" lang="en" dir="ltr" aria-label="LEON"><span>L</span><span>E</span><span className="o">O</span><span>N</span><i aria-hidden /></p>
        <canvas aria-hidden="true" />
        <div className="tale-part tale-name on" data-part="name">
          <h1 className="leaf">لئون گلد</h1>
          <p>طلا و جواهر، با قیمت همین ساعت</p>
          <div className="tale-cta"><a className="btn btn-gold" href="vitrin/">ورود به ویترین</a><a className="btn btn-line" href="#price">قیمت امروز</a></div>
        </div>
        <p className="tale-part tale-note" data-part="near">هر کار وزن و عیار خودش را دارد و با نرخ همان ساعت اتحادیه قیمت می‌شود.</p>
        <div className="tale-part tale-price" data-part="price">
          <h2>هر گرم طلای ۱۸ عیار</h2>
          <p className="tale-gp num" dir="ltr"><b>{gp || "…"}</b><i aria-hidden /></p>
          <p className="tale-unit">تومان{feed?.time ? <span className="num"> · {feed.day ? feed.day + "، " : ""}ساعت {faDigits(feed.time)}</span> : null}</p>
          <a className="btn btn-gold" href="#price">قیمت یک کار را حساب کن</a>
        </div>
        <div className="tale-part tale-show" data-part="show">
          <h2>ویترین</h2>
          <ul data-n={tiles.length}>{tiles.map((c, i) => <li key={c.name} style={{ "--i": i } as React.CSSProperties}><a href={link({ c: c.name })}>
            <span className="tale-rim"><img {...pic(c.it!, "(min-width: 860px) 200px, 27vw")!} alt="" loading="lazy" decoding="async" /></span><b>{c.name}</b><small className="num">{faDigits(c.n)} کار</small></a></li>)}
            {tiles.length > 0 && <li style={{ "--i": tiles.length } as React.CSSProperties}><a href="vitrin/?g=all"><span className="tale-rim tale-all"><img src="/leaf.webp" width={265} height={490} alt="" loading="lazy" decoding="async" /></span><b>همه</b><small className="num">{faDigits(all.length)} کار</small></a></li>}</ul>
        </div>
      </div>
    </section>
  );
}
