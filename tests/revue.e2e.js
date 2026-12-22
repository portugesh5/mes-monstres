// Revue du 2026-12-19 : formulaire parent après synchro, séance de 5 min d’Petite : node tests/revue.e2e.js  (serveur : python3 -m http.server 8113)
const { chromium } = require("playwright");
let fail=0;const ok=(c,m)=>{console.log((c?"✓ ":"✗ ")+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.goto("http://localhost:8113/?test");await p.waitForTimeout(2500);const T=c=>p.evaluate(c=>window.__T(c),c);
await T(`S.tasks.length||S.tasks.push({id:'tz',label:'Ranger',pts:2});editTask(S.tasks[0])`);await p.waitForTimeout(300);
const id=await T(`S.tasks[0].id`);
await T(`S=norm(JSON.parse(JSON.stringify(S)))`); // une synchro remplace les objets
await p.fill("#f_label","Ranger sa chambre");await p.locator("#form button.btn:not(.light)").last().tap();await p.waitForTimeout(400);
ok(await T(`S.tasks.find(x=>x.id==='${id}').label`)==='Ranger sa chambre',"modifier un bon point après une synchro : la modif est gardée");
// séance d'Petite
await T(`closeSheet();petKid='petite';startSession()`);await p.waitForTimeout(1200);
ok(await T(`Math.round((sessEnd-Date.now())/6e4)`)===5,"Petite : séance de 5 minutes");
await T(`tab='ecole';render()`);await p.waitForTimeout(1300);
const w=await T(`parseFloat(($('#sessbar')||{style:{}}).style.width)||0`);ok(w<5,"la barre de séance part de 0 % ("+w+")");
await T(`sessEnd=0`);
// prix au pluriel
const q=await T(`(()=>{for(let i=0;i<400;i++){const r=JSON.stringify(islandQ?islandQ('prix',5):'');if(/cahier|cinéma/.test(r))return r}return ''})()`).catch(()=>'' );
console.log("  ",String(q).slice(0,120));
ok(errs.length===0,"zéro erreur "+errs.join(" | "));console.log(fail?fail+" échec(s)":"OK");await b.close()})();
