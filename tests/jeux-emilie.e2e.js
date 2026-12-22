// Jeux d'Émilie (games-emilie.js) : Dressing, Jardin magique, Orchestre : node tests/jeux-emilie.e2e.js (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
const URL = process.env.URL || "http://localhost:8113/?test";
let fail = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-19T10:40:00"));
  await p.goto(URL); await p.waitForTimeout(2500);
  const T = c => p.evaluate(c => window.__T(c), c);
  const shut = async () => { for (let i = 0; i < 8 && !(await T(`$('#dlg').hidden`)); i++) { await T(`closeSheet()`); await p.waitForTimeout(300); } };
  const until = async (c, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await T(c)) return true; await p.waitForTimeout(150); } return false; };
  const won = id => until(`!!$('#sheet [data-replay="${id}"]')`);
  const fits = async () => T(`(()=>{const s=$('#sheet');return s.scrollHeight<=s.clientHeight+2})()`);
  await shut();
  ok(await T(`['habille','jardin','orchestre'].every(id=>(window.MMG||[]).some(x=>x.id===id&&x.little))`), "3 jeux branchés pour Émilie");
  // tuiles dans « On joue ? »
  await T(`const k=kidOf('emilie');k.gate=0;petKid='emilie';render();playSheet()`); await p.waitForTimeout(400);
  ok(await T(`['habille','jardin','orchestre'].every(id=>!!$('#sheet [data-game="'+id+'"]'))`), "Émilie : les 3 tuiles apparaissent");
  await shut();
  await T(`petKid='rodrigo';render();playSheet()`); await p.waitForTimeout(400);
  ok(await T(`!['habille','jardin','orchestre'].some(id=>!!$('#sheet [data-game="'+id+'"]'))`), "Rodrigo : aucune de ces tuiles");
  await shut();
  await T(`petKid='emilie';render()`);

  // 1. Dressing : un vrai glisser, puis des touchers jusqu'à 3 consignes, puis la photo
  await T(`startGame(kidOf('emilie'),'habille')`); await p.waitForTimeout(600);
  ok(await fits(), "Dressing : tient sans défiler en 390×844");
  ok(await T(`(()=>{const i=document.querySelector('#hbst svg.mon image'),r=i&&i.getBoundingClientRect();return !!r&&r.width>80&&/evo-p/.test(i.getAttribute('href'))})()`), "Dressing : le vrai mochi est affiché");
  const small = await T(`[...document.querySelectorAll('#sheet button')].filter(x=>x.offsetWidth&&(x.offsetWidth<64||x.offsetHeight<60)).map(x=>x.textContent||x.dataset.hbi).join(',')`);
  ok(!small, "Dressing : cibles de 64 px ou plus" + (small ? " : " + small : ""));
  const src = await p.locator('#sheet [data-hbi="couronne"]').boundingBox(), dst = await p.locator('#hbst').boundingBox();
  await p.mouse.move(src.x + 30, src.y + 30); await p.mouse.down(); await p.mouse.move(src.x + 10, src.y - 40, { steps: 5 });
  await p.mouse.move(dst.x + 110, dst.y + 60, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  ok(await T(`!!$('#hbst [data-id="couronne"]')`), "Dressing : la couronne glissée est sur le mochi");
  ok(!(await T(`$('#dlg').hidden`)), "Dressing : le glisser ne ferme pas la feuille");
  ok(await T(`(()=>{const a=$('#hbst [data-id="couronne"]').getBoundingClientRect(),b=$('#hbst').getBoundingClientRect();return a.top>=b.top-6&&a.width<b.width*.7})()`), "Dressing : la couronne tient dans le cadre");
  await until(`!!document.querySelector('#hbask svg')`, 6000);
  for (let r = 0; r < 12 && !(await T(`!!$('#hbcam')`)); r++) {
    // trouve un objet qui répond à la consigne en essayant chaque objet (aucun échec possible)
    const before = await T(`document.querySelectorAll('#hbstars i.on').length`);
    for (const id of ["haut", "couronne", "bonnet", "pointu", "lcoeur", "lrond", "letoile", "noeud", "papillon", "caper", "capev", "etoile", "coeur", "fleur"]) {
      await p.locator(`#sheet [data-hbi="${id}"]`).tap(); await p.waitForTimeout(80);
      if ((await T(`document.querySelectorAll('#hbstars i.on').length`)) > before) break;
    }
    await p.waitForTimeout(2600);
  }
  ok(await T(`document.querySelectorAll('#hbstars i.on').length`) === 3, "Dressing : 3 consignes réussies = 3 étoiles");
  ok(await until(`!!$('#hbcam')`, 3000), "Dressing : l'appareil photo apparaît");
  await p.locator('#hbcam').tap({ force: true });
  ok(await won("habille"), "Dressing : photo puis fin de partie (gameEnd)");
  ok(await T(`!!$('#sheet .hb-snap')`), "Dressing : la photo reste sur l'écran de fin");
  await shut();

  // 2. Jardin : 5 manches, une erreur de couleur, arrosoir glissé une fois
  await T(`startGame(kidOf('emilie'),'jardin')`); await p.waitForTimeout(400);
  ok(await fits(), "Jardin : tient sans défiler en 390×844");
  for (let r = 0; r < 5; r++) {
    await until(`document.querySelectorAll('#jdpk [data-jdk]').length===3&&!document.querySelector('#jdpk .dim')`, 8000);
    const want = await T(`(()=>{const c=$('#jdask svg ellipse').getAttribute('fill');return [...document.querySelectorAll('#jdpk [data-jdk]')].findIndex(b=>b.innerHTML.includes(c))})()`);
    if (r === 0) { await p.locator('#jdpk [data-jdk]').nth((want + 1) % 3).tap({ force: true }); await p.waitForTimeout(200); }
    await p.locator('#jdpk [data-jdk]').nth(want).tap({ force: true }); await p.waitForTimeout(200);
    await p.locator('#jdst .jd-p:not(.planted)').first().tap({ force: true }); await p.waitForTimeout(200);
    if (r === 1) {
      const c = await p.locator('#jdcan').boundingBox(), pl = await p.locator('#jdst .jd-p.planted:not(.wet)').first().boundingBox();
      await p.mouse.move(c.x + 39, c.y + 39); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y + 60, { steps: 4 });
      await p.mouse.move(pl.x + 32, pl.y + 20, { steps: 8 }); await p.mouse.up();
    } else await p.locator('#jdcan').tap({ force: true });
    ok(await until(`document.querySelectorAll('#jdst .jd-fl.sprout').length===1`, 4000), `Jardin : manche ${r + 1}, la graine est arrosée`);
    await p.locator('#jdsun').tap({ force: true });
    await until(`$('#jdcount').textContent==='${r + 1}'`, 5000);
  }
  ok(await T(`document.querySelectorAll('#jdst .jd-fl.open').length`) === 5, "Jardin : 5 fleurs ont poussé");
  ok(await T(`document.querySelectorAll('#jdst .jd-bf').length`) === 5, "Jardin : 5 papillons sont venus");
  ok(await won("jardin"), "Jardin : fin de partie (gameEnd)");
  await shut();

  // 3. Orchestre : mode libre, puis l'écho (2, 3, 4 notes) avec une erreur qui fait réécouter
  await T(`startGame(kidOf('emilie'),'orchestre')`); await p.waitForTimeout(400);
  ok(await fits(), "Orchestre : tient sans défiler en 390×844");
  await p.locator('#ocst .oc-a').nth(2).tap(); await p.waitForTimeout(150);
  ok(await T(`$('#ocst .oc-a:nth-child(3)').classList.contains('lit')`), "Orchestre : un animal touché s'illumine (jeu libre)");
  await p.locator('#ocsimon').tap({ force: true });
  for (let r = 0; r < 3; r++) {
    await until(`$('#ocask')&&$('#ocask').textContent==='👆'&&!$('#ocst').classList.contains('wait')&&($('#ocst').dataset.seq||'').split(',').length===${r + 2}`, 15000);
    let seq = (await T(`$('#ocst').dataset.seq`)).split(",").map(Number);
    ok(seq.length === r + 2, `Orchestre : manche ${r + 1}, ${seq.length} notes`);
    if (r === 0) {
      await p.locator('#ocst .oc-a').nth((seq[0] + 1) % 5).tap();
      ok(await until(`$('#ocst').classList.contains('wait')`, 4000), "Orchestre : une erreur = on réécoute");
      await until(`$('#ocask').textContent==='👆'&&!$('#ocst').classList.contains('wait')`, 15000);
      ok((await T(`$('#ocst').dataset.seq`)) === seq.join(","), "Orchestre : même air après une erreur");
    }
    for (const i of seq) { await p.locator('#ocst .oc-a').nth(i).tap(); await p.waitForTimeout(250); }
  }
  ok(await won("orchestre"), "Orchestre : fin de partie (gameEnd)");
  // arrêter coupe tout
  await shut(); await T(`startGame(kidOf('emilie'),'jardin')`); await p.waitForTimeout(500);
  ok(await T(`!!game`), "pendant le jeu, `game` est posé (pont MMG_API)");
  await p.locator('#sheet [data-close="1"]').tap(); await p.waitForTimeout(3500);
  ok(await T(`$('#dlg').hidden&&!window.__mmgE.alive&&!game`), "Arrêter ferme le jeu, plus rien ne tourne");
  for (const g of ["habille", "orchestre"]) {
    await T(`startGame(kidOf('emilie'),'${g}')`); await p.waitForTimeout(400);
    ok(await T(`!!game`), `${g} : game posé pendant le jeu`);
    await T(`closeSheet()`); await p.waitForTimeout(200);
    ok(await T(`!game&&!window.__mmgE.alive`), `${g} : closeSheet() arrête le jeu`);
  }
  ok(errs.length === 0, "aucune erreur de page" + (errs.length ? " : " + errs.join(" | ") : ""));
  await b.close(); process.exit(fail ? 1 : 0);
})();
