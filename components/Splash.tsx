"use client";
// The opening screen (SILK): a line of gold draws the leaf, it grows from its foot, the name appears, and the page is there after about 2.6 s.
// Plain markup and CSS (design/silk/glass.css), so it shows with the first paint and leaves without a script. It stands in app/layout.tsx, so every
// page has it (owner, 2026-12-26: «روی همه صفحه‌ها بعد از رفرش»): when the site is opened and at every reload, not between its own pages and not
// in a page shown inside another one (html.s-inside, set by lib/open.ts before the first paint); a touch or a key ends it.
import { usePathname } from "next/navigation";
import { LEAF } from "@/design/silk/leaf";

export default function Splash() {
  const kids = (usePathname() || "").startsWith("/kids");
  return (
    <div className="s-splash" aria-hidden="true">
      <div className="s-splash-leaf"><svg viewBox="0 0 423 1000"><path pathLength="1" d={LEAF} /></svg><i /></div>
      <b>{kids ? "لئون کیدز" : "لئون گلد"}</b>
    </div>
  );
}
