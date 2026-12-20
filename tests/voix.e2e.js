// Voix robuste : si la voix choisie ne démarre pas, on relit une fois avec la voix par défaut ; l'ordre des phrases est gardé : node tests/voix.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  /* faux moteur : la 1re lecture reste muette (aucun « start »), les suivantes démarrent */
  await ctx.addInitScript(() => { window.__calls = []; let n = 0; speechSynthesis.speak = u => { window.__calls.push({ t: u.text, retry: !!u._retry }); if (n++ > 0) setTimeout(() => u.dispatchEvent(new Event("start")), 10); }; });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  await T(`S.sound=true;closeSheet()`); await p.evaluate(() => window.__calls.length = 0);
  await T(`say('bonjour')`); await p.waitForTimeout(2200);
  let c = await p.evaluate(() => window.__calls);
  ok(c.length === 2 && c[0].t === "bonjour" && c[1].retry && c[1].t === "bonjour", "voix muette : relue une fois avec la voix par défaut (" + JSON.stringify(c) + ")");
  await p.evaluate(() => window.__calls.length = 0);
  await T(`say('un');say('deux')`); await p.waitForTimeout(400);
  c = await p.evaluate(() => window.__calls.map(x => x.t));
  ok(c[0] === "un" && c[1] === "deux", "l'ordre des phrases est gardé : " + c.join(","));
  await p.waitForTimeout(2000);
  c = await p.evaluate(() => window.__calls.filter(x => x.retry).length);
  ok(c === 0, "une voix qui démarre n'est jamais relue");
  // diagnostic « Voix du téléphone » : s'ouvre, lance une vraie lecture, donne un verdict
  await p.evaluate(() => window.__calls.length = 0);
  await T(`voiceTest()`); await p.waitForTimeout(300);
  ok((await p.locator("#vt p").count()) >= 4, "diagnostic : 4 lignes de vérification");
  ok((await p.evaluate(() => window.__calls.map(x => x.t))).some(t => t.includes("mochi")), "diagnostic : lit une phrase de test");
  await p.waitForTimeout(400);
  ok(/démarré/.test(await p.locator("#vtr").textContent()), "diagnostic : verdict affiché : " + (await p.locator("#vtr").textContent()).slice(0, 60));
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
