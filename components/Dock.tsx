"use client";
// The capsule at the foot of a phone's screen (SILK): the site's five places. The lens lies on the open one and springs to the next;
// on the home page it follows the part being read. A tap moves it at once, before the page moves or the next one opens. Hidden from 900 px,
// where the bar at the top holds the links.
import { useEffect, useRef, useState } from "react";
import { stands } from "@/lib/glide";
import { openVitrin } from "@/lib/hesab";
import { lens } from "@/design/silk/motion";

type Place = "home" | "price" | "vitrin" | "order" | "hesab";
const ITEMS: [Place, string, string, React.ReactNode][] = [
  ["home", "خانه", "#top", <path key="h" d="M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />],
  ["price", "قیمت", "#price", <path key="p" d="M4 17l5-6 4 3.5L20 6.5M15.5 6.5H20V11" />],
  ["vitrin", "ویترین", "vitrin/", <path key="v" d="M4.5 9.5 6 4.5h12l1.5 5M4.5 9.5h15M4.5 9.5 12 20l7.5-10.5M9 9.5 12 20l3-10.5-3-5-3 5" />],
  ["order", "سفارش", "#order", <path key="o" d="M6 8h12l-.8 11.2a1 1 0 0 1-1 .8H7.8a1 1 0 0 1-1-.8zM9 8V7a3 3 0 0 1 6 0v1" />],
  ["hesab", "حساب من", "hesab/", <g key="m"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6" /></g>],
];

export default function Dock({ here = "home", root = "" }: { here?: Place; root?: string }) {
  const [on, setOn] = useState<Place>(here);
  const [woke, setWoke] = useState(here !== "home"); // the home page opened at #order: the lens lies there before the page is shown (lib/open.ts)
  const read = useRef<Place>(here), held = useRef(0); // the part under the middle of the screen; a tap holds the lens until the page stands
  useEffect(() => { // the home page: the part under the middle of the screen
    if (here !== "home" || !("IntersectionObserver" in window)) return;
    const parts = (["price", "order"] as Place[]).map(k => document.getElementById(k)).filter((e): e is HTMLElement => !!e), seen = new Set<string>();
    const o = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) seen.add(x.target.id); else seen.delete(x.target.id); read.current = ([...seen][0] as Place) || "home"; if (!held.current) setOn(read.current); setWoke(true); }, { rootMargin: "-45% 0px -45% 0px" });
    parts.forEach(e => o.observe(e)); return () => o.disconnect();
  }, [here]);
  useEffect(() => { // the showcase and the home page are one tap away: their list is here before they are asked for
    const t = setTimeout(() => openVitrin(() => {}), 1200); return () => clearTimeout(t);
  }, []);
  useEffect(() => { // «back» to a page the browser kept: the lens lies on the place it left for
    const f = (e: PageTransitionEvent) => { if (e.persisted) { held.current = 0; setOn(read.current); } };
    addEventListener("pageshow", f); return () => removeEventListener("pageshow", f);
  }, []);
  const tap = (k: Place, own: boolean) => { setOn(k); const n = ++held.current; if (own) stands(() => { if (held.current === n) { held.current = 0; setOn(read.current); } }); };
  return (
    <nav className="s-dock" ref={lens} data-wait={woke ? undefined : "#"} aria-label="بخش‌های سایت">
      {ITEMS.map(([k, t, h, d]) => <a key={k} onClick={() => tap(k, here === "home" && h[0] === "#")} href={here === "home" ? h : root + h.replace(/^#top$/, "") || "./"} aria-current={on === k ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg><span>{t}</span></a>)}
    </nav>
  );
}
