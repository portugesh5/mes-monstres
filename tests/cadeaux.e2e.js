// Cadeaux des lutins : le paquet, Mochi Turbo (le grand), Le Traîneau aux étoiles (la petite).
// node tests/cadeaux.e2e.js [paquet|turbo|etoiles] (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright"); let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
const URL = process.env.URL || "http://localhost:8113/?test", only = process.argv[2];
(async () => {
  const b = await chromium.launch(), errs = [];
  const mk = async day => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(u => !/localhost/.test(u.host), r => r.abort()); await p.clock.setFixedTime(new Date(day + "T10:40:00")); await p.goto(URL); await p.waitForTimeout(2200);
    const T = c => p.evaluate(c => window.__T(c), c), w = ms => p.waitForTimeout(ms), shut = async () => { for (let i = 0; i < 6; i++) { await T("closeSheet()"); await w(120); } }; await T("S.kids.forEach(k=>k.gate=0)"); await shut(); return { p, T, w, shut, st: () => p.evaluate(() => window.__mmgN && window.__mmgN.t.st()) }; };
  const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 120)); } return false; };

  if (!only || only === "paquet") {
    let { p, T, w, shut } = await mk("2026-12-23"); await T("petKid='petite';tab='monstre';render()"); await w(300); ok(!(await p.locator("[data-lutins=open]").count()), "le 23 : aucun paquet"); await shut(); await T("playSheet()"); ok(!(await p.locator("[data-game=etoiles]").count()), "le 23 : jeu invisible"); await p.context().close();
    ({ p, T, w, shut } = await mk("2026-12-24"));
    await T("tab='parents';render()"); await w(200); ok(await p.locator("#lutparents [data-lutins=test]").count() === 2, "Parents : essayer les 2 jeux"); await p.evaluate(() => document.querySelector('#lutparents [data-lutins=test]').click()); await w(400); ok(await p.locator(".ngx").count() === 1 && !(await T("S.kids.some(k=>k.lutGift)")), "l'essai du parent n'ouvre pas le paquet"); await shut(); ok(!(await p.locator(".ngx").count()), "fermer retire le plein écran");
    await T("petKid='petite';tab='monstre';render()"); await w(300); ok(await p.locator("[data-lutins=open]").count() === 1, "le 24 : bouton « Un cadeau des lutins »");
    ok(await until(() => p.locator(".ngx .pk").count(), 6000), "le paquet s'ouvre tout seul en arrivant dans la chambre");
    for (let i = 0; i < 3; i++) { await p.locator(".pk").tap({ force: true }); await w(200); } ok(await until(() => p.locator(".go").count(), 4000), "3 touches : le jeu sort du paquet"); ok(await T("!!kidOf('petite').lutGift"), "paquet ouvert, enregistré");
    await p.locator(".go").tap({ force: true }); await w(500); ok(await p.evaluate(() => __mmgN && __mmgN.id) === "etoiles", "« Jouer ! » lance Le Traîneau aux étoiles"); await p.locator(".xq").tap(); await w(300); ok(!(await p.locator(".ngx").count()) && await T("$('#dlg').hidden"), "✕ quitte le jeu");
    ok(!(await p.locator("[data-lutins=open]").count()) || await T("render(),!document.querySelector('[data-lutins=open]')"), "le bouton disparaît une fois ouvert");
    await T("playSheet()"); ok(await p.locator("[data-game=etoiles]").count() === 1 && !(await p.locator("[data-game=turbo]").count()), "le jeu reste dans « On joue ? », pas celui du grand"); await shut();
    await T("petKid='grand';playSheet()"); ok(/Cadeau des lutins/.test(await p.locator("[data-game=turbo]").textContent()), "grand : tuile « Cadeau des lutins » tant que c'est fermé"); await shut();
    ok(await T("kidOf('grand').noel={d:'2026-12-24',l:0,g:9,gf:0,box:{}},!noelBlock(kidOf('grand'),'turbo')&&noelBlock(kidOf('grand'),'fuite')"), "le 24 : les nouveaux jeux ne comptent pas dans les parties du jour"); await shut(); await p.clock.setFixedTime(new Date("2026-12-26T10:40:00")); ok(await T("kidOf('grand').noel={d:'2026-12-26',l:0,g:9,gf:0,box:{}},noelBlock(kidOf('grand'),'turbo')"), "le 26 : la mission du lutin s'applique de nouveau"); await p.context().close();
  }
  if (!only || only === "turbo") {
    const { p, T, w, shut, st } = await mk("2026-12-24"); await T("kidOf('grand').lutGift='x';startGame(kidOf('grand'),'turbo')"); await w(500);
    ok(await p.locator(".zones button:not([disabled])").count() === 1, "au départ : seul le monde 1 est ouvert"); await p.locator("[data-z='0']").tap(); await w(400);
    const box = await p.locator("[data-d=r]").boundingBox(), cdp = await p.context().newCDPSession(p), touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
    const R = { x: box.x + 30, y: box.y + 30, id: 1 }, jb = await p.locator(".bj").boundingBox(), J = { x: jb.x + 50, y: jb.y + 50, id: 2 };
    await touch("touchStart", [R]); await w(700); const a = await st(); ok(a.x > 5 && a.gs > 5, "▶ au doigt : il court"); await touch("touchStart", [R, J]); await w(120); const j = await st(); ok(!j.g && j.vx > 4, "SAUT en courant, deux doigts à la fois"); await touch("touchEnd", []); await w(300);
    /* turbo : charger puis lâcher */
    await p.evaluate(() => { __mmgN.t.warp(60); __mmgN.t.press("t", true); }); await w(700); ok((await st()).ch > .5, "Turbo maintenu : il charge"); await p.evaluate(() => __mmgN.t.press("t", false)); await w(80); ok((await st()).gs > 17, "Turbo lâché : il fonce");
    ok(await until(async () => (await st()).lp, 5000), "le looping se fait"); 
    /* coup : les étoiles s'éparpillent, puis les cœurs */
    const h = await p.evaluate(() => { const t = __mmgN.t, A = t.A(), f = A.foes.find(o => o.k === "m" && !o.dead); t.warp(f.x - 1); return t.st().hearts; }); ok(h === 3, "3 cœurs");
    await p.evaluate(() => __mmgN.t.fix({ hearts: 1 })); await p.evaluate(() => { const t = __mmgN.t, A = t.A(); let g = 0; while (!isNaN(A.H(g))) g += .25; t.warp(g + 2); }); ok(await until(async () => (await st()).mode === "dead", 5000) && await until(() => p.locator("#nrt").count(), 3000), "plus de cœurs : écran Réessayer"); await p.locator("#nrt").tap(); await w(200); ok((await st()).mode === "play" && (await st()).hearts === 3, "Réessayer : 3 cœurs, on repart");
    await p.evaluate(() => { __mmgN.t.warp(__mmgN.t.st().end - 6); __mmgN.t.press("r", true); }); ok(await until(() => p.locator("#nnx").count(), 6000), "arrivée : monde réussi"); ok(await T("glv(kidOf('grand'),'turboU',1)===2&&glv(kidOf('grand'),'turboT0',0)>0"), "monde 2 ouvert, temps gardé");
    await p.locator("#nen").tap(); await w(400); ok(!(await p.locator(".ngx").count()) && /Victoire/.test(await T("$('#sheet').textContent")), "Terminer : écran de victoire de l'appli"); await shut();
    /* bouton précédent : une fois = avertissement, deux = quitter */
    await T("startGame(kidOf('grand'),'turbo')"); await w(300); await p.locator("[data-z='1']").tap(); await w(1300); await p.evaluate(() => history.back()); await w(500); ok(await p.locator(".ngx").count() === 1, "précédent : la partie continue, avertissement"); await p.evaluate(() => history.back()); await w(500); ok(!(await p.locator(".ngx").count()), "deux fois : on quitte");
    /* les 4 mondes se finissent, joués par un robot en temps simulé */
    await T("LUTINS.test(kidOf('grand'))"); await w(300);
    for (let li = 0; li < 4; li++) { const r = await p.evaluate(li => { __mmgN.t.play(li); const t = __mmgN.t, A = t.A(); let jt = 0, loops = 0, wl = 0; t.press("r", true); for (let i = 0; i < 120 * 200; i++) { const s = t.st(); if (s.mode !== "play") return { m: s.mode, t: s.time, loops, hp: s.hp }; if (s.hearts < 2) t.fix({ hearts: 3 }); const v = Math.abs(s.gs) || 1; if (s.lp && !wl) loops++; wl = s.lp; let jump = false, roll = false; const near = o => !o.g && !o.dead && o.x > s.x && o.x - s.x < Math.max(3, v * .22) && Math.abs(o.y - s.y) < 3;
      if (s.g && !s.lp && !s.boss) { for (let d = .5; d < Math.max(1.6, v * .16); d += .25) if (isNaN(A.H(s.x + d))) jump = true; if (A.spikes.some(near) || A.foes.some(o => o.k !== "s" && near(o))) jump = true; roll = A.blocks.some(o => !o.g && o.x > s.x && o.x - s.x < 4 && Math.abs(o.y - s.y) < 2); }
      if (s.boss) { const dx = s.bx - s.x; t.press("r", dx > .5); t.press("l", dx < -.5); if (s.g && Math.abs(dx) < 3 && s.by > s.y - 4.6) jump = true; }
      if (jump && jt <= 0) { t.press("j", true); jt = .45; } if (jt > 0) { jt -= 1 / 120; if (jt <= 0) t.press("j", false); } t.press("t", roll && s.ch < .9); t.step(1 / 120); } return { m: "trop long", x: t.st().x }; }, li);
      ok(r.m === "clear" && r.loops > 1 && (li < 3 || r.hp <= 0), `monde ${li + 1} finissable (${Math.round(r.t || 0)} s, ${r.loops} loopings${li === 3 ? ", boss vaincu" : ""}) ${r.m === "clear" ? "" : JSON.stringify(r)}`); await p.evaluate(() => { for (const a of "lrjt") __mmgN.t.press(a, false); }); }
    ok(await T("glv(kidOf('grand'),'turboU',1)===2"), "l'essai du parent n'enregistre rien"); await shut(); await p.context().close();
  }
  if (!only || only === "etoiles") {
    const { p, T, w, st } = await mk("2026-12-24"); await T("kidOf('petite').lutGift='x';startGame(kidOf('petite'),'etoiles')"); await w(600); const s0 = await st(); await p.touchscreen.tap(300, 250); await w(900); const s1 = await st(); ok(s1.sx > s0.sx + 60, "le traîneau suit le doigt"); 
    ok(await until(async () => (await st()).obj.some(o => !o.d && o.x > 60 && o.x < 330), 12000), "un sapin endormi arrive"); const n = await st(), o = n.obj.find(o => !o.d && o.x > 60 && o.x < 330); if (o) { await p.touchscreen.tap(o.x, o.y - 50); await w(200); const m = await st(); ok(m.lum + m.cad > n.lum + n.cad, "toucher l'objet marche aussi"); }
    await p.touchscreen.tap(150, 640); ok(await until(async () => (await st()).wi === 1, 50000), "monde 1 fini sans rien faire de difficile, monde 2"); 
    await p.evaluate(() => __mmgN.t.sky()); await w(300); for (let i = 0; i < 10; i++) { await p.touchscreen.tap(60 + i * 28, 200 + (i % 3) * 70); await w(260); } ok(await until(async () => /Victoire/.test(await T("$('#sheet').textContent")), 9000), "10 feux d'artifice : fin et victoire"); ok(!(await p.locator(".ngx").count()), "plein écran retiré"); await p.context().close();
  }
  ok(!errs.length, "aucune erreur de page " + errs.join(" | ")); await b.close(); process.exit(fail ? 1 : 0);
})();
