/* vivid.js : la couche « vivante » (même famille que celle de l'App João), réglée par CFG.
   1 Onglets qui glissent (View Transitions)  2 Cartes en cascade  3 Compteurs qui défilent + éclats
   4 Bonne réponse = gerbe, mauvaise = petit tremblement  5 Boutons gélatine  6 Toucher qui fait naître des pétales/étoiles
   7 Personnage qui s'écrase quand on le touche. Respecte « réduire les animations ». */
(function () {
  "use strict";
  const CFG = {
    nav: "#nav", on: "on", view: "#page", flatten: ".kcards,.grid", counters: [".total b", ".kcard .kp"],
    glyphs: ["⭐", "✨", "🌟", "💖", "💫"], tapTrail: true, noTrail: ".game,canvas,.cv,#dlg,#login",
    jelly: ".btn,.kcard,#nav button,.link", answers: "button", good: ["ok"], bad: ["no", "bad"],
    squish: "#petsvg,.kcard .head", squishGlyphs: ["💖", "✨", "⭐"], slide: 18, rise: 22,
    css: ".btn.pink.big{position:relative;overflow:hidden}.btn.pink.big:after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);transform:translateX(-110%);animation:vvGloss 3.2s ease-in-out infinite;pointer-events:none}@keyframes vvGloss{0%,60%{transform:translateX(-110%)}100%{transform:translateX(110%)}}@media (prefers-reduced-motion:reduce){.btn.pink.big:after{animation:none}}"
  };
  if (window.VIVID) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const anim = (el, kf, o) => { try { return el.animate(kf, o); } catch (e) { return null; } };
  const SPRING = "cubic-bezier(.22,1.3,.4,1)";
  const css = `
::view-transition{pointer-events:none}
::view-transition-old(root),::view-transition-new(root){animation-duration:.36s;animation-timing-function:cubic-bezier(.3,.8,.3,1)}
html.vv-fwd::view-transition-old(root){animation-name:vvOutL}html.vv-fwd::view-transition-new(root){animation-name:vvInR}
html.vv-back::view-transition-old(root){animation-name:vvOutR}html.vv-back::view-transition-new(root){animation-name:vvInL}
@keyframes vvOutL{to{transform:translateX(-${CFG.slide || 14}%);opacity:0}}@keyframes vvInR{from{transform:translateX(${CFG.slide || 14}%);opacity:0}}
@keyframes vvOutR{to{transform:translateX(${CFG.slide || 14}%);opacity:0}}@keyframes vvInL{from{transform:translateX(-${CFG.slide || 14}%);opacity:0}}
${CFG.nav} {view-transition-name:vv-nav}::view-transition-group(vv-nav){animation:none}
${CFG.fixed ? CFG.fixed.map((s, i) => `${s}{view-transition-name:vv-fix${i}}::view-transition-group(vv-fix${i}){animation:none}`).join("") : ""}
.vv-p{position:fixed;z-index:99999;pointer-events:none;margin:-8px 0 0 -8px;width:16px;height:16px;display:grid;place-items:center;font-size:15px;line-height:1}
${CFG.jelly}{transition:scale .45s cubic-bezier(.3,1.9,.45,1)}
${CFG.jelly.split(",").map(s => s + ":active").join(",")}{scale:.93;transition:scale .08s}
@media (prefers-reduced-motion:reduce){${CFG.jelly}{transition:none!important;scale:none!important}}
${CFG.css || ""}`;
  const st = document.createElement("style"); st.id = "vivid-css"; st.textContent = css; document.head.appendChild(st);
  let tap = { x: innerWidth / 2, y: innerHeight / 2, t: 0 };
  addEventListener("pointerdown", e => { tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);

  /* ---------- particules ---------- */
  function burst(x, y, opt) {
    if (RM) return; opt = opt || {};
    const glyphs = opt.glyphs || CFG.glyphs, n = opt.n || 12;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div"); p.className = "vv-p"; p.textContent = glyphs[i % glyphs.length];
      p.style.left = x + "px"; p.style.top = y + "px"; p.style.fontSize = (opt.size || 15) * (.7 + Math.random() * .6) + "px";
      document.body.appendChild(p);
      const ang = opt.up ? -Math.PI / 2 + (Math.random() - .5) * 2.2 : Math.random() * Math.PI * 2, d = (opt.dist || 60) * (.6 + Math.random() * .8);
      const dx = Math.cos(ang) * d, dy = Math.sin(ang) * d, fall = opt.fall == null ? 40 : opt.fall, rot = (Math.random() - .5) * 540;
      const a = anim(p, [{ transform: "translate(0,0) scale(.3) rotate(0deg)", opacity: 0 }, { transform: `translate(${dx * .6}px,${dy * .6}px) scale(1.1) rotate(${rot / 2}deg)`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${dy + fall}px) scale(.7) rotate(${rot}deg)`, opacity: 0 }],
        { duration: (opt.dur || 900) * (.8 + Math.random() * .5), delay: i * (opt.stagger || 12), easing: "cubic-bezier(.15,.7,.35,1)", fill: "both" });
      if (a) a.onfinish = () => p.remove(); else p.remove();
    }
  }

  /* ---------- 1 + 2 Onglets qui glissent, cascade ---------- */
  function cascade() {
    if (RM) return; const v = $(CFG.view); if (!v) return;
    let items = [...v.children]; if (items.length === 1 && items[0].children.length > 1) items = [...items[0].children];
    const flat = []; items.forEach(el => { if (CFG.flatten && el.matches(CFG.flatten)) flat.push(...el.children); else flat.push(el); });
    flat.filter(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.height > 0; }).slice(0, 12)
      .forEach((el, i) => anim(el, [{ opacity: 0, transform: `translateY(${CFG.rise || 16}px) scale(.97)` }, { opacity: 1, transform: "none" }], { duration: 520, delay: 40 + i * 55, easing: SPRING, fill: "backwards" }));
  }
  let replay = false;
  document.addEventListener("click", e => {
    if (replay || RM) return;
    const b = e.target.closest && e.target.closest(CFG.nav + " button"); if (!b || !e.isTrusted) return;
    const all = $$(CFG.nav + " button"), from = all.findIndex(x => x.classList.contains(CFG.on || "on")), to = all.indexOf(b);
    if (from === to) return;
    if (!document.startViewTransition) { setTimeout(cascade, 0); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    const h = document.documentElement; h.classList.remove("vv-fwd", "vv-back"); h.classList.add(to > from ? "vv-fwd" : "vv-back");
    try {
      // la cascade part dans la même image que le nouveau contenu (sinon : affiché, effacé, puis cascade = saut)
      if (window.__vvT) try { window.__vvT.skipTransition(); } catch (e) {}
      const vt = window.__vvT = document.startViewTransition(() => { replay = true; try { b.click(); } finally { replay = false; } cascade(); });
      vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {}); vt.finished.catch(() => {}).finally(() => { if (window.__vvT === vt) window.__vvT = null; h.classList.remove("vv-fwd", "vv-back"); });
    } catch (err) { replay = true; b.click(); replay = false; cascade(); }
  }, true);
  document.addEventListener("pointerdown", () => { const t = window.__vvT; if (t) try { t.skipTransition(); } catch (e) {} }, true);
  setTimeout(cascade, CFG.firstCascade || 700);

  /* ---------- 3 Compteurs qui défilent ---------- */
  const last = new Map();
  const num = el => { const m = (el.textContent || "").replace(/[  ]/g, "").match(/-?\d+/); return m ? +m[0] : null; };
  const NUM = /-?\d[\d  ]*\d|-?\d/;
  function roll(el, from, to) {
    // on n'anime QUE le nœud texte du nombre : les icônes et boutons à côté restent intacts
    const tn = [...el.childNodes].reverse().find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!tn) return;
    const txt = tn.data, t0 = performance.now(), D = 800; el._vvRolling = 1;
    const step = now => { const k = Math.min(1, (now - t0) / D); if (!tn.isConnected) { el._vvRolling = 0; return; } if (k < 1) { tn.data = txt.replace(NUM, String(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))))); requestAnimationFrame(step); } else { tn.data = txt; setTimeout(() => { el._vvRolling = 0; }, 50); } };
    if (RM) { el._vvRolling = 0; return; }
    requestAnimationFrame(step);
    anim(el, [{ scale: "1" }, { scale: "1.35" }, { scale: ".95" }, { scale: "1" }], { duration: 600, easing: "ease-out" });
    const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 10, dist: 46, fall: 10 });
  }
  function counters() {
    (CFG.counters || []).forEach(sel => $$(sel).forEach((el, i) => {
      if (el._vvRolling || el.querySelector("button,input")) return;
      const k = sel + "#" + i, v = num(el); if (v == null) return;
      const was = last.get(k); last.set(k, v);
      if (was != null && v > was && Date.now() - T0 > 2500) roll(el, was, v);
    }));
  }
  const T0 = Date.now();

  /* ---------- 4 Bonne / mauvaise réponse ---------- */
  const GOOD = CFG.good || ["ok"], BAD = CFG.bad || ["ko"];
  function answer(el, oldCls) {
    if (!el.matches || !el.matches(CFG.answers || "button")) return;
    const had = (oldCls || "").split(/\s+/);
    if (GOOD.some(c => el.classList.contains(c) && !had.includes(c))) {
      const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 16, dist: 80, up: true, fall: 60 });
      if (!RM) anim(el, [{ scale: "1" }, { scale: "1.06" }, { scale: "1" }], { duration: 380, easing: SPRING });
    } else if (BAD.some(c => el.classList.contains(c) && !had.includes(c)) && !RM) {
      anim(el, [{ translate: "0" }, { translate: "-7px" }, { translate: "6px" }, { translate: "-4px" }, { translate: "2px" }, { translate: "0" }], { duration: 380, easing: "ease-out" });
    }
  }

  /* ---------- 6 Toucher = petits pétales / étoiles ---------- */
  if (CFG.tapTrail && !RM) document.addEventListener("pointerdown", e => {
    if (e.target.closest("input,textarea,select,canvas," + (CFG.noTrail || "#__none"))) return;
    burst(e.clientX, e.clientY, { n: 4, dist: 26, fall: 34, dur: 1100, size: 12, glyphs: typeof CFG.tapTrail === "function" ? CFG.tapTrail() : CFG.glyphs, stagger: 30 });
  }, { passive: true, capture: true });

  /* ---------- 7 Personnage qui s'écrase ---------- */
  if (CFG.squish) document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest(CFG.squish); if (!el || RM) return;
    anim(el, [{ scale: "1 1" }, { scale: "1.18 .8" }, { scale: ".9 1.12" }, { scale: "1.05 .96" }, { scale: "1 1" }], { duration: 620, easing: "ease-out" });
    burst(e.clientX, e.clientY - 10, { n: 6, dist: 40, up: true, glyphs: CFG.squishGlyphs || CFG.glyphs });
  }, true);

  /* ---------- observateur ---------- */
  let q = false;
  const mo = new MutationObserver(recs => {
    for (const r of recs) if (r.type === "attributes" && r.attributeName === "class") answer(r.target, r.oldValue);
    if (!q) { q = true; requestAnimationFrame(() => { q = false; counters(); }); }
  });
  function start() { counters(); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ["class"] }); }
  if (document.body) start(); else addEventListener("DOMContentLoaded", start);
  /* ---------- v2 (2026-12-18) : confettis, danse de victoire, jauges des cadeaux, le mochi te suit des yeux ---------- */
  const st2 = document.createElement("style"); st2.textContent = `
.vv-conf{position:fixed;z-index:100000;pointer-events:none;width:9px;height:14px;border-radius:2px}
.vv-gauge{display:block;height:7px;margin-top:5px;border-radius:99px;background:rgba(120,90,160,.14);overflow:hidden}
.vv-gauge i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#ffb3d1,#ff6fae);box-shadow:0 0 8px rgba(255,111,174,.6);transition:width 1.1s cubic-bezier(.3,1.2,.4,1)}
.vv-gauge.close i{background:linear-gradient(90deg,#ffd36b,#ff9f43);animation:vvClose 1.2s ease-in-out infinite}
@keyframes vvClose{50%{filter:brightness(1.25)}}
#petsvg .mon ellipse[rx="6.5"],#petsvg .mon ellipse[rx="6.5"]+circle{transition:transform .18s ease-out}
@media (prefers-reduced-motion:reduce){.vv-gauge i{transition:none}}`;
  document.head.appendChild(st2);
  const COLS = ["#ff6fae", "#ffd36b", "#7bd389", "#6fb7ff", "#b38cff", "#ff9f43"];
  function confetti(n) {
    if (RM) return;
    for (let i = 0; i < (n || 90); i++) {
      const c = document.createElement("div"); c.className = "vv-conf"; c.style.background = COLS[i % COLS.length];
      const fromLeft = i % 2 === 0, x0 = fromLeft ? -10 : innerWidth + 10, y0 = innerHeight * (.55 + Math.random() * .2);
      c.style.left = x0 + "px"; c.style.top = y0 + "px"; document.body.appendChild(c);
      const vx = (fromLeft ? 1 : -1) * (innerWidth * (.25 + Math.random() * .55)), peak = -(innerHeight * (.35 + Math.random() * .35)), fall = innerHeight * (.2 + Math.random() * .4), rot = (Math.random() - .5) * 1440;
      const a = anim(c, [{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${vx * .6}px,${peak}px) rotate(${rot / 2}deg)`, opacity: 1, offset: .4 }, { transform: `translate(${vx}px,${peak + fall + innerHeight * .4}px) rotate(${rot}deg)`, opacity: 0 }],
        { duration: 1800 + Math.random() * 1200, delay: Math.random() * 250, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" });
      if (a) a.onfinish = () => c.remove(); else c.remove();
    }
  }
  function dance() {
    if (RM) return;
    document.querySelectorAll(".mon").forEach(m => { const r = m.getBoundingClientRect(); if (r.width < 40 || r.bottom < 0 || r.top > innerHeight) return;
      anim(m, [{ translate: "0 0", rotate: "0deg", scale: "1 1" }, { translate: "0 -18px", rotate: "-8deg", scale: ".95 1.08" }, { translate: "0 0", rotate: "0deg", scale: "1.1 .9" }, { translate: "0 -14px", rotate: "8deg", scale: ".96 1.06" }, { translate: "0 0", rotate: "0deg", scale: "1.06 .94" }, { translate: "0 0", rotate: "0deg", scale: "1 1" }], { duration: 1100, easing: "ease-in-out" }); });
  }
  try {
    const X = window.__SFX;
    if (X) {
      const w0 = X.win, l0 = X.level;
      if (w0) X.win = function () { const r = w0.apply(this, arguments); setTimeout(() => { confetti(60); dance(); }, 120); return r; };
      if (l0) X.level = function () { const r = l0.apply(this, arguments); setTimeout(() => { confetti(120); dance(); }, 150); return r; };
    }
  } catch (e) {}
  window.VIVID_FX = { confetti, dance };

  /* jauges des cadeaux */
  function gauges() {
    document.querySelectorAll(".item .lbl small").forEach(s => {
      if (s._vv) return; const m = s.textContent.match(/(\d+)\s*pts\s*·\s*encore\s*(\d+)/); if (!m) return; s._vv = 1;
      const cost = +m[1], left = +m[2], pct = Math.max(2, Math.min(100, (cost - left) / cost * 100));
      const g = document.createElement("span"); g.className = "vv-gauge" + (pct >= 75 ? " close" : ""); g.innerHTML = "<i></i>"; s.after(g);
      requestAnimationFrame(() => requestAnimationFrame(() => { g.firstChild.style.width = pct + "%"; }));
    });
  }
  new MutationObserver(() => gauges()).observe(document.body, { childList: true, subtree: true });

  /* le mochi se penche vers ton doigt (il suit aussi des yeux quand il est dessiné en SVG) */
  let eyeT = 0;
  const st3 = document.createElement("style"); st3.textContent = "#petsvg .mon{transition:rotate .35s cubic-bezier(.3,1.6,.5,1),translate .35s cubic-bezier(.3,1.6,.5,1);transform-origin:50% 90%}"; document.head.appendChild(st3);
  function look(x, y) {
    const svg = document.querySelector("#petsvg .mon"); if (!svg || RM) return;
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (r.width * .8))), dy = Math.max(-1, Math.min(1, (y - (r.top + r.height * .45)) / (r.height * .8)));
    svg.style.rotate = (dx * 6).toFixed(1) + "deg"; svg.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 4).toFixed(1)}px`;
    svg.querySelectorAll('ellipse[rx="6.5"]').forEach(e => { e.style.transform = `translate(${dx * 3}px,${dy * 3}px)`; const h = e.nextElementSibling; if (h && h.tagName === "circle") h.style.transform = `translate(${dx * 3.6}px,${dy * 3.6}px)`; });
    clearTimeout(eyeT); eyeT = setTimeout(() => { svg.style.rotate = ""; svg.style.translate = ""; svg.querySelectorAll('ellipse[rx="6.5"],ellipse[rx="6.5"]+circle').forEach(e => { e.style.transform = ""; }); }, 2500);
  }
  addEventListener("pointermove", e => look(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", e => look(e.clientX, e.clientY), { passive: true });
  window.VIVID = { burst, cascade };
})();
