// Vie privée : rien sur les enfants dans le code, et une famille déjà installée garde tout : node tests/prive.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test"; let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const code = ["index.html", "life.js", "games-grand.js", "games-petite.js", "histoires.js"].map(f => fs.readFileSync(path.join(__dirname, "..", f), "utf8")).join("\n");
  ok(!/BIRTH/.test(code) && !/birth\s*:\s*['"]\d{4}/.test(code), "aucune date de naissance dans le code");
  const b = await chromium.launch(), x = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await x.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.route(u => !/localhost/.test(u.host), r => r.abort());
  await p.goto(URL); await p.waitForTimeout(1500); const T = c => p.evaluate(c => window.__T(c), c);
  // famille installée avant : autres identifiants, prénoms, points, sans date enregistrée
  await T(`S.kids=[{id:'abc',name:'Prénom A',style:'guerrier',color:'#4a9fe0',pts:321,xp:900,equip:{}},{id:'xyz',name:'Prénom B',style:'princesse',color:'#ec6fa3',pts:210,xp:700,equip:{}}];saveLocal()`);
  await p.reload(); await p.waitForTimeout(1500);
  const r = await T(`S.kids.map(k=>[k.id,k.name,k.pts,k.xp,ageOf(k),little(k)].join('|')).join(' ')`);
  ok(r === "abc|Prénom A|321|900|9|false xyz|Prénom B|210|700|4|true", "prénoms, points et XP gardés, bon âge pour chacun : " + r);
  await T(`closeSheet();tab='parents';render()`); await p.waitForTimeout(400);
  ok(await T(`document.querySelectorAll('#needbirth [data-edit]').length`) === 2, "Coin parent : les deux dates sont demandées");
  await T(`document.querySelectorAll('#needbirth [data-edit]')[1].click()`); await p.waitForTimeout(400);
  await p.fill("#f_birth", "2021-01-01"); await T(`document.querySelector('#form').requestSubmit()`); await p.waitForTimeout(500);
  ok(await T(`kidOf('xyz').birth==='2021-01-01'&&document.querySelectorAll('#needbirth [data-edit]').length===1`), "date saisie : gardée dans les données, plus demandée");
  ok(!errs.length, "aucune erreur de page " + errs.join(" | ")); await b.close(); process.exit(fail ? 1 : 0);
})();
