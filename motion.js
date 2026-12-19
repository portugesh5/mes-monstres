/* motion.js : 10 micro-interactions « de pro », sans toucher au code de l'appli.
   1 Toggle squash · 2 Hold to confirm · 3 Magnetic button · 4 Tap pill glide · 5 Skeleton handoff
   6 Button to progress · 7 Origin aware menu · 8 Search expand · 9 Velocity tilt · 10 Liquid heart
   Réglages : objet CFG en tête (seul endroit qui change d'une appli à l'autre). Respecte « réduire les animations ». */
(function () {
  "use strict";
  const CFG = {
    navs: [{ sel: "#nav", btn: "button", pill: "color-mix(in srgb,var(--pink) 15%,transparent)", radius: "20px", keep: true }],
    hold: [{ sel: "#fdel", clicks: 1 }], holdText: "Maintiens pour supprimer",
    magnet: ".btn.big",
    pops: [{ watch: "#dlg", panel: ".sheet" }, { watch: "#login", panel: ".sheet" }],
    drain: ["hrt", "trh", "bl"], heartColor: "#ff3b5c"
  };
  if (window.MOTION) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ON = ["on", "active", "sel", "selected", "checked", "is-on"];
  const SPRING = "cubic-bezier(.25,1.35,.45,1)";
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  const anim = (el, kf, o) => { try { return el.animate(kf, o); } catch (e) { return null; } };
  const relPos = el => { const cs = getComputedStyle(el); if (cs.position === "static") el.style.position = "relative"; if (cs.overflow === "visible") el.style.overflow = "hidden"; };

  /* ---------- styles ---------- */
  const css = `
.m-fill,.m-prog{position:absolute;left:0;top:0;bottom:0;width:100%;pointer-events:none;transform-origin:left;transform:scaleX(0);z-index:0;border-radius:inherit}
.m-fill{background:currentColor;opacity:.22}
.m-prog{top:auto;height:3px;background:currentColor;opacity:.75;animation:m-prog 1.4s cubic-bezier(.3,.6,.4,1) forwards}
.m-prog.m-end{animation:none;transform:scaleX(1);transition:transform .2s,opacity .35s .15s;opacity:0}
@keyframes m-prog{0%{transform:scaleX(0)}100%{transform:scaleX(.88)}}
.m-busy{cursor:progress}
.m-hold{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.m-tip{position:fixed;z-index:99999;pointer-events:none;background:#111;color:#fff;font:600 12px system-ui,sans-serif;padding:6px 10px;border-radius:999px;transform:translate(-50%,-130%);box-shadow:0 6px 18px rgba(0,0,0,.3);white-space:nowrap}
.m-pill{position:absolute;pointer-events:none;z-index:0;left:0;top:0;width:0;height:0}
.m-nav>*:not(.m-pill){position:relative;z-index:1}
img.m-sk{background:linear-gradient(100deg,rgba(140,140,150,.14) 40%,rgba(140,140,150,.32) 50%,rgba(140,140,150,.14) 60%) 0 0/250% 100%;animation:m-shim 1.1s linear infinite;border-radius:10px}
.m-sk-txt{background:linear-gradient(100deg,currentColor 40%,rgba(255,255,255,.9) 50%,currentColor 60%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:m-shim 1.3s linear infinite}
@keyframes m-shim{to{background-position:-250% 0}}
img.m-in{animation:m-in .45s ease-out both}
@keyframes m-in{from{opacity:0;filter:blur(8px);transform:scale(.985)}to{opacity:1;filter:none;transform:none}}
input[type=search]{transition:width .35s ${SPRING},box-shadow .25s}
input[type=search]:not(:focus):placeholder-shown{width:44px;cursor:pointer}
input[type=search]:focus{width:100%}
.m-vt>*{rotate:calc(var(--m-vt,0) * 1deg);transition:rotate .5s ${SPRING}}
.m-heart{position:fixed;z-index:99999;pointer-events:none;width:64px;height:64px;margin:-32px 0 0 -32px}
.m-drop{position:fixed;z-index:99999;pointer-events:none;width:8px;height:10px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%}
@media (prefers-reduced-motion:reduce){.m-vt>*,img.m-in,img.m-sk,.m-sk-txt{animation:none!important;transition:none!important;rotate:none!important}}
${CFG.css || ""}`;
  const st = document.createElement("style"); st.id = "motion-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------- pointeur : dernière position (menus qui s'ouvrent depuis le doigt) ---------- */
  let last = { x: innerWidth / 2, y: innerHeight, t: 0 };
  addEventListener("pointerdown", e => { last = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);

  /* ---------- 1 Toggle squash ---------- */
  const isOn = el => !!el && (ON.some(c => el.classList.contains(c)) || el.getAttribute("aria-pressed") === "true" || el.getAttribute("aria-checked") === "true" || el.checked === true);
  function squash(el) { if (RM || !el) return; anim(el, [{ scale: "1 1" }, { scale: "1.14 .84" }, { scale: ".94 1.07" }, { scale: "1.02 .98" }, { scale: "1 1" }], { duration: 420, easing: "ease-out" }); buzz(8); }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button,[role=switch],label,input[type=checkbox],input[type=radio],.chip");
    if (!b || b.closest(".m-nav") || b.closest(CFG.noSquash || "#__none")) return;
    const was = isOn(b), txt = b.textContent.trim(), x = e.clientX, y = e.clientY;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      let el = b;
      if (!b.isConnected) { el = document.elementFromPoint(x, y); el = el && el.closest("button,[role=switch],.chip"); if (!el || el.textContent.trim() !== txt) return; }
      if (isOn(el) !== was) squash(el);
    }));
  }, true);
  document.addEventListener("change", e => { const t = e.target; if (t.matches && t.matches("input[type=checkbox],input[type=radio]")) squash(t.closest("label") || t); }, true);

  /* ---------- 2 Hold to confirm ---------- */
  const HOLD = CFG.hold || []; const HOLD_MS = 500;
  const holdRule = el => { for (const r of HOLD) { const m = el.closest && el.closest(r.sel); if (m) return { el: m, n: r.clicks || 1 }; } return null; };
  function tip(el, text) {
    const r = el.getBoundingClientRect(), t = document.createElement("div");
    t.className = "m-tip"; t.textContent = text; t.style.left = (r.left + r.width / 2) + "px"; t.style.top = r.top + "px";
    document.body.appendChild(t); anim(t, [{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 180, easing: "ease-out" });
    setTimeout(() => { const a = anim(t, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 }); if (a) a.onfinish = () => t.remove(); else t.remove(); }, 1300);
  }
  let holding = null;
  document.addEventListener("pointerdown", e => {
    const h = holdRule(e.target); if (!h || e.button > 0) return;
    const el = h.el; el.classList.add("m-hold"); relPos(el);
    const f = document.createElement("span"); f.className = "m-fill"; el.appendChild(f);
    const a = anim(f, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: HOLD_MS, easing: "linear", fill: "forwards" });
    const done = () => {
      if (!holding || holding.el !== el) return; holding = null; buzz([12, 40, 18]); squash(el); swallowAt = Date.now();
      el._mOk = h.n; const c0 = window.confirm; window.confirm = () => true; // le geste remplace la boîte « Es-tu sûr ? »
      try { for (let i = 0; i < h.n && el.isConnected; i++) el.click(); } finally { setTimeout(() => { window.confirm = c0; }, 0); el._mOk = 0; }
      setTimeout(() => f.remove(), 200);
    };
    holding = { el, f, a, timer: setTimeout(done, HOLD_MS), t0: Date.now() };
  }, true);
  const cancelHold = () => {
    if (!holding) return; const { el, f, a, timer, t0 } = holding; holding = null; clearTimeout(timer);
    if (a) a.reverse(); setTimeout(() => f.remove(), 260);
    tip(el, CFG.holdText || "Maintiens pour confirmer"); // relâché trop tôt : on le dit toujours, jamais de bouton muet
  };
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => document.addEventListener(ev, e => { if (holding && (ev !== "pointerleave" || e.target === holding.el)) cancelHold(); }, true));
  document.addEventListener("contextmenu", e => { if (holdRule(e.target)) e.preventDefault(); }, true);
  // le clic natif qui suit le relâchement d'un maintien réussi est avalé, où qu'il tombe (le bouton a pu changer de taille)
  let swallowAt = 0;
  document.addEventListener("click", e => { if (e.isTrusted && Date.now() - swallowAt < 600) { swallowAt = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("click", e => {
    const h = holdRule(e.target); if (!h || h.el._mOk) return;
    if (e.detail === 0 && !e.isTrusted) return; // clic de script
    if (e.detail === 0) return; // clavier : on garde le comportement normal (accessibilité)
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  /* ---------- 3 Magnetic button ---------- */
  if (!RM && CFG.magnet) {
    let mag = null;
    const reset = el => { el.style.transition = `translate .5s ${SPRING}`; el.style.translate = ""; };
    if (FINE) {
      document.addEventListener("pointermove", e => {
        const el = e.target.closest && e.target.closest(CFG.magnet);
        if (mag && mag !== el) { reset(mag); mag = null; }
        if (!el) return; mag = el;
        const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transition = "translate .12s ease-out"; el.style.translate = `${dx * .22}px ${dy * .3}px`;
      }, { passive: true });
    } else {
      document.addEventListener("pointerdown", e => {
        const el = e.target.closest && e.target.closest(CFG.magnet); if (!el) return;
        const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transition = "translate .15s ease-out"; el.style.translate = `${Math.max(-6, Math.min(6, dx * .12))}px ${Math.max(-4, Math.min(4, dy * .2))}px`;
        const up = () => { reset(el); removeEventListener("pointerup", up, true); removeEventListener("pointercancel", up, true); };
        addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true);
      }, { passive: true, capture: true });
    }
  }

  /* ---------- 4 Tap pill glide ---------- */
  const NAVS = CFG.navs || [];
  const navState = new WeakMap();
  function navActive(nav, rule) { return [...nav.querySelectorAll(rule.btn)].find(b => isOn(b) && !b.matches(rule.skip || "#__none")); }
  function rectIn(nav, b) { const n = nav.getBoundingClientRect(), r = b.getBoundingClientRect(); return { x: r.left - n.left - nav.clientLeft, y: r.top - n.top - nav.clientTop, w: r.width, h: r.height }; }
  function checkNav(nav, rule) {
    if (!nav.getClientRects().length) return;
    if (!nav.classList.contains("m-nav")) nav.classList.add("m-nav"); // ré-ajouter la classe relance l’observateur : boucle sans fin
    let s = navState.get(nav);
    if (!s) { const p = document.createElement("span"); p.className = "m-pill"; nav.prepend(p); s = { p, act: null, r: null }; navState.set(nav, s); }
    const act = navActive(nav, rule); if (!act) { s.p.style.opacity = "0"; s.act = null; return; }
    const r = rectIn(nav, act);
    if (act === s.act) { if (rule.keep && s.r && (r.x !== s.r.x || r.w !== s.r.w)) place(s.p, r); s.r = r; return; }
    const from = s.r; s.act = act; s.r = r;
    const cs = getComputedStyle(act);
    let bg = cs.backgroundImage !== "none" ? cs.backgroundImage : "", bc = cs.backgroundColor;
    const clear = !bg && (bc === "rgba(0, 0, 0, 0)" || bc === "transparent");
    if (clear && !rule.pill) return; // rien à faire glisser
    const p = s.p;
    p.style.cssText = `position:absolute;pointer-events:none;z-index:0;border-radius:${clear ? (rule.radius || cs.borderRadius) : cs.borderRadius};` +
      (clear ? `background:${rule.pill};` : `background-color:${bc};background-image:${bg || "none"};background-size:${cs.backgroundSize};box-shadow:${cs.boxShadow};`);
    if (!from || RM) { place(p, r); p.style.opacity = rule.keep ? "1" : "0"; return; }
    if (!clear) { act.style.setProperty("background", "transparent", "important"); act.style.setProperty("box-shadow", "none", "important"); }
    place(p, from); p.style.opacity = "1";
    const a = anim(p, [{ left: from.x + "px", top: from.y + "px", width: from.w + "px", height: from.h + "px" },
      { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" }], { duration: 420, easing: SPRING });
    place(p, r);
    p._mAct = act;
    const end = () => { if (!clear) { act.style.removeProperty("background"); act.style.removeProperty("box-shadow"); } if (!rule.keep && p._mAct === act) p.style.opacity = "0"; };
    if (a) a.onfinish = end; else end();
  }
  const place = (p, r) => Object.assign(p.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
  function scanNavs() { NAVS.forEach(rule => document.querySelectorAll(rule.sel).forEach(n => checkNav(n, rule))); }
  addEventListener("resize", () => { NAVS.forEach(rule => document.querySelectorAll(rule.sel).forEach(n => { const s = navState.get(n); if (s) s.r = null; })); scanNavs(); });

  /* ---------- 5 Skeleton handoff ---------- */
  function skel(img) {
    if (img._mSk || img.complete || img.width && img.width < 28) return; img._mSk = 1;
    // une image en cache se décode en quelques ms : on ne touche à rien (sinon elle clignote)
    setTimeout(() => { if (img.complete || !img.isConnected) return; skelOn(img); }, 180);
  }
  function skelOn(img) {
    img.classList.add("m-sk");
    const done = () => { img.classList.remove("m-sk"); if (!RM) { img.classList.add("m-in"); setTimeout(() => img.classList.remove("m-in"), 500); } };
    img.addEventListener("load", done, { once: true }); img.addEventListener("error", () => img.classList.remove("m-sk"), { once: true });
  }
  const LOADRX = /^(⏳\s*)?(Chargement|Loading|Je charge|On charge)/i;
  function skelText(el) { if (!el.classList || el === document.body) return; const t = el.children.length > 2 ? "" : el.textContent.trim(); const on = t.length < 70 && LOADRX.test(t); if (on !== el.classList.contains("m-sk-txt")) el.classList.toggle("m-sk-txt", on); }

  /* ---------- 6 Button to progress ---------- */
  let lastBtn = null;
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button,.btn,[role=button]"); if (b && !b.closest(".m-nav")) lastBtn = { b, t: Date.now() }; }, true);
  let inflight = 0;
  if (window.fetch && !CFG.noProgress) {
    const of = window.fetch;
    window.fetch = function () {
      const p = of.apply(this, arguments);
      const lb = lastBtn && Date.now() - lastBtn.t < 600 && lastBtn.b.isConnected ? lastBtn.b : null;
      if (lb && !lb._mBusy) {
        lb._mBusy = 1; inflight++;
        const show = setTimeout(() => { if (!lb.isConnected) return; relPos(lb); lb.classList.add("m-busy"); lb.setAttribute("aria-busy", "true"); const s = document.createElement("span"); s.className = "m-prog"; lb.appendChild(s); lb._mProg = s; }, 160);
        const fin = () => {
          clearTimeout(show); inflight--; lb._mBusy = 0; lb.classList.remove("m-busy"); lb.removeAttribute("aria-busy");
          const s = lb._mProg; if (s) { s.classList.add("m-end"); setTimeout(() => s.remove(), 600); lb._mProg = null; }
        };
        p.then(fin, fin);
      }
      return p;
    };
  }

  /* ---------- 7 Origin aware menu ---------- */
  const POPS = CFG.pops || [];
  function popFrom(panel) {
    if (RM || !panel || panel._mPop && Date.now() - panel._mPop < 400) return; panel._mPop = Date.now();
    const r = panel.getBoundingClientRect(); if (!r.width) return;
    const fresh = Date.now() - last.t < 900;
    const ox = fresh ? Math.max(0, Math.min(r.width, last.x - r.left)) : r.width / 2;
    const oy = fresh ? Math.max(0, Math.min(r.height, last.y - r.top)) : r.height;
    const keep = panel.style.transformOrigin; panel.style.transformOrigin = `${ox}px ${oy}px`;
    const a = anim(panel, [{ scale: ".35", opacity: 0, filter: "blur(4px)" }, { scale: "1.015", opacity: 1, filter: "blur(0)", offset: .7 }, { scale: "1", opacity: 1, filter: "none" }], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1)" });
    if (a) a.onfinish = () => { panel.style.transformOrigin = keep; };
  }
  function popCheck(el) { for (const p of POPS) { if (el.matches && el.matches(p.watch) && !el.hidden) popFrom(p.panel ? el.querySelector(p.panel) : el.firstElementChild || el); } }

  /* ---------- 9 Velocity tilt ---------- */
  if (!RM) {
    const vs = new WeakMap();
    document.addEventListener("scroll", e => {
      const el = e.target; if (!el || el === document || !el.classList || el.scrollWidth <= el.clientWidth + 4 || el.closest(CFG.noTilt || "#__none")) return;
      const s = vs.get(el) || { x: el.scrollLeft, t: performance.now(), to: 0 }; const now = performance.now();
      const v = (el.scrollLeft - s.x) / Math.max(8, now - s.t); s.x = el.scrollLeft; s.t = now;
      el.classList.add("m-vt"); el.style.setProperty("--m-vt", Math.max(-7, Math.min(7, -v * 4)).toFixed(2));
      clearTimeout(s.to); s.to = setTimeout(() => el.style.setProperty("--m-vt", "0"), 90); vs.set(el, s);
    }, { capture: true, passive: true });
  }

  /* ---------- 10 Liquid heart ---------- */
  let hid = 0;
  function heart(x, y, opt) {
    opt = opt || {}; const drain = !!opt.drain, col = opt.color || CFG.heartColor || "#ff3b5c";
    if (RM) return; const id = "mh" + (++hid);
    const d = document.createElement("div"); d.className = "m-heart"; d.style.left = x + "px"; d.style.top = y + "px";
    const H = "M32 56C14 43 5 33 5 22 5 13 12 7 20 7c5 0 9 3 12 7 3-4 7-7 12-7 8 0 15 6 15 15 0 11-9 21-27 34z";
    d.innerHTML = `<svg viewBox="0 0 64 64" width="64" height="64"><defs><clipPath id="${id}"><path d="${H}"/></clipPath></defs>
      <path d="${H}" fill="${col}" opacity=".16" stroke="${col}" stroke-width="2.5"/>
      <g clip-path="url(#${id})"><g class="m-lq"><path fill="${col}" d="M-64 0q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0V80H-64z"/>
      <ellipse cx="22" cy="14" rx="5" ry="3" fill="#fff" opacity=".45"/></g></g></svg>`;
    document.body.appendChild(d);
    const lq = d.querySelector(".m-lq");
    const y0 = drain ? 6 : 62, y1 = drain ? 62 : 6;
    anim(lq, [{ transform: `translate(0px,${y0}px)` }, { transform: `translate(32px,${(y0 + y1) / 2}px)` }, { transform: `translate(64px,${y1}px)` }], { duration: 750, easing: "cubic-bezier(.35,.1,.25,1)", fill: "forwards" });
    const a = anim(d, drain
      ? [{ scale: "1", opacity: 1 }, { scale: "1.08", opacity: 1, offset: .2 }, { scale: ".9", opacity: 1, offset: .8 }, { scale: ".6", opacity: 0, translate: "0 14px" }]
      : [{ scale: ".3", opacity: 0 }, { scale: "1.15", opacity: 1, offset: .25 }, { scale: ".95", opacity: 1, offset: .55 }, { scale: "1.05", opacity: 1, offset: .8 }, { scale: "1.25", opacity: 0, translate: "0 -26px" }],
      { duration: 1100, easing: "ease-out", fill: "forwards" });
    if (a) a.onfinish = () => d.remove(); else setTimeout(() => d.remove(), 1100);
    for (let i = 0; i < 6; i++) {
      const p = document.createElement("div"); p.className = "m-drop"; p.style.background = col; p.style.left = x + "px"; p.style.top = (y + (drain ? 22 : -4)) + "px";
      document.body.appendChild(p);
      const ang = drain ? Math.PI / 2 + (Math.random() - .5) * 1.2 : -Math.PI / 2 + (i - 2.5) * .45, dist = 26 + Math.random() * 22;
      const b = anim(p, [{ translate: "0 0", opacity: 1, scale: "1" }, { translate: `${Math.cos(ang) * dist}px ${Math.sin(ang) * dist + (drain ? 18 : 12)}px`, opacity: 0, scale: ".4" }],
        { duration: 650 + Math.random() * 250, delay: drain ? 350 : 520, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" });
      if (b) b.onfinish = () => p.remove(); else p.remove();
    }
    buzz(drain ? [20, 30, 20] : 12);
  }
  (CFG.hearts || []).forEach(h => document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest(h.sel); if (!el) return;
    if (h.text && !h.text.test(el.textContent)) return;
    const r = el.getBoundingClientRect(); const x = h.atTap ? e.clientX : r.left + r.width / 2, y = h.atTap ? e.clientY : r.top + (h.above ? -18 : r.height / 2);
    heart(x, y, h);
  }, true));
  const DRAIN = CFG.drain || []; const hcount = new Map();
  const countH = el => (el.textContent.match(/❤/g) || []).length;
  function drainCheck(el) {
    if (!el || !el.id || DRAIN.indexOf(el.id) < 0) return;
    const n = countH(el), was = hcount.get(el.id + ":" + (el._mHk || (el._mHk = ++hid)));
    hcount.set(el.id + ":" + el._mHk, n);
    if (was != null && n < was) { const r = el.getBoundingClientRect(); const tot = Math.max(1, (el.textContent.match(/❤|🤍/gu) || []).length); const per = r.width / tot; heart(r.left + per * (n + .5), r.top + r.height / 2, { drain: true }); }
  }

  /* ---------- observateur unique ---------- */
  let queued = false;
  const pend = new Set();
  function flush() {
    queued = false;
    pend.forEach(n => {
      if (n.nodeType !== 1 || !n.isConnected) return;
      if (n.tagName === "IMG") skel(n); else if (n.querySelectorAll) { n.querySelectorAll("img").forEach(skel); if (n.childElementCount < 3) skelText(n); }
      popCheck(n);
    });
    pend.clear(); DRAIN.forEach(id => drainCheck(document.getElementById(id))); scanNavs();
  }
  const mo = new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === "attributes") { if (r.attributeName === "hidden") popCheck(r.target); }
      else {
        r.addedNodes.forEach(n => { if (n.nodeType === 1) pend.add(n); });
        if (r.target.nodeType === 1) { drainCheck(r.target); skelText(r.target); }
      }
    }
    if (!queued) { queued = true; requestAnimationFrame(flush); }
  });
  function start() {
    document.querySelectorAll("img").forEach(skel); scanNavs();
    DRAIN.forEach(id => { const el = document.getElementById(id); if (el) drainCheck(el); });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });
  }
  if (document.body) start(); else addEventListener("DOMContentLoaded", start);

  window.MOTION = { squash, heart, popFrom, tip };
})();
