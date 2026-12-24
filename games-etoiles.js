/* Cadeaux des lutins (Noël 2026), suite : « Le Traîneau aux étoiles » (la petite) + l'ouverture du paquet (window.LUTINS).
   Le Traîneau : son mochi vole, elle guide avec un doigt. 3 mondes à réveiller (5 lumières + 3 cadeaux), puis un feu d'artifice.
   Tout est dit à voix haute, aucun échec : ce qui est manqué revient. Toucher un objet marche aussi bien que passer à côté. */
window.MMG=window.MMG||[];
(function(){
'use strict';
const kidOf=id=>MMG_API.kidOf(id); /* le script principal est dans un bloc : on passe par le pont */
const N=window.NGX;if(!N)return;const {RM,ok,spr,snd,vib,cl,shell,layer,rand,pine,ridge}=N;
const talk=t=>{try{say(t)}catch(e){}};
const WORLDS=[
  {n:'La forêt enneigée',say:'La forêt dort. Glisse ton doigt pour voler, et allume les cinq sapins !',lum:'sapin',air:'etoile',sky:['#1a2468','#6a78d8','#ffc4de'],far:'#6674cf',mid:'#4454ad',tree:'#33428f',gr:['#ffffff','#c9d8ff'],an:['orc-ourson','orc-lapin','im-renard'],dit:'Tous les sapins brillent !'},
  {n:'Le village endormi',say:'Voici le village des lutins. Allume les cinq maisons !',lum:'maison',air:'nuit',sky:['#2a1656','#8b4a9c','#ffb59a'],far:'#7c4a96',mid:'#552f74',tree:'#43235f',gr:['#fff5fb','#e6c9ee'],an:['orc-poussin','orc-grenouille','im-ours'],dit:'Tout le village est illuminé !'},
  {n:'Le pays des étoiles',say:'Nous voilà dans le ciel ! Réveille les cinq grandes étoiles !',lum:'etoile',air:'etoile',sky:['#070b34','#2a2a86','#b06bd0'],far:'#3a3a9c',mid:'#5b4fb8',tree:'#5b4fb8',gr:['#fdeaff','#c9b8ff'],an:['orc-baleine','orc-lapin','orc-ourson'],dit:'Toutes les étoiles sont réveillées !',cloud:1}];
const NB=['zéro','un','deux','trois','quatre','cinq'],RB=['#ff6b8a','#ffab4a','#ffe45c','#6be39a','#6bc8ff','#b58cff'],PEN=[523,587,659,784,880,1047,1175,1319];
function etoiles(k,opt){
  opt=opt||{};k=kidOf(k.id)||k;const rm=RM(),E=shell('Le Traîneau aux étoiles',`<div class="hud" id="eh"></div><div class="say" role="status"></div>`),c=E.c,POSE=(window.MM_POSES||(()=>()=>null))(k);
  let wi=0,Z,LY=null,tm=0,sc=0,mode='fly',obj=[],st=[],fx=[],bub=[],trail=[],queue=[],lum=0,cad=0,stars=0,next=0,stT=1,wt=0,turbo=0,M,fade=1,fw=0,pet=[],rk=[],cn=0;
  const S={x:0,y:0,tx:0,ty:0,r:0,hap:0};let U=1;const fitU=()=>{U=cl(Math.min(E.W/390,E.H/720),.7,1.7);LY=null};E.onfit=fitU;fitU();
  S.x=S.tx=E.W*.34;S.y=S.ty=E.H*.4;
  const gy=x=>E.H*.83+Math.sin((x+sc)*.006)*E.H*.018;
  function world(i){wi=i;Z=WORLDS[i];LY=null;obj=[];st=[];bub=[];lum=0;cad=0;wt=0;next=sc+E.W*.5;stT=.6;queue=['l','l','c','l','c','l','l','c'];mode='fly';fade=1;M=N.music(Z.air,.045);hud();E.say(Z.n,2400);E.later(()=>talk(Z.say),500)}
  const I=(n,h)=>`<img src="img/${n}.webp" alt="" style="height:${h}px;width:auto">`;
  function hud(){const g={sapin:'dc-sapin',maison:'tr-maison-r',etoile:'nu-etoile'}[Z.lum];E.q('#eh').innerHTML=`<span style="display:flex;gap:4px;padding:6px 10px">${[1,2,3,4,5].map(i=>`<i style="${i<=lum?'':'filter:grayscale(1) brightness(.55);opacity:.65'}">${I(g,30)}</i>`).join('')}</span><span style="display:flex;gap:4px;padding:6px 10px">${[1,2,3].map(i=>`<i style="${i<=cad?'':'filter:grayscale(1) brightness(.55);opacity:.65'}">${I('nl-cadeau',30)}</i>`).join('')}</span>`}
  /* ---------- toucher ---------- */
  let down=null;const aim=e=>{const r=E.cv.getBoundingClientRect();S.tx=cl(e.clientX-r.left,70*U,E.W-105*U);S.ty=cl(e.clientY-r.top-34*U,E.H*.16,E.H*.76)};
  E.on(E.cv,'pointerdown',e=>{e.preventDefault();const r=E.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(mode==='art'){rocket(x,y);return}down=e.pointerId;aim(e);for(const o of obj)if(!o.d&&Math.abs(o.x-sc-x)<62*U&&y>o.y-150*U&&y<o.y+30*U)wake(o)});
  E.on(E.cv,'pointermove',e=>{if(down===e.pointerId)aim(e)});for(const v of['pointerup','pointercancel'])E.on(window,v,()=>{down=null});
  /* ---------- effets ---------- */
  const spark=(x,y,n,cols,v)=>{for(let i=0;i<n;i++){const a=Math.random()*7,q=(v||120)*(.3+Math.random());fx.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-40,t:0,l:.7+Math.random()*.6,r:2+Math.random()*4,c:(cols||RB)[i%(cols||RB).length]})}};
  function wake(o){if(o.d||mode!=='fly')return;const x=o.x-sc;o.d=1;o.t=0;S.hap=1.2;vib(25);
    if(o.k==='l'){lum++;spark(x,o.y-70*U,34);[0,4,7].forEach((n,i)=>snd(PEN[cl(lum-1+i,0,7)],PEN[cl(lum-1+i,0,7)],.3,'triangle',.12,i*.09));talk(lum<5?NB[lum]+' !':'Cinq ! '+Z.dit)}
    else{o.gx=S.x-20*U;o.gy=S.y+20*U;cad++;snd(1200,500,.7,'sine',.08);E.later(()=>{if(!E.alive)return;o.ok=1;spark(o.x-sc,o.y-60*U,26);try{MMG_API.SFX.ding()}catch(e){}if(lum<5||cad<3)talk(['Merci !','Oh, un cadeau ! Merci !','Joyeux Noël !'][cad%3])},900)}
    hud();if(lum>=5&&cad>=3&&mode==='fly'){mode='done';stars+=5;E.later(()=>{talk(wi<2?'Bravo ! On vole plus loin !':'Bravo ! Tu as rallumé tout Noël !');turbo=3;E.say('Bravo !',2200)},1500);E.later(()=>{fade=-1},3600);E.later(()=>{if(wi<2)world(wi+1);else sky()},4500)}}
  function star(s){s.g=1;stars++;snd(PEN[cn%8],PEN[cn%8]*1.01,.2,'triangle',.09);snd(PEN[cn%8]*2,PEN[cn%8]*2,.12,'sine',.04);cn++;spark(s.x-sc,s.y,7,['#ffe45c','#fff'],80);if(s.big){turbo=3.2;S.hap=2;talk('Une étoile filante !');spark(s.x-sc,s.y,30);[0,2,4,5,7].forEach((n,i)=>snd(PEN[n],PEN[n],.2,'triangle',.1,i*.07))}}
  /* ---------- final : feu d'artifice au doigt ---------- */
  function sky(){mode='art';obj=[];bub=[];st=[];trail=[];fade=1;fw=0;rk=[];fx=[];Z=WORLDS[2];LY=null;M=N.music('grelots',.04);E.q('#eh').innerHTML='';E.say('Touche le ciel !',3000);talk('Touche le ciel pour faire un feu d’artifice !')}
  function rocket(x,y){if(rk.length>7)return;rk.push({x,y:E.H*.86,ty:cl(y,E.H*.1,E.H*.6),x0:x,k:fw%4,c:fw});fw++;snd(300,1200,.4,'sine',.06);if(fw===10)E.later(()=>{talk('Joyeux Noël !');E.say('Joyeux Noël !',4000);for(let i=0;i<6;i++)E.later(()=>rocket(E.W*(.15+Math.random()*.7),E.H*(.14+Math.random()*.3)),i*260)},700);if(fw===10)E.later(fin,5200)}
  function boom(r){vib(20);snd(140,50,.35,'triangle',.16);snd(PEN[fw%8],PEN[(fw+2)%8],.3,'triangle',.09,.05);fx.push({x:r.x,y:r.ty,vx:0,vy:0,t:0,l:.35,r:70*U,c:'rgba(255,250,210,.5)',f:1});for(let w=0;w<3;w++){const col=RB[(r.c+w*2)%6],n=[46,30,16][w],z=[1,.62,.3][w];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let q=1,dx=Math.cos(a),dy=Math.sin(a);
      if(r.k===1){dx=Math.pow(Math.sin(a),3);dy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16}else if(r.k===2){const m=i%(n/5)/(n/5);q=.5+.5*Math.abs(1-2*m)}else if(r.k===3)q=.65+.35*Math.cos(5*a);
      fx.push({x:r.x,y:r.ty,vx:dx*q*z*185*U,vy:dy*q*z*185*U,t:0,l:1.7-w*.15,r:(4.4-w*.5)*U,c:i%4?col:'#fff',f:1})}}}
  function fin(){if(!E.alive)return;const msg='Tu as allumé la forêt, le village et le ciel. Les animaux ont tous leur cadeau !';E.stop();if(opt.test){closeSheet();return}gameEnd(k,'etoiles',true,5,msg)}
  /* ---------- décor ---------- */
  function layers(){const w=900,r=rand(wi+5);LY={sky:layer(2,E.H,(x,a,h)=>{const g=x.createLinearGradient(0,0,0,h*.85);Z.sky.forEach((q,i)=>g.addColorStop(i/2,q));x.fillStyle=g;x.fillRect(0,0,2,h)}),
    far:layer(w,E.H,(x,a,h)=>{x.fillStyle='#fff';for(let i=0;i<90;i++){x.globalAlpha=.3+r()*.7;x.beginPath();x.arc(r()*w,r()*h*.55,.7+r()*1.5,0,7);x.fill()}x.globalAlpha=1;if(Z.cloud){for(let i=0;i<9;i++)puffy(x,i*100+30,h*(.5+r()*.2),34+r()*26,'rgba(255,220,255,.16)')}else{N.peaks(x,w,h,h*.66,h*.18,Z.far,'rgba(255,255,255,.62)',r)}}),
    mid:layer(w,E.H,(x,a,h)=>{if(Z.cloud){for(let i=0;i<10;i++)puffy(x,i*90+45,h*(.74+r()*.06),46+r()*22,'rgba(214,180,255,.35)');return}ridge(x,w,h,h*.72,h*.025,[[1,2,1],[3,1,.5]],Z.mid);for(let i=0;i<20;i++)pine(x,25+i*43+r()*10,h*.75,46+r()*44,Z.tree,'rgba(255,255,255,.45)')})}}
  function puffy(x,X,Y,r,col){x.fillStyle=col;x.beginPath();x.arc(X-r,Y,r*.7,0,7);x.arc(X,Y-r*.4,r,0,7);x.arc(X+r,Y,r*.75,0,7);x.arc(X,Y+r*.25,r*.9,0,7);x.fill()}
  /* version endormie (assombrie) d'une image, faite une fois */
  const DK={};function dark(n){const i=spr(n);if(!i)return null;if(!DK[n]){const v=document.createElement('canvas');v.width=i.naturalWidth;v.height=i.naturalHeight;const x=v.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(34,22,92,.62)';x.fillRect(0,0,v.width,v.height);v.naturalWidth=v.width;v.naturalHeight=v.height;DK[n]=v}return DK[n]}
  const im=(n,x,y,h,rot,dk)=>{const i=dk?dark(n):spr(n);if(!i)return;const w=h*i.naturalWidth/i.naturalHeight;if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(i,-w/2,-h,w,h);c.restore()}else c.drawImage(i,x-w/2,y-h,w,h)};
  function glow(x,y,r,q){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${q},.6)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
  function starI(x,y,s,a){const i=spr('nu-etoile');if(i){c.save();c.translate(x,y);c.rotate(a||0);c.drawImage(i,-s/2,-s/2,s,s*.97);c.restore()}}
  function bg(){const W=E.W,H=E.H;if(!LY)layers();c.drawImage(LY.sky,0,0,W,H);const mx=W*.8,my=H*.2;glow(mx,my,110*U,'255,244,205');c.fillStyle='#fff4d2';c.beginPath();c.arc(mx,my,38*U,0,7);c.fill();c.fillStyle='rgba(215,190,140,.35)';c.beginPath();c.arc(mx-11*U,my-7*U,7*U,0,7);c.arc(mx+12*U,my+9*U,9*U,0,7);c.fill();
    const tile=(L,f)=>{const o=((sc*f)%900+900)%900;for(let x=-o;x<W;x+=900)c.drawImage(L,x,0,900,H)};tile(LY.far,.12);tile(LY.mid,.4);
    if(wi===2||mode==='art'){c.save();c.globalCompositeOperation='lighter';[['110,255,205',0],['255,130,220',2]].forEach(([q,o],n)=>{const y0=H*(.2+n*.1);c.beginPath();for(let x=-20;x<=W+20;x+=18)c.lineTo(x,y0+Math.sin(x*.012+tm*.5+o)*30);for(let x=W+20;x>=-20;x-=18)c.lineTo(x,y0+130+Math.sin(x*.01+tm*.4+o)*22);const g=c.createLinearGradient(0,y0-20,0,y0+140);g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.42,`rgba(${q},.32)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fill()});c.restore()}}
  function ground(){const W=E.W,H=E.H;if(Z.cloud){for(let i=-1;i<W/(90*U)+2;i++){const X=i*90*U-(sc%(90*U)),q=Math.floor(sc/(90*U))+i;puffy(c,X,H*.9+(((q*37)%5+5)%5)*5*U,62*U,Z.gr[1])}for(let i=-1;i<W/(90*U)+2;i++){const X=i*90*U-(sc%(90*U))+40*U,q=Math.floor(sc/(90*U))+i;puffy(c,X,H*.96+(((q*53)%4+4)%4)*5*U,64*U,Z.gr[0])}return}
    const g=c.createLinearGradient(0,H*.8,0,H);g.addColorStop(0,Z.gr[0]);g.addColorStop(1,Z.gr[1]);c.fillStyle=g;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+12;x+=12)c.lineTo(x,gy(x));c.lineTo(W,H);c.fill()}
  function objects(){for(const o of obj){const x=o.x-sc;if(x<-160*U||x>E.W+160*U)continue;const y=o.y;
      if(o.k==='l'){if(o.d)glow(x,y-70*U,130*U,'255,220,120');const b=o.d?1+Math.max(0,.25-o.t)*.8:1+Math.sin(tm*3)*.02;c.save();c.translate(x,y);c.scale(b,b);
        if(Z.lum==='sapin')im(o.d?'dc-sapin':'im-sapin',0,0,142*U);else if(Z.lum==='maison'){{im(o.i%2?'tr-maison-r':'tr-maison-b',0,0,128*U,0,!o.d)}}else{if(!o.d)c.globalAlpha=.6;starI(0,-88*U+Math.sin(tm*2+o.i)*5*U,(o.d?112:96)*U,o.d?Math.sin(tm*3)*.15:.3)}c.restore();c.globalAlpha=1;
        if(!o.d){c.font=`700 ${22*U}px Fredoka,Nunito,sans-serif`;c.fillStyle='#fff';c.textAlign='center';for(let i=0;i<3;i++){const q=(tm*.5+i/3)%1;c.globalAlpha=1-q;c.fillText('z',x+(36+q*26)*U,y-(130+q*44)*U)}c.globalAlpha=1}
        else if(!rm&&Math.random()<.12)fx.push({x:x+(Math.random()-.5)*90*U,y:y-Math.random()*130*U,vx:0,vy:-20,t:0,l:.8,r:2.5*U,c:RB[Math.floor(Math.random()*6)]})}
      else{const j=o.ok?Math.abs(Math.sin(o.t*7))*26*U:0;im(o.n,x,y-j,108*U);
        if(!o.d){const by=y-150*U+Math.sin(tm*3)*4*U;c.fillStyle='#fff';c.beginPath();c.arc(x+34*U,by,33*U,0,7);c.arc(x+16*U,by+36*U,7*U,0,7);c.arc(x+8*U,by+48*U,4*U,0,7);c.fill();im('nl-cadeau',x+34*U,by+22*U,44*U)}
        else if(!o.ok){const q=cl(o.t/.9,0,1),X=(o.gx)+(x-o.gx)*q,Y=o.gy+(y-90*U-o.gy)*q;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(X-22*U,Y-70*U);c.lineTo(X,Y-34*U);c.lineTo(X+22*U,Y-70*U);c.stroke();c.fillStyle='#ff6b8a';c.beginPath();c.arc(X,Y-68*U,30*U,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X,Y-68*U,11*U,Math.PI,0);c.fill();im('nl-cadeau',X,Y+8*U,44*U)}
        else im('nl-cadeau-o',x+46*U,y-j*.4,48*U)}}}
  function sled(){const x=S.x,y=S.y;
    /* arc-en-ciel */
    if(trail.length>2){c.lineCap='round';c.lineJoin='round';const w=(turbo>0?9:6.5)*U;RB.forEach((q,i)=>{c.strokeStyle=q;c.globalAlpha=.85;c.lineWidth=w;c.beginPath();trail.forEach((p,j)=>{const X=p[0]-(sc-p[2]),Y=p[1]+(i-2.5)*w*.92+Math.sin(j*.3+tm*4)*2;j?c.lineTo(X,Y):c.moveTo(X,Y)});c.stroke()});c.globalAlpha=1}
    const bob=Math.sin(tm*4)*3*U;c.save();c.translate(x,y+bob);c.rotate(S.r);if(turbo>0)glow(0,0,130*U,'255,230,120');
    c.strokeStyle='#8a5a34';c.lineWidth=3*U;c.beginPath();c.moveTo(44*U,14*U);c.quadraticCurveTo(70*U,24*U,84*U,8*U);c.stroke();
    const P=POSE(S.hap>0?'hello':'');if(ok(P))c.drawImage(P,-58*U,-74*U,92*U,92*U);
    im('tr-traineau',-6*U,46*U,72*U);im('tr-renne',100*U,44*U+Math.sin(tm*9)*3*U,84*U,Math.sin(tm*9)*.05);c.restore()}
  function frame(dt){tm+=dt;if(S.hap>0)S.hap-=dt;if(turbo>0)turbo-=dt;if(M)M.tick(dt);const W=E.W,H=E.H;
    const v=mode==='art'?18:(turbo>0?300:138)*U;sc+=v*dt;
    if(mode!=='art'){wt+=dt;if(down===null){S.ty+=Math.sin(tm*.9)*.25*U}const ox=S.x,oy=S.y;S.x+=(S.tx-S.x)*Math.min(1,dt*6);S.y+=(S.ty-S.y)*Math.min(1,dt*6);S.r+=(cl((S.y-oy)/Math.max(dt,.001)*.0009,-.35,.35)-S.r)*Math.min(1,dt*7);trail.push([S.x-46*U,S.y+18*U,sc]);while(trail.length&&trail[0][0]-(sc-trail[0][2])<-60)trail.shift();
      if(sc+W>next&&queue.length){const t=queue.shift(),i=obj.length;const X=sc+W+110*U;obj.push({k:t,x:X,y:Z.cloud?H*.85:gy(X-sc)+10*U,i,n:Z.an[i%3],t:0});next=sc+W+420*U}
      for(const o of obj){o.t+=dt;if(!Z.cloud)o.y=gy(o.x-sc)+10*U;const x=o.x-sc;if(!o.d){const near=Math.abs(x-S.x)<78*U&&(S.y>H*.44||wt>42);if(near)wake(o);else if(x<-110*U&&!o.out){o.out=1;queue.push(o.k)}}}
      obj=obj.filter(o=>o.x-sc>-260*U);
      stT-=dt*(turbo>0?2:1);if(stT<0&&mode==='fly'){stT=1.9;const q=Math.floor(Math.random()*4),X=sc+W+30,y0=H*(.24+Math.random()*.3);if(Math.random()<.14&&turbo<=0)st.push({x:X+60,y:H*.3,big:1});else for(let i=0;i<7;i++){if(q===0)st.push({x:X+i*34*U,y:y0+Math.sin(i*.9)*46*U});else if(q===1){const a=i/7*6.28;st.push({x:X+90*U+Math.cos(a)*56*U,y:y0+Math.sin(a)*56*U})}else if(q===2)st.push({x:X+i*32*U,y:y0-Math.sin(Math.PI*i/6)*90*U});else{const a=i/7*6.28;st.push({x:X+90*U+Math.pow(Math.sin(a),3)*66*U,y:y0-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a))/16*62*U})}}
        if(Math.random()<.6)bub.push({x:X+200*U,y:H*(.2+Math.random()*.35),r:(24+Math.random()*16)*U})}
      for(const s of st)if(!s.g){const dx=s.x-sc-S.x,dy=s.y-S.y;if(turbo>0&&Math.hypot(dx,dy)<190*U){s.x-=dx*dt*9;s.y-=dy*dt*9}if((dx>-70*U&&dx<130*U&&Math.abs(dy)<58*U))star(s)}st=st.filter(s=>!s.g&&s.x-sc>-60);
      for(const b of bub)if(!b.g&&Math.abs(b.x-sc-S.x-20*U)<80*U+b.r&&Math.abs(b.y-S.y)<46*U+b.r){b.g=1;spark(b.x-sc,b.y,16,['#fff','#e8dcff'],110);snd(400,800,.16,'sine',.1);S.hap=.8}bub=bub.filter(b=>!b.g&&b.x-sc>-90)}
    bg();for(const b of bub)puffy(c,b.x-sc,b.y,b.r,'rgba(255,255,255,.88)');objects();ground();
    if(mode!=='art'){for(const s of st){const x=s.x-sc;if(s.big){glow(x,s.y,80*U,'255,240,140');starI(x,s.y,66*U,tm*3)}else starI(x,s.y+Math.sin(tm*4+s.x)*3,34*U,Math.sin(tm*3+s.x)*.2)}sled()}
    else{const an=['orc-ourson','orc-lapin','orc-grenouille','orc-poussin'];an.forEach((n,i)=>im(n,W*(.12+i*.25)+(i>1?W*.0:0),H*.98-Math.abs(Math.sin(tm*4+i))*14*U,84*U));const P=POSE(Math.floor(tm*3)%2?'love':'hello');if(ok(P)){const s=150*U;c.drawImage(P,W/2-s/2,H*.89-s-Math.abs(Math.sin(tm*4))*12*U,s,s)}
      for(const r of rk){r.y-=dt*620*U;if(!r.g)fx.push({x:r.x+(Math.random()-.5)*5,y:r.y,vx:0,vy:40,t:0,l:.4,r:2.6*U,c:'#ffe45c'});if(r.y<=r.ty&&!r.g){r.g=1;boom(r)}}rk=rk.filter(r=>!r.g)}
    for(const e of fx){e.t+=dt;if(e.f){e.vx*=1-dt*1.7;e.vy=e.vy*(1-dt*1.7)+42*dt}else e.vy+=130*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const a=1-e.t/e.l;if(a>0){c.globalAlpha=Math.min(1,a*1.6);c.fillStyle=e.c;c.beginPath();c.arc(e.x,e.y,e.r*(e.f?1:a),0,7);c.fill()}}c.globalAlpha=1;fx=fx.filter(e=>e.t<e.l);if(fx.length>500)fx.splice(0,fx.length-500);
    if(!rm){c.fillStyle='#fff';for(let i=0;i<36;i++){const z=.4+(i%5)*.16,x=(((i*97.3-sc*.5*z)%W)+W)%W,y=(i*61.7+tm*34*z)%H;c.globalAlpha=.55*z;c.beginPath();c.arc(x,y,2.4*z,0,7);c.fill()}c.globalAlpha=1}
    if(fade>0){fade-=dt*1.3;c.fillStyle=`rgba(255,255,255,${cl(fade,0,1)})`;c.fillRect(0,0,W,H)}else if(fade<=-1){fade-=dt*1.2;c.fillStyle=`rgba(255,255,255,${cl(-fade-1,0,1)})`;c.fillRect(0,0,W,H)}}
  world(0);E.run(frame);
  window.__mmgN={E,id:'etoiles',t:{st:()=>({mode,wi,lum,cad,stars,sx:S.x,sy:S.y,fw,obj:obj.map(o=>({k:o.k,x:o.x-sc,y:o.y,d:!!o.d}))}),world,sky}};
  return {stop:E.stop}}
window.MMG.push({id:'etoiles',gift:true,t:'Le Traîneau aux étoiles',d:'Vole, allume Noël et offre des cadeaux !',little:true,at:0,start:etoiles,pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><defs><linearGradient id="nge" x2="0" y2="1"><stop stop-color="#1a2468"/><stop offset="1" stop-color="#ffb4d8"/></linearGradient></defs><rect width="48" height="48" fill="url(#nge)"/><circle cx="38" cy="10" r="5" fill="#fff4d2"/>${RB.map((q,i)=>`<path d="M-2 ${37+i*1.8}Q16 ${20+i*1.8} 30 ${31+i*1.8}" fill="none" stroke="${q}" stroke-width="2"/>`).join('')}<path d="M9 8l1.4 3 3.2.4-2.4 2.2.7 3.2L9 15.2l-2.9 1.6.7-3.2-2.4-2.2 3.2-.4z" fill="#ffe45c"/></svg>`,'hello')});

/* ================= Le paquet des lutins ================= */
const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const gameOf=k=>window.MMG.find(x=>x.gift&&!!x.little===!!little2(k)),little2=k=>{try{return ageOf(k)<6}catch(e){return false}};
const seen={};
const L=window.LUTINS={ids:['turbo','etoiles'],
  on:()=>day()>='2026-12-24',
  wait:k=>!!k&&L.on()&&!k.lutGift,
  /* le 24 et le 25 décembre, les deux nouveaux jeux ne comptent pas dans les parties du jour */
  free:g=>L.ids.includes(g)&&(day()==='2026-12-24'||day()==='2026-12-25'),
  btn:k=>L.wait(k)?`<button class="nlbtn gift" data-lutins="open"><img src="img/nl-cadeau.webp" alt=""><span><b>🎁 Un cadeau des lutins !</b><small>Il est arrivé pour toi. Touche pour l’ouvrir</small></span></button>`:'',
  auto(k){if(!L.wait(k)||seen[k.id])return false;setTimeout(()=>{const x=kidOf(k.id);if(!L.wait(x)||seen[k.id]||window.__mmgN||!document.getElementById('dlg').hidden)return;seen[k.id]=1;L.open(x)},1200);return true},
  test(k){const g=gameOf(k);closeSheet();const r=g.start(k,{test:true});MMG_API.setGame(r)},
  reset(k){k=kidOf(k.id);delete k.lutGift;delete seen[k.id];commit()},
  /* 3 touches sur le ruban : le paquet tremble de plus en plus fort, puis s'ouvre */
  open(k,opt){k=kidOf(k.id)||k;const pr=little2(k),g=gameOf(k),rm=RM(),E=shell('Le cadeau des lutins',`<div class="say" role="status"></div>`),c=E.c,W=()=>E.W,H=()=>E.H;let n=0,tm=0,sh=0,fx=[],op=0;
    const s=document.createElement('style');s.textContent=`.ngx .gz{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:2;text-align:center;padding:0 20px;pointer-events:none}.ngx .gz h2{font:700 34px/1.1 Fredoka,Nunito,sans-serif;margin:0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.3)}.ngx .gz p{margin:0;font-size:18px;color:#fff}.ngx .gz .pk{pointer-events:auto;background:none;width:min(66vw,300px);padding:0}.ngx .gz .pk img{width:100%;display:block}.ngx .gz .el{display:flex;justify-content:center;gap:34vw;width:100%;margin-bottom:-40px}.ngx .gz .el img{height:150px}.ngx .gz .cardg{pointer-events:auto;width:min(80vw,320px);border-radius:32px;overflow:hidden;background:#fff;color:#2b2358;padding:0 0 18px;box-shadow:0 20px 50px rgba(0,0,0,.4)}.ngx .gz .cardg .mmgic{display:block;position:relative;width:100%;height:210px;overflow:hidden}.ngx .gz .cardg .mmgic>svg{position:absolute;inset:0;width:100%;height:100%}.ngx .gz .cardg .mmgic>img{position:absolute;left:50%;bottom:4px;width:170px;height:170px;object-fit:contain;transform:translateX(-50%)}.ngx .gz .cardg h2{color:#2b2358;text-shadow:none;font-size:30px;margin:14px 12px 4px}.ngx .gz .cardg p{color:#4c4577;margin:0 16px 14px}.ngx .gz .go{min-height:64px;padding:0 44px;border-radius:99px;background:#ff5d5d;color:#fff;font-size:24px;box-shadow:0 5px 0 #b83246}
      @media (prefers-reduced-motion:no-preference){.ngx .gz .pk img{animation:gzb 1.5s ease-in-out infinite}.ngx .gz .pk.s1 img{animation:gzs .5s ease-in-out infinite}.ngx .gz .pk.s2 img{animation:gzs .22s ease-in-out infinite}.ngx .gz .cardg,.ngx .gz .el img{animation:ngxin .6s cubic-bezier(.2,1.5,.5,1) backwards}.ngx .gz .el img:last-child{animation-delay:.15s}}
      @keyframes gzb{50%{transform:translateY(-12px) scale(1.03)}}@keyframes gzs{25%{transform:rotate(-5deg) scale(1.05)}75%{transform:rotate(5deg) scale(1.05)}}`;E.root.appendChild(s);
    const z=document.createElement('div');z.className='gz';z.innerHTML=`<h2>Un cadeau des lutins pour ${MMG_API.esc(k.name)} !</h2><button class="pk" aria-label="Ouvrir le paquet"><img src="img/nl-cadeau.webp" alt=""></button><p>Touche le paquet !</p>`;E.root.appendChild(z);
    talk('Les lutins ont travaillé toute la nuit. Ce cadeau est pour toi ! Touche le paquet !');
    const RBC=['#ff5d5d','#ffd23f','#5de0a0','#8fd3ff','#ff9ecb','#fff'],conf=(m,v)=>{for(let i=0;i<m;i++){const a=Math.random()*7,q=v*(.3+Math.random());fx.push({x:W()/2,y:H()/2,vx:Math.cos(a)*q,vy:Math.sin(a)*q-160,t:0,l:2+Math.random()*1.6,r:4+Math.random()*6,c:RBC[i%6],a:Math.random()*6})}};
    const b=z.querySelector('.pk');b.onclick=()=>{if(op)return;n++;vib(40*n);[523,659,784][n-1]&&snd([523,659,784][n-1],[1046,1318,1568][n-1],.3,'triangle',.16);conf(14*n,200);b.className='pk s'+n;if(n<3){z.querySelector('p').textContent=n===1?'Encore !':'Encore une fois !';talk(n===1?'Encore !':'Encore une fois !');return}
      op=1;b.querySelector('img').src='img/nl-cadeau-o.webp';b.className='pk';conf(rm?40:150,560);try{MMG_API.SFX.level()}catch(e){}
      E.later(()=>{if(!(opt&&opt.test)){const x=kidOf(k.id)||k;x.lutGift=day();try{commit()}catch(e){}}
        z.innerHTML=`<div class="el"><img src="img/nl-lutin-r.webp" alt=""><img src="img/nl-lutin-e.webp" alt=""></div><div class="cardg">${g.pic(k).replace('preserveAspectRatio="none"','preserveAspectRatio="xMidYMid slice"')}<h2>${g.t}</h2><p>${pr?'Un jeu rien que pour toi, fabriqué par les lutins.':'Le Grand Nuage Grognon a volé les cadeaux des lutins. À toi de le rattraper !'}</p><button class="go">Jouer !</button></div>`;conf(rm?20:90,480);
        talk(pr?'Un nouveau jeu ! Le Traîneau aux étoiles ! Ton mochi va voler dans le ciel. Appuie sur le bouton rouge !':'Un nouveau jeu ! Mochi Turbo ! Fonce et rattrape le Grand Nuage Grognon !');
        z.querySelector('.go').onclick=()=>{const x=kidOf(k.id)||k;closeSheet();if(opt&&opt.test)L.test(x);else startGame(x,g.id)}},1300)};
    E.run(dt=>{tm+=dt;const w=W(),h=H(),q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#10184f');q.addColorStop(1,'#7a2f63');c.fillStyle=q;c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.rotate(rm?0:tm*.12);c.fillStyle='rgba(255,226,140,.10)';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(h,-h*.12);c.lineTo(h,h*.12);c.fill()}c.restore();
      c.fillStyle='#fff';for(let i=0;i<50;i++){const y=(i*53+tm*(20+i%5*9))%h,x=(i*83+Math.sin(tm+i)*16)%w;c.globalAlpha=.3+(i%4)*.15;c.beginPath();c.arc(x,y,1.4+i%3,0,7);c.fill()}c.globalAlpha=1;
      for(const e of fx){e.t+=dt;e.vy+=420*dt;e.vx*=1-dt*.8;e.x+=e.vx*dt;e.y+=e.vy*dt;c.save();c.translate(e.x,e.y);c.rotate(e.a+e.t*6);c.fillStyle=e.c;c.globalAlpha=cl((e.l-e.t)*2,0,1);c.fillRect(-e.r,-e.r*.5,e.r*2,e.r);c.restore()}fx=fx.filter(e=>e.t<e.l)});
    MMG_API.setGame({stop:E.stop});window.__mmgN={E,id:'paquet',t:{st:()=>({n,op})}}}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lutins]');if(!b)return;const a=b.dataset.lutins,k=kidOf(b.dataset.id||window.__petKid&&window.__petKid());if(!k)return;
  if(a==='open')L.open(k);else if(a==='test')L.test(k);else if(a==='testp')L.open(k,{test:true});else if(a==='reset'){L.reset(k)}});
})();
