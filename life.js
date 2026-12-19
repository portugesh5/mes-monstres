/* life.js : le mochi vit dans sa chambre (window.LIFE). Chargé après vivid.js, il ne touche pas au code des écrans.
   Rendu « vivant » : l'image du mochi est posée sur un maillage WebGL qu'on déforme à chaque image
   (le corps plie au lieu de tourner d'un bloc, la tête suit avec un temps de retard, le ventre respire,
   il s'écrase en gardant son volume, il se creuse sous le doigt, il pend quand on le soulève).
   Sans WebGL, ou avec « réduire les animations », on garde l'image normale.
   Gestes : se promène, court vers le doigt posé au sol, caresse (fond sous le doigt), 3 tapes = chatouilles,
   doigt appuyé = on le SOULÈVE (il se balance, on peut le lancer, il rebondit en retombant),
   le secouer en l'air ou secouer le téléphone = TOURNIS, glisser un aliment du plateau jusqu'à sa bouche = REPAS À LA MAIN.
   Émotions : larmes et flaque, fumée, tremblement, danse pipi, cœurs. Réglages dans CFG.
   Poses dessinées (img/evo-<b|p><stade>-<pose>.webp, planches Gemini) : il cligne des yeux, marche en alternant
   deux pas, pend quand on le tient, a le tournis, ouvre la bouche devant la nourriture puis mâche, s'assoit,
   bâille, rit aux chatouilles, penche la tête, dit bonjour, sursaute. Image absente = l'ancien rendu. */
(() => {
  "use strict";
  const CFG = {
    walk: 64, run: 200, stepWalk: 2.6, stepRun: 4.6, hopWalk: 3.5, hopRun: 7,
    pause: [2200, 6500], roam: .92, stepSound: true,
    gravity: 2300, holdMs: 380, mesh: 26, dpr: 2,
  };
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = q => document.querySelector(q);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();
  const B = () => window.__life;
  /* demi-tour direct : l'image passe d'un côté à l'autre d'un coup, avec juste un léger tassement (jamais la tranche) */
  const flip = () => { const v = L.fc.v, a = Math.min(1, Math.abs(v)); return (v < 0 ? -1 : 1) * (.9 + .1 * a * a); };

  const css = document.createElement("style");
  css.textContent = `
#petsvg{will-change:transform;transform-origin:50% 92%}
#petbox.lf-gl #petsvg image{opacity:0}
#petbox.lf-gl #petsvg .fxf,#petbox.lf-gl #petsvg .bod>g,#petbox.lf-gl #petsvg svg>ellipse{visibility:hidden}
.lf-stage,.lf-front{position:absolute;z-index:3;pointer-events:none;transform-origin:50% 92%;will-change:transform}
.lf-stage canvas{position:absolute;display:block}
.lf-front svg{width:100%;height:100%;overflow:visible}
.lf-front .fxb,.lf-front svg>ellipse{display:none}.lf-front image{visibility:hidden}
.lf-shadow{position:absolute;z-index:2;height:14px;margin-top:-7px;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse,rgba(50,25,70,.30),rgba(50,25,70,.12) 55%,rgba(50,25,70,0) 72%);will-change:transform}
#petbox:not(.lf-gl) .lf-shadow,#petbox:not(.lf-gl) .lf-stage,#petbox:not(.lf-gl) .lf-front{display:none}
.lf-tear{position:absolute;width:13px;height:18px;margin:-9px 0 0 -6px;pointer-events:none;z-index:6;filter:drop-shadow(0 1px 2px rgba(40,120,220,.35))}
.lf-tear svg{width:100%;height:100%;display:block}
.lf-splash{position:absolute;width:16px;height:5px;margin:-3px 0 0 -8px;border-radius:50%;background:rgba(110,190,255,.75);pointer-events:none;z-index:2}
.lf-puddle{position:absolute;height:9px;margin-top:-5px;border-radius:50%;background:radial-gradient(ellipse at 40% 40%,rgba(255,255,255,.75) 0 12%,rgba(130,200,255,.7) 30%,rgba(70,150,235,.45) 70%,rgba(70,150,235,0));pointer-events:none;z-index:2;transform:translateX(-50%) scaleX(0);transition:transform .9s cubic-bezier(.2,.9,.3,1),opacity 1.4s ease}
.lf-puff{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff 0 35%,rgba(235,235,245,.85) 60%,rgba(235,235,245,0));pointer-events:none;z-index:6}
.lf-dust{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:radial-gradient(circle at 45% 40%,rgba(255,255,255,.95) 0 30%,rgba(240,228,215,.8) 55%,rgba(240,228,215,0));pointer-events:none;z-index:4}
.lf-heart{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;z-index:6}
.lf-heart svg{width:100%;height:100%}
.lf-star{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;pointer-events:none;z-index:7}
.lf-star svg{width:100%;height:100%;display:block}
.lf-mark{position:absolute;font:800 26px/1 system-ui;color:#ff8a3d;-webkit-text-stroke:1px #fff;margin:-30px 0 0 -6px;pointer-events:none;z-index:7}
.lf-ghost{position:fixed;z-index:9999;width:64px;height:64px;margin:-32px 0 0 -32px;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(60,30,80,.3));will-change:transform}
.lf-ghost img,.lf-ghost svg{width:100%;height:100%;display:block}
.food{touch-action:none}.food.lf-out{opacity:.35}`;
  document.head.appendChild(css);

  const TEAR = '<svg viewBox="0 0 22 30"><defs><radialGradient id="lfTg" cx=".38" cy=".62" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#bfe6ff"/><stop offset="1" stop-color="#3f9ff0"/></radialGradient></defs><path d="M11 1 C11 1 2 14 2 20 a9 9 0 0 0 18 0 C20 14 11 1 11 1Z" fill="url(#lfTg)" stroke="#2f86d6" stroke-width="1.2"/></svg>';
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#ff5fa2" stroke="#fff" stroke-width="1.5"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="#ffd84a" stroke="#e59b12" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* ressorts */
  const spring = (v, k, d) => ({ v, t: v, s: 0, k, d });
  const tick = (p, dt) => { const a = -p.k * (p.v - p.t) - p.d * p.s; p.s += a * dt; p.v += p.s * dt; };

  const L = {
    kid: null, x: 0, tx: 0, mode: "idle", speed: CFG.walk, rate: CFG.stepWalk, hop: CFG.hopWalk, run: false,
    phase: 0, face: 1, next: now() + 1500, jumpY: 0, jumpV: 0, vx: 0, throwV: 0,
    sq: spring(1, 300, 13),      // écrasement (1 = normal)
    lean: spring(0, 95, 7.5),     // flexion du haut du corps (en hauteurs de corps)
    fc: spring(1, 520, 40),       // demi-tour (le signe décide du côté, voir flip)
    swing: spring(0, 38, 3.2),    // balancier quand on le tient
    stretch: spring(0, 120, 9),   // étirement quand on le tient
    wob: 0, wobT: 0, dizzyEnd: 0, chewEnd: 0, shakeEnd: 0,
    lift: null, look: 0, lookT: 0, dent: [0, 0, 0], dentS: 0,
    tearT: 0, tears: 0, cryEnd: 0, puffT: 0, heartT: 0, taps: [], last: now(), cls: "",
    pose: null, blinkT: now() + 2500, blinkEnd: 0, sitUntil: 0, hiKey: "",
  };

  /* ---------- poses dessinées ---------- */
  const POSES = ["blink", "hold", "dizzy", "hungry", "chew", "walk1", "walk2", "sit", "yawn", "tickle", "curious", "hello", "startled"];
  const GEST = { b: [3, 4, 5, 6, 7, 8, 9], p: [3, 4, 5, 6, 7, 8, 9] };
  const BLINK = [3, 4, 5, 6, 7, 8, 9];
  const NOPOSE = new Set(["b6-walk1", "b6-walk2"]);               /* couronne qui apparaît d'un pas à l'autre */
  const EMO = new Set(["sleep", "sad", "love", "fight", "eat", "angry", "scared", "cry", "urgent", "relief"]);
  const has = (k, s, n) => n === "blink" ? BLINK.includes(s) : GEST[k].includes(s) && !NOPOSE.has(k + s + "-" + n);
  function pose(n, ms) { L.pose = { n, until: now() + ms }; }
  /* image à afficher à la place de celle de l'appli (ou null) ; fast = fondu court */
  function poseOf(c, t) {
    const m = /^(.*evo-)([bp])(\d)(?:-([a-z]+))?\.webp$/.exec(c.href); if (!m) return null;
    const pre = m[1], k = m[2], s = +m[3], suf = m[4];
    if (s < 3 || (suf && !EMO.has(suf)) || c.ex === "sleep") return null;   /* déguisements et pyjama : pas de poses */
    const u = n => has(k, s, n) ? { href: `${pre}${k}${s}-${n}.webp`, n } : null;
    if (L.lift) return u("hold");
    if (t < L.dizzyEnd) return u("dizzy");
    if (feedDrag && feedDrag.near) return u("hungry");
    if (t < L.chewEnd) return u(Math.floor(t / 170) % 2 ? "chew" : "hungry");
    const P = L.pose; if (P && t < P.until) { const r = u(P.n); if (r) return r; }
    if (suf) return null;                                              /* émotion de l'appli : on la laisse */
    if (L.mode === "walk" && !c.frozen && !c.touch) return u(Math.floor(L.phase) % 2 ? "walk2" : "walk1");
    if (t < L.sitUntil && L.mode === "idle") return u("sit");
    if (t < L.blinkEnd) return u("blink");
    return null;
  }
  function preload(c) {
    const m = /^(.*evo-)([bp])(\d)\.webp$/.exec(c.href); if (!m || !GL.ok) return;
    const key = m[2] + m[3]; if (GL.pre === key) return; GL.pre = key;
    POSES.forEach(n => { if (has(m[2], +m[3], n)) texOf(`${m[1]}${key}-${n}.webp`); });
  }

  /* ---------- état de l'appli (pont en lecture seule) ---------- */
  function ctx() {
    try {
      const A = B(); if (!A) return null; const st = A.st();
      if (st.tab !== "monstre" || st.game) return null;
      const box = $("#petbox"), el = $("#petsvg"); if (!box || !el) return null;
      const k = A.kidOf(st.petKid); if (!k) return null;
      const lv = A.level(A.xpOf(k));
      const svg = el.querySelector("svg.mon"), img = svg && svg.querySelector("image");
      const href = img ? img.getAttribute("href") || "" : "";
      const m = /evo-[bp]\d(?:-([a-z]+))?(-sleep)?\.webp/.exec(href);
      let ex = m ? (m[2] ? "sleep" : m[1] || "happy") : "happy";
      if (!["sleep", "sad", "love", "fight", "eat", "angry", "scared", "cry", "urgent", "relief"].includes(ex)) ex = "happy";
      if (box.classList.contains("sleep")) ex = "sleep";
      const frozen = !$("#dlg").hidden || !!st.decoEdit || st.petMode === "bath";
      return { A, st, box, el, svg, img, href, k, lv, ex, frozen, touch: !!st.G || !!st.purring, purr: !!st.purring, mood: A.moodOf(k), feedMode: st.petMode === "feed" };
    } catch (e) { return null; }
  }

  /* ---------- géométrie ---------- */
  function geo(c) {
    const el = c.el, ow = el.offsetWidth, oh = el.offsetHeight;
    const vb = (c.svg && c.svg.getAttribute("viewBox") || "0 0 240 240").split(/[\s,]+/).map(Number);
    const sc = Math.min(ow / vb[2], oh / vb[3]), ox = el.offsetLeft + (ow - vb[2] * sc) / 2 - vb[0] * sc, oy = el.offsetTop + (oh - vb[3] * sc) / 2 - vb[1] * sc;
    const cx = el.offsetLeft + ow / 2, by = el.offsetTop + oh * .92;
    const map = (vx, vy) => { const px = ox + vx * sc, py = oy + vy * sc; return [cx + (px - cx) * flip() + L.x, py + L.jumpY]; };
    const eye = (c.svg && c.svg.dataset.eye || "120,120,90").split(",").map(Number);
    const im = c.img ? ["x", "y", "width", "height"].map(a => +c.img.getAttribute(a) || 0) : [0, 0, 240, 240];
    return { ow, oh, sc, ox, oy, cx, by, map, eye, im, floor: oy + 214 * sc, vis: Math.min(ow, oh) * .8 };
  }
  const room = (c, g) => Math.max(0, (c.box.clientWidth - g.vis) / 2 - 6) * CFG.roam;
  /* point écran → coordonnées de l'image (0..1), en tenant compte de la marche et du demi-tour */
  function toUV(c, g, clientX, clientY) {
    const r = c.box.getBoundingClientRect(); let x = clientX - r.left - L.x, y = clientY - r.top - L.jumpY;
    x = g.cx + (x - g.cx) / flip();
    const ix = g.ox + g.im[0] * g.sc, iy = g.oy + g.im[1] * g.sc, S = g.im[2] * g.sc;
    return [(x - ix) / S, (y - iy) / S];
  }
  function addFx(cls, x, y, html) {
    const f = $("#fx"); if (!f) return null;
    const e = document.createElement("span"); e.className = cls; e.style.left = x + "px"; e.style.top = y + "px";
    if (html) e.innerHTML = html; f.appendChild(e); return e;
  }

  /* =================== rendu WebGL déformable =================== */
  const GL = { ok: null, gl: null, prog: null, cv: null, stage: null, front: null, shadow: null, frontSrc: null, tex: new Map(), cur: null, prev: null, mixT: 1, n: 0 };
  const VS = `attribute vec2 aUV;varying vec2 vUV;
uniform vec4 uRect;uniform vec2 uCv;uniform vec4 uBox;
uniform float uSq,uLean,uBreath,uJig,uHang,uSwing,uStretch,uWx,uWy;uniform vec3 uDent;uniform vec2 uGrab;
void main(){vec2 p=aUV;float foot=uBox.w,top=uBox.y,cx=(uBox.x+uBox.z)*.5,H=max(foot-top,.25);
float h=clamp((foot-p.y)/H,0.,1.15);
float sx=1.+(1.-uSq)*(.55+.75*sin(3.1416*clamp(h,0.,1.)));
p.y=foot-(foot-p.y)*uSq;p.x=cx+(p.x-cx)*sx;
float bh=exp(-pow((h-.36)/.26,2.));p.x=cx+(p.x-cx)*(1.+uBreath*bh);p.y-=uBreath*.45*h*H;
p.x+=uLean*h*h*H;
float hh=smoothstep(.3,1.,h);p.x+=uWx*hh*H;p.y+=uWy*hh*H;
p.x+=uJig*h*H;
vec2 d=aUV-uDent.xy;float g=exp(-dot(d,d)/.03);p.y+=uDent.z*g*.035;p.x+=uDent.z*g*.06*sign(d.x)*min(abs(d.x)*8.,1.);
float b=max(0.,aUV.y-uGrab.y)/H;p.x+=uHang*uSwing*pow(b,1.35)*H;p.y+=uHang*uStretch*b*H;p.x=mix(p.x,cx+(p.x-cx)*(1.-uStretch*.35*b),uHang);
vec2 q=uRect.xy+p*uRect.zw;gl_Position=vec4(q.x/uCv.x*2.-1.,1.-q.y/uCv.y*2.,0.,1.);vUV=aUV;}`;
  const FS = `precision mediump float;varying vec2 vUV;uniform sampler2D uT0,uT1;uniform float uMix;uniform mat3 uHue;
void main(){vec4 a=texture2D(uT0,vUV),b=texture2D(uT1,vUV),c=mix(a,b,uMix);c.rgb=clamp(uHue*c.rgb,0.,1.)*step(.002,c.a);gl_FragColor=c;}`;

  function glInit() {
    if (GL.ok !== null) return GL.ok;
    GL.ok = false;
    try {
      const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
      if (!gl) return false;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
      gl.useProgram(pr);
      const N = CFG.mesh, uv = [], idx = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) uv.push(i / N, j / N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c2 = a + N + 1, d = c2 + 1; idx.push(a, b, c2, b, d, c2); }
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "aUV"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      GL.n = idx.length;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      GL.u = {}; for (const n of ["uRect", "uCv", "uBox", "uSq", "uLean", "uBreath", "uJig", "uHang", "uSwing", "uStretch", "uWx", "uWy", "uDent", "uGrab", "uT0", "uT1", "uMix", "uHue"]) GL.u[n] = gl.getUniformLocation(pr, n);
      gl.uniform1i(GL.u.uT0, 0); gl.uniform1i(GL.u.uT1, 1);
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); GL.ok = false; document.querySelectorAll(".lf-gl").forEach(b => b.classList.remove("lf-gl")); });
      GL.gl = gl; GL.prog = pr; GL.cv = cv; GL.ok = true;
    } catch (e) { GL.ok = false; }
    return GL.ok;
  }
  /* texture + boîte du personnage (pieds, tête) mesurées une fois par image */
  function texOf(href) {
    let t = GL.tex.get(href); if (t) return t;
    t = { ready: false, box: [.15, .08, .85, .93] }; GL.tex.set(href, t);
    const im = new Image(); im.decoding = "async";
    im.onload = () => {
      const gl = GL.gl; if (!gl) return;
      t.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      try {
        const s = 64, c2 = document.createElement("canvas"); c2.width = c2.height = s; const x = c2.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, s, s);
        const d = x.getImageData(0, 0, s, s).data; let l = s, r = 0, tp = s, b = 0;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (d[(j * s + i) * 4 + 3] > 40) { if (i < l) l = i; if (i > r) r = i; if (j < tp) tp = j; if (j > b) b = j; }
        if (r > l && b > tp) t.box = [l / s, tp / s, (r + 1) / s, (b + 1) / s];
      } catch (_) {}
      t.ready = true;
      if (GL.tex.size > 40) { for (const [k2, v] of GL.tex) { if (k2 !== href && v !== GL.cur && v !== GL.prev && v.tex) { gl.deleteTexture(v.tex); GL.tex.delete(k2); break; } } }
    };
    im.src = href; return t;
  }
  function hueMat(deg) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const r = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928,
      .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283,
      .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
    return new Float32Array([r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]);
  }
  /* calques : scène (toile), avant (effets devant le corps), ombre au sol */
  function layers(c) {
    const box = c.box;
    if (!GL.stage || !GL.stage.isConnected) {
      GL.stage = document.createElement("div"); GL.stage.className = "lf-stage"; GL.stage.appendChild(GL.cv);
      GL.front = document.createElement("div"); GL.front.className = "lf-front";
      GL.shadow = document.createElement("div"); GL.shadow.className = "lf-shadow";
      GL.frontSrc = null;
    }
    if (GL.stage.parentNode !== box || GL.stage.previousSibling !== c.el) { c.el.after(GL.stage); GL.stage.after(GL.front); box.insertBefore(GL.shadow, c.el); }
    if (GL.frontSrc !== c.svg) { GL.frontSrc = c.svg; const cl = c.svg.cloneNode(true); cl.removeAttribute("aria-label"); GL.front.replaceChildren(cl); }
    const cl = GL.front.firstChild; if (cl && cl.getAttribute("class") !== c.svg.getAttribute("class")) cl.setAttribute("class", c.svg.getAttribute("class"));
  }
  const NOGL = /\b(runoff|runin|wccab|egg|dance)\b/;
  function glUsable(c) { return !RM.matches && c.svg && c.img && c.svg.classList.contains("pic") && !NOGL.test(c.svg.getAttribute("class") || "") && /evo-/.test(c.href) && glInit(); }

  function glDraw(c, g, P) {
    const gl = GL.gl, cv = GL.cv;
    preload(c);
    const ps = poseOf(c, now());
    let t = texOf(ps ? ps.href : c.href);
    if (ps && !t.ready) t = texOf(c.href);                              /* pose pas encore chargée : image normale */
    if (t !== GL.cur) { if (t.ready) { GL.prev = GL.cur; GL.cur = t; GL.mixT = GL.prev ? 0 : 1; GL.mixD = ps && /blink|chew|hungry|walk/.test(ps.n) || /blink/.test(GL.lastPose || "") ? .06 : .14; GL.lastPose = ps ? ps.n : ""; } }
    if (!GL.cur) return false;
    GL.mixT = Math.min(1, GL.mixT + P.dt / (GL.mixD || .14));
    const dpr = Math.min(CFG.dpr, devicePixelRatio || 1), mL = g.ow * .45, mT = g.oh * .55, mB = g.oh * .15;
    const W = g.ow + 2 * mL, H = g.oh + mT + mB;
    const st = GL.stage.style;
    const pos = `${c.el.offsetLeft}px,${c.el.offsetTop}px,${g.ow}px,${g.oh}px`;
    if (GL.pos !== pos) {
      GL.pos = pos;
      for (const s2 of [st, GL.front.style]) { s2.left = c.el.offsetLeft + "px"; s2.top = c.el.offsetTop + "px"; s2.width = g.ow + "px"; s2.height = g.oh + "px"; }
      cv.style.left = -mL + "px"; cv.style.top = -mT + "px"; cv.style.width = W + "px"; cv.style.height = H + "px";
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const sx = (g.ox - c.el.offsetLeft) + g.im[0] * g.sc + mL, sy = (g.oy - c.el.offsetTop) + g.im[1] * g.sc + mT, S = g.im[2] * g.sc;
    const u = GL.u, bx = GL.cur.box;
    gl.uniform4f(u.uRect, sx * dpr, sy * dpr, S * dpr, S * dpr); gl.uniform2f(u.uCv, cv.width, cv.height);
    gl.uniform4f(u.uBox, bx[0], bx[1], bx[2], bx[3]);
    gl.uniform1f(u.uSq, P.sq); gl.uniform1f(u.uLean, P.lean); gl.uniform1f(u.uBreath, P.breath); gl.uniform1f(u.uJig, P.jig);
    gl.uniform1f(u.uHang, P.hang); gl.uniform1f(u.uSwing, P.swing); gl.uniform1f(u.uStretch, P.stretch);
    gl.uniform1f(u.uWx, P.wx); gl.uniform1f(u.uWy, P.wy); gl.uniform3f(u.uDent, P.dent[0], P.dent[1], P.dent[2]); gl.uniform2f(u.uGrab, P.grab[0], P.grab[1]);
    const hm = /hue-rotate\((-?[\d.]+)deg\)/.exec(c.img.getAttribute("style") || ""); const hd = hm ? +hm[1] : 0;
    if (GL.hue !== hd) { GL.hue = hd; GL.hueM = hueMat(hd); }
    gl.uniformMatrix3fv(u.uHue, false, GL.hueM);
    const p0 = GL.mixT < 1 && GL.prev && GL.prev.tex ? GL.prev : GL.cur;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p0.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, GL.cur.tex);
    gl.uniform1f(u.uMix, p0 === GL.cur ? 1 : GL.mixT);
    gl.drawElements(gl.TRIANGLES, GL.n, gl.UNSIGNED_SHORT, 0);
    return true;
  }

  /* =================== effets =================== */
  let puddle = null;
  function tear(c, g, side) {
    const [ex, ey, hw] = g.eye, d = side * hw * .2;
    const [x, y] = g.map(ex + d, ey + hw * .06), fl = g.map(ex + d, 214)[1];
    const e = addFx("lf-tear", x, y, TEAR); if (!e) return;
    const out = side * flip() * rnd(5, 9), fall = Math.max(20, fl - y);
    const a = e.animate([
      { transform: "translate(0,0) scale(.2)", opacity: 0 },
      { transform: "translate(0,2px) scale(1)", opacity: 1, offset: .12 },
      { transform: `translate(${out * .6}px,${Math.min(16, fall * .3)}px) scale(1)`, offset: .45, easing: "cubic-bezier(.55,0,1,.6)" },
      { transform: `translate(${out}px,${fall}px) scale(.85,1.15)`, opacity: 1, offset: .96 },
      { transform: `translate(${out}px,${fall}px) scale(1.4,.3)`, opacity: 0 }], { duration: rnd(1150, 1450), easing: "ease-in" });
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
  function dust(c, g, n, power) {
    const y = g.floor, x0 = g.cx + L.x;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, e = addFx("lf-dust", x0 + side * rnd(g.vis * .15, g.vis * .35), y - 4); if (!e) continue;
      e.animate([{ transform: "translate(0,0) scale(.3)", opacity: .9 }, { transform: `translate(${side * rnd(18, 34) * power}px,${-rnd(6, 16)}px) scale(${rnd(1, 1.6)})`, opacity: 0 }], { duration: rnd(500, 750), easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => e.remove();
    }
  }
  /* tournis : étoiles qui tournent autour de la tête, tête qui tourne en rond */
  let stars = [];
  function dizzy(c, ms = 2800) {
    const t = now(); if (t < L.dizzyEnd) { L.dizzyEnd = t + ms; return; }
    L.dizzyEnd = t + ms; L.wob = 1;
    stars.forEach(s => s.remove()); stars = [0, 1, 2].map(() => addFx("lf-star", 0, 0, STAR)).filter(Boolean);
    try { const A = B(); A.expr("scared"); A.busy(true); [0, .22, .44, .66].forEach((d, i) => A.tone(700 - i * 90, 420 - i * 60, .2, "sine", .05, d)); A.buzz([30, 40, 30]); } catch (_) {}
  }
  function dizzyEnd() {
    stars.forEach(s => s.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.3)" }], { duration: 300 }).onfinish = () => s.remove()); stars = [];
    L.shakeEnd = now() + 450; try { const A = B(); A.expr(null); A.busy(false); A.giggle(); } catch (_) {}
  }

  /* =================== actions =================== */
  function goTo(x, run) {
    L.sitUntil = 0; if (L.pose && /sit|yawn|curious|hello/.test(L.pose.n)) L.pose = null;
    L.tx = x; L.mode = "walk"; L.speed = run ? CFG.run : CFG.walk; L.rate = run ? CFG.stepRun : CFG.stepWalk; L.hop = run ? CFG.hopRun : CFG.hopWalk; L.run = !!run;
    if (Math.abs(x - L.x) > 2) L.face = Math.sign(x - L.x);
  }
  function hop(v = 330) { if (L.jumpY < 0 || L.lift) return; L.sq.s -= 3.4; setTimeout(() => { if (!L.lift) { L.jumpV = -v; L.sq.s += 4; } }, 120); }
  function spin() { L.spinUntil = now() + 300; L.fc.t = -L.face; hop(240); }
  function lookAround() { pose("curious", 1100); L.face = -L.face; setTimeout(() => { L.face = -L.face; }, rnd(800, 1300)); }
  function wiggle() { let n = 0; const w = () => { L.lean.s += (n % 2 ? -1 : 1) * 3.2; if (++n < 6) setTimeout(w, 90); }; w(); }

  function decide(c, g) {
    const t = now(); if (t < L.next || L.mode !== "idle") return;
    L.next = t + rnd(CFG.pause[0], CFG.pause[1]);
    const R = room(c, g), ex = c.ex, r = Math.random();
    if (ex === "sleep") { if (Math.abs(L.x) > 3) goTo(0); return; }
    if (c.feedMode || ["cry", "scared", "urgent", "eat", "relief", "fight"].includes(ex)) return;
    if (ex === "sad" || c.mood === "tired" || c.mood === "hungry") { if (r < .35) { goTo(rnd(-R, R) * .6); L.speed = CFG.walk * .55; L.rate = CFG.stepWalk * .7; } return; }
    if (ex === "angry") { if (r < .5) { hop(160); setTimeout(() => hop(160), 430); } return; }
    const late = new Date().getHours() >= 20 || c.mood === "tired";
    if (r < (late ? .16 : .05)) { pose("yawn", 1700); L.next = t + rnd(2600, 4000); return; }
    if (r > .93) { L.sitUntil = t + rnd(4500, 8000); L.next = L.sitUntil + 300; return; }
    if (r < .58) { let x = rnd(-R, R); if (Math.abs(x - L.x) < R * .35) x = -Math.sign(L.x || 1) * rnd(R * .3, R); goTo(x); }
    else if (r < .72) hop();
    else if (r < .86) lookAround();
    else spin();
  }

  /* =================== boucle =================== */
  let wasGl = false;
  function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(.05, (t - L.last) / 1000); L.last = t;
    if (RM.matches || document.hidden) return;
    const c = ctx();
    if (!c) { if (L.lift) dropLift(true); return; }
    /* plateau de repas : on le remonte au-dessus de la barre du bas, la bouche du mochi reste visible */
    if (c.feedMode && !L.feedSeen) { L.feedSeen = true; setTimeout(() => { const tr = $(".tray"), nav = $("nav"); if (!tr) return; const r = tr.getBoundingClientRect(), nb = nav ? nav.getBoundingClientRect().top : innerHeight; const dy = r.bottom - (nb - 10); if (dy > 0) scrollBy({ top: dy, behavior: "smooth" }); }, 60); }
    if (!c.feedMode) L.feedSeen = false;
    if (c.k.id !== L.kid) { L.kid = c.k.id; L.x = L.tx = 0; L.jumpY = 0; L.mode = "idle"; L.tears = 0; if (puddle) puddle.remove(); puddle = null; GL.cur = GL.prev = null; }
    const egg = c.lv < 2, g = geo(c), R = room(c, g);
    /* bonjour quand on arrive dans la chambre, clignement toutes les 2 à 6 s (parfois double) */
    const hk = c.k.id + ":" + (c.st.tab || ""); if (L.hiKey !== hk) { L.hiKey = hk; if (!egg) { pose("hello", 1500); L.next = Math.max(L.next, t + 1700); } }
    if (t > L.blinkT) { L.blinkEnd = t + 130; L.blinkT = t + (Math.random() < .2 ? 260 : rnd(2200, 5800)); }
    const still = c.frozen || c.touch || egg || !!L.lift || t < L.dizzyEnd;
    if (!L.lift) L.x = clamp(L.x, -R - 2, R + 2);
    if (!still) decide(c, g);
    let bob = 0, waddle = 0, jig = 0, wx = 0, wy = 0;
    const ex = c.ex;

    /* classes posées par l'appli sur le dessin : tape (saut), repas (mâche), refus (secoue la tête) */
    const cls = c.svg ? c.svg.getAttribute("class") || "" : "";
    if (cls !== L.cls) { const was = L.cls; L.cls = cls; const has = w => new RegExp("\\b" + w + "\\b").test(cls) && !new RegExp("\\b" + w + "\\b").test(was);
      if (has("jump")) { L.sq.s -= 4.5; setTimeout(() => { L.sq.s += 6; }, 90); }
      if (has("eat")) L.chewEnd = t + 1000;
      if (has("shake")) L.shakeEnd = t + 520; }

    /* marche */
    let vx = 0;
    if (L.mode === "walk" && !still) {
      const d = L.tx - L.x, dist = Math.abs(d);
      if (dist < 1.5) { L.mode = "idle"; L.phase = 0; L.sq.s -= 1.8; L.lean.s -= L.face * .9; if (!L.run && Math.random() < .3) setTimeout(lookAround, 400); }
      else {
        L.face = Math.sign(d);
        const v = L.speed * Math.min(1, .35 + dist / 40); vx = Math.sign(d) * Math.min(dist / dt, v);
        L.x += vx * dt;
        const before = Math.floor(L.phase); L.phase += dt * L.rate;
        if (Math.floor(L.phase) !== before) { L.sq.s -= L.run ? 1.6 : 1; if (L.run && CFG.stepSound) try { B().tone(260, 190, .045, "sine", .035); } catch (_) {} }
        const s = Math.sin(Math.PI * L.phase);
        bob = -Math.abs(s) * L.hop; waddle = s * (L.run ? .028 : .022);
      }
    } else if (L.mode === "walk" && still) { L.mode = "idle"; L.phase = 0; }

    /* lancer : il glisse puis rebondit contre les murs */
    if (!L.lift && L.throwV) {
      L.x += L.throwV * dt; if (L.jumpY >= 0) L.throwV *= Math.pow(.02, dt); else L.throwV *= Math.pow(.6, dt);
      if (L.x > R) { L.x = R; L.throwV = -Math.abs(L.throwV) * .45; L.sq.s -= 2; } if (L.x < -R) { L.x = -R; L.throwV = Math.abs(L.throwV) * .45; L.sq.s -= 2; }
      if (Math.abs(L.throwV) < 8) L.throwV = 0; vx = L.throwV;
    }
    L.vx += (vx - L.vx) * Math.min(1, dt * 8);

    /* humeurs */
    if (!c.frozen && !egg) {
      if (ex === "scared" && t >= L.dizzyEnd) jig += Math.sin(t / 16) * .008;
      if (ex === "urgent" && !c.touch && !L.lift) { const s = Math.sin(t / 110); waddle += s * .05; bob += -Math.abs(s) * 4; }
      if ((ex === "cry" || ex === "sad") && !L.lift) {
        const every = ex === "cry" ? 420 : 2600;
        if (t - L.tearT > every) { L.tearT = t; tear(c, g, ex === "cry" ? (L.tears % 2 ? 1 : -1) : (Math.random() < .5 ? -1 : 1)); }
        L.cryEnd = t;
      } else if (L.tears && t - L.cryEnd > 3500) dryPuddle();
      if (ex === "angry" && t - L.puffT > 750) { L.puffT = t; puff(c, g); }
      if ((ex === "love" || c.purr) && !L.lift && t - L.heartT > (c.purr ? 700 : 1700)) { L.heartT = t; heart(c, g); }
    }
    if (puddle && puddle.isConnected && L.tears) puddle.style.left = (g.cx + L.x) + "px";

    /* tenu par le doigt */
    let hang = 0, grab = [0, 0];
    if (L.lift) {
      const lf = L.lift, r = c.box.getBoundingClientRect(), fx = lf.px - r.left, fy = lf.py - r.top;
      const gx0 = g.ox + (g.im[0] + lf.uv[0] * g.im[2]) * g.sc, gy0 = g.oy + (g.im[1] + lf.uv[1] * g.im[2]) * g.sc;
      const tx = fx - (g.cx + (gx0 - g.cx) * flip()), ty = Math.min(0, fy - gy0);
      const ox = L.x, oy = L.jumpY;
      L.x += (tx - L.x) * Math.min(1, dt * 22); L.jumpY += (ty - L.jumpY) * Math.min(1, dt * 22);
      lf.vx = lf.vx * .7 + ((L.x - ox) / dt) * .3; lf.vy = lf.vy * .7 + ((L.jumpY - oy) / dt) * .3;
      L.swing.t = clamp(-lf.vx * .0011, -.55, .55); L.stretch.t = clamp(.06 + Math.max(0, -lf.vy) * .00012, 0, .16);
      L.jumpV = 0; hang = 1; grab = lf.uv;
      /* secoué en l'air → tournis */
      const sgn = Math.sign(lf.vx); if (Math.abs(lf.vx) > 380 && sgn && sgn !== lf.dir) { lf.dir = sgn; lf.flips.push(t); lf.flips = lf.flips.filter(x => t - x < 1300); if (lf.flips.length >= 5) { lf.flips = []; lf.dizzy = true; dizzy(c, 3000); } }
    } else { L.swing.t = 0; L.stretch.t = 0; }
    hang = L.lift ? 1 : Math.max(0, Math.abs(L.swing.v) > .01 || L.stretch.v > .01 ? .999 : 0);
    if (!L.lift) grab = L.lastGrab || [.5, .3]; else L.lastGrab = grab;

    /* saut et chute (gravité) */
    if (!L.lift && (L.jumpV || L.jumpY < 0)) {
      L.jumpV += CFG.gravity * dt; L.jumpY += L.jumpV * dt;
      if (L.jumpY >= 0) {
        const imp = L.jumpV; L.jumpY = 0;
        if (imp > 420) { if (imp > 700) pose("startled", 750); L.jumpV = -imp * .32; L.sq.s -= Math.min(9, imp / 110); dust(c, g, imp > 900 ? 6 : 3, Math.min(1.4, imp / 900)); try { B().tone(180, 90, .12, "sine", .09); B().buzz(imp > 900 ? 40 : 18); } catch (_) {}
          if (L.fall && L.fall.dz) { L.fall.dz = false; setTimeout(() => dizzy(c, 2600), 250); } }
        else { L.jumpV = 0; L.sq.s -= imp / 130; if (L.fall) { const f = L.fall; L.fall = null; if (!f.dz && t >= L.dizzyEnd) setTimeout(() => { try { B().expr(null); B().busy(false); } catch (_) {} }, 350); } }
      }
    }

    /* tournis */
    if (t < L.dizzyEnd) {
      const a = Math.min(1, (L.dizzyEnd - t) / 700) * .07, w = t / 1000 * 7.5;
      wx += Math.sin(w) * a; wy += Math.cos(w) * a * .35;
      const [ex2, ey2, hw] = g.eye;
      stars.forEach((s, i) => { const an = w * 1.1 + i * 2.094, [x, y] = g.map(ex2 + Math.cos(an) * hw * .62, ey2 - hw * .62 + Math.sin(an) * hw * .16); s.style.left = x + "px"; s.style.top = y + "px"; s.style.zIndex = Math.sin(an) > 0 ? 7 : 2; s.style.transform = `scale(${(.75 + .25 * Math.sin(an)).toFixed(2)})`; });
    } else if (stars.length) dizzyEnd();
    if (t < L.shakeEnd) wx += Math.sin(t / 34) * .05 * ((L.shakeEnd - t) / 520);
    if (t < L.chewEnd) L.sq.t = 1 + Math.sin(t / 55) * .035;

    /* caresse : le corps se creuse sous le doigt et fond */
    if (c.purr && L.fing) { const uv = toUV(c, g, L.fing[0], L.fing[1]); L.dent[0] += (uv[0] - L.dent[0]) * .3; L.dent[1] += (uv[1] - L.dent[1]) * .3; L.dentS += (1 - L.dentS) * Math.min(1, dt * 8); jig += Math.sin(t / 22) * .003; }
    else L.dentS += (0 - L.dentS) * Math.min(1, dt * 6);

    /* il regarde vers le doigt ou la nourriture */
    let look = 0;
    if (feedDrag) { const r = c.box.getBoundingClientRect(), dx = feedDrag.x - r.left - (g.cx + L.x); look = clamp(dx / (r.width * .5), -1, 1) * .09; if (Math.abs(dx) > 25) L.face = Math.sign(dx); }
    else if (t - L.lookT < 2200 && !c.touch) look = L.look * .05;

    /* ressorts */
    if (t >= L.chewEnd) L.sq.t = c.purr ? .93 : 1;
    if (L.lift) L.sq.t = 1;
    if (L.jumpY < -2 && !L.lift) L.sq.t = L.jumpV < 0 ? 1.06 : 1.02;
    const breathe = ex === "sleep" ? .022 * Math.sin(t / 1000 * 1.6) : .011 * Math.sin(t / 1000 * 2.4);
    const idle = .008 * Math.sin(t / 1000 * .7) + .005 * Math.sin(t / 1000 * 1.9 + 1);
    L.lean.t = (L.lift ? 0 : clamp(L.vx * .00042, -.12, .12)) + look + (L.mode === "idle" && !c.touch && ex !== "sleep" ? idle : 0);
    if (!(t < (L.spinUntil || 0))) L.fc.t = L.face;
    tick(L.sq, dt); tick(L.lean, dt); tick(L.fc, dt); tick(L.swing, dt); tick(L.stretch, dt);
    const sq = clamp(L.sq.v, .74, 1.22);

    /* rendu */
    const useGl = glUsable(c);
    let drew = false;
    if (useGl) { layers(c); drew = glDraw(c, g, { dt, sq, lean: L.lean.v + waddle, breath: breathe, jig, hang, swing: L.swing.v, stretch: L.stretch.v, wx, wy, dent: [L.dent[0], L.dent[1], L.dentS], grab }); }
    if (drew !== wasGl) { c.box.classList.toggle("lf-gl", drew); wasGl = drew; }
    const fxv = flip();
    if (drew) {
      const tr = `translate3d(${L.x.toFixed(2)}px,${(L.jumpY + bob).toFixed(2)}px,0) scale(${fxv.toFixed(3)},1)`;
      c.el.style.transform = tr; GL.stage.style.transform = tr; GL.front.style.transform = tr;
      const h = clamp(-L.jumpY / (g.oh * .9), 0, 1), sw = g.vis * .62 * (1 - h * .55);
      const sh = GL.shadow.style; sh.left = (g.cx - sw / 2) + "px"; sh.top = g.floor + "px"; sh.width = sw + "px";
      sh.transform = `translate3d(${L.x.toFixed(1)}px,0,0) scaleX(${(1 + (1 - sq) * 1.2).toFixed(3)})`; sh.opacity = (1 - h * .7).toFixed(2);
    } else {
      const sx = 2 - sq;
      c.el.style.transform = `translate3d(${L.x.toFixed(2)}px,${(L.jumpY + bob).toFixed(2)}px,0) rotate(${((L.lean.v + waddle + wx) * 40).toFixed(2)}deg) scale(${(fxv * sx).toFixed(3)},${sq.toFixed(3)})`;
    }
  }

  /* =================== toucher =================== */
  let down = null, holdT = 0;
  addEventListener("pointermove", e => {
    L.fing = [e.clientX, e.clientY];
    if (L.lift && e.pointerId === L.lift.id) { L.lift.px = e.clientX; L.lift.py = e.clientY; }
    if (down && !L.lift && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) clearTimeout(holdT);
    const c = !L.lift && $("#petbox"); if (c) { const r = c.getBoundingClientRect(); if (e.clientY > r.top && e.clientY < r.bottom) { L.look = clamp((e.clientX - (r.left + r.width / 2 + L.x)) / (r.width * .5), -1, 1); L.lookT = now(); } }
  }, { passive: true, capture: true });
  document.addEventListener("pointerdown", e => {
    L.fing = [e.clientX, e.clientY];
    const box = e.target.closest && e.target.closest("#petbox"); if (!box) { down = null; return; }
    down = { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, onMochi: !!e.target.closest("#petsvg .bod"), free: !e.target.closest("button,a,.deco,[data-mv],.wcbtn,.think,#think *,#night *") };
    clearTimeout(holdT);
    if (down.onMochi && !RM.matches) { const d0 = down; holdT = setTimeout(() => startLift(d0), CFG.holdMs); }
  }, true);
  function startLift(d) {
    if (down !== d || L.lift) return;
    const c = ctx(); if (!c || c.frozen || c.lv < 2 || c.purr || c.ex === "sleep" || !glUsable(c)) return;
    const g = geo(c), uv = toUV(c, g, d.x, d.y);
    L.lift = { id: d.id, px: d.x, py: d.y, uv: [clamp(uv[0], .2, .8), clamp(uv[1], .08, .7)], vx: 0, vy: 0, dir: 0, flips: [], dizzy: false, t: now() };
    L.mode = "idle"; L.throwV = 0; L.jumpV = 0; L.sq.s += 3;
    try { const A = B(); A.cancelPet(); A.busy(true); A.expr("scared"); A.tone(520, 880, .16, "sine", .07); A.buzz(15); setTimeout(() => { if (L.lift && now() >= L.dizzyEnd) A.expr("love"); }, 650); } catch (_) {}
    askMotion();
  }
  function dropLift(silent) {
    const lf = L.lift; if (!lf) return; L.lift = null;
    L.throwV = clamp(lf.vx, -1400, 1400); L.jumpV = clamp(lf.vy, -900, 600); L.mode = "idle"; L.next = now() + 2500;
    L.fall = { dz: !lf.dizzy && L.jumpY < -($("#petbox") ? $("#petbox").clientHeight * .42 : 160) && Math.random() < .6 };
    if (silent) { try { B().expr(null); B().busy(false); } catch (_) {} L.fall = null; return; }
    try { B().tone(600, 300, .14, "sine", .05); } catch (_) {}
    if (L.jumpY > -2 && Math.abs(L.jumpV) < 50) { L.fall = null; setTimeout(() => { if (now() >= L.dizzyEnd) try { B().expr(null); B().busy(false); } catch (_) {} }, 300); }
  }
  document.addEventListener("pointerup", e => {
    clearTimeout(holdT);
    if (L.lift && e.pointerId === L.lift.id) { dropLift(); down = null; return; }
    const d = down; down = null; if (!d || RM.matches) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || now() - d.t > 600) return;
    const c = ctx(); if (!c || c.frozen || c.lv < 2) return;
    if (d.onMochi) {
      const t = now(); L.taps = L.taps.filter(x => t - x < 1500); L.taps.push(t);
      L.sq.s -= 2.6;
      if (L.taps.length >= 3) {
        L.taps = []; pose("tickle", 1500); wiggle(); hop(280);
        try { B().giggle(); setTimeout(() => B().giggle(), 260); } catch (_) {}
        const g = geo(c); for (let i = 0; i < 5; i++) setTimeout(() => heart(c, g), i * 90);
      }
      return;
    }
    if (!d.free || c.ex === "sleep" || c.ex === "cry" || c.ex === "urgent" || t0Busy()) return;
    const g = geo(c), r = c.box.getBoundingClientRect(), R = room(c, g);
    const x = clamp(e.clientX - r.left - g.cx, -R, R);
    if (Math.abs(x - L.x) < 10) { hop(); return; }
    L.face = Math.sign(x - L.x); L.sq.s -= 2.2;
    const m = addFx("lf-mark", g.cx + L.x, g.map(g.eye[0], g.eye[1] - g.eye[2] * .55)[1], "!");
    if (m) m.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.2)", opacity: 1, offset: .3 }, { transform: "scale(1)", opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 700 }).onfinish = () => m.remove();
    setTimeout(() => goTo(x, true), 160);
    L.next = now() + rnd(3000, 6000);
  }, true);
  document.addEventListener("pointercancel", e => { clearTimeout(holdT); if (L.lift && e.pointerId === L.lift.id) dropLift(); down = null; }, true);
  const t0Busy = () => now() < L.dizzyEnd || !!L.fall;

  /* =================== secouer le téléphone =================== */
  let motionAsked = false, peaks = [];
  function askMotion() {
    if (motionAsked) return; motionAsked = true;
    try { if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function" && !localStorage.getItem("lfMotion")) DeviceMotionEvent.requestPermission().then(r => { localStorage.setItem("lfMotion", r); }).catch(() => {}); } catch (_) {}
  }
  addEventListener("devicemotion", e => {
    const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null; if (!a) return;
    const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0), t = now();
    if (m > 16) { if (!peaks.length || t - peaks[peaks.length - 1] > 120) peaks.push(t); peaks = peaks.filter(x => t - x < 1000);
      if (peaks.length >= 3) { peaks = []; const c = ctx(); if (c && !c.frozen && c.lv >= 2 && c.ex !== "sleep" && !L.lift) { L.sq.s -= 3; dizzy(c, 3000); } } }
  });

  /* =================== repas à la main =================== */
  let feedDrag = null;
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".food[data-food]"); if (!b || RM.matches) return;
    feedDrag = { b, id: b.dataset.food, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false, near: false };
  }, true);
  addEventListener("pointermove", e => {
    const f = feedDrag; if (!f || e.pointerId !== f.pid) return;
    f.x = e.clientX; f.y = e.clientY;
    if (!f.on && Math.hypot(f.x - f.x0, f.y - f.y0) > 10) {
      f.on = true; f.b.classList.add("lf-out");
      const g0 = f.b.querySelector("img,svg"); f.g = document.createElement("div"); f.g.className = "lf-ghost"; if (g0) f.g.appendChild(g0.cloneNode(true)); document.body.appendChild(f.g);
      try { B().tone(500, 700, .06, "sine", .05); } catch (_) {}
    }
    if (f.on) {
      const vx = f.lx == null ? 0 : f.x - f.lx; f.lx = f.x; f.rot = (f.rot || 0) * .8 + vx * .6;
      f.g.style.left = f.x + "px"; f.g.style.top = f.y + "px"; f.g.style.transform = `rotate(${clamp(f.rot, -25, 25).toFixed(1)}deg) scale(${f.near ? 1.25 : 1.1})`;
      const c = ctx(); if (!c) return; const m = mouthClient(c); if (!m) return;
      const dist = Math.hypot(f.x - m[0], f.y - m[1]), near = dist < m[2] * 1.5;
      if (near !== f.near) { f.near = near; try { B().expr(near ? "love" : null); if (near) { L.sq.s += 2.5; B().tone(700, 1000, .08, "sine", .05); } } catch (_) {} }
      if (!near && !L.lift) { const r = c.box.getBoundingClientRect(), g = geo(c), R = room(c, g), tx = clamp(f.x - r.left - g.cx, -R, R); if (f.y > r.top - 40 && Math.abs(tx - L.x) > 40 && L.mode === "idle") goTo(tx, false); }
    }
  }, { passive: true, capture: true });
  function endFeed(e) {
    const f = feedDrag; if (!f || (e && e.pointerId !== f.pid)) return; feedDrag = null;
    if (!f.on) return;
    const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener("click", swallow, true); setTimeout(() => document.removeEventListener("click", swallow, true), 400);
    f.b.classList.remove("lf-out");
    if (f.near && e && e.type === "pointerup") { f.g.remove(); try { B().feedAt(f.id, f.x, f.y); } catch (_) {} return; }
    try { if (f.near) B().expr(null); } catch (_) {}
    const r = f.b.getBoundingClientRect();
    f.g.animate([{ left: f.x + "px", top: f.y + "px", transform: "scale(1.1)" }, { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px", transform: "scale(.6)", opacity: .2 }], { duration: 380, easing: "cubic-bezier(.3,.7,.4,1)" }).onfinish = () => f.g.remove();
  }
  document.addEventListener("pointerup", endFeed, true); document.addEventListener("pointercancel", endFeed, true);
  function mouthClient(c) {
    const g = geo(c), [ex, ey, hw] = g.eye, [x, y] = g.map(ex, ey + hw * .42), r = c.box.getBoundingClientRect();
    return [x + r.left, y + r.top, Math.max(46, hw * g.sc)];
  }
  /* bouche en coordonnées de la chambre (utilisée par feed() de l'appli) */
  function mouth() { const c = ctx(); if (!c) return null; const g = geo(c), [ex, ey, hw] = g.eye; return g.map(ex, ey + hw * .42); }

  requestAnimationFrame(frame);
  window.LIFE = { CFG, state: L, goTo, hop, spin, lookAround, wiggle, dizzy: () => { const c = ctx(); if (c) dizzy(c); }, mouth, pose: () => GL.lastPose || "", gl: () => !!GL.ok && document.querySelector("#petbox.lf-gl") !== null };
})();
