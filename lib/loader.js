// @ts-nocheck
import { LEAF } from "@/design/silk/leaf";
/* Leon's own loading mark (SILK, 2026-12-25): a line of gold draws the leaf, the leaf fills with gold, and again. Plain strings, so the
   ledger (copied in by offline/me-ledger.cjs) and the site (components/Loader.tsx) show the same thing. Under «reduce motion» it only glows. */
export const LOADER_SVG = '<svg class="lg-ld" viewBox="-60 -20 543 1040" aria-hidden="true"><defs><linearGradient id="lgLdG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9C98A"/><stop offset=".4" stop-color="#FBF3DC"/><stop offset=".7" stop-color="#E3BE77"/><stop offset="1" stop-color="#B98A3E"/></linearGradient></defs>'
  + '<path class="lg-ld-leaf" pathLength="1" d="' + LEAF + '"/></svg>';
export const LOADER_CSS = `.lg-ld-w{display:grid;justify-items:center;align-content:center;gap:14px;padding:28px 0;color:var(--g-champagne,#C9A24C)}
.lg-ld{width:52px;height:100px;overflow:visible}
.lg-ld-leaf{fill:url(#lgLdG);fill-opacity:0;stroke:var(--g-champagne,#D5B56D);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:lgLdDraw 2.6s cubic-bezier(.6,0,.2,1) infinite}
.lg-ld-t{font-size:13px;letter-spacing:0;opacity:.85}
@keyframes lgLdDraw{0%{stroke-dashoffset:1;fill-opacity:0}45%{stroke-dashoffset:0;fill-opacity:0}66%,86%{stroke-dashoffset:0;fill-opacity:1}100%{stroke-dashoffset:-1;fill-opacity:0}}
@keyframes lgLdGlow{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.lg-ld-leaf{animation:lgLdGlow 2.4s ease infinite;stroke-dashoffset:0;fill-opacity:1}}`;
