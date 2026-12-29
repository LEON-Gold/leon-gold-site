"use client";
// The home page as a shop window (owner, 2026-11-26: a layout like a jewellery store's home, in Leon's own colours):
// a big banner of the newest pieces, a strip of categories with a photo each, rows of pieces that slide sideways
// (newest, ready to take away, lowest wage), and «by budget» tiles. Everything comes from the real showcase (pieces the
// owner marks «روی سایت» in the ledger) at this hour's union rate; nothing here is written by hand.
import { useEffect, useMemo, useRef, useState } from "react";
import { catOf, famOf, inGroup, kidsNameOf, priceOf, stockOf } from "@/components/hesab/Vitrin";
import { faDigits, gram, openVitrin, publicMedia, publicPhoto, toman, VCATS_DEFAULT, type Showcase, type VItem } from "@/lib/hesab";
import { usePrice } from "@/lib/price";
import { focusOf } from "@/lib/banner";
import { isDarkTheme, mediaOf, useThemeTick } from "@/lib/theme";
import LEAF from "@/design/silk/art/leaf.webp";

const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17l5-6 4 3.5L20 6.5M15.5 6.5H20V11" /></svg>;
const Gem = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9.5 7 5h10l2.5 4.5L12 20zM4.5 9.5h15M9 9.5 12 20l3-10.5L12 5z" /></svg>;
// dust of gold around the leaf: fixed numbers, so the server and the page draw the same
const Dust = () => <b className="s-dust" aria-hidden>{Array.from({ length: 13 }, (_, i) => <i key={i} style={{ left: (i * 37 + 9) % 92 + 4 + "%", top: 38 + (i * 53) % 58 + "%", "--s": 1.6 + (i * 7 % 5) * .5 + "px", "--x": (i * 29 % 46) - 23 + "px", animationDuration: 7 + (i * 5) % 9 + "s", animationDelay: -((i * 3.7) % 9) + "s" } as React.CSSProperties} />)}</b>;

export const img = (it: VItem) => mediaOf(it).find(m => m.type === "image");
/** the photo of a piece: a card is 160 px wide on a phone, up to 300 on a computer */
export const pic = (it: VItem, sizes = "(min-width: 900px) 300px, 158px") => { const m = img(it); return m ? publicPhoto(m.id, sizes) : null; };
export const link = (q: Record<string, string>) => "vitrin/?" + new URLSearchParams({ g: "all", ...q }).toString();
// one piece per product (its models stay inside the product's page)
const firstOfFam = (L: VItem[]) => L.filter((i, n) => L.findIndex(x => famOf(x) === famOf(i)) === n);
// budgets in million toman; a tile shows only when it has pieces
const BUDGETS: [number, number][] = [[0, 10], [10, 30], [30, 70], [70, 0]];
const budgetName = ([a, b]: [number, number]) => !a ? `تا ${faDigits(b)} میلیون` : !b ? `بیش از ${faDigits(a)} میلیون` : `${faDigits(a)} تا ${faDigits(b)} میلیون`;

/** the showcase as the home page reads it: one piece per product, without «لئون کیدز» (its own page; owner, 2026-11-28), and the categories with their newest photo */
export function useShop() {
  useThemeTick();
  const [s, setS] = useState<Showcase | null>(null);
  useEffect(() => openVitrin(setS), []);
  const all = useMemo(() => { const kn = kidsNameOf(s?.groups || []); return firstOfFam((s?.items || []).filter(i => stockOf(i) !== "none" && !(kn && inGroup(i, kn)))); }, [s]);
  const cats = s?.cats || VCATS_DEFAULT;
  const catTiles = useMemo(() => cats.map(c => ({ name: c.name, it: all.find(i => catOf(i, cats) === c.name && img(i)), n: all.filter(i => catOf(i, cats) === c.name).length })).filter(c => c.n > 0), [all, cats]);
  return { s, all, cats, catTiles };
}

function Card({ it, gp }: { it: VItem; gp: number }) {
  const u = pic(it);
  return (
    <li className="sh-card">
      <a href={"vitrin/item/?id=" + encodeURIComponent(it.id)}>
        <span className="sh-card-pic">{u ? <img {...u} alt="" loading="lazy" decoding="async" /> : <img className="none" src="/leaf.webp" alt="" />}
          <em className={"sh-card-st " + stockOf(it)}>{stockOf(it) === "qty" ? "آماده‌ی تحویل" : "قابل سفارش"}</em></span>
        <b>{it.name}</b>
        <span className="sh-card-k num">{gram(it.weight)} گرم · اجرت {faDigits(it.ajrat)}٪</span>
        {gp ? <strong className="num">{toman(priceOf(it, gp).total)} <small>تومان</small></strong> : <strong className="sh-card-wait">قیمت با نرخ روز</strong>}
      </a>
    </li>
  );
}

function Row({ id, title, note, more, items, gp }: { id: string; title: string; note: string; more: string; items: VItem[]; gp: number }) {
  const ul = useRef<HTMLUListElement>(null);
  // with a mouse the row moves by the arrows (a phone just swipes); RTL: «بعدی» goes to the left
  const go = (d: number) => { const el = ul.current; if (el) el.scrollBy({ left: -d * el.clientWidth * 0.8, behavior: "smooth" }); };
  if (!items.length) return null;
  return (
    <section className="sh-row" aria-labelledby={id}>
      <div className="sh-row-h">
        <div><h2 id={id}>{title}</h2><p>{note}</p></div>
        <span className="sh-row-act">
          <button type="button" className="sh-arr" aria-label="قبلی" onClick={() => go(-1)}>→</button>
          <button type="button" className="sh-arr" aria-label="بعدی" onClick={() => go(1)}>←</button>
          <a className="sh-more" href={more}>همه <i aria-hidden>←</i></a>
        </span>
      </div>
      <ul className="sh-slide" ref={ul}>{items.map(it => <Card key={it.id} it={it} gp={gp} />)}</ul>
    </section>
  );
}

export default function HomeShop() {
  const { s, all, cats, catTiles } = useShop();
  const [at, setAt] = useState(0);
  const { feed } = usePrice();
  const gp = feed?.gp || 0;
  // the banner: only «پایه جواهر» pieces (owner, 2026-11-26), every one in turn. Pieces with a banner photo made for it
  // (banner: wide, bannerM: phone) come first and only they show once there are any; until then their own photos, five.
  const slides = useMemo(() => {
    const g = (s?.groups || []).find(x => x.k === "jewel" || x.name.replace(/\s/g, "") === "پایهجواهر")?.name || "پایه جواهر";
    const L = all.filter(i => inGroup(i, g)), made = L.filter(i => i.banner);
    if (made.length) return made;
    const seen = new Set<string>(), withPic = L.filter(img);
    const one = withPic.filter(i => { const c = catOf(i, cats); if (seen.has(c)) return false; seen.add(c); return true; });
    return [...one, ...withPic.filter(i => !one.includes(i))].slice(0, 5);
  }, [all, cats, s]);
  useEffect(() => {
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the clock starts again after every change, so a swipe or an arrow gets the full time on its piece
    const t = setTimeout(() => setAt(a => (a + 1) % slides.length), 5500);
    return () => clearTimeout(t);
  }, [slides.length, at]);
  // a swipe on the banner (phone): towards the right, the next piece (the page reads right to left)
  const sx = useRef<number | null>(null);
  const swipe = { onTouchStart: (e: React.TouchEvent) => { sx.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => { if (sx.current == null || slides.length < 2) return; const d = e.changedTouches[0].clientX - sx.current; sx.current = null;
      if (Math.abs(d) > 40) setAt(a => (a + (d > 0 ? 1 : -1) + slides.length) % slides.length); } };
  const ready = all.filter(i => stockOf(i) === "qty").slice(0, 12);
  const lowWage = [...all].sort((a, b) => a.ajrat - b.ajrat).slice(0, 12);
  const budgets = gp ? BUDGETS.map(b => { const L = all.filter(i => { const m = priceOf(i, gp).total / 1e7; return m >= b[0] && (!b[1] || m < b[1]); }); return { b, n: L.length, it: L.find(img) }; }).filter(x => x.n > 0) : [];
  const cur = slides[at % (slides.length || 1)];
  // by day the piece's own photo on cream, framed on the piece: the banner's photos stand on dark green (lib/banner.ts)
  const day = !isDarkTheme(), byDay = (it: VItem, on: boolean) => { const m = img(it)!, [x, y, z] = focusOf(m.id); return <span key={it.id + "d"} className={"sh-ban-day" + (on ? " on" : "")} style={{ "--x": x, "--y": y, "--z": z } as React.CSSProperties}><img src={publicMedia(m.id)} alt="" loading="lazy" decoding="async" /></span>; };

  return (
    <>
      <section className={"sh-banner" + (cur?.banner ? " sh-ban-made" + (day && img(cur) ? " sh-ban-light" : "") : "")} data-wait={s ? undefined : ""} aria-label="ویترین لئون گلد" {...swipe}>
        <div className="sh-ban-pics" aria-hidden>
          {slides.map((it, i) => Math.abs(i - at) > 1 && !(at === slides.length - 1 && i === 0) ? null : it.banner
            ? day && img(it) ? byDay(it, i === at) : <picture key={it.id} className={i === at ? "on" : ""}>{it.bannerM && <source media="(max-width: 899px)" srcSet={publicMedia(it.bannerM)} />}<img src={publicMedia(it.banner)} alt="" loading="lazy" decoding="async" /></picture>
            : <img key={it.id} {...pic(it, "(min-width: 900px) 800px, 100vw")!} alt="" className={i === at ? "on" : ""} loading="lazy" decoding="async" />)}
        </div>
        {!slides.length && <div className="s-leaf sh-ban-leaf"><Dust /><span><img src={LEAF.src} width={423} height={1000} alt="" fetchPriority="high" /><i aria-hidden /></span>
          {gp > 0 && <p className="s-pill p1"><Tick /><span><b className="num">{toman(gp)}</b><small>تومان، هر گرم ۱۸ عیار</small></span></p>}
          {all.length > 0 && <a className="s-pill p2" href="vitrin/?g=all"><Gem /><span><b className="num">{faDigits(all.length)} کار</b><small>در ویترین</small></span></a>}
        </div>}
        <div className="sh-ban-in">
          <p className="sh-ban-k" lang="en" dir="ltr">LEON GOLD</p>
          <h2 className="leaf">لئون گلد</h2>
          <p className="sh-ban-t">{cur ? <>{catOf(cur, cats)} · <span>{cur.name}</span></> : "طلا و جواهر، با قیمت همین ساعت"}</p>
          <div className="sh-ban-cta">
            <a className="btn btn-gold" href={cur ? "vitrin/item/?id=" + encodeURIComponent(cur.id) : "vitrin/"}>{cur ? "دیدن همین کار" : "ورود به ویترین"}</a>
            <a className="btn btn-line" href="vitrin/">همه‌ی ویترین</a>
          </div>
          {slides.length > 1 && slides.length <= 6 && <p className="sh-ban-dots">{slides.map((it, i) => <button key={it.id} type="button" aria-label={"کار " + faDigits(i + 1)} aria-pressed={i === at} onClick={() => setAt(i)} />)}</p>}
          {slides.length > 6 && <p className="sh-ban-step">
            <button type="button" aria-label="کار قبلی" onClick={() => setAt(a => (a - 1 + slides.length) % slides.length)}>→</button>
            <span className="num">{faDigits(at + 1)} / {faDigits(slides.length)}</span>
            <button type="button" aria-label="کار بعدی" onClick={() => setAt(a => (a + 1) % slides.length)}>←</button>
            <i style={{ "--n": slides.length, "--i": at } as React.CSSProperties} aria-hidden /></p>}
        </div>
      </section>

      {catTiles.length > 0 && <section className="sh-cats" aria-label="دسته‌ها">
        <ul className="sh-cat-row">
          {catTiles.map(c => (
            <li key={c.name}><a href={link({ c: c.name })}>
              {c.it ? <img {...pic(c.it, "(min-width: 900px) 210px, 70px")!} alt="" loading="lazy" decoding="async" /> : <img className="none" src="/leaf.webp" alt="" />}
              <span><b>{c.name}</b><small className="num">{faDigits(c.n)} کار</small></span>
            </a></li>
          ))}
        </ul>
      </section>}

      <div className="sh-shop">
        <Row id="sh-new" title="تازه‌های ویترین" note="آخرین کارهایی که به ویترین آمده" more="vitrin/?g=all" items={all.slice(0, 12)} gp={gp} />
        {budgets.length > 0 && <section className="sh-row" aria-labelledby="sh-bud">
          <div className="sh-row-h"><div><h2 id="sh-bud">خرید بر اساس بودجه</h2><p>با قیمت همین ساعت، به تومان</p></div></div>
          <ul className="sh-budget">{budgets.map(({ b, n, it }) => (
            <li key={b.join("-")}><a href={link({ ...(b[0] ? { pmin: String(b[0]) } : {}), ...(b[1] ? { pmax: String(b[1]) } : {}) })}>
              {it ? <img {...pic(it)!} alt="" loading="lazy" decoding="async" /> : <img className="none" src="/leaf.webp" alt="" />}
              <span><b>{budgetName(b)}</b><small className="num">{faDigits(n)} کار</small></span>
            </a></li>))}</ul>
        </section>}
        <Row id="sh-ready" title="آماده‌ی تحویل" note="در فروشگاه هست؛ همین امروز" more="vitrin/?g=all&st=qty" items={ready} gp={gp} />
        <Row id="sh-low" title="کم‌اجرت‌ها" note="کمترین اجرت در ویترین" more="vitrin/?g=all" items={lowWage} gp={gp} />
      </div>
    </>
  );
}
