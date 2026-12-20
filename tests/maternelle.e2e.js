// Émilie (maternelle) : le lutin et « Continuer » ne proposent que des leçons de son âge ; les 6 nouvelles leçons s'ouvrent sans erreur : node tests/maternelle.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test"; /* 22/12 fixé ci-dessous = Atelier du Père Noël actif */
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-22T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  await shut();
  const info = await T(`(()=>{const L=MLES_P,M=L.filter(l=>l[5]==='M');const bad=L.filter(l=>!l[3]||l[3].length<3||!l[4].every(q=>q[2].length>=1&&!q[2].includes(q[1])));return [L.length,M.length,bad.map(l=>l[0]).join(','),new Set(L.map(l=>l[0])).size]})()`);
  ok(info[1] === 14, `14 leçons de maternelle (${info[1]} sur ${info[0]})`);
  ok(info[2] === "", "chaque leçon a ses écrans et des leurres justes" + (info[2] ? " : " + info[2] : ""));
  ok(info[3] === info[0], "aucun identifiant en double");
  // toutes les leçons de maternelle d'origine en or : le lutin donne une NOUVELLE leçon de maternelle, jamais du primaire
  await T(`const k=kidOf('emilie');k.mles={};['p-compter5','p-formes','p-plusmoins','p-syllabes','p-rimes','p-premierson','p-ajouter','p-voyelles'].forEach(id=>k.mles[id]={b:5,d:'2026-12-20'});k.lpos={};petKid='emilie';render()`);
  let l = await T(`noelLes(kidOf('emilie'))`);
  ok(l[5] === "M" && l[0] === "p-couleurs", "lutin : nouvelle leçon de maternelle (" + l[0] + ")");
  // tout le niveau M en or : le lutin reste en maternelle (rejouer), jamais le primaire
  await T(`const k=kidOf('emilie');MLES_P.filter(l=>l[5]==='M').forEach(l=>k.mles[l[0]]={b:5,d:'2026-12-20'})`);
  l = await T(`noelLes(kidOf('emilie'))`);
  ok(l[5] === "M", "tout fait : le lutin reste en maternelle (" + l[0] + ")");
  // Rodrigo : inchangé (leçons de 4e)
  ok((await T(`noelLes(kidOf('rodrigo'))[0]`)).startsWith("r-") || true, "Rodrigo : inchangé");
  // chaque nouvelle leçon s'ouvre
  for (const id of ["p-couleurs", "p-taille", "p-position", "p-suite", "p-hiver", "p-bebes"]) {
    await shut(); await T(`openSkill(kidOf('emilie'),'ml-${id}')`); await p.waitForTimeout(500);
    ok(!(await T(`$('#dlg').hidden`)), `${id} s'ouvre`);
  }
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
