// Le mochi vit dans sa chambre (life.js) : il marche, court vers le doigt, pleure, se fige pendant une fenêtre, sans saccade : node tests/life.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  /* heure fixée en journée : la nuit (20 h à 10 h) le mochi dort et ne fait ni poses ni larmes */
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c), close = async () => { for (let i = 0; i < 10 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  await close();
  for (const id of ["rodrigo", "emilie"]) {
    await T(`const k=kidOf('${id}');k.xp=need(40)+5;k.evoSeen=9;const q=petOf(k);q.h=q.c=q.j=q.e=90;q.poops=[];petExpr=null;petKid='${id}';tab='monstre';render()`);
    await p.waitForTimeout(2000); await close(); await p.waitForTimeout(400);
    const x0 = await T(`LIFE.state.x`);
    await T(`LIFE.goTo(LIFE.state.x>0?-40:40)`); await p.waitForTimeout(1500);
    const x1 = await T(`LIFE.state.x`);
    ok(Math.abs(x1 - x0) > 30, `${id} : il marche (${x0.toFixed(0)} → ${x1.toFixed(0)} px)`);
    const box = await p.locator("#petbox").boundingBox();
    await p.touchscreen.tap(box.x + box.width * .95, box.y + box.height * .92); await p.waitForTimeout(1600);
    const x2 = await T(`LIFE.state.x`), R = await T(`(()=>{const el=$('#petsvg');return ($('#petbox').clientWidth-Math.min(el.offsetWidth,el.offsetHeight)*.8)/2})()`);
    ok(x2 > 10 && x2 <= R, `${id} : il court vers le doigt et reste dans la chambre (${x2.toFixed(0)} px, max ${R.toFixed(0)})`);
    await T(`petExpr='cry';renderPetLight()`); await p.waitForTimeout(1200);
    ok((await p.locator("#fx .lf-tear").count()) > 0, `${id} : il pleure de vraies larmes`);
    await p.waitForTimeout(1500);
    ok((await p.locator("#fx .lf-puddle").count()) === 1, `${id} : une flaque se forme`);
    await T(`petExpr=null;renderPetLight()`);
    await T(`openSheet('<div class=game><h3>Test</h3><button class=btn data-close=1>OK</button></div>')`);
    const f0 = await T(`LIFE.state.x`); await T(`LIFE.goTo(-LIFE.state.x)`); await p.waitForTimeout(700);
    ok(f0 === (await T(`LIFE.state.x`)), `${id} : il ne bouge pas quand une fenêtre est ouverte`);
    await close();
  }
  const fr = await p.evaluate(() => new Promise(res => { let n = 0, long = 0, l = performance.now(); const f = t => { const d = t - l; l = t; n++; if (d > 40) long++; if (n < 240) requestAnimationFrame(f); else res({ n, long }); }; requestAnimationFrame(f); }));
  ok(fr.long <= 2, `fluide : ${fr.long} image(s) lente(s) sur ${fr.n}`);
  // réduire les animations : rien ne bouge
  const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" })).newPage();
  await p2.goto(URL); await p2.waitForTimeout(2500);
  ok((await p2.evaluate(() => document.querySelector("#petsvg") ? document.querySelector("#petsvg").style.transform : "")) === "", "réduire les animations : le mochi reste immobile");
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
