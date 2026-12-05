// Launch posters: renders web/launch/*.png (and a 12 s vertical video with ffmpeg) for every platform.
//   PLAYWRIGHT=<node_modules/playwright> node scripts/launch_poster.mjs
// Edit SCHOOLS / TIME below and re-run; the images regenerate in seconds. The QR points to the one China-reachable link.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "web", "launch");
mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const LINK = "https://futuremake.io/honeycomb";
const SCHOOLS = { zh: ["清华", "北大", "佐治亚理工", "耶鲁", "中山大学"], en: ["Tsinghua", "Peking U", "Georgia Tech", "Yale", "Sun Yat\u2011sen U"] };
const T = {
  zh: { kicker: "校友蜂巢 · 正式启动 · 免费线上直播", hook: "出身小城，英语不是母语，\n没人脉，没存款。", sub: "我们大多数人，至少占了其中一样。",
    body: (s) => `${s.join(" · ")} 等校友，讲自己最难熬的一段：事业卡住、心理压力、隔着大洋的家、被 AI 冲击的工作，以及把劣势变成杠杆的那一步。`,
    times: [["北京", "12月6日 周日 上午 9:00"], ["美西", "12月5日 周六 下午 5:00"], ["美东", "12月5日 周六 晚上 8:00"]],
    launch: "然后正式启动「校友蜂巢」：每个学生，每一季，都当一件热爱之事的 CEO，身边有 2–3 位校友顾问。", cta: "扫码报名 · 观看直播", free: "免费 · 带上一位最需要听到的人" },
  en: { kicker: "Alumni Honeycomb · Launch · Free live event", hook: "Small town. Second language.\nNo connections. No money.", sub: "Most of us started with at least one.",
    body: (s) => `Alumni of ${s.join(", ")} and more tell the true story of their hardest stretch (a stalled career, a mind under strain, a family split by an ocean, a job shaken by AI) and the one move that turned it into leverage.`,
    times: [["Pacific", "Sat Dec 5 · 5:00 PM"], ["Eastern", "Sat Dec 5 · 8:00 PM"], ["Beijing", "Sun Dec 6 · 9:00 AM"]],
    launch: "Then we launch Alumni Honeycomb: every student, every season, leads one thing they love, with 2–3 alumni advisors beside them.", cta: "Sign up · watch live", free: "Free · bring one person who needs to hear this" }
};

function html(lang, w, h) {
  const t = T[lang], big = h / w > 1.5;
  return `<!doctype html><meta charset=utf-8><style>
  *{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;background:#faf9f5;color:#141413;font-family:-apple-system,"PingFang SC","Hiragino Sans GB",system-ui,sans-serif;position:relative;overflow:hidden}
  .wrap{position:absolute;inset:${big ? 96 : 72}px 72px;display:flex;flex-direction:column;gap:${big ? 40 : 20}px}
  .kicker{font-size:30px;font-weight:700;color:#d97757;letter-spacing:.02em}
  .hook{max-width:${lang === "zh" ? 940 : 900}px;font-size:${lang === "zh" ? (big ? 76 : 70) : (big ? 78 : 58)}px;line-height:1.12;font-weight:900;letter-spacing:-.02em;white-space:pre-line}
  .sub{font-size:${big ? 44 : 38}px;font-weight:700;color:#d97757}
  .body{font-size:${big ? 36 : 28}px;line-height:1.5;color:#3d3c38}
  .times{display:grid;gap:10px}.times div{display:flex;justify-content:space-between;background:#fff;border:2px solid #e3e0d6;border-radius:20px;padding:16px 24px;font-size:${big ? 36 : 31}px}
  .times b{color:#d97757}
  .foot{margin-top:auto;display:flex;align-items:center;gap:28px}
  .qr{background:#fff;padding:14px;border-radius:18px;border:2px solid #e3e0d6}
  .cta{font-size:${big ? 42 : 36}px;font-weight:900}.link{font-size:${big ? 34 : 30}px;color:#d97757;font-weight:700;margin-top:6px}.free{font-size:26px;color:#5e5d59;margin-top:10px}
  svg.hex{position:absolute;right:-70px;top:-70px;opacity:.16}
  </style><body><svg class="hex" width="250" height="250" viewBox="0 0 120 120">${[[60, 30], [34, 45], [86, 45], [60, 60], [34, 75], [86, 75], [60, 90]].map(([x, y]) =>
    `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => [x + 15 * Math.cos(Math.PI / 3 * i + Math.PI / 6), y + 15 * Math.sin(Math.PI / 3 * i + Math.PI / 6)].join(",")).join(" ")}" fill="#e9b949" stroke="#141413" stroke-width="1.5"/>`).join("")}</svg>
  <div class="wrap"><div class="kicker">${t.kicker}</div><div class="hook">${t.hook}</div><div class="sub">${t.sub}</div>
  <div class="body">${t.body(SCHOOLS[lang])}</div>
  <div class="body" style="color:#141413;font-weight:600">${t.launch}</div>
  <div class="times">${t.times.map(([c, v]) => `<div><b>${c}</b><span>${v}</span></div>`).join("")}</div>
  <div class="foot"><div class="qr" id="q"></div><div><div class="cta">${t.cta}</div><div class="link">futuremake.io/honeycomb</div><div class="free">${t.free}</div></div></div></div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
  <script>new QRCode(document.getElementById("q"),{text:${JSON.stringify(LINK)},width:${big ? 220 : 190},height:${big ? 220 : 190}});</script>`;
}

const browser = await chromium.launch(process.env.CHROME_CHANNEL === "none" ? {} : { channel: process.env.CHROME_CHANNEL || "chrome" });
const SHOTS = [["zh", 1080, 1440, "poster-zh-3x4.png"], ["en", 1080, 1350, "poster-en-4x5.png"], ["zh", 1080, 1920, "story-zh-9x16.png"], ["en", 1080, 1920, "story-en-9x16.png"]];
for (const [lang, w, h, name] of SHOTS) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html(lang, w, h), { waitUntil: "networkidle" });
  await p.waitForFunction(() => { const i = document.querySelector("#q img"); return i && i.src && i.src.length > 100 && i.complete; });
  const fits = await p.evaluate((h) => { const f = document.querySelector(".foot").getBoundingClientRect(); const hook = document.querySelector(".hook"); return f.bottom <= h - 30 && hook.scrollWidth <= hook.clientWidth + 1; }, h);
  if (!fits) throw new Error(`${name}: content overflows the poster; shorten text or shrink type`);
  await p.screenshot({ path: path.join(OUT, name) });
  await p.close();
  console.log("wrote web/launch/" + name);
}
await browser.close();
for (const lang of ["zh", "en"]) {   // 12 s vertical video with a slow push-in, for TikTok / Reels / 视频号 / RedNote video
  const src = path.join(OUT, `story-${lang}-9x16.png`), dst = path.join(OUT, `story-${lang}-9x16.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-loop", "1", "-i", src, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
    "-vf", "scale=1188:2112,zoompan=z='min(zoom+0.0006,1.08)':d=360:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30,format=yuv420p",
    "-t", "12", "-c:v", "libx264", "-c:a", "aac", "-shortest", "-movflags", "+faststart", dst]);
  console.log("wrote web/launch/" + path.basename(dst));
}
