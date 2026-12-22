// Zoom de la chambre : boutons + et −, choix gardé, dézoom automatique la nuit quand il dort : node tests/zoom.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
const SHOT = process.env.SHOT || "/tmp";
(async () => {
  const b = await chromium.launch();
  const run = async (when, fn) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.clock.setFixedTime(new Date(when));
    await p.goto(URL); await p.waitForTimeout(2500);
    const T = c => p.evaluate(c => window.__T(c), c);
    const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
    await shut();
    await T(`const k=kidOf('rodrigo');k.crisis={d:today(),slot:9};petKid='rodrigo';tab='monstre';render()`); await p.waitForTimeout(900); await shut(); await p.waitForTimeout(1200); await shut();
    await fn(p, T, shut);
    ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
    await ctx.close();
  };
  const st = T => T(`(()=>{const b=$('#petbox'),r=b.getBoundingClientRect(),m=$('#petsvg').getBoundingClientRect();return {z:b.dataset.z,h:Math.round(r.height),mh:Math.round(m.height),sl:b.classList.contains('sleep')}})()`);
  await run("2026-12-19T10:40:00", async (p, T, shut) => {
    const a = await st(T); ok(a.z === "0" && !a.sl, "jour : zoom normal (" + a.h + " px, mochi " + a.mh + ")");
    await shut(); await p.locator("#petbox .zb[data-zoom='-1']").click(); await p.waitForTimeout(800);
    const o = await st(T); ok(o.z === "-1" && o.h > a.h + 60 && o.mh < a.mh, "− : toute la pièce, mochi plus petit (" + o.h + " px, mochi " + o.mh + ")");
    await shut(); await p.screenshot({ path: path.join(SHOT, "zoom-out.png") });
    ok(await p.locator("#petbox .zb[data-zoom='-1']").isDisabled(), "− grisé au plus loin");
    await shut(); await p.locator("#petbox .zb[data-zoom='1']").click(); await p.waitForTimeout(300); await shut(); await p.locator("#petbox .zb[data-zoom='1']").click(); await p.waitForTimeout(800);
    const i = await st(T); ok(i.z === "1" && i.mh > a.mh, "+ + : proche, mochi plus grand (mochi " + i.mh + ")");
    await shut(); await p.screenshot({ path: path.join(SHOT, "zoom-in.png") });
    await T(`render()`); await p.waitForTimeout(500);
    ok((await st(T)).z === "1", "choix gardé après un nouveau rendu");
    ok(await T(`localStorage.getItem('mmZoom')`) === "1", "choix mémorisé sur l'appareil");
    await T(`localStorage.removeItem('mmZoom')`);
  });
  await run("2026-12-19T21:30:00", async (p, T, shut) => {
    const n = await st(T); ok(n.sl && n.z === "-1", "nuit, il dort : la pièce se dézoome toute seule");
    await shut(); await p.screenshot({ path: path.join(SHOT, "zoom-nuit.png") });
    await shut(); await p.locator("#petbox .zb[data-zoom='1']").click(); await p.waitForTimeout(600);
    ok((await st(T)).z === "0", "la nuit, on peut quand même zoomer");
    ok(await T(`localStorage.getItem('mmZoom')`) === null, "le zoom de nuit ne change pas le réglage du jour");
  });
  await b.close(); process.exit(fail ? 1 : 0);
})();
