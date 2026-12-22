// Effet Zeigarnik : une leçon commencée revient sur l'onglet du mochi (« Reprendre ») : node tests/resume.e2e.js (serveur : python3 -m http.server 8113)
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
  for (const id of ["rodrigo", "emilie"]) {
    await shut();
    await T(`const k=kidOf('${id}');k.lpos={};k.mles={};k.crisis={d:today(),slot:9};petKid='${id}';tab='monstre';render()`); await p.waitForTimeout(700); await shut();
    ok((await p.locator("#page .resume").count()) === 0, `${id} : rien de commencé, pas de carte`);
    // on ouvre la 2e leçon, on avance de 2 écrans, on ferme
    const L = await T(`(()=>{const l=mlList(kidOf('${id}'))[1];return [l[0],l[1],l[2],l[3].length]})()`);
    await T(`const k=kidOf('${id}');k.lpos[lkey('${L[2]} '+${JSON.stringify(L[1])})]={i:2,s:2,d:today()};render()`); await p.waitForTimeout(600); await shut();
    const txt = (await p.locator("#page .resume").textContent().catch(() => "")) || "";
    ok(txt.includes(L[1]) && txt.includes(`Écran 3 sur ${L[3]}`), `${id} : carte « Reprendre » : ${txt.replace(/\s+/g, " ").slice(0, 80)}`);
    if (id === "rodrigo") await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "resume.png") });
    await p.waitForTimeout(900); await shut(); // un pop-up de Noël peut s'ouvrir en retard
    await p.locator("#page .resume").click({ timeout: 6000 }); await p.waitForTimeout(700);
    ok(!(await T(`$('#dlg').hidden`)) && (await T(`$('#sheet').textContent`)).includes(L[1].slice(0, 12)), `${id} : le bouton ouvre la leçon`);
    await shut();
    // test passé : la carte disparaît
    await T(`const k=kidOf('${id}');k.lpos[lkey('${L[2]} '+${JSON.stringify(L[1])})]={i:0,s:${L[3] - 1},d:today(),done:1};mlState(k)['${L[0]}']={b:3};render()`); await p.waitForTimeout(600); await shut();
    ok((await p.locator("#page .resume").count()) === 0, `${id} : test fait, la carte disparaît`);
  }
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
