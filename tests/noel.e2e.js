// Fenêtre du lutin : elle ne compte comme vue que si l'enfant l'a vraiment eue sous les yeux : node tests/noel.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  // fermer les annonces du démarrage (évolution, niveaux) avant de tester
  for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(500); }
  await T(`S.kids.forEach(k=>k.lutGift='x')`); // le paquet des lutins (24/12) passe avant : ici il est déjà ouvert
  const home = async () => { await T(`closeSheet();kidOf('grand').evoSeen=stageOf(level(xpOf(kidOf('grand'))));kidOf('grand').noel={box:{}};petKid='grand';tab='monstre';render()`); await p.waitForTimeout(1900); console.log("  fenêtre :", (await T(`$('#dlg').hidden?'aucune':$('#sheet').textContent.slice(0,50)`))); };
  if (!(await T(`noelOn()`))) { console.log("hors période de Noël : test sauté"); await b.close(); return; }
  // 1. une autre fenêtre recouvre le lutin : il reviendra
  await home();
  ok(await p.locator("#sheet .nlpop").count() === 1, "le lutin s'ouvre à l'arrivée");
  await T(`openSheet('<div class=game><h3>Niveau !</h3><button class=btn data-close=1>OK</button></div>')`);
  await p.locator("#sheet [data-close]").tap(); await p.waitForTimeout(300);
  ok(await T(`noelOf(kidOf('grand')).seen`) !== await T(`today2()`), "recouvert avant d'être lu : pas marqué vu");
  await T(`render()`); await p.waitForTimeout(1900);
  ok(await p.locator("#sheet .nlpop").count() === 1, "le lutin revient au retour dans la maison");
  // 2. l'enfant ferme lui-même : vu pour aujourd'hui
  await p.locator("#sheet .nlpop [data-close]").first().tap(); await p.waitForTimeout(300);
  ok(await T(`noelOf(kidOf('grand')).seen`) === await T(`today2()`), "fermé par l'enfant : vu pour aujourd'hui");
  await T(`render()`); await p.waitForTimeout(1900);
  ok(await p.locator("#sheet .nlpop").count() === 0, "il ne revient plus après avoir été lu");
  ok(/Mission : 0/.test(await p.locator(".nlbtn").first().textContent()), "la mission est toujours à faire");
  // 3. toucher le fond pour fermer compte aussi
  await home();
  await p.touchscreen.tap(195, 12); await p.waitForTimeout(400);
  ok(await T(`$('#dlg').hidden`), "toucher le fond ferme le lutin");
  ok(await T(`noelOf(kidOf('grand')).seen`) === await T(`today2()`), "fermé par le fond : vu pour aujourd'hui");
  ok(errs.length === 0, "zéro erreur de page " + errs.join(" | "));
  console.log(fail ? fail + " échec(s)" : "OK"); await b.close(); process.exit(fail ? 1 : 0);
})();
