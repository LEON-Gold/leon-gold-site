import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { GL_VARS } from "@/lib/guilloche";
import { THEME_BOOT } from "@/components/ThemeToggle";
import Splash from "@/components/Splash";
import { OPEN_BOOT } from "@/lib/open";
import { LOADER_CSS } from "@/lib/loader";
import { MORPH_CSS } from "@/lib/morph";
import { readFileSync } from "node:fs";
import path from "node:path";
import "./globals.css";
import "./site.css";
import "@/design/silk/tokens.css";
import "@/design/silk/glass.css";
import "./silk-map.css";

// pull-to-refresh in the installed apps (lib/ptr.js, the same file as in the ledger), read once at build time
const PTR = readFileSync(path.join(process.cwd(), "lib", "ptr.js"), "utf8");
// the balls that fill the leaf of the opening screen, and its way to the corner; the comments stay here
const FILL = readFileSync(path.join(process.cwd(), "lib", "fill.js"), "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\s{2,}\/\/ .*$/gm, "").replace(/\n\s*/g, "\n");
// the site's visits (owner, 2026-11-15): one hit per page opened, and per page changed inside the site, to the sync server
// (leon-gold-server visits.mjs keeps only sums and a daily one-way mark); not from automated browsers
const HIT = `(function(){if(navigator.webdriver)return;var A=${JSON.stringify(process.env.NEXT_PUBLIC_SYNC_URL || "https://api.leongold.net")},last="";
var s=function(){var p=location.pathname;if(p===last)return;last=p;try{fetch(A+"/api/public/hit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({p:p}),keepalive:true}).catch(function(){})}catch(e){}};
if(document.readyState==="complete")s();else addEventListener("load",s);
var ps=history.pushState;history.pushState=function(){var r=ps.apply(this,arguments);setTimeout(s,0);return r};addEventListener("popstate",function(){setTimeout(s,0)})})();`;

export const metadata: Metadata = {
  title: "لئون گلد · خرید طلا و جواهرات ۱۸ عیار در تهران",
  description: "خرید طلا و جواهرات ۱۸ عیار از لئون گلد در تهران: انگشتر، گردنبند، دستبند و گوشواره‌ی طلا با قیمت زنده‌ی اتحادیه، محاسبه‌ی قیمت طلا با اجرت، سفارش در تلگرام و فروش عمده به همکاران.",
  icons: { icon: "/leaf.png", apple: "/leaf.png" },
  // the share card for WhatsApp and Telegram links; SITE_URL is the real domain once it exists
  metadataBase: new URL(process.env.SITE_URL || "https://leon-gold.github.io/leon-gold-app/site/"),
  openGraph: { siteName: "لئون گلد", title: "لئون گلد · طلا و جواهرات ۱۸ عیار در تهران", description: "طلا و جواهرات ۱۸ عیار در تهران. قیمت زنده‌ی اتحادیه و ثبت سفارش.", images: [{ url: "og.jpg", width: 1200, height: 630 }], locale: "fa_IR", type: "website" },
  twitter: { card: "summary_large_image", images: ["og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#050D09", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} /><style dangerouslySetInnerHTML={{ __html: LOADER_CSS + MORPH_CSS }} /><script dangerouslySetInnerHTML={{ __html: OPEN_BOOT }} /><script dangerouslySetInnerHTML={{ __html: PTR }} /><script dangerouslySetInnerHTML={{ __html: HIT }} /></head>
      <body style={GL_VARS as CSSProperties}><div className="s-scene" aria-hidden="true" /><Splash /><script dangerouslySetInnerHTML={{ __html: FILL }} />{children}</body>
    </html>
  );
}
