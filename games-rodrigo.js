/* Jeux de Rodrigo : chaque jeu se branche via window.MMG (voir CLAUDE.md, « Jeux branchés »).
   Deux jeux originaux, dessinés au canvas (aucune image externe sauf le mochi de l'enfant) :
   - fuite  « La Grande Fuite » : course infinie en 3 couloirs, vue de derrière, pseudo-3D.
   - plateau « Le Royaume des Nuages » : plateformes, 3 niveaux en tableaux de tuiles. */
window.MMG=window.MMG||[];
(function(){
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const snd=(f1,f2,d,ty,v,dl)=>{try{tone(f1,f2,d,ty,v,dl)}catch(e){}};
/* SFX et buzz vivent dans le bloc du script principal : sons refaits ici avec tone() (fonction globale) */
const FX={coin(){snd(1319,1319,.08,'triangle',.12);snd(1760,1760,.2,'triangle',.12,.08)},ouch(){snd(520,260,.25,'triangle',.14)},oups(){snd(400,220,.3,'triangle',.18)},level(){[523,659,784,1047,1319].forEach((f,i)=>snd(f,f*1.01,.28,'triangle',.16,i*.11))}};
const sfx=n=>{try{FX[n]()}catch(e){}};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
/* `game` est déclaré dans le bloc du script principal (hors d'atteinte d'ici) : chaque boucle s'arrête d'elle-même quand le dessin quitte la page ; l'objet est aussi exposé pour les tests */
const setGame=o=>{window.__mmgR=o;try{window.MMG_API&&MMG_API.setGame(o)}catch(e){}}; /* pont vers la variable game du script principal : la fermeture arrête la boucle */
function css(){if(document.getElementById('mmg-r-css'))return;const s=document.createElement('style');s.id='mmg-r-css';s.textContent=`
.mmg h3{margin:0 0 2px}.mmg .note{margin:2px 0 4px;font-size:14px}
.mmg .mmg-cv{image-rendering:auto;touch-action:none;background:#cfe8ff;-webkit-user-select:none;user-select:none}
.mmg .hp{margin:6px 4px;font-weight:800}
.mmg-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:4px}
.mmg-pad.pl{grid-template-columns:1fr 1fr 1.5fr}
.mmg-pad button{min-height:58px;font-size:24px;font-weight:800;border-radius:18px;border:0;background:rgba(255,255,255,.8);color:#5a4a86;box-shadow:0 4px 0 rgba(90,74,134,.18);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;font-family:inherit}
.mmg-pad button.on{transform:translateY(3px);box-shadow:0 1px 0 rgba(90,74,134,.18);background:#ffe0ef}
.mmg-pad .jmp{background:linear-gradient(#ffa6cf,#ff7fb6);color:#fff;font-size:20px}
.mmg-pad .jmp.on{background:#ff6aa8}`;document.head.appendChild(s)}
function canvasFit(cv,ratio,maxH){const W=cv.clientWidth||340;const H=Math.round(Math.min(W*ratio,maxH||1e4));const dpr=window.devicePixelRatio||1;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);return{ctx,W,H}}
function rrect(c,x,y,w,h,r){r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function starP(c,x,y,r,fill,edge){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=fill;c.fill();if(edge){c.lineWidth=Math.max(1,r*.14);c.strokeStyle=edge;c.lineJoin='round';c.stroke()}}
/* petite étoile kawaii (jaune pâle, joues roses) */
// Objets illustrés (planches Gemini de João) : l'ancien dessin reste tant que l'image n'est pas chargée.
const SPR={};function spr(n){const i=SPR[n]||(SPR[n]=Object.assign(new Image(),{src:`img/${n}.webp`}));return i.complete&&i.naturalWidth?i:null}
function kStar(c,x,y,r,t){const I=spr('nu-etoile');if(I){const w=r*2.5*Math.max(.25,Math.abs(Math.cos(t||0)));c.drawImage(I,x-w/2,y-r*1.25,w,r*2.42);return}c.save();c.translate(x,y);c.scale(Math.max(.25,Math.abs(Math.cos(t||0))),1);starP(c,0,0,r,'#ffe27a','#f2b440');if(r>6){c.fillStyle='#7a4b2a';c.beginPath();c.arc(-r*.18,-r*.02,r*.07,0,7);c.arc(r*.18,-r*.02,r*.07,0,7);c.fill();c.fillStyle='rgba(255,140,170,.6)';c.beginPath();c.arc(-r*.32,r*.14,r*.08,0,7);c.arc(r*.32,r*.14,r*.08,0,7);c.fill()}c.restore()}
/* mochi de secours si l'image n'est pas chargée */
function blob(c,x,y,w,h){c.fillStyle='#ffd3e6';rrect(c,x-w/2,y-h,w,h,w*.45);c.fill();c.fillStyle='#4a3b6b';c.beginPath();c.arc(x-w*.16,y-h*.55,w*.06,0,7);c.arc(x+w*.16,y-h*.55,w*.06,0,7);c.fill()}
function mochiImg(k){const i=new Image();try{i.src=monSrc(k,'')}catch(e){}return i}
/* poses dessinées du mochi de l'enfant (mêmes images que la chambre) : marche, saut, glissade, étourdi, peur, bonjour.
   Poses à partir du stade 3, expressions à tous les stades ; avec une tenue il n'y a que l'image de base. */
function mochiPoses(k){let src='';try{src=monSrc(k,'')}catch(e){}const base=mochiImg(k),m=/evo-([bp])(\d)\.webp$/.exec(src),L={},im=n=>{const i=new Image();i.src=`img/evo-${m[1]}${m[2]}-${n}.webp`;return i};
  if(m){const st=+m[2],poses=st>=3?['walk1','walk2','startled','sit','dizzy','hello','hold']:[];for(const n of poses.concat(['love','scared','fight','sad']))if(!(m[1]+st==='b6'&&/walk/.test(n)))L[n]=im(n)}
  return n=>{const i=n&&L[n];return ok(i)?i:base}}
window.MM_POSES=mochiPoses;
const ok=i=>i&&i.complete&&i.naturalWidth;
/* nuage d'orage grognon (personnage original de l'appli) */
function stormCloud(c,x,y,r,t,angry){const I=spr('fu-nuage');if(I){const w=r*2.7;c.drawImage(I,x-w/2,y-w*.36+Math.sin(t*4)*r*.05,w,w*.675);return}c.save();c.translate(x,y);
  if(angry){c.strokeStyle='#ffd23f';c.lineWidth=r*.09;c.lineJoin='round';for(const s of[-1,1]){if(Math.sin(t*9+s)>.2){c.beginPath();c.moveTo(s*r*.5,r*.45);c.lineTo(s*r*.38,r*.8);c.lineTo(s*r*.58,r*.8);c.lineTo(s*r*.45,r*1.15);c.stroke()}}}
  const g=c.createLinearGradient(0,-r,0,r*.6);g.addColorStop(0,'#9aa3c7');g.addColorStop(1,'#6c7299');c.fillStyle=g;
  c.beginPath();c.arc(-r*.55,0,r*.5,0,7);c.arc(0,-r*.3,r*.62,0,7);c.arc(r*.55,0,r*.5,0,7);c.arc(0,r*.18,r*.55,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.ellipse(-r*.24,-r*.12,r*.15,r*.17,0,0,7);c.ellipse(r*.24,-r*.12,r*.15,r*.17,0,0,7);c.fill();
  c.fillStyle='#2d2a4a';c.beginPath();c.arc(-r*.2,-r*.08,r*.08,0,7);c.arc(r*.2,-r*.08,r*.08,0,7);c.fill();
  c.strokeStyle='#2d2a4a';c.lineWidth=r*.07;c.lineCap='round';c.beginPath();c.moveTo(-r*.42,-r*.36);c.lineTo(-r*.1,-r*.26);c.moveTo(r*.42,-r*.36);c.lineTo(r*.1,-r*.26);c.stroke();
  c.beginPath();c.arc(0,r*.25,r*.14,Math.PI*1.15,Math.PI*1.85);c.stroke();
  c.fillStyle='rgba(255,150,180,.45)';c.beginPath();c.arc(-r*.45,r*.1,r*.08,0,7);c.arc(r*.45,r*.1,r*.08,0,7);c.fill();c.restore()}

/* ================= La Grande Fuite ================= */
function fuite(k){
  css();const best=glv(k,'fuiteBest',0);
  openSheet(`<div class="game mmg"><h3>La Grande Fuite</h3><p class="note">Glisse ◀ ▶ pour changer de couloir, ▲ pour sauter, ▼ pour glisser. Une flèche ? Tourne au bon moment !</p><canvas id="fcv" class="cv mmg-cv"></canvas><div class="hp"><span id="fd">0 m</span><span id="fs">0 ⭐</span><span>Record ${best} m</span></div><div class="mmg-pad">${[['l','◀','Couloir de gauche'],['u','▲','Sauter'],['d','▼','Glisser'],['r','▶','Couloir de droite']].map(([c,t,a])=>`<button data-mk="${c}" aria-label="${a}">${t}</button>`).join('')}</div><div class="acts" style="justify-content:center;margin-top:4px"><button class="link" data-close="1">Arrêter</button></div></div>`);
  const cv=document.getElementById('fcv'),{ctx:c,W,H}=canvasFit(cv,1.02,Math.max(260,innerHeight*.47)),MEI=mochiImg(k),POSE=mochiPoses(k),rm=RM();
  const ZC=2.6,ZMAX=34,HY=H*.33,GB=H*.93,LW=W*.29,JV=7.2,GR=21;
  let lane=0,px=0,py=0,vy=0,slideT=0,speed=7,dist=0,stars=0,tm=0,objs=[],nextSp=10,nextTurn=170+Math.random()*60,turn=null,heading=0,hvis=0,chase=0,chaseT=0,cvis=0,inv=0,shake=0,msg='',msgT=0,over=false,raf=0,last=performance.now(),gateN=40;
  const P=(x,y,z)=>{const s=ZC/(Math.max(z,-1.6)+ZC);return[W/2+(x-px*.45)*s*LW,HY+(GB-HY)*s-y*s*LW,s]};
  const say2=(t,d)=>{msg=t;msgT=d||1.1};
  /* motifs d'obstacles (z de départ = ZMAX) */
  const L3=[-1,0,1],rl=()=>L3[Math.floor(Math.random()*3)];
  const add=o=>objs.push(Object.assign({z:ZMAX},o));
  const row=(x,y,n,z0)=>{for(let i=0;i<n;i++)add({k:'star',x,y,z:ZMAX+(z0||0)+i*1.3})};
  const PAT=[
    ()=>{const x=rl();add({k:'log',x});row(x,1.35,1,0);row(x===0?1:0,.45,4,-2)},
    ()=>{for(const x of L3)add({k:'log',x});row(rl(),1.35,3,-1.3)},
    ()=>{add({k:'branch',x:0,w:3})},
    ()=>{const x=rl();add({k:'hole',x});add({k:'hole',x:x===1?0:x+1});row(x,1.2,2,-.6)},
    ()=>{const f=rl();for(const x of L3)if(x!==f)add({k:'wall',x});row(f,.45,5,0)},
    ()=>{row(rl(),.45,6,0)},
    ()=>{const x=rl();add({k:'branch',x,w:1});add({k:'log',x:x===-1?1:-1})},
    ()=>{for(const x of L3)add({k:'hole',x});row(0,1.25,2,-.6)}];
  const spawn=()=>{const n=dist<120?4:PAT.length;PAT[Math.floor(Math.random()*n)]()};
  const hurt=why=>{if(over||inv>0)return;sfx('ouch');vib(120);if(!rm)shake=.35;inv=1;speed=Math.max(7,speed*.9);
    if(chase>0){over=true;say2('Attrapé par le nuage !',3);finish();return}
    chase=1;chaseT=7;say2(why||'Oups ! Le nuage approche…',1.4)};
  const takeTurn=()=>{heading+=turn.dir;turn=null;stars++;sfx('coin');say2('Bien tourné !',.9)};
  const act=a=>{if(over)return;
    if((a==='l'||a==='r')&&turn&&turn.z<4.6&&turn.z>-.7&&(a==='l'?-1:1)===turn.dir){takeTurn();return}
    if(a==='l'&&lane>-1){lane--;snd(500,620,.07,'sine',.08)}
    if(a==='r'&&lane<1){lane++;snd(500,620,.07,'sine',.08)}
    if(a==='u'&&py<.05){vy=JV;slideT=0;snd(420,840,.13,'triangle',.08)}
    if(a==='d'){if(py>.05)vy=Math.min(vy,-14);slideT=.75;snd(300,180,.12,'sine',.07)}};
  /* commandes : glisser sur le dessin, boutons, flèches */
  let sx=0,sy=0,sw=false;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;sw=true});
  cv.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<26)return;sw=false;act(Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d'))});
  const up=()=>{sw=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  document.querySelectorAll('#sheet .mmg-pad button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');act(b.dataset.mk)});for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>b.classList.remove('on'))});
  const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',d:'r',z:'u',s:'d',' ':'u'};
  const onKey=e=>{const a=KM[e.key];if(!a||!cv.isConnected)return;e.preventDefault();if(!e.repeat)act(a)};
  window.addEventListener('keydown',onKey);
  const stop=()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',onKey);if(window.__mmgR&&window.__mmgR.stop===stop){window.__mmgR=null;try{window.MMG_API&&MMG_API.setGame(null)}catch(e){}}};
  function finish(){const m=Math.floor(dist),rb=glv(k,'fuiteBest',0),rec=m>rb;if(rec)glset(k,'fuiteBest',m);
    const st=Math.max(1,Math.min(5,1+Math.floor(m/250)+(stars>=25?1:0)));
    setTimeout(()=>{stop();if(cv.isConnected)gameEnd(k,'fuite',m>=200,st,`${m} mètres de fuite et ${stars} étoile${stars>1?'s':''}.${rec?' Nouveau record !':' Record : '+rb+' m'}`)},1100)}
  /* ---------- dessin ---------- */
  const quad=(a,b,d,e,fill)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath();c.fillStyle=fill;c.fill()};
  const DEC=Object.assign(new Image(),{src:'img/jeu-fuite.webp'});
  /* décor illustré : son horizon (36,3 % de l'image) est posé sur celui du jeu, il glisse un peu dans les virages */
  function sky(){if(ok(DEC)){const S=W*1.16,dx=Math.sin(hvis*1.3)*W*.07;c.drawImage(DEC,(W-S)/2-dx,HY-S*.363,S,Math.max(S,(H-HY)/.637));return}
    const g=c.createLinearGradient(0,0,0,HY+10);g.addColorStop(0,'#a9d8ff');g.addColorStop(1,'#ffe3f0');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#fff3c4';c.beginPath();c.arc(W*.78-hvis*W*.25%W,HY*.38,W*.07,0,7);c.fill();
    const off=((hvis*W*.9)%(W*1.4)+W*1.4)%(W*1.4);
    for(let i=-1;i<3;i++){const bx=i*W*.7-off*.5;c.fillStyle='#c9b8ec';c.beginPath();c.moveTo(bx,HY+2);c.quadraticCurveTo(bx+W*.2,HY-H*.2,bx+W*.4,HY+2);c.fill();c.fillStyle='#ead9ff';c.beginPath();c.moveTo(bx+W*.25,HY+2);c.quadraticCurveTo(bx+W*.45,HY-H*.13,bx+W*.65,HY+2);c.fill()}
    c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<4;i++){const x=((i*W*.42-off-tm*6)%(W*1.6)+W*1.6)%(W*1.6)-W*.3,y=HY*(.25+.15*(i%2));c.beginPath();c.arc(x,y,W*.05,0,7);c.arc(x+W*.05,y-W*.02,W*.06,0,7);c.arc(x+W*.11,y,W*.045,0,7);c.fill()}
    c.fillStyle='#fdf6ff';c.fillRect(0,HY,W,H-HY)}
  function road(zEnd){const zs=-1.4;
    quad(P(-1.75,0,zs),P(1.75,0,zs),P(1.75,0,zEnd),P(-1.75,0,zEnd),'#e9d2b0');
    const off=dist%2;for(let z=-off-1;z<zEnd;z+=2){const z2=Math.min(zEnd,z+1);if(z2<=zs)continue;quad(P(-1.5,0,Math.max(zs,z)),P(1.5,0,Math.max(zs,z)),P(1.5,0,z2),P(-1.5,0,z2),'#f3e0c2')}
    for(const s of[-1,1]){quad(P(s*1.5,0,zs),P(s*1.75,0,zs),P(s*1.75,0,zEnd),P(s*1.5,0,zEnd),'#b98b5e')}
    c.strokeStyle='rgba(185,139,94,.45)';c.lineWidth=2;for(const x of[-.5,.5]){const a=P(x,0,zs),b=P(x,0,zEnd);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
  function puffs(zEnd){const off=dist%1.6;for(let z=zEnd-((zEnd+off)%1.6);z>-1.3;z-=1.6)for(const s of[-1,1]){const[x,y,sc]=P(s*2.05,-.25,z);c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(x,y,LW*.32*sc,0,7);c.arc(x+s*LW*.25*sc,y+LW*.05*sc,LW*.25*sc,0,7);c.fill()}}
  function bamboo(x,z){const[a,b,s]=P(x,0,z),t=P(x,3.4,z)[1],w=Math.max(2,LW*.14*s);c.fillStyle='#8fcf8a';rrect(c,a-w/2,t,w,b-t,w/2);c.fill();c.fillStyle='#6fb56d';for(let i=1;i<4;i++){const yy=b-(b-t)*i/4;c.fillRect(a-w/2,yy-1,w,Math.max(1,w*.25))}
    c.fillStyle='#a6dc8f';c.beginPath();c.ellipse(a+w*1.2,t+(b-t)*.2,w*1.3,w*.45,-.5,0,7);c.ellipse(a-w*1.2,t+(b-t)*.4,w*1.3,w*.45,.5,0,7);c.fill()}
  function gate(z){const[l1,b1,s]=P(-1.95,0,z),[r1]=P(1.95,0,z),I=spr('fu-porte');if(I){const w=(r1-l1)/.552,h=w*.62;c.drawImage(I,l1-w*.234,b1-h*.985,w,h);return}const t=P(0,3,z)[1],w=Math.max(3,LW*.16*s);c.fillStyle='#ef7d6d';c.fillRect(l1-w/2,t,w,b1-t);c.fillRect(r1-w/2,t,w,b1-t);c.fillStyle='#e0604f';rrect(c,l1-w*1.6,t-w*.9,r1-l1+w*3.2,w*.9,w*.4);c.fill();c.fillStyle='#ef7d6d';c.fillRect(l1-w*.6,t+w*.6,r1-l1+w*1.2,w*.55)}
  function draw(o){const z=o.z;
    if(o.k==='star'){const[x,y,s]=P(o.x,o.y,z);kStar(c,x,y,LW*.17*s,tm*4+o.x);return}
    if(o.k==='log'){const[x1,y1,s]=P(o.x-.42,.5,z),[x2,y2]=P(o.x+.42,0,z),h=y2-y1,I=spr('fu-tronc');if(I){const w=(x2-x1)*1.14;c.drawImage(I,(x1+x2)/2-w/2,y2-w*.5,w,w*.522);return}c.fillStyle='#b07a4f';rrect(c,x1,y1,x2-x1,h,h*.5);c.fill();c.fillStyle='#c9925f';rrect(c,x1+h*.2,y1+h*.12,x2-x1-h*.4,h*.3,h*.15);c.fill();c.fillStyle='#e8c39a';c.beginPath();c.ellipse(x2-h*.32,y1+h/2,h*.3,h*.45,0,0,7);c.fill();c.strokeStyle='#b07a4f';c.lineWidth=Math.max(1,h*.06);c.beginPath();c.ellipse(x2-h*.32,y1+h/2,h*.15,h*.24,0,0,7);c.stroke();return}
    if(o.k==='branch'){const w=(o.w||1)/2,[x1,y1,s]=P(o.x-w*.95,1.05,z),[x2,y2]=P(o.x+w*.95,.72,z),g=P(o.x,0,z)[1],pw=Math.max(2,LW*.08*s),I=spr('fu-branche');if(I){c.fillStyle='#6f9a45';c.fillRect(x1-pw,y1,pw,g-y1);c.fillRect(x2,y1,pw,g-y1);const h=y2-y1,n=Math.max(1,Math.round(o.w||1)),u=(x2-x1)/n;c.fillStyle='#8fbb55';rrect(c,x1-pw*1.6,y1+h*.2,x2-x1+pw*3.2,h*.42,h*.2);c.fill();c.fillStyle='#6f9a45';c.fillRect(x1-pw*1.4,y1+h*.5,x2-x1+pw*2.8,h*.1);
      for(let i=0;i<n;i++){c.save();c.translate(x1+u*(i+.5),y1+h*.5);c.rotate(.4);const w=u*1.12;c.drawImage(I,-w/2,-w*.3,w,w*.603);c.restore()}return}c.fillStyle='#9b7b5a';c.fillRect(x1-pw,y1,pw,g-y1);c.fillRect(x2,y1,pw,g-y1);c.fillStyle='#7fbf6a';rrect(c,x1-pw,y1,x2-x1+pw*2,y2-y1,(y2-y1)/2);c.fill();c.fillStyle='#a9db8e';for(let i=0;i<5;i++){const lx=x1+(x2-x1)*(i+.5)/5;c.beginPath();c.ellipse(lx,y2+(y2-y1)*.2,(y2-y1)*.5,(y2-y1)*.25,.6,0,7);c.fill()}return}
    if(o.k==='hole'){const a=P(o.x-.48,0,z-.6),b=P(o.x+.48,0,z-.6),d=P(o.x+.48,0,z+.6),e=P(o.x-.48,0,z+.6);quad(a,b,d,e,'#6f78a8');const m=P(o.x,0,z);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(m[0],m[1],(b[0]-a[0])*.32,(a[1]-e[1])*.18,0,0,7);c.fill();return}
    if(o.k==='wall'){const[x1,y1,s]=P(o.x-.47,1.7,z),[x2,y2]=P(o.x+.47,0,z),w=x2-x1,h=y2-y1,I=spr('fu-mur');if(I){const W2=w*1.16;c.drawImage(I,x1+w/2-W2/2,y1,W2,h*1.01);return}c.fillStyle='#d9cbb8';rrect(c,x1,y1,w,h,w*.06);c.fill();c.strokeStyle='#bfae97';c.lineWidth=Math.max(1,w*.02);for(let i=1;i<4;i++){c.beginPath();c.moveTo(x1,y1+h*i/4);c.lineTo(x2,y1+h*i/4);c.stroke()}c.fillStyle='#5f6fa8';c.beginPath();c.moveTo(x1-w*.1,y1+h*.08);c.lineTo(x1+w/2,y1-h*.16);c.lineTo(x2+w*.1,y1+h*.08);c.fill();c.fillStyle='#ff9db5';c.beginPath();c.arc(x1+w/2,y1+h*.45,w*.13,0,7);c.fill();return}
    if(o.k==='gate'){gate(z);return}
    if(o.k==='bam'){bamboo(o.x,z)}}
  function turnScene(t){const z=t.z,zw=z+1.6,d=t.dir;
    quad(P(d*1.5,0,z),P(d*9,0,z),P(d*9,0,zw),P(d*1.5,0,zw),'#e9d2b0');quad(P(d*1.5,0,z+.25),P(d*9,0,z+.25),P(d*9,0,zw-.25),P(d*1.5,0,zw-.25),'#f3e0c2');
    const[x1,y1]=P(-1.8-(d<0?0:6),2.3,zw),[x2,y2]=P(1.8+(d>0?0:6),0,zw);c.fillStyle='#8fcf8a';c.fillRect(Math.min(x1,x2),y1,Math.abs(x2-x1),y2-y1);c.fillStyle='#6fb56d';const n=14;for(let i=0;i<n;i++){const xx=x1+(x2-x1)*i/n;c.fillRect(xx,y1,Math.max(1,(x2-x1)/n*.18),y2-y1)}
    const[ax,ay,s]=P(0,1.2,zw);arrow(ax,ay,LW*.9*s,d,'#ff7fb6')}
  function arrow(x,y,r,d,col){c.save();c.translate(x,y);c.scale(d,1);c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=Math.max(1.5,r*.1);c.lineJoin='round';c.beginPath();c.moveTo(-r*.6,-r*.22);c.lineTo(r*.1,-r*.22);c.lineTo(r*.1,-r*.5);c.lineTo(r*.65,0);c.lineTo(r*.1,r*.5);c.lineTo(r*.1,r*.22);c.lineTo(-r*.6,r*.22);c.closePath();c.fill();c.stroke();c.restore()}
  function player(){const[x,g,s]=P(px,0,0),y=g-py*LW,sz=W*.25,sl=slideT>0&&py<.05;
    c.fillStyle='rgba(80,60,120,.18)';c.beginPath();c.ellipse(x,g,sz*.36*(1-py*.2),sz*.09,0,0,7);c.fill();
    if(inv>0&&Math.floor(tm*14)%2)return;
    const bob=py<.05&&!sl?Math.abs(Math.sin(tm*14))*sz*.05:0,h=sl?sz*.55:sz,w=sl?sz*1.15:sz;
    const IM=POSE(over?'dizzy':inv>0?'dizzy':py>.05?'startled':sl?'sit':chase>0&&Math.floor(tm*3)%3===0?'scared':Math.floor(tm*9)%2?'walk1':'walk2'),hh=sl&&IM!==MEI?sz*.8:h,ww=sl&&IM!==MEI?sz*.9:w;
    if(ok(IM)){c.save();c.translate(x,y-bob);c.rotate(py>.05?-.08:Math.sin(tm*14)*.05);c.drawImage(IM,-ww/2,-hh*.98,ww,hh);c.restore()}else blob(c,x,y-bob,w*.7,h*.7)}
  /* ---------- boucle ---------- */
  const loop=t=>{if(!cv.isConnected){stop();return}
    const dt=Math.min(.05,(t-last)/1000);last=t;
    if(!over){tm+=dt;speed=Math.min(17,7+tm*.1);const mv=speed*dt;dist+=mv;
      px+=(lane-px)*Math.min(1,dt*16);
      vy-=GR*dt;py+=vy*dt;if(py<=0){py=0;vy=0}
      if(slideT>0&&py<.05)slideT-=dt;
      if(inv>0)inv-=dt;if(chaseT>0){chaseT-=dt;if(chaseT<=0){chase=0;say2('Ouf, le nuage est loin !',1)}}
      for(const o of objs){const z0=o.z;o.z-=mv;if(z0>0&&o.z<=0&&!o.done){o.done=1;const same=Math.abs(px-o.x)<(o.w?o.w/2+.1:.55);
        if(o.k==='star'){if(same&&Math.abs(py+.45-o.y)<.8){o.got=1;stars++;sfx('coin')}}
        else if(o.k==='log'&&same&&py<.35)hurt('Aïe, un tronc ! Saute (▲) !');
        else if(o.k==='hole'&&same&&py<.2)hurt('Un trou ! Saute (▲) !');
        else if(o.k==='branch'&&same&&!(slideT>0&&py<.2))hurt('Une branche ! Glisse (▼) !');
        else if(o.k==='wall'&&same)hurt('Un mur ! Change de couloir !')}}
      objs=objs.filter(o=>o.z>-1.6&&!o.got);
      if(turn){turn.z-=mv;if(turn.z<-.7){hurt('Raté le virage !');heading+=turn.dir;turn=null}}
      if(!turn){nextSp-=mv;if(nextSp<=0){spawn();nextSp=Math.max(6.5,13-tm*.07)+Math.random()*4}
        nextTurn-=mv;if(nextTurn<=0&&objs.every(o=>o.k!=='wall'||o.z<ZMAX-6)){turn={z:ZMAX,dir:Math.random()<.5?-1:1};nextTurn=200+Math.random()*120;snd(700,900,.15,'triangle',.06)}}
      if(--gateN<=0){gateN=400;add({k:'gate',x:0})}
      if(msgT>0)msgT-=dt}
    hvis+=(heading-hvis)*Math.min(1,dt*5);cvis+=((over?1.4:chase)-cvis)*Math.min(1,dt*3);if(shake>0)shake-=dt;
    c.save();if(shake>0&&!rm)c.translate((Math.random()-.5)*10*shake,(Math.random()-.5)*10*shake);
    sky();const zEnd=turn?turn.z+1.6:ZMAX;puffs(zEnd);road(zEnd);
    const bam=[];const off=dist%3;for(let z=zEnd-((zEnd+off)%3);z>-1.4;z-=3)for(const s of[-1,1])bam.push({k:'bam',x:s*2.3,z});
    const list=objs.filter(o=>o.z<=zEnd+.1).concat(bam).sort((a,b)=>b.z-a.z);
    if(turn)turnScene(turn);
    for(const o of list)if(o.z>0||o.k==='hole')draw(o);
    player();
    for(const o of list)if(o.z<=0&&o.k!=='hole')draw(o);
    /* le nuage d'orage : loin = il dépasse à peine en bas, proche = juste derrière toi */
    const cr=W*(.11+.07*cvis),cxp=W/2-W*.22+Math.sin(tm*2)*W*.02,cyp=H+cr*.35-(cr*1.3+H*.08)*cvis;stormCloud(c,cxp,cyp,cr,tm,cvis>.5);
    if(turn&&turn.z<22){const inw=turn.z<4.6,p=1+Math.sin(tm*12)*.08;arrow(W/2,H*.14,W*.13*p,turn.dir,inw?'#58c26b':'#ff8a3d');c.font=`800 ${Math.round(W*.05)}px system-ui,sans-serif`;c.textAlign='center';c.fillStyle='#5a4a86';c.fillText(inw?(turn.dir<0?'Maintenant : ◀ !':'Maintenant : ▶ !'):'Virage !',W/2,H*.26)}
    if(msgT>0){c.globalAlpha=Math.min(1,msgT*2);c.font=`800 ${Math.round(W*.048)}px system-ui,sans-serif`;c.textAlign='center';const mw=c.measureText(msg).width+24;c.fillStyle='rgba(255,255,255,.9)';rrect(c,W/2-mw/2,H*.36,mw,W*.08,14);c.fill();c.fillStyle='#5a4a86';c.fillText(msg,W/2,H*.36+W*.056);c.globalAlpha=1}
    c.restore();
    const fd=document.getElementById('fd'),fs=document.getElementById('fs');if(fd){fd.textContent=Math.floor(dist)+' m';fs.textContent=stars+' ⭐'}
    raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  setGame({stop,t:{st:()=>({lane,px,py,slideT,dist,stars,chase,over}),hit:()=>{inv=0;hurt('test')}}});
}

/* ================= Le Royaume des Nuages ================= */
/* Tuiles : # sol, = nuage solide, ? bloc-surprise (fleur), * étoile, m champignon-grognon, b oiseau grognon, C lanterne de pierre (reprise), F drapeau-lanterne (arrivée), P départ */
const LEVELS=[
  ["............................................................",
   "............................................................",
   "............................................................",
   "............................................................",
   "............................................................",
   "............................................................",
   "......?.?...................***.........???.......b.........",
   "..................**.......=====....***.....................",
   "............***.....................................***.....",
   "..P.....................m........C............m..........F..",
   "##################..################...#####################",
   "##################..################...#####################"],
  ["........................................................................",
   "........................................................................",
   "........................................................................",
   "........................................................................",
   ".....................***.........b......................................",
   "........................................................................",
   ".....???...............#........**..........???................b.**.....",
   "..............***.....##............................***.................",
   ".........***.........###........==...............................##.....",
   "..P.................####..m...........C..m................m.m....##..F..",
   "##############...#############......################...#################",
   "##############...#############......################...#################"],
  ["....................................................................................",
   "....................................................................................",
   "....................................................................................",
   ".......???..........................................................................",
   "........................b.....................................b.....................",
   "................................................***....................***..b.......",
   ".........................**....................=====...???..........................",
   "......=====..........**..==........**...***..................**..........#..........",
   ".....................==............##........................==.........##..........",
   "..P..........m..m...............m..##.......C....m...m..............m..###.......F..",
   "####################.........###########...#################.....###################",
   "####################.........###########...#################.....###################"],
];
const LV_NAME=['Les prés de nuages','Les escaliers du vent','Le palais des lanternes'];
function plateau(k){
  css();const best=glv(k,'nuagesBest',0);
  openSheet(`<div class="game mmg"><h3>Le Royaume des Nuages</h3><p class="note" id="pn">Saute sur les grognons, ouvre les blocs-fleurs, touche la lanterne ! (appui long = saut plus haut)</p><canvas id="pcv" class="cv mmg-cv"></canvas><div class="hp"><span id="ph">❤️❤️❤️</span><span id="ps">0 ⭐</span><span id="pl">Niveau 1/3</span><span>Record ${best} ⭐</span></div><div class="mmg-pad pl"><button data-mk="l" aria-label="Aller à gauche">◀</button><button data-mk="r" aria-label="Aller à droite">▶</button><button class="jmp" data-mk="j">Saut</button></div><div class="acts" style="justify-content:center;margin-top:4px"><button class="link" data-close="1">Arrêter</button></div></div>`);
  const cv=document.getElementById('pcv'),{ctx:c,W,H}=canvasFit(cv,.9,Math.max(240,innerHeight*.45)),MEI=mochiImg(k),POSE=mochiPoses(k),rm=RM();
  const T=H/12,VC=W/T,PW=.72,PH=.92,RUN=6,JV=16.5,GR=38;
  const SOL=new Set(['#','=','?','_']);
  let li=0,g,lw,items,foes,fx,flagX,startX,startY,cpX,cpOn,px,py,vx=0,vy=0,ground=false,coyote=0,jbuf=0,cut=false,face=1,hearts=3,inv=0,stars=0,total=0,camX=0,tm=0,shake=0,clear=0,over=false,raf=0,last=performance.now();
  const hold={l:0,r:0,j:0};
  function load(i){li=i;const L=LEVELS[i];g=L.map(r=>r.split(''));lw=g[0].length;items=[];foes=[];fx=[];cpOn=false;
    for(let r=0;r<12;r++)for(let col=0;col<lw;col++){const ch=g[r][col];if('#=?'.includes(ch))continue;if(ch==='.')continue;g[r][col]='.';
      if(ch==='*'){items.push({x:col+.5,y:r+.5});total++}else if(ch==='m')foes.push({k:'m',x:col+.1,y:r+.2,w:.8,h:.8,vx:-1.5,vy:0});else if(ch==='b')foes.push({k:'b',x0:col,y0:r,x:col,y:r,w:.8,h:.62,t:col});
      else if(ch==='C')cpX=col;else if(ch==='F')flagX=col;else if(ch==='P'){startX=col;startY=r}}
    for(let r=0;r<12;r++)for(let col=0;col<lw;col++)if(g[r][col]==='?')total++;
    spawnAt(startX);camX=0;const pl=document.getElementById('pl'),pn=document.getElementById('pn');if(pl)pl.textContent=`Niveau ${i+1}/3`;if(pn)pn.textContent=`Niveau ${i+1} : ${LV_NAME[i]}`}
  function spawnAt(x){px=x+.14;py=9.05;for(let r=0;r<12;r++)if(SOL.has(g[r][x])){py=r-PH-.01;break}vx=0;vy=0}
  const solid=(cx,cy)=>cx<0||cx>=lw?true:cy<0||cy>=12?false:SOL.has(g[cy][cx]);
  const say2=t=>{const pn=document.getElementById('pn');if(pn)pn.textContent=t};
  function hurt(){if(inv>0||clear||over)return;hearts--;inv=1.6;vy=-9;vx=-face*5;sfx('ouch');vib(120);if(!rm)shake=.3;hud();if(hearts<=0)lose()}
  function pit(){if(clear||over)return;hearts--;sfx('oups');vib(150);hud();if(hearts<=0){lose();return}inv=1.5;spawnAt(cpOn?cpX:startX)}
  function lose(){over=true;say2('Plus de cœurs… Le royaume t’attend !');setTimeout(()=>end(false),900)}
  function end(won){stop();if(!cv.isConnected)return;const rb=glv(k,'nuagesBest',0),rec=stars>rb;if(rec)glset(k,'nuagesBest',stars);
    const st=won?Math.max(1,Math.min(5,1+hearts+(stars>=total*.6?1:0))):Math.max(1,Math.min(5,1+li));
    gameEnd(k,'plateau',won,st,won?`Les 3 niveaux finis avec ${stars} étoile${stars>1?'s':''} et ${hearts} cœur${hearts>1?'s':''} !${rec?' Nouveau record !':''}`:`Arrivé au niveau ${li+1} avec ${stars} étoile${stars>1?'s':''}.${rec?' Nouveau record !':' Record : '+rb+' ⭐'}`)}
  const hud=()=>{const a=document.getElementById('ph'),b=document.getElementById('ps');if(a)a.textContent='❤️'.repeat(Math.max(0,hearts))+'🤍'.repeat(3-Math.max(0,hearts));if(b)b.textContent=stars+' ⭐'};
  function bump(cx,cy){if(g[cy]&&g[cy][cx]==='?'){g[cy][cx]='_';stars++;fx.push({k:'pop',x:cx+.5,y:cy-.4,t:0});sfx('coin');hud()}else snd(180,140,.06,'square',.05)}
  /* commandes */
  const press=(a,on)=>{if(a==='j'){if(on&&!hold.j)jbuf=.12;if(!on&&vy<0&&!cut){vy*=.45;cut=true}}hold[a]=on?1:0};
  document.querySelectorAll('#sheet .mmg-pad button').forEach(b=>{const a=b.dataset.mk;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');press(a,1)});for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{if(b.classList.contains('on')){b.classList.remove('on');press(a,0)}});b.addEventListener('contextmenu',e=>e.preventDefault())});
  const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'j',' ':'j',q:'l',d:'r',z:'j'};
  const kd=e=>{const a=KM[e.key];if(!a||!cv.isConnected)return;e.preventDefault();if(!e.repeat)press(a,1)},ku=e=>{const a=KM[e.key];if(!a)return;press(a,0)};
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
  /* toucher le dessin : moitié gauche/droite = avancer, haut = sauter (secours) */
  cv.addEventListener('pointerdown',e=>{e.preventDefault()});
  const stop=()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);if(window.__mmgR&&window.__mmgR.stop===stop){window.__mmgR=null;try{window.MMG_API&&MMG_API.setGame(null)}catch(e){}}};
  /* ---------- physique ---------- */
  function moveX(o,dx){o.x+=dx;const top=Math.floor(o.y+.02),bot=Math.floor(o.y+o.h-.02);if(dx>0){const cx=Math.floor(o.x+o.w);for(let r=top;r<=bot;r++)if(solid(cx,r)){o.x=cx-o.w-.001;return true}}else if(dx<0){const cx=Math.floor(o.x);for(let r=top;r<=bot;r++)if(solid(cx,r)){o.x=cx+1.001;return true}}return false}
  function moveY(o,dy){o.y+=dy;const l=Math.floor(o.x+.02),rr=Math.floor(o.x+o.w-.02);if(dy>0){const cy=Math.floor(o.y+o.h);for(let x=l;x<=rr;x++)if(solid(x,cy)&&cy>=0){o.y=cy-o.h-.001;return 1}}else if(dy<0){const cy=Math.floor(o.y);for(let x=l;x<=rr;x++)if(solid(x,cy)){o.y=cy+1.001;return -1}}return 0}
  const pl={get x(){return px},set x(v){px=v},get y(){return py},set y(v){py=v},w:PW,h:PH};
  function step(dt){
    const tv=(hold.r-hold.l)*RUN;if(tv)face=Math.sign(tv);vx+=(tv-vx)*Math.min(1,dt*(ground?14:7));
    if(jbuf>0)jbuf-=dt;if(coyote>0)coyote-=dt;
    if(jbuf>0&&(ground||coyote>0)){vy=-JV;ground=false;coyote=0;jbuf=0;cut=false;snd(420,840,.13,'triangle',.08);if(!hold.j){vy*=.45;cut=true}}
    vy=Math.min(22,vy+GR*dt);
    moveX(pl,vx*dt);const hitY=moveY(pl,vy*dt);
    if(hitY===1){ground=true;coyote=.09;vy=0}else{if(ground)coyote=.09;ground=false}
    if(hitY===-1){const cx=Math.floor(px+PW/2),cy=Math.floor(py-.5);bump(cx,cy);vy=1}
    if(py>12.5)pit();
    if(inv>0)inv-=dt;
    if(cpX!=null&&!cpOn&&px>cpX){cpOn=true;snd(660,990,.2,'triangle',.07);say2('Lanterne allumée : tu reprendras d’ici.')}
    for(const it of items)if(!it.got&&Math.abs(it.x-(px+PW/2))<.7&&Math.abs(it.y-(py+PH/2))<.8){it.got=1;stars++;sfx('coin');hud()}
    for(const f of foes){if(f.dead){f.dead-=dt;continue}if(Math.abs(f.x-px)>VC+3)continue;
      if(f.k==='m'){f.vy=Math.min(20,f.vy+GR*dt);if(moveX(f,f.vx*dt))f.vx*=-1;if(moveY(f,f.vy*dt)===1){f.vy=0;const ax=Math.floor(f.vx>0?f.x+f.w+.05:f.x-.05);if(!solid(ax,Math.floor(f.y+f.h+.1)))f.vx*=-1}if(f.y>13)f.dead=99}
      else{f.t+=dt;f.x=f.x0+Math.sin(f.t*.9)*2.4;f.y=f.y0+Math.sin(f.t*3.2)*.35}
      if(px<f.x+f.w&&px+PW>f.x&&py<f.y+f.h&&py+PH>f.y){
        if(vy>0&&py+PH-f.y<.5){f.dead=.45;f.flat=1;vy=hold.j?-15:-10;cut=false;stars++;hud();snd(300,120,.15,'square',.07);snd(900,1300,.1,'triangle',.06,.08);fx.push({k:'puff',x:f.x+f.w/2,y:f.y+f.h/2,t:0})}
        else hurt()}}
    foes=foes.filter(f=>!(f.dead<0));
    if(px+PW>flagX+.35&&!clear){clear=1.6;vx=0;sfx('level');say2(li<2?'Niveau réussi ! En route vers le suivant…':'Le Royaume des Nuages est sauvé !')}}
  /* ---------- dessin ---------- */
  const DEC=Object.assign(new Image(),{src:'img/jeu-nuages.webp'});
  /* décor illustré, défilement lent ; une image sur deux est retournée pour que les bords se rejoignent */
  function bg(){if(ok(DEC)){const w=H*DEC.naturalWidth/DEC.naturalHeight,o=camX*T*.15,i0=Math.floor(o/w);for(let i=i0;i*w-o<W;i++){c.save();c.translate(i*w-o,0);if(i%2){c.translate(w,0);c.scale(-1,1)}c.drawImage(DEC,0,0,w+1,H);c.restore()}return}
    const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#bfe2ff');gr.addColorStop(.7,'#ffe6f2');gr.addColorStop(1,'#fff4e0');c.fillStyle=gr;c.fillRect(0,0,W,H);
    const o1=camX*T*.15;for(let i=-1;i<6;i++){const x=i*W*.5-(o1%(W*.5));c.fillStyle='#e3d4fb';c.beginPath();c.ellipse(x+W*.25,H*.62,W*.2,H*.06,0,0,7);c.fill();c.fillStyle='#d2bff5';c.fillRect(x+W*.22,H*.44,W*.06,H*.16);c.beginPath();c.moveTo(x+W*.17,H*.46);c.lineTo(x+W*.25,H*.4);c.lineTo(x+W*.33,H*.46);c.fill();c.fillRect(x+W*.23,H*.36,W*.04,H*.05);c.beginPath();c.moveTo(x+W*.19,H*.37);c.lineTo(x+W*.25,H*.32);c.lineTo(x+W*.31,H*.37);c.fill()}
    const o2=camX*T*.35;c.fillStyle='rgba(255,255,255,.9)';for(let i=-1;i<7;i++){const x=i*W*.38-(o2%(W*.38)),y=H*(.12+.1*((i+20)%3));c.beginPath();c.arc(x,y,T*.7,0,7);c.arc(x+T*.8,y-T*.3,T*.9,0,7);c.arc(x+T*1.7,y,T*.65,0,7);c.fill()}}
  function tile(ch,col,r,x,y){const above=r>0&&SOL.has(g[r-1][col]);
    const I=ch==='#'?spr(above?'nu-terre':'nu-terre-h'):ch==='='?spr('nu-nuage'):ch==='?'?spr('nu-bloc'):null;
    if(I){if(ch==='#'){c.save();c.translate(x+(col%2?T+.5:0),y);if(col%2)c.scale(-1,1);c.drawImage(I,0,0,T+1,T+1);c.restore()}
      else if(ch==='=')c.drawImage(I,x-T*.28,y-T*.08,T*1.56,T*.95);
      else{const b=Math.sin(tm*3+col)*T*.04,w=T*1.06;c.drawImage(I,x-T*.03,y+T-w*1.364+b,w,w*1.364)}return}
    if(ch==='#'){c.fillStyle='#f2cfa3';c.fillRect(x,y,T+.5,T+.5);c.fillStyle='#e6b98a';c.beginPath();c.arc(x+T*.3,y+T*.62,T*.07,0,7);c.arc(x+T*.72,y+T*.35,T*.06,0,7);c.fill();
      if(!above){c.fillStyle='#8ed9a8';c.fillRect(x,y,T+.5,T*.32);c.beginPath();for(let i=0;i<3;i++)c.arc(x+T*(i+.5)/3,y+T*.3,T*.17,0,Math.PI);c.fill();c.fillStyle='#b6ecc6';c.fillRect(x,y,T+.5,T*.08)}}
    else if(ch==='='){c.fillStyle='#d6e6ff';rrect(c,x-1,y+T*.12,T+2,T*.8,T*.35);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+T*.28,y+T*.32,T*.3,0,7);c.arc(x+T*.7,y+T*.28,T*.32,0,7);c.fill()}
    else if(ch==='?'){const b=Math.sin(tm*3+col)*T*.04;c.fillStyle='#ffd88a';rrect(c,x+1,y+1+b,T-2,T-2,T*.22);c.fill();c.strokeStyle='#e8a94a';c.lineWidth=Math.max(1.5,T*.07);c.stroke();c.fillStyle='#ff9cc4';for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2+tm;c.beginPath();c.arc(x+T/2+Math.cos(a)*T*.16,y+T/2+b+Math.sin(a)*T*.16,T*.12,0,7);c.fill()}c.fillStyle='#fff3a6';c.beginPath();c.arc(x+T/2,y+T/2+b,T*.09,0,7);c.fill()}
    else if(ch==='_'){c.fillStyle='#e7dccd';rrect(c,x+1,y+1,T-2,T-2,T*.22);c.fill();c.strokeStyle='#cdbba5';c.lineWidth=Math.max(1.5,T*.07);c.stroke()}}
  function lantern(x,y,on){const I=spr('nu-lanterne');if(I){if(on){c.fillStyle='rgba(255,216,107,.4)';c.beginPath();c.arc(x+T*.5,y+T*.02,T*.85,0,7);c.fill()}c.globalAlpha=on?1:.6;c.drawImage(I,x-T*.06,y-T*.96,T*1.12,T*1.98);c.globalAlpha=1;return}c.fillStyle='#bdb7c9';c.fillRect(x+T*.4,y+T*.35,T*.2,T*.65);c.fillRect(x+T*.22,y+T*.9,T*.56,T*.1);rrect(c,x+T*.25,y+T*.05,T*.5,T*.38,T*.08);c.fill();c.beginPath();c.moveTo(x+T*.12,y+T*.1);c.lineTo(x+T*.5,y-T*.2);c.lineTo(x+T*.88,y+T*.1);c.fill();c.fillStyle=on?'#ffd86b':'#8f89a0';c.fillRect(x+T*.36,y+T*.14,T*.28,T*.2);if(on){c.fillStyle='rgba(255,216,107,.3)';c.beginPath();c.arc(x+T*.5,y+T*.24,T*.5,0,7);c.fill()}}
  function flag(x,y){const I=spr('nu-drapeau');if(I){const h=T*3.6,w=h*.4875;c.fillStyle='rgba(255,200,110,.28)';c.beginPath();c.arc(x+w*.72,y+T-h*.65,T*(.8+Math.sin(tm*2.5)*.05),0,7);c.fill();c.drawImage(I,x,y+T-h,w,h);return}const top=y-T*2.6;c.fillStyle='#9b7b5a';c.fillRect(x+T*.12,top,T*.14,y+T-top);c.fillStyle='#8ed9a8';c.beginPath();c.moveTo(x+T*.26,top+T*.1);c.lineTo(x+T*1.2,top+T*.35);c.lineTo(x+T*.26,top+T*.65);c.fill();
    const lx=x+T*.65,ly=top+T*1.35,sw=Math.sin(tm*2.5)*.12;c.save();c.translate(lx,ly-T*.55);c.rotate(sw);c.strokeStyle='#9b7b5a';c.lineWidth=2;c.beginPath();c.moveTo(-T*.45,0);c.lineTo(0,0);c.lineTo(0,T*.2);c.stroke();
    c.fillStyle='rgba(255,170,90,.35)';c.beginPath();c.arc(0,T*.62,T*.75,0,7);c.fill();c.fillStyle='#ff8a5c';c.beginPath();c.ellipse(0,T*.62,T*.36,T*.44,0,0,7);c.fill();c.strokeStyle='#e0603c';c.lineWidth=1.5;for(const s of[-.18,0,.18]){c.beginPath();c.ellipse(0,T*.62,T*.36*Math.abs(s)*3||1,T*.44,0,0,7);c.stroke()}c.fillStyle='#5a4a86';c.fillRect(-T*.2,T*.16,T*.4,T*.08);c.fillRect(-T*.2,T*1.02,T*.4,T*.08);c.restore()}
  function grump(f,x,y){const w=f.w*T,h=f.h*T;c.save();c.translate(x+w/2,y+h);if(f.flat)c.scale(1.25,.35);
    const I=spr('nu-champi');if(I){const H2=h*1.28;c.rotate(Math.sin(tm*8+f.x)*.06);c.drawImage(I,-H2*.473,-H2,H2*.946,H2);c.restore();return}
    const st=Math.sin(tm*10+f.x)*w*.08;c.fillStyle='#6f5a8f';c.beginPath();c.ellipse(-w*.2+st,-h*.05,w*.15,h*.08,0,0,7);c.ellipse(w*.2-st,-h*.05,w*.15,h*.08,0,0,7);c.fill();
    c.fillStyle='#fff1dc';rrect(c,-w*.3,-h*.6,w*.6,h*.52,w*.2);c.fill();
    const gc=c.createLinearGradient(0,-h,0,-h*.45);gc.addColorStop(0,'#c5b2ff');gc.addColorStop(1,'#9b86e3');c.fillStyle=gc;c.beginPath();c.ellipse(0,-h*.55,w*.52,h*.42,0,Math.PI,0);c.closePath();c.fill();
    c.fillStyle='#8ed9a8';c.beginPath();c.ellipse(w*.08,-h*1.02,w*.13,h*.06,-.6,0,7);c.fill();
    c.fillStyle='#3d3157';c.beginPath();c.arc(-w*.12,-h*.36,w*.055,0,7);c.arc(w*.12,-h*.36,w*.055,0,7);c.fill();c.strokeStyle='#3d3157';c.lineWidth=Math.max(1.5,w*.05);c.lineCap='round';c.beginPath();c.moveTo(-w*.22,-h*.5);c.lineTo(-w*.06,-h*.44);c.moveTo(w*.22,-h*.5);c.lineTo(w*.06,-h*.44);c.stroke();c.beginPath();c.arc(0,-h*.18,w*.08,Math.PI*1.15,Math.PI*1.85);c.stroke();c.restore()}
  function bird(f,x,y){const w=f.w*T,h=f.h*T,fl=Math.sin(tm*14+f.t)*.6,dir=Math.cos(f.t*.9)>0?1:-1;c.save();c.translate(x+w/2,y+h/2);c.scale(dir,1);if(f.flat)c.scale(1.2,.4);
    const I=spr('nu-oiseau');if(I){const w2=w*1.45;c.scale(1,1+fl*.12);c.drawImage(I,-w2/2,-w2*.41,w2,w2*.82);c.restore();return}
    c.fillStyle='#ffb3c7';c.beginPath();c.ellipse(0,0,w*.45,h*.5,0,0,7);c.fill();c.fillStyle='#ff95b1';c.beginPath();c.ellipse(-w*.08,-h*.1,w*.28,h*.18,-.3-fl,0,7);c.fill();
    c.fillStyle='#ffd166';c.beginPath();c.moveTo(w*.4,-h*.02);c.lineTo(w*.62,h*.06);c.lineTo(w*.4,h*.16);c.fill();
    c.fillStyle='#3d3157';c.beginPath();c.arc(w*.2,-h*.12,w*.06,0,7);c.fill();c.strokeStyle='#3d3157';c.lineWidth=Math.max(1.5,w*.05);c.lineCap='round';c.beginPath();c.moveTo(w*.08,-h*.32);c.lineTo(w*.3,-h*.24);c.stroke();c.restore()}
  function hero(){const x=(px-camX)*T,y=py*T,sz=T*1.9;if(inv>0&&Math.floor(tm*14)%2)return;const sq=ground&&Math.abs(vx)>.5?Math.abs(Math.sin(tm*14))*T*.06:0;
    const IM=POSE(over?'sad':clear?'hello':inv>0?'dizzy':!ground?(vy<0?'startled':'hold'):Math.abs(vx)>.5?(Math.floor(tm*9)%2?'walk1':'walk2'):'');
    if(ok(IM)){c.save();c.translate(x+PW*T/2,y+PH*T+T*.04-sq);c.scale(face,1);c.rotate(ground?0:-.1);c.drawImage(IM,-sz/2,-sz,sz,sz);c.restore()}else blob(c,x+PW*T/2,y+PH*T,PW*T,PH*T)}
  /* ---------- boucle ---------- */
  load(0);hud();
  const loop=t=>{if(!cv.isConnected){stop();return}
    const dt=Math.min(.033,(t-last)/1000);last=t;tm+=dt;
    if(!over){if(clear){clear-=dt;if(clear<=0){clear=0;if(li<2)load(li+1);else{over=true;setTimeout(()=>end(true),300)}}}else step(dt)}
    camX+=(Math.max(0,Math.min(lw-VC,px+PW/2-VC*.4))-camX)*Math.min(1,dt*8);if(shake>0)shake-=dt;
    c.save();if(shake>0&&!rm)c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);
    bg();const c0=Math.max(0,Math.floor(camX)),c1=Math.min(lw-1,Math.ceil(camX+VC));
    for(let r=0;r<12;r++)for(let col=c0;col<=c1;col++){const ch=g[r][col];if(ch!=='.')tile(ch,col,r,(col-camX)*T,r*T)}
    if(cpX!=null)lantern((cpX-camX)*T,9*T,cpOn);flag((flagX-camX)*T,9*T);
    for(const it of items)if(!it.got)kStar(c,(it.x-camX)*T,it.y*T+Math.sin(tm*3+it.x)*T*.06,T*.36,tm*3+it.x);
    for(const f of foes){if(f.dead>90)continue;const x=(f.x-camX)*T,y=f.y*T;if(x<-T*2||x>W+T)continue;f.k==='m'?grump(f,x,y):bird(f,x,y)}
    for(const e of fx){e.t+=dt;const x=(e.x-camX)*T,y=(e.y-e.t*2)*T;c.globalAlpha=Math.max(0,1-e.t*1.6);if(e.k==='pop')kStar(c,x,y,T*.4,e.t*10);else{c.fillStyle='#fff';for(let i=0;i<5;i++){const a=i*1.26;c.beginPath();c.arc(x+Math.cos(a)*e.t*T*2,e.y*T+Math.sin(a)*e.t*T*2,T*.15,0,7);c.fill()}}c.globalAlpha=1}
    fx=fx.filter(e=>e.t<.7);
    hero();c.restore();
    raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  setGame({stop,t:{st:()=>({li,px,py,hearts,stars,over,ground}),warp:()=>{if(!clear){px=flagX-.2;py=9-PH-.01;vy=0}}}});
}

/* ---------- icônes des tuiles (SVG maison) ---------- */
const PIC_F=`<span class="dp"><svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#cfe8ff"/><path d="M18 14h12l14 34H4z" fill="#f3e0c2"/><path d="M18 14h12l2 5H16z" fill="#e9d2b0"/><path d="M22.5 14l-3 34M25.5 14l3 34" stroke="#b98b5e" stroke-width="1.2" opacity=".6"/><g transform="translate(24 33)"><ellipse rx="7" ry="6.5" fill="#ffd3e6"/><circle cx="-2.4" cy="-1" r="1" fill="#4a3b6b"/><circle cx="2.4" cy="-1" r="1" fill="#4a3b6b"/></g><g transform="translate(11 41)"><circle cx="-4" r="4.6" fill="#8b93bd"/><circle cx="2" cy="-3" r="5.5" fill="#8b93bd"/><circle cx="7" r="4.4" fill="#8b93bd"/><path d="M-1-4l2 1M5-4l-2 1" stroke="#2d2a4a" stroke-width="1.2"/></g><path d="M30 6h7V3l6 5-6 5v-3h-7z" fill="#ff8a3d"/></svg></span>`;
const PIC_P=`<span class="dp"><svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#d9ecff"/><circle cx="12" cy="12" r="5" fill="#fff"/><circle cx="17" cy="10" r="6" fill="#fff"/><rect x="0" y="38" width="48" height="10" fill="#f2cfa3"/><rect x="0" y="36" width="48" height="4" fill="#8ed9a8"/><rect x="8" y="20" width="9" height="9" rx="2.5" fill="#ffd88a" stroke="#e8a94a" stroke-width="1.2"/><circle cx="12.5" cy="24.5" r="2.2" fill="#ff9cc4"/><rect x="36" y="12" width="1.6" height="24" fill="#9b7b5a"/><ellipse cx="41" cy="22" rx="3.6" ry="4.4" fill="#ff8a5c"/><g transform="translate(24 36)"><path d="M-6 0a6 5 0 0 1 12 0z" fill="#ad98ec"/><rect x="-3.5" y="-1" width="7" height="3" fill="#fff1dc"/></g><g transform="translate(23 21)"><ellipse rx="5.5" ry="5" fill="#ffd3e6"/><circle cx="-1.8" cy="-.8" r=".9" fill="#4a3b6b"/><circle cx="1.8" cy="-.8" r=".9" fill="#4a3b6b"/></g></svg></span>`;
window.MMG.push(
  {id:'fuite',t:'La Grande Fuite',d:'Cours, saute, glisse : fuis le nuage d’orage !',pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><rect width="48" height="48" fill="#cfe8ff"/><circle cx="38" cy="9" r="5" fill="#ffe27a"/><path d="M19 12h10l19 36H0z" fill="#f3e0c2"/><path d="M23 12l-6 36M25 12l6 36" stroke="#e2c79f" stroke-width="1"/><path d="M3 48V16M45 48V16" stroke="#7fc77a" stroke-width="2"/><g transform="translate(9 11)"><circle cx="-3" cy="0" r="4" fill="#8c94bd"/><circle cx="2" cy="-2" r="5" fill="#9aa3c7"/><circle cx="6" cy="1" r="4" fill="#8c94bd"/><circle cx="0" cy="0" r="1" fill="#2d2a4a"/><circle cx="4" cy="0" r="1" fill="#2d2a4a"/></g><path d="M30 18h7v-3l6 5-6 5v-3h-7z" fill="#ff7f50" stroke="#fff" stroke-width="1"/></svg>`,'walk1'),little:false,at:2,start:fuite},
  {id:'plateau',t:'Le Royaume des Nuages',d:'3 niveaux de sauts, blocs-fleurs et lanternes.',pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><rect width="48" height="48" fill="#d9ecff"/><circle cx="10" cy="10" r="5" fill="#fff"/><circle cx="16" cy="9" r="6" fill="#fff"/><circle cx="22" cy="11" r="4" fill="#fff"/><rect x="33" y="8" width="9" height="9" rx="2" fill="#ffd166" stroke="#e0a83a"/><circle cx="37.5" cy="12.5" r="2.2" fill="#ff8fc0"/><rect x="0" y="40" width="48" height="8" fill="#f2d9a8"/><rect x="0" y="38" width="48" height="3" fill="#8ed9a8"/><path d="M43 38V22" stroke="#8b6b4a" stroke-width="1.5"/><path d="M43 22h-6l3 4-3 4h6z" fill="#ff7f8f"/></svg>`,'startled','bottom:14px;left:44%'),little:false,at:3,start:plateau});
})();
