// Démo filmée des poses dessinées (bonjour, clignement, marche, soulevé, tournis, chatouilles, repas à la main) : OUT=dossier node tests/poses.demo.js
const { chromium } = require("playwright");
const O=(process.env.OUT||"/tmp")+"/";
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,recordVideo:{dir:O+'vp',size:{width:390,height:844}}});
const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.goto("http://localhost:8113/?test");await p.waitForTimeout(2500);
const T=c=>p.evaluate(c=>window.__T(c),c),close=async()=>{for(let i=0;i<10&&!(await T(`$('#dlg').hidden`));i++){await T(`closeSheet()`);await p.waitForTimeout(300)}};
const cdp=await ctx.newCDPSession(p);const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
await close();
for(const [id,lv] of [['rodrigo',12],['emilie',13]]){
  await T(`const k=kidOf('${id}');k.xp=need(${lv})+5;k.evoSeen=9;const q=petOf(k);q.h=50;q.c=q.j=q.e=90;q.poops=[];noelOf(k).seen=today2();petKid='${id}';tab='monstre';render()`);
  await p.waitForTimeout(1200);await close();await T(`scrollTo(0,0)`);await T(`LIFE.state.hiKey=''`);await p.waitForTimeout(3500);
  await T(`LIFE.goTo(-60)`);await p.waitForTimeout(1800);await T(`LIFE.goTo(60)`);await p.waitForTimeout(2200);
  let m=await p.locator('#petsvg .bod').boundingBox();let x=m.x+m.width/2,y=m.y+m.height*.35;
  await tp('touchStart',x,y);await p.waitForTimeout(600);for(let i=0;i<20;i++){await tp('touchMove',x-i*2,y-i*6);await p.waitForTimeout(30)}
  await p.waitForTimeout(700);for(let i=0;i<16;i++){await tp('touchMove',x+(i%2?-90:90),y-120);await p.waitForTimeout(60)}
  await tp('touchEnd');await p.waitForTimeout(3800);
  m=await p.locator('#petsvg .bod').boundingBox();
  for(let i=0;i<3;i++){await tp('touchStart',m.x+m.width/2,m.y+m.height*.5);await tp('touchEnd');await p.waitForTimeout(130)}
  await p.waitForTimeout(2000);
  await T(`LIFE.state.sitUntil=performance.now()+3000;LIFE.state.next=performance.now()+3500`);await p.waitForTimeout(3200);
}
console.log('errs',errs.length);await ctx.close();await b.close();})();
