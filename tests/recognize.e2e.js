// Reconnaître plutôt que se souvenir : 🔊 sur les réponses écrites pour les petits (jamais sur une lettre ou une syllabe) : node tests/recognize.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  await shut();
  await p.evaluate(() => { window.__said = []; const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__said.push(u.text); }; });
  await T(`S.sound=true;const k=kidOf('emilie');k.crisis={d:today(),slot:9};petKid='emilie';tab='monstre';render()`); await p.waitForTimeout(500); await shut();
  // question à réponses écrites (mots)
  await T(`quiz(kidOf('emilie'),{skill:'t',title:'Test',gen:()=>({q:'Qui fait miaou ?',say:'Qui fait miaou ?',ch:[{v:'le chat'},{v:'le chien'},{v:'la vache'}],a:'le chat'})})`); await p.waitForTimeout(600);
  const n = await p.locator("#sheet .qa .qsay").count();
  ok(n === 3, `Émilie : un 🔊 sur chaque réponse écrite (${n})`);
  await p.evaluate(() => window.__said = []);
  await p.locator("#sheet .qa .qsay").nth(1).click(); await p.waitForTimeout(300);
  const said = await p.evaluate(() => window.__said.slice());
  ok(said.some(t => t.includes("le chien")), "le 🔊 lit la réponse : " + said.join(" | "));
  ok((await p.locator("#sheet .qa.ok, #sheet .qa.no").count()) === 0, "le 🔊 ne choisit pas la réponse");
  await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", "recognize.png") });
  await shut();
  // lettres : jamais de 🔊 (ça donnerait la réponse)
  await T(`quiz(kidOf('emilie'),{skill:'lettres',title:'Les lettres',gen:()=>({q:'Trouve la lettre qui fait sss',say:'x',ch:[{v:'S',html:'<span class="bigl">S</span>'},{v:'M',html:'<span class="bigl">M</span>'},{v:'MA'}],a:'S'})})`); await p.waitForTimeout(600);
  ok((await p.locator("#sheet .qa .qsay").count()) === 0, "lettres et syllabes : pas de 🔊");
  await shut();
  // Rodrigo (sait lire) : pas de 🔊
  await T(`petKid='rodrigo';render()`); await p.waitForTimeout(400); await shut();
  await T(`quiz(kidOf('rodrigo'),{skill:'t',title:'Test',gen:()=>({q:'Qui fait miaou ?',ch:[{v:'le chat'},{v:'le chien'}],a:'le chat'})})`); await p.waitForTimeout(600);
  ok((await p.locator("#sheet .qa .qsay").count()) === 0, "Rodrigo : pas de 🔊");
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
