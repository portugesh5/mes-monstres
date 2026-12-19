// Revue du 2026-12-19 : la synchro ne remet plus à zéro la mission du lutin faite sur un autre appareil : node tests/sync-noel.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
let fail=0;const ok=(c,m)=>{console.log((c?"✓ ":"✗ ")+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.goto("http://localhost:8113/?test");await p.waitForTimeout(2500);const T=c=>p.evaluate(c=>window.__T(c),c);
const r=JSON.parse(await T(`JSON.stringify(merge3({kids:[{id:'r',noel:{d:'2026-12-18',l:2,g:3,gf:1,box:{'2026-12-18':1}}}]},{kids:[{id:'r',noel:{d:'2026-12-19',l:0,g:0,gf:0,box:{'2026-12-18':1}}}]},{kids:[{id:'r',noel:{d:'2026-12-19',l:1,g:2,gf:1,box:{'2026-12-18':1,'2026-12-19':1}}}]}))`));
const n=r.kids[0].noel;console.log("  ",JSON.stringify(n));
ok(n.l===1&&n.g===2&&n.gf===1,"le téléphone qui affiche seulement le bouton n'efface pas la leçon faite sur la tablette");
ok(n.box['2026-12-19']===1,"le cadeau ouvert ailleurs reste ouvert");
const r2=JSON.parse(await T(`JSON.stringify(merge3({noel:{d:'2026-12-18',l:2}},{noel:{d:'2026-12-18',l:3}},{noel:{d:'2026-12-19',l:1}}))`)).noel;
ok(r2.d==='2026-12-19'&&r2.l===1,"un nouveau jour l'emporte sur hier");
const r3=JSON.parse(await T(`JSON.stringify(merge3({noel:{d:'2026-12-19',l:1}},{noel:{d:'2026-12-19',l:2}},{noel:{d:'2026-12-19',l:1,gf:1}}))`)).noel;
ok(r3.l===2&&r3.gf===1,"même jour : le plus grand de chaque compteur");
console.log(fail?fail+" échec(s)":"OK");await b.close()})();
