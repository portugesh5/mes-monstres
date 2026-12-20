// Jeux de Rodrigo (games-rodrigo.js) : La Grande Fuite, Le Royaume des Nuages : node tests/jeux-rodrigo.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  const until = async (c, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await T(c)) return true; await p.waitForTimeout(150); } return false; };
  const fits = () => T(`(()=>{const s=$('#sheet');return s.scrollHeight<=s.clientHeight+2})()`);
  const IDS = `['fuite','plateau']`;
  await shut();
  ok(await T(`${IDS}.every(id=>(window.MMG||[]).some(x=>x.id===id&&!x.little))`), "2 jeux branchés pour Rodrigo");
  await T(`const k=kidOf('rodrigo');k.gate=0;petKid='rodrigo';render();playSheet()`); await p.waitForTimeout(400);
  ok(await T(`${IDS}.every(id=>!!$('#sheet [data-game="'+id+'"]'))`), "Rodrigo : les 2 tuiles apparaissent dans « On joue ? »");
  await shut();
  await T(`petKid='emilie';render();playSheet()`); await p.waitForTimeout(400);
  ok(await T(`!${IDS}.some(id=>!!$('#sheet [data-game="'+id+'"]'))`), "Émilie : aucune de ces tuiles");
  await shut(); await T(`petKid='rodrigo';render()`); await p.waitForTimeout(300); await shut();

  // 1. La Grande Fuite
  await T(`startGame(kidOf('rodrigo'),'fuite')`); await p.waitForTimeout(800);
  ok(await T(`!!$("#fcv")&&!!window.__mmgR`), "Fuite : le jeu démarre");
  ok(await fits(), "Fuite : tient sans défiler en 390×844");
  ok(await T(`$('#fcv').width===Math.round($('#fcv').clientWidth*2)`), "Fuite : canvas net (devicePixelRatio)");
  const d0 = await T(`__mmgR.t.st().dist`); await p.waitForTimeout(500);
  ok((await T(`__mmgR.t.st().dist`)) > d0, "Fuite : la course avance");
  await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(250);
  ok((await T(`__mmgR.t.st().lane`)) === -1, "Fuite : flèche gauche = couloir de gauche");
  await p.locator('#sheet [data-mk="r"]').tap(); await p.locator('#sheet [data-mk="r"]').tap(); await p.waitForTimeout(250);
  ok((await T(`__mmgR.t.st().lane`)) === 1, "Fuite : bouton ▶ = couloir de droite");
  const bx = await p.locator("#fcv").boundingBox();
  await p.mouse.move(bx.x + bx.width * .7, bx.y + bx.height * .6); await p.mouse.down(); await p.mouse.move(bx.x + bx.width * .3, bx.y + bx.height * .6, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(200);
  ok((await T(`__mmgR.t.st().lane`)) === 0, "Fuite : glisser vers la gauche = couloir du milieu");
  await p.keyboard.press("ArrowUp"); await p.waitForTimeout(120);
  ok((await T(`__mmgR.t.st().py`)) > .2, "Fuite : ▲ = saut");
  await p.waitForTimeout(700); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(100);
  ok((await T(`__mmgR.t.st().slideT`)) > 0, "Fuite : ▼ = glissade");
  await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "jeu-fuite.png") });
  await T(`__mmgR.t.hit()`); await p.waitForTimeout(100);
  ok((await T(`__mmgR.t.st().chase`)) === 1, "Fuite : un faux pas, le nuage d'orage se rapproche");
  await T(`__mmgR.t.hit()`);
  ok(await until(`!!$('#sheet [data-replay="fuite"]')`, 5000), "Fuite : 2e faux pas = écran de fin");
  ok(await T(`!window.__mmgR`), "Fuite : boucle arrêtée");
  await shut();

  // 2. Le Royaume des Nuages
  await T(`startGame(kidOf('rodrigo'),'plateau')`); await p.waitForTimeout(800);
  ok(await T(`!!$("#pcv")&&!!window.__mmgR`), "Nuages : le jeu démarre");
  ok(await fits(), "Nuages : tient sans défiler en 390×844");
  await until(`__mmgR.t.st().ground`, 2000);
  const x0 = await T(`__mmgR.t.st().px`);
  await p.keyboard.down("ArrowRight"); await p.waitForTimeout(500); await p.keyboard.up("ArrowRight");
  const x1 = await T(`__mmgR.t.st().px`);
  ok(x1 > x0 + 1, `Nuages : flèche droite = avance (${x0.toFixed(1)} → ${x1.toFixed(1)})`);
  const btn = p.locator('#sheet [data-mk="l"]'), lb = await btn.boundingBox();
  await p.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up();
  const x2 = await T(`__mmgR.t.st().px`);
  ok(x2 < x1 - .5, `Nuages : bouton ◀ maintenu = recule (${x1.toFixed(1)} → ${x2.toFixed(1)})`);
  await p.keyboard.down("Space"); await p.waitForTimeout(80);
  ok((await T(`__mmgR.t.st().ground`)) === false, "Nuages : Saut");
  await p.keyboard.up("Space"); await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "jeu-nuages.png") });
  for (let i = 0; i < 3; i++) { await T(`window.__mmgR&&__mmgR.t.warp()`); await until(`!window.__mmgR||__mmgR.t.st().li>${i}||__mmgR.t.st().over`, 4000); }
  ok(await until(`!!$('#sheet [data-replay="plateau"]')`, 5000), "Nuages : les 3 lanternes touchées = écran de fin");
  ok(await T(`/Victoire/.test($('#sheet').textContent)`), "Nuages : victoire");
  await shut();
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
