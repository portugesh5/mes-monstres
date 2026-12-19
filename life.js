/* life.js : le mochi vit dans sa chambre (window.LIFE). Chargé après vivid.js, il ne touche pas au code des écrans :
   il anime seulement le cadre #petsvg (position, pas, sauts, écrasement, demi-tour) et ajoute des effets dans #fx.
   - il se promène, s'arrête, regarde autour de lui, saute, fait un tour sur lui-même ;
   - il court vers l'endroit où on touche le sol de la chambre ;
   - il pleure de vraies larmes (flaque qui grandit), il fume quand il est fâché, il tremble quand il a peur,
     il danse sur place quand il doit aller aux toilettes, il se laisse fondre quand on le caresse ;
   - 3 petites tapes rapides = chatouilles ;
   - il retourne au milieu pour dormir ; rien ne bouge pendant un jeu, une fenêtre, le bain ou la déco.
   Respecte « réduire les animations ». Réglages dans CFG. */
(() => {
  "use strict";
  const CFG = {
    walk: 62, run: 190,        // vitesse en px/s
    stepWalk: 3.2, stepRun: 6, // pas par seconde
    hopWalk: 6, hopRun: 10,    // hauteur d'un pas (px)
    waddle: 3.2,               // dandinement (degrés)
    pause: [2200, 6500],       // pause entre deux idées (ms)
    roam: .92,                 // part de la place libre où il se promène
    stepSound: true,           // petits pas quand il court
  };
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = q => document.querySelector(q);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();

  const css = document.createElement("style");
  css.textContent = `
#petsvg{will-change:transform;transform-origin:50% 92%}
.lf-tear{position:absolute;width:13px;height:18px;margin:-9px 0 0 -6px;pointer-events:none;z-index:6;filter:drop-shadow(0 1px 2px rgba(40,120,220,.35))}
.lf-tear svg{width:100%;height:100%;display:block}
.lf-splash{position:absolute;width:16px;height:5px;margin:-3px 0 0 -8px;border-radius:50%;background:rgba(110,190,255,.75);pointer-events:none;z-index:2}
.lf-puddle{position:absolute;height:9px;margin-top:-5px;border-radius:50%;background:radial-gradient(ellipse at 40% 40%,rgba(255,255,255,.75) 0 12%,rgba(130,200,255,.7) 30%,rgba(70,150,235,.45) 70%,rgba(70,150,235,0));pointer-events:none;z-index:2;transform:translateX(-50%) scaleX(0);transition:transform .9s cubic-bezier(.2,.9,.3,1),opacity 1.4s ease,left .25s linear}
.lf-puff{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff 0 35%,rgba(235,235,245,.85) 60%,rgba(235,235,245,0));pointer-events:none;z-index:6}
.lf-heart{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;z-index:6}
.lf-heart svg{width:100%;height:100%}
.lf-mark{position:absolute;font:800 26px/1 system-ui;color:#ff8a3d;-webkit-text-stroke:1px #fff;margin:-30px 0 0 -6px;pointer-events:none;z-index:7}`;
  document.head.appendChild(css);

  const TEAR = '<svg viewBox="0 0 22 30"><defs><radialGradient id="lfTg" cx=".38" cy=".62" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#bfe6ff"/><stop offset="1" stop-color="#3f9ff0"/></radialGradient></defs><path d="M11 1 C11 1 2 14 2 20 a9 9 0 0 0 18 0 C20 14 11 1 11 1Z" fill="url(#lfTg)" stroke="#2f86d6" stroke-width="1.2"/></svg>';
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#ff5fa2" stroke="#fff" stroke-width="1.5"/></svg>';

  /* ressorts : la souplesse vient de là (aucun mouvement n'est « tout droit ») */
  const spring = (v, k, d) => ({ v, t: v, s: 0, k, d });
  const tick = (p, dt) => { const a = -p.k * (p.v - p.t) - p.d * p.s; p.s += a * dt; p.v += p.s * dt; };

  const L = {
    kid: null, x: 0, tx: 0, mode: "idle", speed: CFG.walk, rate: CFG.stepWalk, hop: CFG.hopWalk,
    phase: 0, face: 1, next: now() + 1500, jumpY: 0, jumpV: 0,
    sq: spring(1, 260, 14), rot: spring(0, 180, 10), fc: spring(1, 220, 22),
    tearT: 0, tears: 0, cryEnd: 0, puffT: 0, heartT: 0, taps: [], last: now(),
  };

  /* lecture prudente de l'état de l'appli (variables du script principal) */
  function ctx() {
    try {
      const A = window.__life; if (!A) return null; const st = A.st();
      if (st.tab !== "monstre" || st.game) return null;
      const box = $("#petbox"), el = $("#petsvg"); if (!box || !el) return null;
      const k = A.kidOf(st.petKid); if (!k) return null;
      const lv = A.level(A.xpOf(k));
      const svg = el.querySelector("svg.mon"), img = svg && svg.querySelector("image");
      const m = img && /evo-[bp]\d(?:-([a-z]+))?(-sleep)?\.webp/.exec(img.getAttribute("href") || "");
      let ex = m ? (m[2] ? "sleep" : m[1] || "happy") : "happy";
      if (!["sleep", "sad", "love", "fight", "eat", "angry", "scared", "cry", "urgent", "relief"].includes(ex)) ex = "happy";
      if (box.classList.contains("sleep")) ex = "sleep";
      const frozen = !$("#dlg").hidden || !!st.petMode || !!st.decoEdit;
      return { box, el, svg, k, lv, ex, frozen, touch: !!st.G || !!st.purring, purr: !!st.purring, mood: A.moodOf(k) };
    } catch (e) { return null; }
  }

  /* géométrie : cadre non transformé + transformation que life.js applique */
  function geo(c) {
    const el = c.el, ow = el.offsetWidth, oh = el.offsetHeight, sc = Math.min(ow, oh) / 240;
    const ox = el.offsetLeft + (ow - 240 * sc) / 2, oy = el.offsetTop + (oh - 240 * sc) / 2;
    const cx = el.offsetLeft + ow / 2, by = el.offsetTop + oh * .92;
    const map = (vx, vy) => {
      const px = ox + vx * sc, py = oy + vy * sc, s = L.fc.v * (2 - L.sq.v);
      return [cx + (px - cx) * s + L.x, by + (py - by) * L.sq.v + L.jumpY];
    };
    const eye = (c.svg && c.svg.dataset.eye || "120,120,90").split(",").map(Number);
    return { ow, oh, sc, cx, by, map, eye, floor: oy + 214 * sc, vis: Math.min(ow, oh) * .8 };
  }
  const room = (c, g) => Math.max(0, (c.box.clientWidth - g.vis) / 2 - 6) * CFG.roam;

  function addFx(cls, x, y, html) {
    const f = $("#fx"); if (!f) return null;
    const e = document.createElement("span"); e.className = cls; e.style.left = x + "px"; e.style.top = y + "px";
    if (html) e.innerHTML = html; f.appendChild(e); return e;
  }

  /* ---------- larmes et flaque ---------- */
  let puddle = null;
  function tear(c, g, side) {
    const [ex, ey, hw] = g.eye, d = side * hw * .2;
    const [x, y] = g.map(ex + d, ey + hw * .06);
    const fl = g.map(ex + d, 214)[1];
    const e = addFx("lf-tear", x, y, TEAR); if (!e) return;
    const out = side * L.fc.v * rnd(5, 9), fall = Math.max(20, fl - y);
    const a = e.animate([
      { transform: "translate(0,0) scale(.2)", opacity: 0 },
      { transform: "translate(0,2px) scale(1)", opacity: 1, offset: .12 },
      { transform: `translate(${out * .6}px,${Math.min(16, fall * .3)}px) scale(1)`, offset: .45, easing: "cubic-bezier(.55,0,1,.6)" },
      { transform: `translate(${out}px,${fall}px) scale(.85,1.15)`, opacity: 1, offset: .96 },
      { transform: `translate(${out}px,${fall}px) scale(1.4,.3)`, opacity: 0 }],
      { duration: rnd(1150, 1450), easing: "ease-in" });
    a.onfinish = () => {
      e.remove(); const s = addFx("lf-splash", x + out, y + fall); if (s) s.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 420, easing: "ease-out" }).onfinish = () => s.remove();
      L.tears++; growPuddle(c, g);
    };
  }
  function growPuddle(c, g) {
    if (!puddle || !puddle.isConnected) { puddle = addFx("lf-puddle", 0, 0); if (!puddle) return; puddle.style.width = (g.vis * .9) + "px"; }
    puddle.style.left = (g.cx + L.x) + "px"; puddle.style.top = g.floor + "px"; puddle.style.opacity = 1;
    puddle.style.transform = `translateX(-50%) scaleX(${Math.min(1, .25 + L.tears * .06).toFixed(2)})`;
  }
  function dryPuddle() { if (puddle && L.tears) { puddle.style.opacity = 0; L.tears = 0; const p = puddle; setTimeout(() => { if (!L.tears) p.remove(); }, 1500); } }

  function puff(c, g) {
    const [ex, ey, hw] = g.eye;
    for (const side of [-1, 1]) {
      const [x, y] = g.map(ex + side * hw * .55, ey - hw * .5); const e = addFx("lf-puff", x, y); if (!e) continue;
      e.animate([{ transform: "translate(0,0) scale(.4)", opacity: .95 }, { transform: `translate(${side * 22}px,-26px) scale(1.5)`, opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => e.remove();
    }
  }
  function heart(c, g) {
    const [ex, ey, hw] = g.eye, [x, y] = g.map(ex + rnd(-hw * .6, hw * .6), ey - hw * .45);
    const e = addFx("lf-heart", x, y, HEART); if (!e) return;
    e.animate([{ transform: "translate(0,0) scale(.3)", opacity: 0 }, { transform: "translate(0,-14px) scale(1)", opacity: 1, offset: .25 }, { transform: `translate(${rnd(-14, 14)}px,-60px) scale(.8)`, opacity: 0 }], { duration: 1600, easing: "ease-out" }).onfinish = () => e.remove();
  }

  /* ---------- actions ---------- */
  function goTo(x, run) {
    L.tx = x; L.mode = "walk"; L.speed = run ? CFG.run : CFG.walk; L.rate = run ? CFG.stepRun : CFG.stepWalk; L.hop = run ? CFG.hopRun : CFG.hopWalk; L.run = !!run;
    if (Math.abs(x - L.x) > 2) L.face = Math.sign(x - L.x);
  }
  function hop(v = 300) { if (L.jumpY < 0) return; L.sq.s -= 3.2; setTimeout(() => { L.jumpV = -v; }, 110); }
  function spin() { L.spinUntil = now() + 280; L.fc.t = -L.face; hop(220); }
  function lookAround() { L.face = -L.face; setTimeout(() => { L.face = -L.face; }, rnd(800, 1300)); }
  function wiggle() { let n = 0; const w = () => { L.rot.s += (n % 2 ? -1 : 1) * 260; if (++n < 6) setTimeout(w, 90); }; w(); }

  function decide(c, g) {
    const t = now(); if (t < L.next || L.mode !== "idle") return;
    L.next = t + rnd(CFG.pause[0], CFG.pause[1]);
    const R = room(c, g), ex = c.ex, r = Math.random();
    if (ex === "sleep") { if (Math.abs(L.x) > 3) goTo(0); return; }
    if (["cry", "scared", "urgent", "eat", "relief", "fight"].includes(ex)) return;
    if (ex === "sad" || c.mood === "tired" || c.mood === "hungry") { if (r < .35) { goTo(rnd(-R, R) * .6); L.speed = CFG.walk * .55; L.rate = CFG.stepWalk * .7; } return; }
    if (ex === "angry") { if (r < .5) { hop(150); setTimeout(() => hop(150), 420); } return; }
    if (r < .58) { let x = rnd(-R, R); if (Math.abs(x - L.x) < R * .35) x = -Math.sign(L.x || 1) * rnd(R * .3, R); goTo(x); }
    else if (r < .72) hop();
    else if (r < .86) lookAround();
    else spin();
  }

  /* ---------- boucle ---------- */
  function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(.05, (t - L.last) / 1000); L.last = t;
    if (RM.matches || document.hidden) return;
    const c = ctx(); if (!c) return;
    if (c.k.id !== L.kid) { L.kid = c.k.id; L.x = L.tx = 0; L.mode = "idle"; L.tears = 0; if (puddle) puddle.remove(); puddle = null; }
    const egg = c.lv < 2;
    const g = geo(c), R = room(c, g);
    L.x = clamp(L.x, -R - 2, R + 2);
    const still = c.frozen || c.touch || egg;
    if (!still) decide(c, g);
    let bob = 0, waddle = 0, shake = 0;

    /* marche */
    if (L.mode === "walk" && !still) {
      const d = L.tx - L.x, dist = Math.abs(d);
      if (dist < 1.5) { L.mode = "idle"; L.phase = 0; L.sq.s -= 1.6; if (!L.run && Math.random() < .3) setTimeout(lookAround, 400); }
      else {
        L.face = Math.sign(d);
        const v = L.speed * Math.min(1, .35 + dist / 40);
        L.x += Math.sign(d) * Math.min(dist, v * dt);
        const before = Math.floor(L.phase); L.phase += dt * L.rate;
        if (Math.floor(L.phase) !== before) { L.sq.s -= L.run ? 1.4 : .9; if (L.run && CFG.stepSound && window.__life) window.__life.tone(260, 190, .045, "sine", .035); }
        const s = Math.sin(Math.PI * L.phase);
        bob = -Math.abs(s) * L.hop; waddle = s * CFG.waddle;
      }
    } else if (L.mode === "walk" && still) { L.mode = "idle"; L.phase = 0; }

    /* humeurs sans marcher */
    const ex = c.ex;
    if (!c.frozen && !egg) {
      if (ex === "scared") shake = Math.sin(t / 16) * 1.7;
      if (ex === "urgent" && !c.touch) { const s = Math.sin(t / 110); waddle += s * 6; bob += -Math.abs(s) * 4; }
      if (ex === "cry" || ex === "sad") {
        const every = ex === "cry" ? 420 : 2600;
        if (t - L.tearT > every) { L.tearT = t; tear(c, g, ex === "cry" ? (L.tears % 2 ? 1 : -1) : (Math.random() < .5 ? -1 : 1)); }
        L.cryEnd = t;
      } else if (L.tears && t - L.cryEnd > 3500) dryPuddle();
      if (ex === "angry" && t - L.puffT > 750) { L.puffT = t; puff(c, g); }
      if ((ex === "love" || c.purr) && t - L.heartT > (c.purr ? 700 : 1700)) { L.heartT = t; heart(c, g); }
    }
    if (puddle && puddle.isConnected && L.tears) puddle.style.left = (g.cx + L.x) + "px";

    /* saut (gravité) */
    if (L.jumpV || L.jumpY < 0) {
      L.jumpV += 1500 * dt; L.jumpY += L.jumpV * dt;
      if (L.jumpY >= 0) { L.jumpY = 0; L.jumpV = 0; L.sq.s -= 3; }
    }

    /* ressorts : écrasement, inclinaison, demi-tour */
    L.sq.t = c.purr ? .93 : 1; L.rot.t = 0;
    if (L.jumpY < 0) L.sq.t = L.jumpV < 0 ? 1.07 : 1.02;
    if (!(t < (L.spinUntil || 0))) L.fc.t = L.face;
    tick(L.sq, dt); tick(L.rot, dt); tick(L.fc, dt);
    const sy = clamp(L.sq.v, .78, 1.2), sx = 2 - sy, fx = L.fc.v;
    c.el.style.transform = `translate3d(${(L.x + shake).toFixed(2)}px,${(L.jumpY + bob).toFixed(2)}px,0) rotate(${(L.rot.v + waddle).toFixed(2)}deg) scale(${(fx * sx).toFixed(3)},${sy.toFixed(3)})`;
  }

  /* ---------- toucher ---------- */
  let down = null;
  document.addEventListener("pointerdown", e => {
    const box = e.target.closest && e.target.closest("#petbox"); if (!box) { down = null; return; }
    down = { x: e.clientX, y: e.clientY, t: now(), onMochi: !!e.target.closest("#petsvg .bod"), free: !e.target.closest("button,a,.deco,[data-mv],.wcbtn,.think,#think *,#night *") };
  }, true);
  document.addEventListener("pointerup", e => {
    const d = down; down = null; if (!d || RM.matches) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || now() - d.t > 600) return;
    const c = ctx(); if (!c || c.frozen || c.lv < 2) return;
    if (d.onMochi) {
      const t = now(); L.taps = L.taps.filter(x => t - x < 1500); L.taps.push(t);
      L.sq.s -= 2.4;
      if (L.taps.length >= 3) {
        L.taps = []; wiggle(); hop(260);
        try { window.__life.giggle(); setTimeout(() => window.__life.giggle(), 260); } catch (_) {}
        const g = geo(c); for (let i = 0; i < 5; i++) setTimeout(() => heart(c, g), i * 90);
      }
      return;
    }
    if (!d.free || c.ex === "sleep" || c.ex === "cry" || c.ex === "urgent") return;
    const g = geo(c), r = c.box.getBoundingClientRect(), R = room(c, g);
    const x = clamp(e.clientX - r.left - g.cx, -R, R);
    if (Math.abs(x - L.x) < 10) { hop(); return; }
    L.face = Math.sign(x - L.x); L.sq.s -= 2.2;
    const m = addFx("lf-mark", g.cx + L.x, g.map(g.eye[0], g.eye[1] - g.eye[2] * .55)[1], "!");
    if (m) m.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.2)", opacity: 1, offset: .3 }, { transform: "scale(1)", opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 700 }).onfinish = () => m.remove();
    setTimeout(() => goTo(x, true), 160);
    L.next = now() + rnd(3000, 6000);
  }, true);

  requestAnimationFrame(frame);
  window.LIFE = { CFG, state: L, goTo, hop, spin, lookAround, wiggle };
})();
