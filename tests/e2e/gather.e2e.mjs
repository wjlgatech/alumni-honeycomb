// Real-browser release gate for web/gather.html: drives the page the way a host would, on desktop and phone.
//   PLAYWRIGHT=<path to a node_modules/playwright> node tests/e2e/gather.e2e.mjs [base-url]
// With no base-url it serves web/ itself. Exit 1 on the first failed expectation. Writes screenshots to
// tests/e2e/out/ (gitignored). Run by `make e2e` before every release of the page.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "tests/e2e/out");
mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

let failures = 0;
function expect(cond, what) { console.log(`${cond ? "✓" : "✗"} ${what}`); if (!cond) failures++; }

let server = null, base = process.argv[2];
if (!base) {
  // Serve web/ the way futuremake.io does, including its `Content-Disposition: inline` header on HTML, which would
  // otherwise override <a download>'s filename (found live on 2026-11-30).
  const http = await import("node:http");
  const types = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
  server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "index.html";
    const file = path.join(ROOT, "web", path.normalize(rel));
    try {
      const body = readFileSync(file), ext = path.extname(file);
      const head = { "content-type": types[ext] || "application/octet-stream" };
      if (ext === ".html") head["content-disposition"] = `inline; filename="${path.basename(file)}"`;
      res.writeHead(200, head); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
}
const url = base.replace(/\/$/, "") + "/gather.html";
const browser = await chromium.launch(process.env.CHROME_CHANNEL === "none" ? {} : { channel: process.env.CHROME_CHANNEL || "chrome" });

async function journey(label, viewport, lang) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, locale: lang === "zh" ? "zh-CN" : "en-US",
    timezoneId: "America/Los_Angeles", permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.clock.install({ time: new Date("2026-12-01T09:00:00-08:00") });
  await page.goto(`${url}?lang=${lang}`);
  console.log(`— ${label}`);

  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(wide <= 0, `${label}: no sideways scroll (overflow ${wide}px)`);
  expect((await page.textContent("h1")).length > 5, `${label}: title rendered in ${lang}`);

  // Step 1: the ladder.
  await page.click("#nChips button[data-n='4']");
  expect((await page.textContent("#people")).replace(/\D/g, "") === "10000", `${label}: 10^4 → 10,000 people`);
  expect((await page.textContent("#tables")).replace(/\D/g, "") === "1000", `${label}: 1,000 tables`);
  expect((await page.textContent("#organisers")).replace(/\D/g, "") === "1111", `${label}: 1,111 organisers`);
  await page.click("#nChips button[data-n='1']");
  expect((await page.textContent("#tables")).trim() === "1", `${label}: 10^1 is one table`);

  // Step 2: the host card. Mainland tables never see Google Meet.
  const cnTools = await page.$$eval("#tool option", os => os.map(o => o.value));
  expect(cnTools.includes("tencent-meeting") && !cnTools.includes("google-meet"), `${label}: China menu = ${cnTools.join(",")}`);
  await page.click("#regions button[data-region='world']");
  const worldTools = await page.$$eval("#tool option", os => os.map(o => o.value));
  expect(worldTools.includes("google-meet"), `${label}: world menu includes Google Meet`);
  await page.click("#regions button[data-region='cn']");
  await page.selectOption("#tool", "tencent-meeting");
  await page.fill("#q", "What would you lead this season?");
  await page.fill("#when", "2026-12-05T17:00");
  await page.fill("#link", "https://meeting.tencent.com/dm/EXAMPLE");
  const invite = await page.textContent("#invite");
  expect(invite.includes("EXAMPLE") && /Tencent/.test(invite), `${label}: invitation carries tool and link`);
  expect(/(北京|Beijing)\D{0,12}12\D6\D{0,16}0?9[:：]00/.test(invite), `${label}: invitation shows Beijing Sun 12/6 09:00 for Sat 5 PM Pacific`);
  await page.click("#copyInvite");
  expect(await page.waitForFunction(() => document.getElementById("copied").textContent.length > 0, null, { timeout: 3000 }).then(() => true, () => false), `${label}: copy confirms`);

  // Step 3: the 40-minute run-sheet on a fake clock.
  await page.click("#tStart");
  await page.clock.runFor(3 * 60 * 1000 + 500);
  expect(await page.$eval("#agenda li.now", li => li.textContent.startsWith("2′")), `${label}: after 3 min the timer is on step 2`);
  await page.clock.runFor(37 * 60 * 1000 + 2000);
  expect((await page.textContent("#clock")).trim() === "00:00", `${label}: 40 minutes end at 00:00`);
  expect((await page.$$("#agenda li.done")).length === 7, `${label}: all 7 steps done`);

  // Step 4: the record. A phone number blocks it; a clean, approved record downloads.
  await page.fill("#r_decisions", "Meet on Tuesdays\ncall 138 0013 8000");
  await page.fill("#r_next_steps", "CEO: post the Tuesday slot by 12-08");
  await page.fill("#r_learned", "A fixed weeknight kept people coming");
  await page.fill("#r_tags", "career, retention");
  await page.fill("#r_hosts", "3");
  await page.check("#r_ok");
  expect(await page.isDisabled("#dlRecord"), `${label}: a phone number blocks the download`);
  expect((await page.textContent("#problems")).length > 0, `${label}: and says why`);
  await page.fill("#r_decisions", "Meet on Tuesdays");
  expect(!(await page.isDisabled("#dlRecord")), `${label}: clean + approved → download enabled`);
  await page.uncheck("#r_ok");
  expect(await page.isDisabled("#dlRecord"), `${label}: no approval → no download`);
  await page.check("#r_ok");
  expect((await page.textContent("#nextSize")).includes("30"), `${label}: 3 hosts → about 30 people next round`);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#dlRecord")]);
  const recPath = path.join(OUT, `${label}-record.yml`);
  await dl.saveAs(recPath);
  const verdict = execFileSync("python3", ["-c", `
import sys, yaml
from honeycomb import summary
from honeycomb.data import load_hive
rec = yaml.safe_load(open(sys.argv[1], encoding="utf-8"))["meetings"][0]
hive = load_hive("hives/example/hive.yml"); rec["cell"] = "c-ai-tutor"
print(rec["via"], rec["hosts_next"], rec["people"], "|".join(summary.check(rec, hive)) or "PASS")
`, recPath], { cwd: ROOT, encoding: "utf8" }).trim();
  expect(verdict === "tencent-meeting 3 10 PASS", `${label}: the downloaded record passes the Python release check (${verdict})`);

  // Language switch keeps the page whole.
  await page.click("#lang");
  expect(/via: "tencent-meeting"/.test(await page.textContent("#yaml")), `${label}: language switch keeps the chosen tool in the record`);
  expect((await page.textContent("#lang")).length > 0 && errors.length === 0, `${label}: language switch, no errors`);
  await page.screenshot({ path: path.join(OUT, `${label}.png`), fullPage: true });

  // One-click download of the page itself, then open it offline from the file.
  if (lang === "zh") {
    const [pdl] = await Promise.all([page.waitForEvent("download"), page.click("#dlPage")]);
    const file = path.join(OUT, `${label}-honeycomb-gather.html`);
    await pdl.saveAs(file);
    expect(pdl.suggestedFilename() === "honeycomb-gather.html", `${label}: page downloads as honeycomb-gather.html`);
    const off = await browser.newContext({ viewport, offline: true });
    const op = await off.newPage();
    const offErr = [];
    op.on("pageerror", e => offErr.push(String(e)));
    await op.goto("file://" + file);
    await op.click("#nChips button[data-n='3']");
    expect((await op.textContent("#people")).replace(/\D/g, "") === "1000" && offErr.length === 0, `${label}: downloaded file works offline`);
    expect(!(await op.isVisible("#dlPage")), `${label}: offline copy hides its own download button`);
    await off.close();
  }
  expect(errors.length === 0, `${label}: zero console errors ${errors.join(" | ")}`);
  await ctx.close();
}

try {
  await journey("desktop-zh", { width: 1280, height: 900 }, "zh");
  await journey("phone-en", { width: 390, height: 844 }, "en");
  await journey("phone-zh", { width: 360, height: 740 }, "zh");
  // The public page links here.
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(base.replace(/\/$/, "") + "/");
  await p.click("#toGather");
  await p.waitForURL(/gather\.html/);
  expect(/gather\.html/.test(p.url()), "index → gather link navigates");
  await ctx.close();
} finally {
  await browser.close();
  if (server) server.close();
}
writeFileSync(path.join(OUT, "result.txt"), failures ? `FAIL ${failures}\n` : "PASS\n");
console.log(failures ? `\n${failures} failure(s)` : "\nall checks passed");
process.exit(failures ? 1 : 0);
