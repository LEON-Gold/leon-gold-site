"use client";
// «کارهای سپرده به شما»: the pieces Leon gave this supplier. It sets how far each one is right here, the way the ledger sets
// an order's state (owner, 2026-12-29; before it was a message in Telegram). leon-gold-server/work.mjs keeps it and tells the ledger.
import { useState } from "react";
import { ApiError, faDigits, setWork, type Account, type Work, type WorkSet } from "@/lib/hesab";
import { Photo, late, spec } from "./Piece";

const STATES = [["new", "ثبت شده"], ["src", "در حال تولید"], ["ready", "آماده تحویل"]] as const;
const ERR: Record<string, string> = {
  offline: "به سرور وصل نشدیم؛ وضعیت عوض نشد. اینترنت را بررسی کنید و دوباره بزنید.",
  too_many: "امروز خیلی زیاد عوض شد. فردا دوباره بزنید.",
  login: "ورودتان تمام شده. دوباره وارد شوید.",
};
const CHANGED = "این سفارش در دفتر لئون تغییر کرده بود؛ فهرست تازه شد.";

export default function WorkList({ a, demo, onSet, onReload }: { a: Account; demo?: boolean; onSet: (w: WorkSet) => void; onReload?: () => Promise<void> }) {
  const [busy, setBusy] = useState(""), [say, setSay] = useState<{ id: string; text: string; bad?: boolean } | null>(null);
  const set = async (w: Work, state: string, label: string) => {
    if (busy || !w.id || w.status === state) return;
    const id = w.id; setBusy(id + state); setSay(null);
    try {
      const r = demo ? { state, label, changed: false } : await setWork(id, state);
      onSet({ id, state: r.state, label: r.label });
      setSay({ id, text: demo ? "این حساب نمونه است؛ خبری فرستاده نشد." : r.changed ? "ثبت شد و به لئون گلد خبر داده شد." : "همین وضعیت ثبت بود." });
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "";
      if (code === "not_found" || code === "closed") { await onReload?.(); setSay({ id: "", text: CHANGED }); }
      else setSay({ id, text: ERR[code] || "ثبت نشد. دوباره بزنید.", bad: true });
    } finally { setBusy(""); }
  };
  const note = say && <p className={"hs-work-say" + (say.bad ? " bad" : "")} role={say.bad ? "alert" : "status"}>{say.text}</p>;
  return (
    <section className="hs-sec" aria-labelledby="hs-w">
      <div className="hs-sec-head"><h2 className="hs-h" id="hs-w">کارهای سپرده به شما</h2><span className="hs-count num">{faDigits(a.work.length)} قلم باز</span></div>
      {say && !say.id && note}
      {!a.work.length ? <p className="hs-empty">فعلاً کار بازی به شما سپرده نشده.</p> : (
        <ul className="hs-list">
          {a.work.map((w, n) => { const past = w.status !== "ready" && late(w.due, w.status); return (
            <li key={w.id || w.ref + n} className={"hs-item paper" + (past ? " is-late" : "")}>
              <div className="hs-item-top"><b className="hs-line-main">{w.photo && <Photo id={w.photo} />}{w.desc || "قلم سفارش"}</b><span className="num hs-ref">#{w.ref}</span></div>
              <p className="hs-meta num">{spec(w)}</p>
              <p className="hs-meta">{w.due ? "موعد " + w.due : "بدون موعد"}{!w.id && " · " + w.statusLabel}{past && <span className="hs-late">از موعد گذشته</span>}</p>
              {w.id && (
                <div className="hs-seg hs-work-seg" role="radiogroup" aria-label={"وضعیت " + (w.desc || "این کار")} aria-busy={busy.startsWith(w.id)}>
                  {STATES.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={w.status === k} data-wait={busy === w.id + k || undefined} onClick={() => set(w, k, t)}>{t}</button>)}
                </div>
              )}
              {say && say.id === w.id && note}
            </li>); })}
        </ul>
      )}
    </section>
  );
}
