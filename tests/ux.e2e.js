// Lois UX : jauge de prochaine forme (gradient d'objectif), fin en fête (pic-fin), grosses cibles pour Émilie (Fitts) : node tests/ux.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  await shut();
  // Rodrigo au milieu d'un palier
  await T(`const k=kidOf('rodrigo');k.xp=need(12)+3;k.evoSeen=9;petKid='rodrigo';tab='monstre';render()`); await p.waitForTimeout(900); await shut();
  const txt = await p.locator("#page .evom .evmt b").first().textContent().catch(() => "");
  ok(/^Encore \d+ ⭐ avant Grand !$/.test(txt || ""), "jauge : " + txt);
  ok(!(await T(`document.body.classList.contains('lil')`)), "Rodrigo : cibles normales");
  // progrès offert : 1re case (niveau de la forme actuelle) cochée, autant de cases que de niveaux à gagner
  const nt = await T(`[document.querySelectorAll('#page .evb s').length, document.querySelectorAll('#page .evb s.on').length, !!document.querySelector('#page .evb s.first.on'), $('#page .evmt span').textContent]`);
  ok(nt[0] === 5 && nt[1] === 4 && nt[2] && nt[3].includes("Niveau 4 sur 6"), "jauge en niveaux, 1er pas coché : " + nt.join(" · "));
  // Presque évolué : lueur
  await T(`const k=kidOf('rodrigo');k.xp=need(14)-12;render()`); await p.waitForTimeout(600); await shut();
  ok((await p.locator("#page .evom.near").count()) === 1, "à plus de 80 % : jauge qui brille");
  await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "ux-jauge.png") });
  // Fin de jeu : la jauge s'ajoute à l'écran de fin
  await shut(); const fin = await T(`finishScreen(kidOf('rodrigo'),'Bravo',8,'',5,null),[!!$('#sheet .game .evom'), $('#sheet').innerHTML.slice(0,60)]`);
  ok(fin[0], "écran de fin : jauge de prochaine forme" + (fin[0] ? "" : " · " + fin[1]));
  await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "ux-fin.png") });
  await shut();
  // Émilie : grosses cibles
  await T(`closeSheet();petKid='emilie';tab='monstre';render()`); await p.waitForTimeout(600); await shut();
  ok(await T(`document.body.classList.contains('lil')`), "Émilie : cibles agrandies (body.lil)");
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
