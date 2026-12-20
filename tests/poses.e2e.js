// Poses dessinées du mochi (life.js + img/evo-*-<pose>.webp) : clignement, marche, soulevé, chatouilles : node tests/poses.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
const POSES = ["hold", "dizzy", "hungry", "chew", "walk1", "walk2", "sit", "yawn", "tickle", "curious", "hello", "startled"];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  /* heure fixée en journée : la nuit (20 h à 10 h) le mochi dort et ne fait ni poses ni larmes */
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c), close = async () => { for (let i = 0; i < 10 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  await close();
  // toutes les images annoncées existent
  const files = [];
  for (const k of "bp") { for (let s = 3; s <= 9; s++) files.push(`img/evo-${k}${s}-blink.webp`); for (const s of [3, 4, 5, 6, 7, 8, 9]) for (const n of POSES) if (!(k + s === "b6" && /walk/.test(n))) files.push(`img/evo-${k}${s}-${n}.webp`); }
  const miss = await p.evaluate(async fs => (await Promise.all(fs.map(f => fetch(f).then(r => r.ok ? null : f)))).filter(Boolean), files);
  ok(miss.length === 0, `${files.length} images de poses présentes` + (miss.length ? " : manque " + miss.join(", ") : ""));
  const seen = async (want, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await T(`LIFE.pose()`); if (want.test(v)) return v; await p.waitForTimeout(40); } return ""; };
  for (const [id, lvl] of [["rodrigo", 12], ["rodrigo", 14], ["emilie", 14], ["emilie", 40]]) {
    await T(`const k=kidOf('${id}');k.xp=need(${lvl})+5;k.evoSeen=9;k.crisis={d:today(),slot:9};const q=petOf(k);q.h=q.c=q.j=q.e=90;q.poops=[];petExpr=null;petKid='${id}';tab='monstre';render()`);
    await p.waitForTimeout(1500); await close(); await p.waitForTimeout(600);
    /* le clignement dure 130 ms toutes les 2 à 6 s : on le déclenche (blinkT=0) pour ne pas dépendre du hasard ni du rythme de lecture */
    const blink = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await T(`(LIFE.state.blinkT=0, LIFE.pose())`); if (/blink/.test(v)) return v; await p.waitForTimeout(30); } return ""; };
    ok(!!(await blink(6000)), `${id} niv. ${lvl} : il cligne des yeux`);
    await T(`LIFE.goTo(LIFE.state.x>0?-60:60)`);
    const w = new Set(); const t0 = Date.now(); while (Date.now() - t0 < 1600) { const v = await T(`LIFE.pose()`); if (/walk/.test(v)) w.add(v); await p.waitForTimeout(40); }
    ok(w.size === 2, `${id} niv. ${lvl} : il marche en alternant deux pas (${[...w].join(", ")})`);
    await p.waitForTimeout(1200);
    const bb = await p.locator("#petsvg .bod").first().boundingBox();
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height * .45); await p.mouse.down();
    ok(!!(await seen(/hold/, 1500)), `${id} niv. ${lvl} : il pend quand on le soulève`);
    await p.mouse.up(); await p.waitForTimeout(1500); await close();
    const bb2 = await p.locator("#petsvg .bod").first().boundingBox();
    for (let i = 0; i < 3; i++) { await p.mouse.click(bb2.x + bb2.width / 2, bb2.y + bb2.height * .5); await p.waitForTimeout(120); }
    ok(!!(await seen(/tickle/, 1200)), `${id} niv. ${lvl} : il rit aux chatouilles`);
    await p.waitForTimeout(1500); await close();
  }
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
