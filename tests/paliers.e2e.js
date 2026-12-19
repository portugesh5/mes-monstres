// Paliers 7 à 9 (Mythique, Céleste, Éternel) et 6 nouveaux skins : chaque image demandée existe : node tests/paliers.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(400); }
  ok((await T(`STAGES.length`)) === 10, "10 stades");
  ok((await T(`STAGES.map(s=>s[0]).slice(7).join()`)) === "Mythique,Céleste,Éternel", "noms des nouveaux paliers");
  const exprs = ["happy", "sleep", "sad", "love", "fight", "eat", "angry", "scared", "cry", "urgent", "relief"];
  const miss = new Set(); let n = 0;
  const check = srcs => { for (const s of srcs) { n++; if (!fs.existsSync(path.join(__dirname, "..", s))) miss.add(s); } };
  for (const id of ["rodrigo", "emilie"]) {
    for (const lv of [30, 40, 50, 65]) {
      ok((await T(`stageOf(${lv})`)) === [30, 40, 50, 65].indexOf(lv) + 6, `${id} niveau ${lv} → stade ${[30, 40, 50, 65].indexOf(lv) + 6}`);
      // sans tenue, chaque émotion
      check(await T(`(()=>{const k=kidOf('${id}');return ${JSON.stringify(exprs)}.map(e=>(monster({...k,equip:{}},{lv:${lv},expr:e}).match(/img\\/evo-[^"]+/)||[''])[0])})()`));
      // chaque tenue de la liste de l'enfant
      check(await T(`(()=>{const k=kidOf('${id}');return accList(k).filter(a=>a.slot==='tenue'||a.slot==='pyj').flatMap(a=>['happy','sleep'].map(e=>(monster({...k,equip:{[a.slot]:a.id}},{lv:${lv},expr:e}).match(/img\\/evo-[^"]+/)||[''])[0]))})()`));
    }
  }
  ok(miss.size === 0, `${n} images demandées, toutes présentes` + (miss.size ? " · manquent : " + [...miss].slice(0, 8).join(", ") : ""));
  ok((await T(`accList(kidOf('rodrigo')).filter(a=>['t-pirate','t-robot','t-chevalier'].includes(a.id)).length`)) === 3, "3 skins de Rodrigo en boutique");
  ok((await T(`accList(kidOf('emilie')).filter(a=>['t-licorne','t-sirene','t-ballerine'].includes(a.id)).length`)) === 3, "3 skins d'Émilie en boutique");
  // rendu : maison et galerie d'évolutions au niveau 65
  for (const id of ["rodrigo", "emilie"]) {
    await T(`closeSheet();const k=kidOf('${id}');k.xp=need(65)+5;k.evoSeen=9;petKid='${id}';tab='monstre';render()`); await p.waitForTimeout(1200);
    for (let i = 0; i < 6 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); }
    ok((await p.locator(".evc").count()) === 10, `${id} : galerie à 10 formes`);
    await p.screenshot({ path: path.join(process.env.SHOT || "/tmp", `paliers-${id}.png`), fullPage: true });
  }
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
