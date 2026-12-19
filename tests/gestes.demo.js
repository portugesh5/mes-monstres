// Démo filmée des gestes (soulever, secouer, lancer, caresser, nourrir à la main) : node tests/gestes.demo.js  (serveur : python3 -m http.server 8113). Vidéo dans le dossier O.
const { chromium } = require("playwright");
const O=(process.env.OUT||"/tmp")+"/";
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,recordVideo:{dir:O+'v2',size:{width:390,height:844}}});
const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==='error'&&!/ERR_TUNNEL/.test(m.text()))console.log('C',m.text())});
await p.goto("http://localhost:8113/?test");await p.waitForTimeout(2500);
const T=c=>p.evaluate(c=>window.__T(c),c),close=async()=>{for(let i=0;i<10&&!(await T(`$('#dlg').hidden`));i++){await T(`closeSheet()`);await p.waitForTimeout(300)}};
await close();
await T(`const k=kidOf('rodrigo');k.xp=need(40)+5;k.evoSeen=9;const q=petOf(k);q.h=50;q.c=q.j=q.e=90;q.poops=[];noelOf(k).seen=today2();petKid='rodrigo';tab='monstre';render()`);
await p.waitForTimeout(2000);await close();await T(`scrollTo(0,0)`);await p.waitForTimeout(800);
console.log('gl',await T(`LIFE.gl()`));
const cdp=await ctx.newCDPSession(p);const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const sh=async n=>p.locator('#petbox').screenshot({path:O+n+'.png'});
await T(`LIFE.goTo(-50)`);await p.waitForTimeout(700);await sh('g-walk');await p.waitForTimeout(1500);
// soulever
let m=await p.locator('#petsvg .bod').boundingBox();let x=m.x+m.width/2,y=m.y+m.height*.35;
await tp('touchStart',x,y);await p.waitForTimeout(600);
console.log('lift',await T(`!!LIFE.state.lift`));
for(let i=0;i<20;i++){await tp('touchMove',x+i*3,y-i*6);await p.waitForTimeout(30)}
await sh('g-lift');
// secoue
for(let i=0;i<16;i++){await tp('touchMove',x+60+(i%2?-90:90),y-120);await p.waitForTimeout(60)}
await p.waitForTimeout(200);await sh('g-shake');console.log('dizzy',await T(`LIFE.state.dizzyEnd>performance.now()`));
await tp('touchEnd');await p.waitForTimeout(300);await sh('g-fall');await p.waitForTimeout(3500);await sh('g-after');
// relever et lancer
m=await p.locator('#petsvg .bod').boundingBox();x=m.x+m.width/2;y=m.y+m.height*.35;
await tp('touchStart',x,y);await p.waitForTimeout(600);for(let i=0;i<12;i++){await tp('touchMove',x-i*4,y-i*12);await p.waitForTimeout(30)}
for(let i=0;i<5;i++){await tp('touchMove',x-48+i*40,y-150+i*8);await p.waitForTimeout(16)}
await tp('touchEnd');await p.waitForTimeout(2500);
// caresse
m=await p.locator('#petsvg .bod').boundingBox();x=m.x+m.width/2;y=m.y+m.height*.45;
await tp('touchStart',x,y);for(let i=0;i<30;i++){await tp('touchMove',x+Math.sin(i/3)*40,y+Math.cos(i/5)*10);await p.waitForTimeout(50)}await sh('g-pet');await tp('touchEnd');await p.waitForTimeout(1500);
// repas à la main
await T(`petMode='feed';render()`);await p.waitForTimeout(800);
await p.waitForTimeout(700);await p.waitForTimeout(400);const f=await p.locator('.food').first().boundingBox();const fx=f.x+f.width/2,fy=f.y+f.height/2;
const mo=await T(`(()=>{const m=LIFE.mouth(),r=$('#petbox').getBoundingClientRect();return [m[0]+r.left,m[1]+r.top]})()`);
await tp('touchStart',fx,fy);for(let i=1;i<=25;i++){await tp('touchMove',fx+(mo[0]-fx)*i/25,fy+(mo[1]-fy)*i/25);await p.waitForTimeout(40)}
await p.waitForTimeout(300);await sh('g-feed');const h0=await T(`petOf(kidOf('rodrigo')).h`);
await tp('touchEnd');await p.waitForTimeout(2500);console.log('faim',h0,'→',await T(`petOf(kidOf('rodrigo')).h`));
console.log('errs',errs);await ctx.close();await b.close()})();
