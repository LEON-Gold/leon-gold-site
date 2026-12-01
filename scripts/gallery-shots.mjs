// GALLERY review shots of the site (needs `npx next dev -p 3100` running): every page at phone and desktop width,
// light and dark, full height, into $SHOT_DIR (default /tmp). Also fails on a sideways scroll. node scripts/gallery-shots.mjs [page ...]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.SITE || "http://localhost:3100";
const OUT = process.env.SHOT_DIR || os.tmpdir();
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/vitrin/", "/hesab/", "/panel/", "/no-such-page/"];
const WIDTHS = (process.env.WIDTHS || "390,1440").split(",").map(Number);
const THEMES = (process.env.THEMES || "light,dark").split(",");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "lg-site-shots-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", `--user-data-dir=${prof}`, "--remote-debugging-port=9372", "about:blank"], { stdio: "ignore" });
let ver; for (let i = 0; i < 50 && !ver; i++) { await sleep(200); try { ver = await (await fetch("http://127.0.0.1:9372/json/version")).json(); } catch {} }
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map(); const errors = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" });
const { result: { sessionId: sid } } = await send("Target.attachToTarget", { targetId, flatten: true });
for (const d of ["Page", "Runtime"]) await send(d + ".enable", {}, sid);
const ev = async js => (await send("Runtime.evaluate", { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true }, sid)).result.result?.value;
let fails = 0;
try {
  for (const theme of THEMES) for (const w of WIDTHS) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: w < 900 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 900 }, sid);
    for (const p of PAGES) {
      await send("Page.navigate", { url: BASE + "/" }, sid); await sleep(800);
      await ev(`localStorage.setItem("leon-site-theme","${theme}");try{for(const k of Object.keys(localStorage))if(/theme/i.test(k))localStorage.setItem(k,"${theme}")}catch(e){}`);
      await send("Page.navigate", { url: BASE + p }, sid); await sleep(3500);
      await ev(`document.documentElement.dataset.theme="${theme}";scrollTo(0,document.body.scrollHeight);await new Promise(r=>setTimeout(r,900));scrollTo(0,0);await new Promise(r=>setTimeout(r,500))`);
      const over = await ev("return document.documentElement.scrollWidth-innerWidth");
      if (over > 1) { fails++; console.log(`FAIL ${p} ${theme} ${w}: sideways scroll ${over}px`); }
      const name = `site-${p.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${theme}-${w}.jpg`;
      const { result } = await send("Page.captureScreenshot", { format: "jpeg", quality: 60, captureBeyondViewport: true }, sid);
      fs.writeFileSync(path.join(OUT, name), Buffer.from(result.data, "base64"));
    }
  }
  console.log(fails ? `${fails} failed` : "ok no sideways scroll", errors.length ? "| page errors: " + errors.slice(0, 3).join(" | ") : "");
} finally { ws.close(); chrome.kill(); }
process.exit(fails ? 1 : 0);
