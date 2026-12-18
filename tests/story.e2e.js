// Parcours « Histoire du mochi » (grand) en vrais touchers : node tests/story.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const tap = async sel => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); const bb = await l.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(350); };
  // tente chaque bouton jusqu'à ce que l'un devienne « ok »
  const findOk = async sel => { const n = await p.locator(sel).count(); for (let i = 0; i < n; i++) { const l = p.locator(sel).nth(i); if (await l.isDisabled()) continue; await tap(`${sel} >> nth=${i}`); if (await l.evaluate(e => e.classList.contains("ok"))) return true; } return false; };
  const open = async kid => { await T(`petKid='${kid}';tab='calme';closeSheet();render()`); await p.waitForTimeout(400); await tap("[data-crise]"); await p.waitForTimeout(400); };

  // ---- Rodrigo : l'histoire ----
  const pts0 = await T(`num((kidOf('rodrigo')||{}).pts)`);
  await open("rodrigo");
  ok(await p.locator("#sheet .story").count() === 1, "l'histoire s'ouvre pour le grand");
  await tap("#sgo");                                   // 1 récit
  ok(await findOk("[data-em]"), "une émotion juste est acceptée");   // 2 émotions
  ok(await p.locator("#sheet .ice").count() === 1, "l'iceberg est expliqué");
  await tap("#snext");
  await tap("[data-moi] >> nth=0");                    // 3 et toi (pas de faux)
  ok(await p.locator("#sheet .cons").count() === 1, "la conséquence de sa réaction s'affiche");
  await tap("#snext");
  await tap("#sparent");                               // 4 parent
  await tap("[data-par='autre']");
  ok(await p.locator("#sheet .pq").count() === 1, "« je dirais autre chose » passe sans texte obligatoire");
  await tap("#snext");
  ok(await p.locator("#sheet .apres").count() === 1, "après : le mochi selon la réaction"); // 5
  await tap("#snext");
  ok(await p.locator("#sheet .otool").count() === 1, "l'outil est montré");             // 6
  ok(await findOk("[data-mc]"), "la mise en situation a une bonne réponse");
  await tap("#snext");
  await tap("#splan");                                 // 7 plan
  const st = await T(`JSON.stringify({h:kidOf('rodrigo').hist,o:kidOf('rodrigo').otl,c:kidOf('rodrigo').crisis,pl:(kidOf('rodrigo').plans||[]).length,pts:num(kidOf('rodrigo').pts)})`);
  const s = JSON.parse(st);
  ok(s.h && s.h.seen.length === 1 && s.h.log.length === 1, "l'histoire est notée comme vue");
  ok(s.o && Object.values(s.o)[0] === 1, "l'outil est compté");
  ok(s.c && s.c.ids && s.c.ids.length >= 1, "le créneau de crise est compté");
  ok(s.pl >= 1, "le plan Si… alors… est ajouté");
  ok(s.pts > pts0, "des bons points sont gagnés");

  // écran Calme du grand : ses outils de ninja
  await T(`closeSheet();petKid='rodrigo';tab='calme';render()`); await p.waitForTimeout(400);
  ok(/Essayé 1 fois/.test(await p.locator(".cpows").textContent()), "l'écran Calme montre l'outil essayé");
  ok(/histoire/i.test(await p.locator("[data-crise]").first().textContent()), "le bouton propose une histoire");
  ok(!/undefined/.test(await p.locator(".crhero").textContent()), "le nom de l'outil s'affiche (pas « undefined »)");

  // double toucher : jamais de choix fait tout seul
  const dbl = async sel => { const bb = await p.locator(sel).first().boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; await p.touchscreen.tap(x, y); await p.waitForTimeout(90); await p.touchscreen.tap(x, y); await p.waitForTimeout(500); };
  await T(`kidOf('rodrigo').plans=[]`);
  await open("rodrigo"); await tap("#sgo"); await findOk("[data-em]"); await tap("#snext"); await tap("[data-moi] >> nth=0"); await tap("#snext");
  await dbl("#sparent");
  ok(await p.locator("[data-par].sel").count() === 0, "double toucher sur « C’est Papa ou Maman » : aucun choix fait tout seul");
  await tap("[data-par='conseil']"); await tap("#snext"); await tap("#snext"); await findOk("[data-mc]");
  await dbl("#snext");
  ok(JSON.parse(await T(`JSON.stringify(kidOf('rodrigo').plans||[])`)).length === 0, "double toucher sur « Terminer » : pas de plan ajouté sans le demander");
  await T(`closeSheet()`);

  // état abîmé : pas de plantage
  await T(`kidOf('rodrigo').hist={seen:5,log:{}}`);
  await open("rodrigo");
  ok(await p.locator("#sheet .story").count() === 1, "historique abîmé : une histoire s’ouvre quand même");
  await T(`closeSheet();kidOf('rodrigo').hist={seen:[HIST.LIST[0].id],log:[]}`);

  // fermer en plein milieu : rien d'enregistré à moitié
  await T(`crisisSlots=()=>[1];kidOf('rodrigo').crisis={}`);
  await open("rodrigo"); await tap("#sgo"); await tap("#sheet [data-close]");
  ok(JSON.parse(await T(`JSON.stringify(kidOf('rodrigo').hist)`)).seen.length === 1, "fermer en plein milieu n'enregistre rien");
  ok(await T(`crisisPending(kidOf('rodrigo'))`) === true, "histoire coupée : le mochi attend toujours son histoire");
  await T(`tab='calme';render()`); await p.waitForTimeout(300);
  ok(await p.locator(".crtop").count() === 1, "histoire coupée : l'alerte « tout tracassé » est toujours là");

  // toutes vues : on recommence sans planter
  await T(`kidOf('rodrigo').hist.seen=HIST.LIST.map(x=>x.id)`);
  await open("rodrigo");
  ok(await p.locator("#sheet .story").count() === 1, "toutes vues : une histoire s'ouvre quand même");
  await T(`closeSheet()`);

  // ---- Émilie : l'ancien parcours ----
  await open("emilie");
  ok(await p.locator("#sheet .story").count() === 0 && /Oh non/.test(await p.locator("#sheet h3").first().textContent()), "la petite garde l'ancien parcours");
  await T(`closeSheet()`);

  ok(errs.length === 0, "zéro erreur de page " + errs.join(" | "));
  await b.close(); console.log(fail ? fail + " échec(s)" : "OK"); process.exit(fail ? 1 : 0);
})();
