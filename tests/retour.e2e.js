// Bouton « précédent » du téléphone : node tests/retour.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright"); let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
const mk = async (url, init) => { const b = await chromium.launch(), x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", serviceWorkers: "block" }), p = await x.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.route(u => !/localhost/.test(u.host), r => r.abort()); if (init) await p.addInitScript(init); await p.goto("about:blank"); await p.goto(url); await p.waitForTimeout(2800);
  const w = ms => p.waitForTimeout(ms), back = async (ms = 500) => { await p.evaluate(() => history.back()).catch(() => {}); await w(ms); }, tap = async s => { await p.locator(s).first().tap({ timeout: 5000 }); await w(1300); }, on = () => p.url().startsWith("http"); return { b, p, errs, w, back, tap, on }; };

(async () => {
  const { b, p, errs, w, back, tap, on } = await mk(process.env.URL || "http://localhost:8113/?test"); const T = c => p.evaluate(c => window.__T(c), c), dlg = () => T("!$('#dlg').hidden");
  const shut = async () => { for (let i = 0; i < 8 && await dlg(); i++) { await T("closeSheet()"); await w(250); } };
  await T("for(const k of S.kids){k.crisis={d:today(),slot:9}};tab='points';render()"); await shut(); await w(1200);
  await tap('#nav [data-tab="ecole"]'); await shut(); await tap('#nav [data-tab="cadeaux"]'); await tap('#nav [data-tab="calme"]');
  await back(); ok(await T("tab") === "cadeaux", "Calme → précédent = Cadeaux"); await back(); ok(await T("tab") === "ecole", "2e de suite = École"); await shut(); await back(); ok(await T("tab") === "points" && on(), "3e = Points, toujours dans l'appli");
  await T("tab='ecole';render()"); await shut(); await T("playSheet()"); await w(300); await tap("#sheet h3"); ok(await dlg(), "la liste des jeux est ouverte"); await back(); ok(!(await dlg()) && await T("tab") === "ecole", "précédent ferme la fenêtre");
  await T("startGame(kidOf('grand'),'fuite')"); await w(500); await p.touchscreen.tap(195, 300); await w(1300); ok(await T("!!game"), "un jeu est lancé");
  await back(); ok(await T("!!game") && await dlg(), "en jeu, 1er précédent = avertissement, la partie continue"); await back(); ok(!(await T("!!game")) && !(await dlg()), "2e précédent = quitte le jeu"); await w(2700);
  await T("tab='parents';render()"); await tap("#page"); await tap('#nav [data-tab="cadeaux"]'); await back(); ok(await T("tab") !== "parents", "le Coin parent n'est jamais rouvert par un précédent");
  await T("tab='monstre';petMode=null;render()"); await shut(); await w(1500); await shut(); await T("petMode='feed';render()"); await tap("#petbox"); await shut(); if (await T("petMode") === "feed") { await back(); ok(await T("petMode") === null && await T("tab") === "monstre", "précédent range le plateau de repas"); }
  await shut(); await T("tab='points';render()"); await tap(".total"); await back(); ok(on(), "accueil : avertissement, l'appli reste"); await back(700); ok(!on(), "deux fois de suite : on sort vraiment");
  ok(!errs.length, "aucune erreur de page " + errs.join(" | ")); await b.close(); process.exit(fail ? 1 : 0);
})();
