/**
 * 組み立てた発表資料を Edge で開き、表示の崩れを確かめて図ごとのスクリーンショットを保存する。
 * 使い方: node check.mjs <資料の HTML の絶対パス> <出力フォルダ>
 */
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const [file, out] = process.argv.slice(2);
if (!file || !out) {
  console.error("usage: node check.mjs <html> <outdir>");
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const logs = [];
page.on("pageerror", (e) => logs.push("pageerror: " + e.message.slice(0, 160)));
await page.goto("file:///" + file.replace(/\\/g, "/"));
// Mermaid の描画を待つ
await page.waitForTimeout(5000);

const info = await page.evaluate(() => ({
  toc: [...document.querySelectorAll("#toc-panel li")].map((l) => l.innerText.trim()).slice(0, 12),
  mermaidOk: [...document.querySelectorAll("pre.mermaid")].every((m) => m.querySelector("svg")),
  imagesOk: [...document.querySelectorAll("figure img")].every((i) => i.naturalWidth > 0),
  svgBadViewBox: [...document.querySelectorAll("figure.diagram > svg")].filter((s) => !/^0 0 820 /.test(s.getAttribute("viewBox") ?? "")).length,
  codeOverflow: [...document.querySelectorAll("pre[class*=language-]")].filter((p) => p.scrollWidth > p.clientWidth + 1).length,
  replacementChars: document.body.innerText.includes("�"),
}));
console.log(JSON.stringify(info, null, 1));
if (logs.length) console.log(logs.join("\n"));

const figs = await page.$$("figure.diagram");
for (let i = 0; i < figs.length; i++) {
  await figs[i].screenshot({ path: `${out}/fig-${String(i).padStart(2, "0")}.png` });
}
console.log("figures", figs.length);
await browser.close();
