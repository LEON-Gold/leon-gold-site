// Runs in the head of every page, before the first paint: how was this page opened?
//  s-inside  from another page of the site, by «back», or inside a frame: no opening screen (components/Splash.tsx)
//  s-enter   from another page of the site in a browser that cannot dissolve one page into the next by itself: the page then fades in alone
//  s-back    by «back»: the page settles from above instead of from below
//  s-skip    a touch or a key: the opening screen leaves at once
export const OPEN_BOOT = `(function(){var h=document.documentElement,n=(performance.getEntriesByType("navigation")[0]||{}).type;
try{var own=document.referrer&&new URL(document.referrer).origin===location.origin,back=n==="back_forward",framed=self!==top;
if(navigator.webdriver&&localStorage.getItem("leon-splash-off")||framed||back||n!=="reload"&&own)h.classList.add("s-inside");
if(back)h.classList.add("s-back");
if(!framed&&n!=="reload"&&(own||back)&&!("onpagereveal" in window))h.classList.add("s-enter")}catch(e){}
var off=function(){h.classList.add("s-skip")};addEventListener("pointerdown",off,{once:true,capture:true});addEventListener("keydown",off,{once:true,capture:true});
addEventListener("pagereveal",function(e){var a=self.navigation&&navigation.activation;if(e.viewTransition)h.classList.toggle("s-back",!!a&&a.navigationType==="traverse")})})();`;
