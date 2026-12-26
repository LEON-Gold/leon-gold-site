// Runs in the head of every page, before the first paint: how was this page opened, and how does it come in?
//  s-inside  from another page of the site, by «back», or inside a frame: no opening screen (components/Splash.tsx)
//  s-back    by «back»: the page settles from above instead of from below
//  s-skip    a touch or a key: the opening screen leaves at once
//  s-wait    from another page of the site: the old page is held until this one has something to show, then this one comes in, once
//            (owner, 2026-12-26: «انگار ۲ دور اجرا میشه»). A part that is not there yet says so: data-wait in its markup (Loader, or a page that
//            must first read its address); data-wait="#" waits only when the address names a part. Then the photos on the screen get 300 ms.
//            Never over 900 ms in all: then it comes as it is, with its loading mark
//  s-land    the page stands at the part its address names (#order) from the first picture on, and stays there while data and photos above it
//            arrive, until the visitor touches it; without this the top of the page showed first and then ran down. Such a page only fades in and
//            does not settle: Safari holds the part at its place by itself and scrolls against every movement, which ended in a hop of 18 px
// The looks of all this: design/silk/glass.css.
export const OPEN_BOOT = `(function(){
var h=document.documentElement,C=h.classList,n=(performance.getEntriesByType("navigation")[0]||{}).type,back=n==="back_forward",own=false,framed=false,seen=false,vt=null,LONG=900,PICS=300;
var q=function(s){return document.querySelector(s)};
try{framed=self!==top;own=!!document.referrer&&new URL(document.referrer).origin===location.origin;
if(navigator.webdriver&&localStorage.getItem("leon-splash-off")||framed||back||n!=="reload"&&own)C.add("s-inside")}catch(e){}
if(back)C.add("s-back");
var moved=!framed&&n!=="reload"&&(own||back);if(moved)C.add("s-wait");
var off=function(){C.add("s-skip")};addEventListener("pointerdown",off,{once:true,capture:true});addEventListener("keydown",off,{once:true,capture:true});

var id="";try{id=decodeURIComponent(location.hash.slice(1))}catch(e){}
var pin=!!id&&id!=="top"&&n!=="reload"&&!back;C.add("s-land");
var land=function(){var t=pin&&document.getElementById(id);if(!t)return;
var y=t.getBoundingClientRect().top-(parseFloat(getComputedStyle(h).scrollPaddingTop)||0);if(Math.abs(y)>1)scrollTo({top:scrollY+y,behavior:"instant"})};
var free=function(){pin=false;C.remove("s-land")};
["pointerdown","touchstart","wheel","keydown"].forEach(function(e){addEventListener(e,free,{once:true,capture:true,passive:true})});
addEventListener("DOMContentLoaded",function(){land();if(pin&&self.ResizeObserver)new ResizeObserver(land).observe(document.body)});
addEventListener("load",function(){setTimeout(free,pin?6000:0)});

var here=function(e){var r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>=0};
var data=function(){return document.readyState==="loading"||[].some.call(document.querySelectorAll("[data-wait]"),function(e){return(e.getAttribute("data-wait")!=="#"||pin)&&here(e)})};
var pics=function(){return[].some.call(document.querySelectorAll("main img"),function(e){return!e.complete&&e.getAttribute("fetchpriority")!=="low"&&e.offsetWidth&&here(e)})};
var come=function(){C.remove("s-wait");var m=q("main");if(!m||!m.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(m.getAnimations)m.getAnimations({subtree:true}).forEach(function(a){if(/^(s-fade|s-settle|s-glide|doorRise|doorFade)$/.test(a.animationName))a.finish()});
if(!(pin&&document.getElementById(id))){C.add("s-still");var go=m.animate([{transform:"translateY("+(C.contains("s-back")?-18:18)+"px)"},{transform:"none"}],{duration:620,easing:"cubic-bezier(.22, 1, .36, 1)"});go.onfinish=go.oncancel=function(){C.remove("s-still")}}
if(!vt)m.animate([{opacity:0},{opacity:1}],{duration:420,easing:"cubic-bezier(.35, 0, .25, 1)"})};
if(moved){var t0=0,t1=0,turn=function(t){t0=t0||t;land();if(!data())t1=t1||t;
if(t-t0<LONG&&(!t1||t-t1<PICS&&pics()))requestAnimationFrame(turn);else come()};requestAnimationFrame(turn)}

var name=function(x){var e=q(".s-dock");if(e)e.style.viewTransitionName=x};
addEventListener("pageswap",function(e){if(!e.viewTransition)return;name("s-dock");
var d=q(".s-dock");if(d&&d.getAnimations)d.getAnimations({subtree:true}).forEach(function(a){try{a.finish()}catch(x){}})});
addEventListener("pagereveal",function(e){vt=e.viewTransition||null;var a=self.navigation&&navigation.activation;
if(vt){C.toggle("s-back",a?a.navigationType==="traverse":seen||back);C.add("s-inside")}
if(seen){name("");if(vt)come()}seen=true})})();`;
