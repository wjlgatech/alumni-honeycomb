/* hint-kit.js v1.3 — every icon says what it is; every page opens in three levels. Dependency-free, ~4 KB, one file.
 * Source of truth: agentic-portfolio public/hint-kit.js (copied byte-for-byte into alumni-honeycomb, stanford-eden,
 * strategic-collab and SAW; each repo's gate checks its copy's v-line). Rules: docs/HINTS_AND_LEVELS.md.
 *
 * HINTS — put data-hint="One sentence about what this is." on anything with an icon (data-hint-zh for a 中文 page that
 *   switches language in the browser). A cursor resting 250 ms, a keyboard focus, or a long-press (phones have no hover)
 *   shows ONE shared tooltip (role="tooltip", wired through aria-describedby). It stays while the pointer is on it,
 *   closes on Escape, blur, scroll or a tap elsewhere (WCAG 2.2 SC 1.4.13: dismissible, hoverable, persistent).
 *   A legacy title="" is moved into data-hint so the browser's slow native tooltip never doubles it.
 * LEVELS — <div data-levels> with three <button data-level-tab="1|2|3"> and content marked data-level-min="2" or "3".
 *   Level 1 shows only unmarked content; 2 adds the min-2 parts; 3 shows everything. One switch on one page, never
 *   nested menus (NN/g: past two nested levels people get lost). Level persists in ?level= / #L2, else sessionStorage.
 *   A link to an anchor inside a deeper level (#programs, #l3) raises the level so the target is visible.
 *   v1.3 ONE-PAGE CLICK-THROUGH: a data-level-tab button outside the switch (an inline ›, a "Keep going" button at the
 *   end of a level) opens that level IN PLACE: the clicked spot stays where it was on screen, so the reader never climbs
 *   back to the switch. data-level-max="N" hides an element above level N (a "Keep going" button that has done its job).
 *   data-levels="external" = the page drives its own levels (a React card); the kit only styles and counts it.
 * SIGNAL — if futuremake.io's beacon is present (window.__fmPulseEvent), one "hint" event per icon per page view and one
 *   "level" event per switch, so we learn which icons people actually ask about. Nothing else leaves the page. */
(function () {
  "use strict";
  if (window.__hintKit) return; window.__hintKit = 1;
  var d = document, tip, cur = null, showT = 0, hideT = 0, pressT = 0, suppressClick = false, seen = {};

  var css = "[data-hint-tip]{position:fixed;z-index:2147483000;max-width:min(300px,calc(100vw - 24px));padding:7px 11px;border-radius:9px;" +
    "background:var(--hint-bg,#141413);color:var(--hint-fg,#faf9f5);font:13px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;" +
    "box-shadow:0 6px 24px rgba(20,20,19,.22);pointer-events:auto;opacity:0;transform:translateY(2px);transition:opacity .12s,transform .12s}" +
    "[data-hint-tip][data-on]{opacity:1;transform:none}[data-hint-tip][hidden]{display:none}" +
    "@media (prefers-reduced-motion:reduce){[data-hint-tip]{transition:none}}" +
    "[data-hint]{cursor:help}a[data-hint],button[data-hint],[role=tab][data-hint],summary[data-hint],label[data-hint]{cursor:pointer}" +
    "[data-levels][data-level='1'] [data-level-min='2'],[data-levels][data-level='1'] [data-level-min='3'],[data-levels][data-level='2'] [data-level-min='3']," +
    "[data-levels][data-level='2'] [data-level-max='1'],[data-levels][data-level='3'] [data-level-max='1'],[data-levels][data-level='3'] [data-level-max='2']{display:none!important}" +
    "@media print{[data-levels] [data-level-min]{display:revert!important}[data-levels] [data-level-max]{display:none!important}[data-hint-tip]{display:none}}";

  function init() {
    var s = d.createElement("style"); s.setAttribute("data-hint-kit", "1"); s.textContent = css; d.head.appendChild(s);
    tip = d.createElement("div"); tip.id = "hint-kit-tip"; tip.setAttribute("role", "tooltip"); tip.setAttribute("data-hint-tip", "");
    tip.hidden = true; d.body.appendChild(tip);
    tip.addEventListener("pointerenter", function () { clearTimeout(hideT); });
    tip.addEventListener("pointerleave", function () { hideSoon(); });
    adopt(d);
    // New content (a client-side page change in a Next.js app, a card opened later) is adopted too: its hints AND any
    // level switch inside it (v1.2: before, a [data-levels] that appeared after load was never wired, so its tabs did nothing).
    if ("MutationObserver" in window) new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var n = ms[i].addedNodes[j]; if (n.nodeType !== 1) continue;
        adopt(n);
        if (n.matches && n.matches("[data-levels]")) wireLevels(n);
        if (n.querySelectorAll) { var ls = n.querySelectorAll("[data-levels]"); for (var k = 0; k < ls.length; k++) wireLevels(ls[k]); }
      }
    }).observe(d.body, { childList: true, subtree: true });
    levels();
  }

  var FOCUSABLE = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/;
  function adopt(root) {
    var list = root.querySelectorAll ? root.querySelectorAll("[title],[data-hint]") : [];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.closest("svg") && el.tagName !== "svg") continue; // an SVG <title> child is not ours
      if (el.hasAttribute("title") && !el.hasAttribute("data-hint-keep-title")) {
        var t = el.getAttribute("title"); el.removeAttribute("title");
        if (t && !el.getAttribute("data-hint")) el.setAttribute("data-hint", t);
      }
      // A plain icon becomes focusable so a keyboard reaches its hint, unless it is decorative (aria-hidden): a hidden
      // element must never take focus. Those sit beside visible words that already say the same thing.
      if (el.getAttribute("data-hint") && !FOCUSABLE.test(el.tagName) && !el.hasAttribute("tabindex") && !el.closest("a,button,[tabindex],[aria-hidden=true]")) el.setAttribute("tabindex", "0");
    }
  }

  function textOf(el) {
    var zh = /^zh/i.test(d.documentElement.getAttribute("lang") || "");
    return (zh && el.getAttribute("data-hint-zh")) || el.getAttribute("data-hint") || "";
  }
  function hostOf(n) { return n && n.closest ? n.closest("[data-hint]") : null; }

  function place(el) {
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
    var top = r.top - h - 8; if (top < 8) top = Math.min(r.bottom + 8, vh - h - 8);
    var left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
    tip.style.top = top + "px"; tip.style.left = left + "px";
  }
  function show(el) {
    var t = textOf(el); if (!t) return;
    clearTimeout(hideT); clearTimeout(showT);
    if (cur && cur !== el) unwire(cur);
    cur = el; tip.textContent = t; tip.hidden = false; place(el);
    requestAnimationFrame(function () { tip.setAttribute("data-on", ""); });
    var ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    if (ids.indexOf(tip.id) < 0) { ids.push(tip.id); el.setAttribute("aria-describedby", ids.join(" ")); }
    signal(el);
  }
  function unwire(el) {
    var ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(function (x) { return x && x !== tip.id; });
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" ")); else el.removeAttribute("aria-describedby");
  }
  function hide() { clearTimeout(showT); if (!cur) return; unwire(cur); cur = null; tip.removeAttribute("data-on"); tip.hidden = true; }
  function hideSoon() { clearTimeout(hideT); hideT = setTimeout(hide, 140); }

  function signal(el) {
    var key = (el.getAttribute("data-hint-id") || el.getAttribute("aria-label") || el.textContent || "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "icon";
    if (seen[key]) return; seen[key] = 1;
    try { if (window.__fmPulseEvent) window.__fmPulseEvent("hint", key); } catch (e) { /* never break the page */ }
  }

  d.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    var el = hostOf(e.target); if (!el || el === cur) { if (el) clearTimeout(hideT); return; }
    clearTimeout(showT); showT = setTimeout(function () { show(el); }, 250);
  });
  d.addEventListener("pointerout", function (e) {
    if (e.pointerType === "touch") return;
    var el = hostOf(e.target); if (!el) return;
    if (el.contains(e.relatedTarget)) return;
    clearTimeout(showT); if (cur === el) hideSoon();
  });
  d.addEventListener("focusin", function (e) {
    var el = hostOf(e.target); if (!el) return;
    var fv = true; try { fv = e.target.matches(":focus-visible"); } catch (x) { /* old browser: show */ }
    if (fv) show(el);
  });
  d.addEventListener("focusout", function (e) { if (cur && hostOf(e.target) === cur) hideSoon(); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur) { hide(); } });
  addEventListener("scroll", function () { if (cur) hide(); }, { passive: true });
  addEventListener("resize", function () { if (cur) place(cur); });

  // Phones: a long-press on a link or button shows its hint (and swallows the click it would have made);
  // a tap on a plain icon toggles it; a tap anywhere else closes it.
  d.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "touch") return;
    var el = hostOf(e.target);
    if (!el) { if (cur && !tip.contains(e.target)) hide(); return; }
    var interactive = !!e.target.closest("a,button,[role=button],[role=tab],summary,label,input,select");
    if (!interactive) { if (cur === el) hide(); else show(el); return; }
    clearTimeout(pressT); pressT = setTimeout(function () { suppressClick = true; show(el); }, 450);
  });
  ["pointerup", "pointercancel", "pointermove"].forEach(function (t) {
    d.addEventListener(t, function (e) { if (e.pointerType === "touch" && (t !== "pointermove" || Math.abs(e.movementX) + Math.abs(e.movementY) > 6)) clearTimeout(pressT); });
  });
  d.addEventListener("click", function (e) { if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); } }, true);
  d.addEventListener("contextmenu", function (e) { if (cur && hostOf(e.target) === cur) e.preventDefault(); });

  // ── Levels ───────────────────────────────────────────────────────────────────────────────────────────────────
  function levels() {
    var roots = d.querySelectorAll("[data-levels]");
    for (var i = 0; i < roots.length; i++) wireLevels(roots[i]);
  }
  function asked() {
    var q = /[?&]level=([123])/.exec(location.search); if (q) return q[1];
    var h = /^#L([123])$/.exec(location.hash); if (h) return h[1];
    try { var s = sessionStorage.getItem("hint-kit-level:" + location.pathname); if (/^[123]$/.test(s || "")) return s; } catch (e) { /* blocked */ }
    return "";
  }
  function wireLevels(root) {
    if (root.__lv) return; root.__lv = 1;
    var external = root.getAttribute("data-levels") === "external";
    var tabs = root.querySelectorAll("[data-level-tab]");
    var bar = tabs.length ? tabs[0].parentElement : null;
    if (bar && !bar.getAttribute("role")) bar.setAttribute("role", "tablist");
    if (external) return;
    function set(n, user) {
      root.setAttribute("data-level", n);
      for (var j = 0; j < tabs.length; j++) {
        var on = tabs[j].getAttribute("data-level-tab") === n;
        tabs[j].setAttribute("role", "tab"); tabs[j].setAttribute("aria-selected", on ? "true" : "false");
        tabs[j].setAttribute("data-on", on ? "1" : "0");
      }
      if (!user) return;
      try { sessionStorage.setItem("hint-kit-level:" + location.pathname, n); } catch (e) { /* blocked */ }
      if (!location.hash || /^#L[123]$/.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search + "#L" + n); } catch (e) { /* sandbox */ }
      try { if (window.__fmPulseEvent) window.__fmPulseEvent("level", n); } catch (e) { /* never break the page */ }
    }
    // v1.3: a tab outside the switch opens the level where the reader is. Measure the button (and what follows it, in case
    // the button hides itself) before the switch, then scroll by however far the page grew above it.
    for (var j = 0; j < tabs.length; j++) tabs[j].addEventListener("click", function () {
      var el = this, inBar = bar && bar.contains(el), next = el.nextElementSibling;
      var y0 = el.getBoundingClientRect().top;
      set(el.getAttribute("data-level-tab"), true);
      if (inBar) return;
      if (el.getClientRects().length) window.scrollBy(0, el.getBoundingClientRect().top - y0);
      else if (next && next.getClientRects().length) window.scrollBy(0, next.getBoundingClientRect().top - y0);
    });
    set(asked() || root.getAttribute("data-level") || "1", false);
    // A link to an anchor that lives in a deeper level opens that level first, so the jump never lands on nothing.
    function reveal() {
      var id = location.hash.slice(1); if (!id || /^L[123]$/.test(id)) return;
      var t = null; try { t = d.getElementById(decodeURIComponent(id)); } catch (e) { return; }
      if (!t || !root.contains(t)) return;
      var need = 1;
      for (var e = t; e && e !== root; e = e.parentElement) { var m = +(e.getAttribute("data-level-min") || 0); if (m > need) need = m; }
      if (need > +(root.getAttribute("data-level") || 1)) { set(String(need), false); requestAnimationFrame(function () { t.scrollIntoView(); }); }
    }
    reveal(); addEventListener("hashchange", reveal);
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
