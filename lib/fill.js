// The opening screen (owner, 2026-12-29: «لوگوی خودمون پر میشه، کوچیک بشه، بره همون گوشه … با اون گوی‌ها»): balls of gold fill Leon's leaf from its
// foot, they turn into the leaf itself, and the leaf with its name goes home to the logo in the corner of the page.
// Read at build time by app/layout.tsx and put right behind the markup (components/Splash.tsx), so it runs before the first picture and needs no
// download. The looks and all movement of the leaf are CSS (design/silk/glass.css: .s-fill, .s-fly, .s-home). Without this script, without a
// canvas, on a page without the logo or when the flight comes too late, the old way holds: the screen dissolves by itself.
(function () {
  // seconds from the first picture. The front of the metal is the smoothstep of cubic-bezier(.3333, 0, .6667, 1), the same as in glass.css;
  // the balls go .14 s behind it, under the metal, or a gap shows between the two
  var METAL = 1.55, GROWS = 1.05, FLY = 2.95, FLIES = 1.05;

  // the balls. Runs in a worker of its own (its source is sent there), so a busy page does not make them stutter; else on the page itself
  function balls(canvas, W, H, R, leaf, outline, day, METAL, GROWS) {
    var c = canvas.getContext("2d"); if (!c) return null; canvas.width = Math.round(W * R); canvas.height = Math.round(H * R);
    var seed = 7, rnd = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, soft = function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
    var tones = (day ? [["#fff4cf", "#c08a2c", "#5c3a0c"], ["#ffeab0", "#a87422", "#472b08"], ["#ffe09a", "#8f5f18", "#382006"]] : [["#fffbe8", "#e0b152", "#6a4310"], ["#fff0c4", "#c48f36", "#4c2e0a"], ["#ffe2a0", "#9c6a20", "#321d05"]]).map(function (g) {
      var s = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(28, 28) : document.createElement("canvas"); s.width = s.height = 28; var x = s.getContext("2d"), r = x.createRadialGradient(10, 9, .5, 14, 14, 13.5);
      r.addColorStop(0, g[0]); r.addColorStop(.16, g[0]); r.addColorStop(.46, g[1]); r.addColorStop(.86, g[2]); r.addColorStop(1, g[1]); x.fillStyle = r; x.beginPath(); x.arc(14, 14, 13.5, 0, 7); x.fill(); return s; });
    var k = leaf.h / 1000, gap = Math.max(4.6, leaf.h / 62), P = new Path2D(outline), B = [], row = 0;
    for (var y = gap / 2; y < leaf.h; y += gap * .866, row++) for (var x = (row % 2 ? gap : gap / 2) / 1; x < leaf.w; x += gap) if (c.isPointInPath(P, x / k, y / k)) {
      var up = 1 - y / leaf.h, far = rnd();
      B.push({ x: leaf.x + x, y: leaf.y + y, up: up, x0: W * (rnd() * 1.16 - .08), y0: H * (rnd() * 1.1 - .05), at: .12 + up * .75 + rnd() * .25, long: .95 + rnd() * .25, bend: (rnd() < .5 ? -1 : 1) * (24 + 70 * rnd()), far: 1 + 1.2 * far * far, tone: tones[rnd() * 3 | 0], p: rnd() * 6.3 }); }
    B.sort(function (a, b) { return a.far - b.far; }); c.setTransform(R, 0, 0, R, 0, 0); c.imageSmoothingQuality = "medium";
    return function (t) {
      c.clearRect(0, 0, W, H); var front = soft((t - METAL - .14) / GROWS), come = soft(t / .35);
      for (var i = 0; i < B.length; i++) {
        var b = B[i], u = soft((t - b.at) / b.long), gone = (front - b.up) * leaf.h / 9; if (gone >= 1) continue;
        var dx = b.x - b.x0, dy = b.y - b.y0, l = Math.sqrt(dx * dx + dy * dy) || 1, side = Math.sin(u * Math.PI) * b.bend, r = gap * .54 * (b.far + (1 - b.far) * u), idle = (1 - u) * 5;
        c.globalAlpha = come * (gone > 0 ? 1 - gone : 1) * (.55 + .45 * u);
        c.drawImage(b.tone, b.x0 + dx * u - dy / l * side + Math.sin(t * 1.3 + b.p) * idle - r, b.y0 + dy * u + dx / l * side + Math.cos(t * 1.1 + b.p) * idle - r, 2 * r, 2 * r);
      }
      return t < METAL + GROWS + .3;
    };
  }

  var html = document.documentElement, C = html.classList, box = document.querySelector(".s-splash"), leaf = box && box.querySelector(".s-splash-leaf"), word = box && box.querySelector("b"), canvas = box && box.querySelector("canvas"), line = box && box.querySelector("path");
  if (!canvas || !line || C.contains("s-inside") || !window.requestAnimationFrame || !CSS.supports("translate", "1px") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var W = html.clientWidth || innerWidth, H = innerHeight, r = leaf.getBoundingClientRect(), worker = null, over = false, wide = innerWidth;
  if (!W || !H || !r.height) return;
  var R = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (W * H))), at = { x: r.left, y: r.top, w: r.width, h: r.height }, day = html.dataset.theme === "light", outline = line.getAttribute("d");
  var left = function () { return over || C.contains("s-skip"); }, end = function () { if (over) return; over = true; C.add("s-home"); if (worker) worker.terminate(); setTimeout(function () { C.add("s-done"); }, 400); };
  C.add("s-fill");
  addEventListener("resize", function () { if (innerWidth !== wide && !over) C.add("s-skip"); });                    // the phone was turned: every place is another one now
  requestAnimationFrame(function (t0) {
    if (+getComputedStyle(box).opacity < 1) return end();                              // opened in a tab behind: the time is over already
    setTimeout(fly, FLY * 1000);
    var here = function () { try { var paint = balls(canvas, W, H, R, at, outline, day, METAL, GROWS), step = function (t) { if (!left() && paint((t - t0) / 1000)) requestAnimationFrame(step); }; if (paint) requestAnimationFrame(step); } catch (e) {} };      // without balls the leaf still rises
    var instead = function () { if (worker) worker.terminate(); worker = null; var fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh; here(); };      // a canvas once given away cannot be used here again
    try {
      if (!canvas.transferControlToOffscreen || !window.Worker) return here();
      var url = URL.createObjectURL(new Blob(["var balls=" + balls + ";onmessage=function(e){var a=e.data,f=balls(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8]),z=performance.timeOrigin-a[9],s=function(){if(f((performance.now()+z)/1000))requestAnimationFrame(s);else close()};s()}"], { type: "text/javascript" }));
      worker = new Worker(url); worker.onerror = instead; var off = canvas.transferControlToOffscreen(); worker.postMessage([off, W, H, R, at, outline, day, METAL, GROWS, performance.timeOrigin + t0], [off]); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (e) { instead(); }
  });

  function fly() {
    if (left() || +getComputedStyle(box).opacity < 1) return end();
    var home = [].filter.call(document.querySelectorAll(".bar-brand, .hs-brand, .kd-brand"), function (e) { var b = e.getBoundingClientRect(); return b.width && b.top >= 0 && b.bottom < innerHeight && b.left >= 0 && b.right <= innerWidth; })[0], pic = home && home.querySelector("img"), name = home && home.querySelector("span");
    if (!pic || !name || !pic.offsetHeight) { C.add("s-leave"); setTimeout(end, 1400); return; }      // no logo to go to: the screen dissolves
    var way = function (k, a, b, size) { var S = html.style; S.setProperty("--" + k + "x", b.left + b.width / 2 - a.left - a.width / 2 + "px"); S.setProperty("--" + k + "y", b.top + b.height / 2 - a.top - a.height / 2 + "px"); S.setProperty("--" + k + "s", size); };
    var a = leaf.getBoundingClientRect(), b = pic.getBoundingClientRect(), w = word.getBoundingClientRect(), n = name.getBoundingClientRect();
    way("f", a, b, b.height * .994 / a.height); way("n", w, n, parseFloat(getComputedStyle(name).fontSize) / parseFloat(getComputedStyle(word).fontSize));
    leaf.addEventListener("animationend", function (e) { if (e.animationName === "s-fly-y" && e.target === leaf) end(); }); C.add("s-fly"); setTimeout(end, FLIES * 1000 + 500);
  }
})();
