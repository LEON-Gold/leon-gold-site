// The opening screen (SILK): a line of gold draws the leaf, it grows from its foot, the name appears, and the page is there after about 2.6 s.
// Plain markup and CSS (design/silk/glass.css), so it shows with the first paint and leaves without a script. It shows when the site is opened
// and at a reload, not between its own pages (html.s-inside, set by SPLASH_BOOT before the first paint); a touch or a key ends it.
import { LEAF } from "@/design/silk/leaf";

export const SPLASH_BOOT = `(function(){var n=(performance.getEntriesByType("navigation")[0]||{}).type,h=document.documentElement;try{if(navigator.webdriver&&localStorage.getItem("leon-splash-off")||n==="back_forward"||n!=="reload"&&document.referrer&&new URL(document.referrer).origin===location.origin)h.classList.add("s-inside")}catch(e){}
var off=function(){h.classList.add("s-skip")};addEventListener("pointerdown",off,{once:true,capture:true});addEventListener("keydown",off,{once:true,capture:true})})();`;

export default function Splash({ name = "لئون گلد" }: { name?: string }) {
  return (
    <div className="s-splash" aria-hidden="true">
      <div className="s-splash-leaf"><svg viewBox="0 0 423 1000"><path pathLength="1" d={LEAF} /></svg><i /></div>
      <b>{name}</b>
    </div>
  );
}
