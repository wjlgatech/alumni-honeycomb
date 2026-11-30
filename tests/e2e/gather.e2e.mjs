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

const JARGON = ["10ⁿ", "YAML", ".yml", "summary check", "plenary", "hosts_next", "lint", "Galton", "steward", "圈长", "协议"];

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

  // Home: a promise and three doors, no manual needed.
  expect(await page.isVisible("#home") && (await page.$$("#home .door")).length === 3, `${label}: home shows three doors`);
  const words = await page.$eval("main", m => m.textContent);
  const jargon = JARGON.filter(j => words.includes(j));
  expect(jargon.length === 0, `${label}: no jargon on the page ${jargon.join(",")}`);
  const small = await page.$$eval("#home button, header button:not([hidden]), header a", bs => bs.filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).map(b => b.textContent.trim()));
  expect(small.length === 0, `${label}: every tap target on home is big enough ${small.join(",")}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(wide <= 0, `${label}: no sideways scroll (overflow ${wide}px)`);

  // Plan 1: size, in plain words.
  await page.click("[data-go='size']");
  await page.click("#sizes [data-n='4']");
  expect((await page.textContent("#sizeSay")).includes("1,000"), `${label}: 10,000 people means 1,000 tables, said plainly`);
  await page.click("#back");
  expect(await page.isVisible("#home"), `${label}: Back returns home`);
  await page.click("[data-go='size']");
  await page.click("#sizes [data-n='2']");
  await page.click("#size .cta");

  // Plan 2: when, plus a one-tap starter question.
  await page.fill("#whenAt", "2026-12-05T17:00");
  const times = await page.textContent("#times");
  expect(/(北京|Beijing)[\s\S]{0,30}9:00/.test(times), `${label}: shows Beijing 9:00 for Sat 5 PM California`);
  await page.click("#starters button >> nth=0");
  expect((await page.inputValue("#q")).length > 5, `${label}: a starter question fills in with one tap`);
  await page.click("#when .cta");

  // Plan 3: where. A table with someone in China never sees Google Meet.
  const cn = await page.$$eval("#tools [data-tool]", bs => bs.map(b => b.dataset.tool));
  expect(cn.includes("tencent-meeting") && !cn.includes("google-meet"), `${label}: China choices = ${cn.join(",")}`);
  await page.click("[data-cn='no']");
  expect((await page.$$eval("#tools [data-tool]", bs => bs.map(b => b.dataset.tool))).includes("google-meet"), `${label}: outside China includes Google Meet`);
  await page.click("[data-cn='yes']");
  await page.click("[data-tool='tencent-meeting']");
  await page.fill("#link", "https://meeting.tencent.com/dm/EXAMPLE");
  await page.click("#where .cta");

  // Plan 4: the invitation.
  const invite = await page.textContent("#inviteText");
  expect(invite.includes("EXAMPLE") && /Tencent|腾讯/.test(invite) && /9:00/.test(invite), `${label}: invitation has app, link and time`);
  await page.click("#copyInvite");
  expect(await page.waitForFunction(() => document.getElementById("copied").textContent.length > 0, null, { timeout: 3000 }).then(() => true, () => false), `${label}: copy confirms`);

  // The 40 minutes on a fake clock.
  await page.click("#invite [data-go='run']");
  await page.click("#tStart");
  await page.clock.runFor(3 * 60 * 1000 + 500);
  expect(await page.$eval("#runDots i:nth-child(2)", i => i.classList.contains("now")), `${label}: after 3 minutes it moves to step 2 by itself`);
  await page.clock.runFor(37 * 60 * 1000 + 2000);
  expect(await page.isVisible("#runDone"), `${label}: after 40 minutes it says time's up`);

  // Notes: a phone number blocks saving; a clean, agreed note saves and passes the Python release check.
  await page.click("#runDone [data-go='notes']");
  await page.fill("#r_decisions", "Meet on Tuesdays\ncall 138 0013 8000");
  await page.fill("#r_next_steps", "The host posts the Tuesday slot by 12-08");
  await page.fill("#r_learned", "A fixed weeknight kept people coming");
  for (let i = 0; i < 3; i++) await page.click("[data-step='hosts:1']");
  await page.check("#r_ok");
  expect(await page.isDisabled("#saveNotes"), `${label}: a phone number blocks saving`);
  expect((await page.textContent("#problems")).length > 0, `${label}: and says why, kindly`);
  await page.fill("#r_decisions", "Meet on Tuesdays");
  expect(!(await page.isDisabled("#saveNotes")), `${label}: clean and everyone agrees, so Save works`);
  await page.uncheck("#r_ok");
  expect(await page.isDisabled("#saveNotes"), `${label}: no agreement, no save`);
  await page.check("#r_ok");
  expect((await page.textContent("#growSay")).includes("30"), `${label}: 3 future hosts means up to 30 people next time`);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#saveNotes")]);
  const recPath = path.join(OUT, `${label}-record.yml`);
  await dl.saveAs(recPath);
  const verdict = execFileSync("python3", ["-c", `
import sys, yaml
from honeycomb import summary
from honeycomb.data import load_hive
rec = yaml.safe_load(open(sys.argv[1], encoding="utf-8"))["meetings"][0]
hive = load_hive("hives/example/hive.yml"); rec["cell"] = "c-ai-tutor"
print(rec["via"], rec["hosts_next"], "|".join(summary.check(rec, hive)) or "PASS")
`, recPath], { cwd: ROOT, encoding: "utf8" }).trim();
  expect(verdict === "tencent-meeting 3 PASS", `${label}: the saved note passes the Python release check (${verdict})`);
  expect(await page.isVisible("#celebrate") && await page.isVisible("#hostToo"), `${label}: saving celebrates and invites them to host next`);
  await page.screenshot({ path: path.join(OUT, `${label}-notes.png`), fullPage: true });

  // Language switch keeps the choice; "host too" goes straight to planning.
  await page.click("#lang");
  expect(await page.evaluate(() => window.__gather.record().via) === "tencent-meeting", `${label}: language switch keeps the chosen app`);
  await page.click("#hostToo");
  expect(await page.isVisible("#size"), `${label}: "host a table too" opens planning`);

  // A deep link opens the right screen.
  await page.goto(`${url}?lang=${lang}#run`);
  expect(await page.isVisible("#run"), `${label}: a link to #run opens the timer`);
  await page.goto(`${url}?lang=${lang}`);
  await page.screenshot({ path: path.join(OUT, `${label}-home.png`), fullPage: true });

  // One-click save of the page itself, then open it offline from the file.
  if (lang === "zh") {
    const [pdl] = await Promise.all([page.waitForEvent("download"), page.click("#dlPage")]);
    const file = path.join(OUT, `${label}-honeycomb-gather.html`);
    await pdl.saveAs(file);
    expect(pdl.suggestedFilename() === "honeycomb-gather.html", `${label}: page saves as honeycomb-gather.html`);
    const off = await browser.newContext({ viewport, offline: true });
    const op = await off.newPage();
    const offErr = [];
    op.on("pageerror", e => offErr.push(String(e)));
    await op.goto("file://" + file);
    await op.click("[data-go='size']");
    await op.click("#sizes [data-n='3']");
    expect((await op.textContent("#sizeSay")).includes("100") && offErr.length === 0, `${label}: the saved page works offline`);
    expect(!(await op.isVisible("#dlPage")), `${label}: the offline copy hides its own save button`);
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
