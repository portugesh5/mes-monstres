/* Cadeaux des lutins (Noël 2026) : outils communs des deux grands jeux plein écran (window.NGX) + « Mochi Turbo » (le grand).
   Mochi Turbo : jeu de vitesse original. Élan dans les pentes, loopings, tremplins, ressorts, boule turbo, 4 mondes, boss final.
   Niveaux décrits par build() (mètres de terrain mis bout à bout), physique au sol par vitesse tangentielle + pente. */
window.MMG=window.MMG||[];
(function(){
'use strict';
const kidOf=id=>MMG_API.kidOf(id); /* le script principal est dans un bloc : on passe par le pont */
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const ok=i=>i&&i.complete&&i.naturalWidth;
const SP={},spr=n=>{const i=SP[n]||(SP[n]=Object.assign(new Image(),{src:`img/${n}.webp`}));return ok(i)?i:null};
const snd=(f1,f2,d,ty,v,dl)=>{try{tone(f1,f2,d,ty,v,dl)}catch(e){}};
const vib=p=>{try{MMG_API.buzz(p)}catch(e){}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const save=()=>{try{commit(false)}catch(e){}};

/* ---------- musique : airs traditionnels du domaine public, joués par petites notes ---------- */
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);return 12*(+m[3]+1)+NN[m[1]]+(m[2]?1:0)},hz=m=>440*Math.pow(2,(m-69)/12);
/* « G4:3 » = sol, 3 croches ; bass = une fondamentale par mesure */
const AIRS={
  grelots:{bpm:176,bar:8,n:'E5:2 E5:2 E5:4 E5:2 E5:2 E5:4 E5:2 G5:2 C5:3 D5 E5:8 F5:2 F5:2 F5:3 F5 F5:2 E5:2 E5:2 E5 E5 E5:2 D5:2 D5:2 E5:2 D5:4 G5:4 E5:2 E5:2 E5:4 E5:2 E5:2 E5:4 E5:2 G5:2 C5:3 D5 E5:8 F5:2 F5:2 F5:3 F5 F5:2 E5:2 E5:2 E5 E5 G5:2 G5:2 F5:2 D5:2 C5:8',b:'C3 C3 C3 C3 F3 C3 D3 G3 C3 C3 C3 C3 F3 C3 G3 C3'},
  houx:{bpm:168,bar:8,n:'G5:3 F5 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5 E5 F5 D5 E5:3 D5 C5:2 B4:2 C5:4 G5:3 F5 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5 E5 F5 D5 E5:3 D5 C5:2 B4:2 C5:4 D5:3 E5 F5:2 D5:2 E5:3 F5 G5:2 D5:2 E5 F#5 G5:2 A5 B5 C6:2 B5:2 A5:2 G5:4 G5:3 F5 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 A5 A5 A5 A5 G5:3 F5 E5:2 D5:2 C5:4',b:'C3 C3 G3 C3 C3 C3 G3 C3 G3 C3 G3 G3 C3 C3 F3 C3'},
  voeux:{bpm:186,bar:6,n:'C6:2 C6 D6 C6 B5 A5:2 A5:2 A5:2 D6:2 D6 E6 D6 C6 B5:2 G5:2 G5:2 E6:2 E6 F6 E6 D6 C6:2 A5:2 G5 G5 A5:2 D6:2 B5:2 C6:4 G5:2',b:'C3 F3 D3 G3 E3 A3 D3 C3'},
  boss:{bpm:184,bar:8,n:'E4 E4 G4 E4 A#4 A4 G4:2 E4 E4 G4 E4 B4 A#4 A4 G4 E4 E4 G4 E4 A#4 A4 G4:2 D5 C5 B4 A4 G4 F#4 D#4:2',b:'E2 E2 E2 B2'},
  nuit:{bpm:92,bar:6,n:'G4:3 A4 G4:2 E4:6 G4:3 A4 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4 A4:2 G4:3 A4 G4:2 E4:6 A4:4 A4:2 C5:3 B4 A4:2 G4:3 A4 G4:2 E4:6 D5:4 D5:2 F5:3 D5 B4:2 C5:6 E5:6 C5:3 G4 E4:2 G4:3 F4 D4:2 C4:12',b:'C3 C3 C3 C3 G3 G3 C3 C3 F3 F3 C3 C3 F3 F3 C3 C3 G3 G3 C3 C3 C3 G3 C3 C3'},
  etoile:{bpm:120,bar:8,n:'C5:2 C5:2 G5:2 G5:2 A5:2 A5:2 G5:4 F5:2 F5:2 E5:2 E5:2 D5:2 D5:2 C5:4 G5:2 G5:2 F5:2 F5:2 E5:2 E5:2 D5:4 G5:2 G5:2 F5:2 F5:2 E5:2 E5:2 D5:4 C5:2 C5:2 G5:2 G5:2 A5:2 A5:2 G5:4 F5:2 F5:2 E5:2 E5:2 D5:2 D5:2 C5:4',b:'C3 F3 F3 G3 C3 G3 C3 G3 C3 F3 F3 G3'}};
function music(name,vol){const A=AIRS[name],ev={};let n=0;for(const w of A.n.split(' ')){const [a,d]=w.split(':');ev[n]=[hz(midi(a)),+(d||1)];n+=+(d||1)}
  const bs=A.b.split(' ').map(x=>hz(midi(x))),sp=30/A.bpm;let acc=0,i=-1;
  return {tick(dt){acc+=dt;while(acc>=sp){acc-=sp;i=(i+1)%n;const e=ev[i];if(e){snd(e[0],e[0],sp*e[1]*.95,'triangle',vol);snd(e[0]*2,e[0]*2,.06,'sine',vol*.4)}
    if(i%2===0){const r=bs[Math.floor(i/A.bar)%bs.length];snd(i%4?r*1.5:r,i%4?r*1.5:r,sp*1.6,'sine',vol*1.1)}}}}}

/* ---------- coquille plein écran : au-dessus de la feuille, retirée par stop() ---------- */
function css(){if(document.getElementById('ngx-css'))return;const s=document.createElement('style');s.id='ngx-css';s.textContent=`
.ngx{position:fixed;inset:0;z-index:900;overflow:hidden;background:#0c1236;color:#fff;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:Nunito,sans-serif}
.ngx canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ngx button{font-family:Fredoka,Nunito,sans-serif;font-weight:600;border:0;color:inherit;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}
.ngx .hud{position:absolute;left:12px;right:66px;top:calc(12px + env(safe-area-inset-top));display:flex;gap:6px;flex-wrap:wrap;font:600 17px Fredoka,Nunito,sans-serif;pointer-events:none}
.ngx .hud span{background:rgba(10,14,50,.62);border-radius:99px;padding:6px 12px;white-space:nowrap}
.ngx .xq{position:absolute;right:10px;top:calc(8px + env(safe-area-inset-top));width:48px;height:48px;border-radius:50%;background:rgba(10,14,50,.62);font-size:20px;z-index:3}
.ngx .pads{position:absolute;left:0;right:0;bottom:0;height:calc(168px + env(safe-area-inset-bottom));z-index:2}
.ngx .dpad{position:absolute;left:14px;bottom:calc(20px + env(safe-area-inset-bottom));width:156px;height:92px;border-radius:46px;background:rgba(255,255,255,.17);display:grid;grid-template-columns:1fr 1fr;place-items:center;font-size:32px;touch-action:none}
.ngx .dpad i{font-style:normal;width:68px;height:76px;border-radius:38px;display:grid;place-items:center}.ngx .dpad i.on{background:rgba(255,255,255,.45)}
.ngx .bj,.ngx .bt{position:absolute;border-radius:50%;display:grid;place-items:center;line-height:1;text-align:center}
.ngx .bj{right:14px;bottom:calc(18px + env(safe-area-inset-bottom));width:100px;height:100px;background:#ff5d5d;font-size:20px;box-shadow:0 6px 0 #b83246}
.ngx .bt{right:120px;bottom:calc(16px + env(safe-area-inset-bottom));width:76px;height:76px;background:#6f4ff2;color:#fff;font-size:15px;box-shadow:0 5px 0 #4327b3}
.ngx .bj.on,.ngx .bt.on{transform:translateY(4px);box-shadow:none}
.ngx .say{position:absolute;left:50%;top:21%;transform:translateX(-50%);font:700 26px/1.15 Fredoka,Nunito,sans-serif;text-align:center;width:88%;pointer-events:none;text-shadow:0 2px 0 rgba(0,0,0,.35),0 0 18px rgba(0,0,0,.35);opacity:0;transition:opacity .25s}.ngx .say.on{opacity:1}
.ngx .pan{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(64px + env(safe-area-inset-top)) 18px calc(20px + env(safe-area-inset-bottom));background:rgba(9,13,48,.8);text-align:center;overflow:auto;touch-action:pan-y}
.ngx .pan h2{font:700 38px/1 Fredoka,Nunito,sans-serif;color:#fff;margin:0}.ngx .pan p{margin:0;font-size:17px;line-height:1.4;max-width:34ch;color:#e4e9ff}
.ngx .pan .big{min-height:60px;padding:0 34px;border-radius:99px;background:#ff5d5d;color:#fff;font-size:22px;box-shadow:0 5px 0 #b83246}.ngx .pan .big:active{transform:translateY(3px);box-shadow:none}
.ngx .pan .alt{min-height:48px;padding:0 22px;border-radius:99px;background:rgba(255,255,255,.16);font-size:17px}
.ngx .pan .hero{width:150px;height:150px;object-fit:contain}
.ngx .zones{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:420px}
.ngx .zones button{position:relative;min-height:112px;border-radius:22px;padding:12px;text-align:left;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;font-size:18px;line-height:1.1}
.ngx .zones small{font:700 13px Nunito,sans-serif;opacity:.95;margin-top:4px}.ngx .zones button:disabled{filter:grayscale(.9) brightness(.6)}.ngx .zones .lk{position:absolute;right:12px;top:10px;font-size:22px}
.ngx .got{display:flex;gap:10px;justify-content:center}.ngx .got img{width:58px;height:58px;object-fit:contain}.ngx .got img.no{filter:grayscale(1) brightness(.45);opacity:.6}
@media (prefers-reduced-motion:no-preference){.ngx .pan>*{animation:ngxin .4s cubic-bezier(.2,1.3,.5,1) backwards}.ngx .pan>*:nth-child(2){animation-delay:.06s}.ngx .pan>*:nth-child(3){animation-delay:.12s}.ngx .pan>*:nth-child(4){animation-delay:.18s}}
@keyframes ngxin{from{transform:translateY(24px) scale(.9);opacity:0}}`;document.head.appendChild(s)}
function shell(title,html){css();openSheet(`<div class="game"><h3>${title}</h3></div>`);
  const root=document.createElement('div');root.className='ngx';root.innerHTML=`<canvas></canvas>${html}<button class="xq" data-close="1" aria-label="Quitter le jeu">✕</button>`;document.body.appendChild(root);
  const cv=root.querySelector('canvas'),c=cv.getContext('2d'),ls=[],tm=[];let raf=0,last=performance.now(),fn=null;
  const E={root,cv,c,W:0,H:0,alive:true,q:s=>root.querySelector(s),
    on(t,e,f,o){t.addEventListener(e,f,o);ls.push([t,e,f,o])},later(f,ms){tm.push(setTimeout(()=>{if(E.alive)f()},ms))},
    run(f){fn=f;last=performance.now();raf=requestAnimationFrame(loop)},
    say(t,ms){const s=E.q('.say');if(!s)return;s.textContent=t;s.classList.add('on');clearTimeout(E._s);E._s=setTimeout(()=>s.classList.remove('on'),ms||1800)},
    panel(h){E.unpanel();const d=document.createElement('div');d.className='pan';d.innerHTML=h;root.appendChild(d);root.appendChild(E.q('.xq'));return d},unpanel(){root.querySelectorAll('.pan').forEach(x=>x.remove())},
    stop(){if(!E.alive)return;E.alive=false;cancelAnimationFrame(raf);tm.forEach(clearTimeout);clearTimeout(E._s);for(const [t,e,f,o] of ls)t.removeEventListener(e,f,o);root.remove();if(window.__mmgN&&window.__mmgN.E===E)window.__mmgN=null;try{speechSynthesis.cancel()}catch(e){}}};
  const fit=()=>{const d=Math.min(2,window.devicePixelRatio||1);E.W=root.clientWidth||innerWidth;E.H=root.clientHeight||innerHeight;cv.width=Math.round(E.W*d);cv.height=Math.round(E.H*d);E.d=d;c.setTransform(d,0,0,d,0,0);E.onfit&&E.onfit()};
  fit();E.on(window,'resize',fit);E.on(root,'contextmenu',e=>e.preventDefault());
  function loop(t){if(!E.alive)return;const dt=Math.min(.034,Math.max(.001,(t-last)/1000));last=t;c.setTransform(E.d,0,0,E.d,0,0);fn(dt);raf=requestAnimationFrame(loop)}
  return E}
/* image pré-dessinée (décor) */
function layer(w,h,f){const v=document.createElement('canvas'),d=1.5;v.width=w*d;v.height=h*d;const x=v.getContext('2d');x.scale(d,d);f(x,w,h);return v}
const rand=s=>{let a=s*9301+49297;return()=>{a=(a*9301+49297)%233280;return a/233280}};
function pine(c,x,y,h,col,snow){c.fillStyle=col;for(let i=0;i<3;i++){const w=h*(.24+.1*i),t=y-h+h*.26*i;c.beginPath();c.moveTo(x,t);c.lineTo(x+w,t+h*.44);c.quadraticCurveTo(x,t+h*.5,x-w,t+h*.44);c.fill();if(snow){c.fillStyle=snow;c.beginPath();c.moveTo(x,t);c.lineTo(x+w*.42,t+h*.185);c.quadraticCurveTo(x,t+h*.13,x-w*.42,t+h*.185);c.fill();c.fillStyle=col}}}
/* collines qui se raccordent bord à bord : somme de sinus périodiques */
function ridge(c,w,h,y,amp,ks,fill){c.fillStyle=fill;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6){let v=0;for(const [k,p,a] of ks)v+=Math.sin(x/w*Math.PI*2*k+p)*a;c.lineTo(x,y-v*amp)}c.lineTo(w,h);c.fill()}
/* montagnes à sommet enneigé, raccordées bord à bord (chaque pic est aussi dessiné à ±w) */
function peaks(c,w,h,y,H,col,snow,r){for(let l=0;l<2;l++){const n=l?6:5;for(let i=0;i<n;i++){const X=(i+.2+r()*.6)*w/n,s=H*(l?.55:.8)+r()*H*.35,q=s*(.75+r()*.3),k1=r()*.2;for(const o of[-w,0,w]){const x=X+o;c.globalAlpha=l?1:.55;c.fillStyle=col;c.beginPath();c.moveTo(x-q,y+H*.2);c.lineTo(x,y-s);c.lineTo(x+q*1.05,y+H*.2);c.fill();
  c.fillStyle='rgba(20,16,70,.12)';c.beginPath();c.moveTo(x,y-s);c.lineTo(x+q*1.05,y+H*.2);c.lineTo(x+q*k1,y+H*.2);c.fill();
  const t=.3,a=(s+H*.2)*t;c.fillStyle=snow;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+q*1.05*t,y-s+a);c.lineTo(x+q*.16,y-s+a*.72);c.lineTo(x+q*.04,y-s+a*1.15);c.lineTo(x-q*.12,y-s+a*.75);c.lineTo(x-q*t,y-s+a);c.fill()}}}c.globalAlpha=1;c.fillStyle=col;c.fillRect(0,y+H*.19,w,h)}
const NGX=window.NGX={peaks,RM,ok,spr,snd,vib,cl,save,music,shell,layer,rand,pine,ridge};

/* ================= Mochi Turbo ================= */
const ST=.25,RUN=13,G=38,JV=15.8,LAST=4;
const ZONES=[
  {n:'La Forêt des sapins',air:'grelots',sky:['#27368c','#7f8fe6','#ffc9dc'],far:'#7c8bdc',mid:'#4a5bb4',tree:'#33458f',body:['#6f86dd','#2c3c86'],snow:'#ffffff',edge:'#c4d6ff',card:'linear-gradient(160deg,#7f8fe6,#3a4fae)',par:60},
  {n:'La Grotte de cristal',air:'houx',sky:['#0b0f3a','#25307c','#3f79bd'],far:'#2c3f92',mid:'#1d2a6b',tree:'#39d0e8',body:['#3fa9cf','#173b78'],snow:'#d8fbff',edge:'#8fe6f7',card:'linear-gradient(160deg,#3fb4d8,#1b3a83)',par:70,cave:1},
  {n:'Le Village des lutins',air:'voeux',sky:['#35195e','#a8447f','#ffb683'],far:'#8a3f7c',mid:'#5c2a63',tree:'#472253',body:['#d2504d','#74203c'],snow:'#ffffff',edge:'#ffd9d0',card:'linear-gradient(160deg,#e8715a,#7c2a63)',par:75,town:1},
  {n:'La Nuit des aurores',air:'grelots',sky:['#040826','#0f2158','#1d6b7c'],far:'#17306b',mid:'#0f1f4d',tree:'#142a5e',body:['#5359c4','#1b1d58'],snow:'#e6ecff',edge:'#a9b4ff',card:'linear-gradient(160deg,#1fa08c,#1c2a78)',par:120,aurora:1}];
/* constructeur de niveau : on avance de gauche à droite ; les objets sont posés par rapport au point courant */
function build(li){
  const g=[],q=[];let x=0,y=0;const A={stars:[],foes:[],springs:[],boosts:[],loops:[],plats:[],gifts:[],cps:[],blocks:[],spikes:[],deco:[],loose:[]};
  const put=v=>{g.push(v);x+=ST},add=(l,off,up,o)=>{q.push([l,x+off,up,o||{}]);return b};
  const b={
    flat(n){for(let i=0,N=Math.round(n/ST);i<N;i++)put(y);return b},
    hill(dy,n){const y0=y,N=Math.round(n/ST);for(let i=1;i<=N;i++)put(y0+dy*(1-Math.cos(Math.PI*i/N))/2);y=y0+dy;return b},
    ramp(up,n,drop){const y0=y,N=Math.round(n/ST);for(let i=1;i<=N;i++)put(y0-up*Math.pow(i/N,1.7));y=y0-up+(drop==null?up:drop);return b},
    gap(n,dy){for(let i=0,N=Math.round(n/ST);i<N;i++)put(NaN);y+=dy||0;return b},
    loop(r){b.flat(3);A.boosts.push({x:x-1.5});b.flat(r+3);A.loops.push({x,y,r});for(let i=0;i<9;i++){const a=Math.PI*(.25+1.5*i/8);A.stars.push({x:x+Math.sin(a)*(r-1.1),y:y-r+Math.cos(a)*(r-1.1)})}return b.flat(r+4)},
    st(off,n,up,arc,gap){for(let i=0;i<n;i++)add('stars',off+i*(gap||1.15),up+(arc||0)*Math.sin(Math.PI*(n<2?.5:i/(n-1))));return b},
    f:(k,off,up)=>add('foes',off,up||0,{k}),spring:(off,v)=>add('springs',off,0,{v:v||24}),boost:off=>add('boosts',off,0),gift:(off,up)=>add('gifts',off,up),cp:off=>add('cps',off||0,0),
    block:(off,up)=>add('blocks',off,up||0),spike:off=>add('spikes',off,0),deco:(n,off,s)=>add('deco',off,0,{n,s}),
    pl(off,w,up){A.plats.push({x:x+off,w,y:y-up});return b}};
  const L=[
  ()=>{b.flat(16).st(-9,6,1).hill(2.5,12).st(-10,6,1.1).hill(-1,8).flat(10).f('m',-4).flat(8).st(-6,5,1.2,2)
    .hill(4,16).st(-12,8,1.1).loop(4.2).flat(6).f('m',-2).flat(6).spring(-3).pl(-1,9,6.5).st(-1,6,7.6).gift(6,8).flat(14).st(-8,5,1)
    .gap(5).flat(9).f('m',-2).cp(0).hill(-3,10).hill(5,18).st(-14,9,1.1).boost(-1).flat(4).ramp(3.2,9,3.2).st(3,7,4.6,1.6,1.5).flat(20).st(-4,3,1)
    .block(-1).block(-1,1.6).gift(4,1.1).flat(12).f('m',-6).f('m',-2).flat(4).hill(-2,8).gap(4).flat(11).gap(4).flat(8).st(-24,14,2.2,1.4,1.3)
    .hill(6,20).st(-16,10,1.1).loop(5).flat(8).f('b',-2,2.6).flat(6).pl(-4,5,2.8).pl(3,5,5.2).pl(9,6,7.6).st(4,3,6.2).gift(12,9).flat(22).f('m',-10).f('m',-4).hill(3,12).st(-9,6,1.1).flat(6).cp(-1).flat(6)
    .hill(-3,9).hill(3,9).hill(-3,9).hill(4,10).st(-34,22,1.1,0,1.5).boost(-1).ramp(3.6,9,2).gap(6,1.6).st(-6,8,5,2,1.5).flat(20).f('m',-5).block(1).block(1,1.6).flat(14).f('b',-4,2.6).spring(1,26).pl(3,6,7.5).pl(11,5,9).pl(18,6,7).st(4,4,8.6).st(12,3,10.1).st(19,4,8.1).flat(30).f('m',-12).f('m',-8).f('m',-4)
    .hill(6,18).st(-14,9,1.1).loop(4.6).flat(4).loop(5.4).flat(28)},
  ()=>{b.flat(14).st(-8,5,1).f('s',-1,8).flat(8).f('s',-3,8).hill(3,12).flat(6).spike(-1).flat(8).st(-9,5,2.4,1).spike(-1).flat(5).hill(4,14).st(-10,7,1.1).loop(4.4)
    .flat(10).gap(5).pl(-4.5,4,1.2).flat(13).gap(6).pl(-5,4,2.2).flat(9).spring(-5).pl(-3,8,7).gift(3,8.4).st(-2,4,8).cp(0).flat(8).f('m',-3)
    .hill(-4,12).block(-.5).flat(5).f('b',-1,2.4).hill(7,22).st(-18,11,1.1).boost(-1).ramp(4,10,6).st(3,8,5,2,1.6).flat(24).f('m',-2).spike(3).flat(12)
    .f('s',-4,8).f('s',-1,8).block(2).block(2,1.6).gift(7,1.1).flat(14).cp(-1).hill(2,8).loop(4).loop(5.2).flat(10).gap(4).flat(10).gap(4).flat(10).gap(4).st(-32,20,2.4,1.2,1.5).flat(9).f('b',-3,2.8)
    .spring(-1,27).pl(1,7,8.5).pl(10,7,8.5).st(2,4,9.6).st(11,4,9.6).gift(16,9.9).flat(22).f('m',-6).spike(-1).hill(4,14).st(-10,8,1.1).flat(8).cp(-1)
    .f('s',4,8).f('s',7,8).f('s',10,8).flat(16).block(0).block(4).block(8).flat(16).hill(-3,10).gap(5).flat(12).pl(-4,5,2.8).pl(3,5,5).pl(10,6,7).st(4,4,6).st(11,5,8).flat(22).spike(-3).f('b',2,2.6).flat(10)
    .hill(9,26).st(-22,14,1.1).loop(5).flat(4).boost(-1).ramp(4.4,10,4).st(3,9,5.6,2,1.6).flat(26).f('m',-4).f('s',3,8).flat(9).loop(4.4).flat(26)},
  ()=>{b.flat(14).st(-8,5,1).f('m',-1).flat(6).pl(-3,6,2.8).pl(4,6,5).pl(11,7,7).st(5,4,6).st(12,5,8).gift(17,8.4).flat(18).f('b',-3,2.6).f('m',-8).hill(5,16).st(-12,8,1.1).loop(4.6)
    .flat(10).gap(5).flat(15).spring(-2,25).gap(8,-4).st(-7,5,3,1).flat(10).f('m',-3).cp(0).block(4).flat(9).f('m',1).hill(-3,9).hill(3,9).hill(-3,9).hill(3,9).st(-32,20,1.1,0,1.6).flat(5).spike(-1)
    .flat(9).boost(-1).ramp(4.4,10,0).st(3,6,2.6,1.5,1.5).gap(9,1).flat(14).f('b',-6,3).f('b',-1,2.4).block(2).block(2,1.6).block(2,3.2).gift(5.5,1.1).flat(13).cp(-1)
    .hill(7,20).st(-16,11,1.1).loop(5.4).flat(3).loop(4).flat(7).f('m',-3).gap(5).pl(-4,3,2).flat(13).gap(6).pl(-5,4,3.4).st(-5,3,4.6).flat(8).spring(-3,28).pl(-1,6,9).gift(3,10.4).st(-1,3,10)
    .flat(12).f('m',-6).f('m',-2).spike(2).flat(9).hill(-2,8).ramp(3,8,6).st(2,7,5,1.5,1.5).flat(20).cp(-3)
    .spring(0,24).pl(2,5,7).pl(10,5,7).pl(18,5,7).pl(26,6,9.5).st(3,3,8.1).st(11,3,8.1).st(19,3,8.1).st(27,4,10.6).flat(40).f('m',-26).f('m',-18).f('m',-10).hill(4,12).gap(5).flat(12).f('b',-4,2.6).gap(5).flat(12).block(-3).flat(6)
    .hill(-4,10).hill(8,24).st(-20,13,1.1).loop(5.6).flat(3).loop(4.6).flat(3).loop(3.8).flat(8).spike(-1).flat(9).boost(-1).ramp(4,10,4).st(3,8,5,2,1.6).flat(30)},
  ()=>{b.flat(12).st(-6,5,1).boost(-1).hill(8,24).st(-20,13,1.1).loop(5).loop(6).flat(6).f('b',-2,2.6).ramp(4,9,7).st(3,8,5,2,1.6).flat(22).spike(-4).f('m',0).flat(9)
    .spring(-3,27).pl(0,6,8).pl(9,6,9.5).pl(18,7,8).st(1,4,9).st(10,4,10.6).gift(23,9.4).flat(24).f('m',-12).f('m',-6).cp(0).gap(5).flat(11).gap(5).flat(11).gap(6).pl(-5,4,2.4).st(-36,24,2.6,1,1.5).flat(9).f('s',-3,8).f('s',0,8)
    .hill(-5,14).block(0).flat(5).hill(9,24).st(-20,13,1.1).boost(-1).ramp(5,11,3).st(3,9,6,2.2,1.7).gap(6,3).flat(26).block(-2).block(-2,1.6).gift(1.5,1.1).flat(9).f('m',-2).spike(3).flat(10).cp(-1)
    .hill(3,9).hill(-3,9).hill(3,9).hill(-3,9).st(-34,20,1.1,0,1.7).loop(5).loop(5).loop(6).flat(8).f('b',-4,2.4).f('b',0,3).spring(2,28).pl(4,5,9.5).gift(7,10.8).st(5,3,10.8).flat(16).gap(6).flat(12).st(-6,5,1).cp(-3)
    .hill(-3,9).hill(3,9).hill(-3,9).hill(3,9).st(-33,20,1.1,0,1.7).boost(-1).ramp(4.6,10,0).gap(10,1).st(-11,9,5,2,1.5).flat(20).f('m',-5).f('m',-1).block(4).block(4,1.6).flat(16).spike(-3).f('s',1,8).f('s',5,8).flat(12)
    .hill(10,28).st(-24,15,1.1).loop(6).loop(5).flat(6).f('b',-1,2.6).flat(8).gap(6).flat(14).st(-8,5,1).cp(-3);
    A.boss={x0:x};b.flat(46)}];
  L[li]();const end=x;
  /* sol prolongé au-dessus des trous pour y poser étoiles et objets */
  const fill=g.slice();let lastY=0;for(let i=0;i<fill.length;i++){if(isNaN(fill[i])){let j=i;while(j<fill.length&&isNaN(fill[j]))j++;const a=lastY,z=j<fill.length?fill[j]:a;for(let n=i;n<j;n++)fill[n]=a+(z-a)*(n-i+1)/(j-i+1);i=j-1}lastY=fill[i]}
  const at=(arr,px)=>{const i=px/ST,k=cl(Math.floor(i),0,arr.length-1),a=arr[k],z=arr[Math.min(k+1,arr.length-1)];return a+(z-a)*(i-k)};
  A.H=px=>px<0?0:at(g,px);A.F=px=>at(fill,Math.max(0,px));
  for(const [l,px,up,o] of q)A[l].push(Object.assign({x:px,y:A.F(px)-up},o));
  A.foes.forEach(f=>{f.x0=f.x;f.y0=f.y;f.d=-1;f.t=f.x});
  /* décor posé sur le sol */
  const r=rand(li*7+3),Z=ZONES[li];for(let dx=5;dx<end-6;dx+=4+r()*6){if(isNaN(A.H(dx))||isNaN(A.H(dx+1.5)))continue;if(A.loops.some(o=>Math.abs(o.x-dx)<o.r+1))continue;
    const n=Z.cave?'cristal':Z.town&&r()<.5?(r()<.5?'tr-maison-r':'tr-maison-b'):r()<.3?'dc-sapin':'im-sapin';A.deco.push({x:dx,y:A.F(dx),n,s:n[0]==='t'?4.6+r():n==='cristal'?1.2+r()*1.6:2.6+r()*2.2})}
  A.end=A.boss?1e9:end-12;A.w=end;return A}

function turbo(k,opt){
  opt=opt||{};k=kidOf(k.id)||k;const rm=RM(),MEM={},get=(n,d)=>opt.test?(n in MEM?MEM[n]:n==='turboU'?LAST:d):(glv(k,n,d)),set=(n,v)=>{if(opt.test)MEM[n]=v;else glset(k,n,v)};
  const E=shell('Mochi Turbo',`<div class="hud"><span id="nh">❤️❤️❤️</span><span id="ns">⭐ 0</span><span id="ng">🎁 0/3</span><span id="nt">0:00</span></div><div class="say" role="status"></div>
    <div class="pads" style="display:none"><div class="dpad" role="group" aria-label="Aller à gauche ou à droite"><i data-d="l">◀</i><i data-d="r">▶</i></div><button class="bt" data-a="t" aria-label="Turbo">⚡<br>Turbo</button><button class="bj" data-a="j">SAUT</button></div>`);
  const c=E.c,POSE=(window.MM_POSES||(()=>()=>null))(k);
  let mode='menu',li=0,A=null,Z=ZONES[0],M=null,p={},cam={x:0,y:0,T:30},tm=0,time=0,hearts=3,stars=0,gifts=0,fx=[],shake=0,cp=0,done=0,B=null,combo=0,hit=0,finished=0,LY=null,slow=0;
  const hold={l:0,r:0,j:0,t:0};let jbuf=0,safe=0;
  const el=id=>E.q('#'+id),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const hud=()=>{el('nh').textContent='❤️'.repeat(Math.max(0,hearts))+'🤍'.repeat(3-Math.max(0,hearts));el('ns').textContent='⭐ '+stars;el('ng').textContent='🎁 '+bits(gifts)+'/3'};
  const bits=m=>(m&1)+(m>>1&1)+(m>>2&1);

  /* ---------- écrans ---------- */
  function menu(){mode='menu';E.q('.pads').style.display='none';E.q('.hud').style.visibility='hidden';const u=get('turboU',1),tot=[0,1,2,3].reduce((n,i)=>n+bits(get('turboG'+i,0)),0);
    if(!A)load(0);
    const d=E.panel(`<img class="hero" src="${MMG_API.poseSrc(k,'fight')}" onerror="this.onerror=null;this.src='${monSrc(k,'')}'" alt=""><h2>Mochi Turbo</h2><p>${u<2?'Le Grand Nuage Grognon a volé les cadeaux des lutins ! Prends de la vitesse et rattrape-le.':tot>=12?'Tu as retrouvé TOUS les cadeaux cachés. Légende !':`Cadeaux cachés retrouvés : ${tot} / 12`}</p>
      <div class="zones">${ZONES.map((z,i)=>`<button data-z="${i}" style="background:${z.card}" ${i<u?'':'disabled'}><span class="lk">${i<u?(get('turboT'+i,0)?'✅':'▶'):'🔒'}</span>${z.n}<small>${i<u?`🎁 ${bits(get('turboG'+i,0))}/3${get('turboT'+i,0)?' · '+fmt(get('turboT'+i,0)):''}`:'Finis le monde d’avant'}</small></button>`).join('')}</div>`);
    d.querySelectorAll('[data-z]').forEach(x=>x.onclick=()=>play(+x.dataset.z))}
  function load(i){li=i;Z=ZONES[i];A=build(i);LY=null;fx=[];B=A.boss?{on:0,hp:6,x:0,y:0,t:0,inv:0,drops:[]}:null}
  function play(i){E.unpanel();load(i);M=music(Z.air,.045);E.q('.pads').style.display='';E.q('.hud').style.visibility='';hearts=3;stars=0;gifts=0;time=0;cp=0;safe=0;finished=0;combo=0;spawn(3);cam.x=p.x-4;cam.y=p.y;mode='play';hud();
    E.say(i===0&&get('turboU',1)<2?'▶ pour courir, SAUT pour sauter':Z.n,2200);if(i===0&&get('turboU',1)<2)E.later(()=>mode==='play'&&E.say('⚡ Turbo : roule en boule et fonce !',2600),4200)}
  function spawn(x){p={x,y:A.F(x),px:x,vx:0,vy:0,gs:0,g:true,ang:0,rot:0,roll:false,ch:0,inv:1.2,face:1,pl:null,lp:null,dash:0,cd:0,tr:[]};jbuf=0}
  function clear(){if(finished)return;finished=1;mode='clear';const rec=get('turboG'+li,0),best=get('turboT'+li,0);set('turboG'+li,rec|gifts);if(!best||time<best)set('turboT'+li,Math.round(time*10)/10);if(li+2>get('turboU',1)&&li+1<LAST)set('turboU',li+2);done++;save0();
    try{MMG_API.SFX.level()}catch(e){}
    const st=Math.min(5,2+bits(gifts)+(time<Z.par?1:0)),fin=li===LAST-1;
    E.later(()=>{const d=E.panel(`<h2>${fin?'Noël est sauvé !':'Monde réussi !'}</h2><img class="hero" src="${MMG_API.poseSrc(k,'love')}" onerror="this.onerror=null;this.src='${monSrc(k,'')}'" alt=""><div class="got">${[1,2,4].map(b=>`<img class="${gifts&b?'':'no'}" src="img/nl-cadeau.webp" alt="${gifts&b?'Cadeau trouvé':'Cadeau manquant'}">`).join('')}</div><p>⏱ ${fmt(time)}${best&&time<best?' · nouveau record !':best?' · record '+fmt(best):''} · ⭐ ${stars}<br>${fin?'Le Grand Nuage Grognon a rendu tous les cadeaux aux lutins.':bits(gifts)<3?'Il reste des cadeaux cachés ici : cherche en haut et derrière la glace.':'Les 3 cadeaux cachés, bravo !'}</p>${fin?'':'<button class="big" id="nnx">Monde suivant</button>'}<button class="${fin?'big':'alt'}" id="nen">${fin?'Terminer':'Terminer la partie'}</button><button class="alt" id="nre">Rejouer ce monde</button>`);
      const n=d.querySelector('#nnx');if(n)n.onclick=()=>play(li+1);d.querySelector('#nre').onclick=()=>play(li);
      d.querySelector('#nen').onclick=()=>finish(true,st,`${fin?'Les 4 mondes et le boss sont vaincus':Z.n+' : réussi'} en ${fmt(time)}, avec ${bits(gifts)} cadeau${bits(gifts)>1?'x':''} caché${bits(gifts)>1?'s':''} et ${stars} étoile${stars>1?'s':''} !`)},fin?1500:900)}
  const save0=()=>{if(!opt.test)save()};
  function finish(won,st,msg){E.stop();if(opt.test){closeSheet();return}gameEnd(k,'turbo',won,st,msg)}
  function dead(){mode='dead';E.later(()=>{const d=E.panel(`<h2>Aïe, plus de cœurs !</h2><img class="hero" src="${MMG_API.poseSrc(k,'dizzy')}" onerror="this.onerror=null;this.src='${monSrc(k,'')}'" alt=""><p>${cp?'La lanterne a gardé ta place.':'Astuce : saute sur les grognons, ou fonce dedans en boule turbo.'}</p><button class="big" id="nrt">Réessayer</button><button class="alt" id="nen">Terminer la partie</button>`);
      d.querySelector('#nrt').onclick=()=>{E.unpanel();hearts=3;mode='play';if(B&&B.on){B.on=0;B.hp=6;B.drops=[];M=music(Z.air,.045)}spawn(cp||3);hud()};
      d.querySelector('#nen').onclick=()=>finish(done>0,done>0?3:1,done?'Belle course ! Le Nuage Grognon court toujours.':'Le Nuage Grognon s’échappe… Tu l’auras la prochaine fois !')},700)}

  /* ---------- commandes ---------- */
  function press(a,on){if(on===!!hold[a])return;hold[a]=on?1:0;if(mode!=='play')return;
    if(a==='j'){if(on)jbuf=.13;else if(!p.g&&p.vy<-6&&p.jmp)p.vy*=.5}
    if(a==='t'){if(on)turboOn();else if(p.ch>0)release()}}
  function turboOn(){if(p.lp)return;if(p.g){if(Math.abs(p.gs)<4){p.ch=.25;p.roll=true;snd(180,420,.2,'sawtooth',.04)}else{p.roll=true;if(p.cd<=0){p.gs+=p.face*7;p.cd=2;snd(300,900,.22,'sawtooth',.05);puff(p.x,p.y,8)}}}
    else if(!p.dash){p.dash=1;p.roll=true;p.vx=p.face*Math.max(20,Math.abs(p.vx)+6);p.vy=Math.min(p.vy,-4);snd(400,1200,.2,'sawtooth',.05);ring(p.x,p.y-1)}}
  function release(){p.gs=p.face*(15+11*Math.min(1,p.ch));p.ch=0;p.roll=true;p.cd=.6;snd(240,1100,.28,'sawtooth',.06);vib(25);puff(p.x,p.y,12);if(!rm)shake=.15}
  const dp=E.q('.dpad'),dpS=e=>{const r=dp.getBoundingClientRect(),left=e.clientX<r.left+r.width/2;press('l',left);press('r',!left);dpC()},dpC=()=>{E.q('[data-d=l]').classList.toggle('on',!!hold.l);E.q('[data-d=r]').classList.toggle('on',!!hold.r)};
  let dpId=null;E.on(dp,'pointerdown',e=>{e.preventDefault();dpId=e.pointerId;try{dp.setPointerCapture(dpId)}catch(_){}dpS(e)});E.on(dp,'pointermove',e=>{if(e.pointerId===dpId)dpS(e)});for(const v of['pointerup','pointercancel','lostpointercapture'])E.on(dp,v,e=>{if(e.pointerId!==dpId)return;dpId=null;press('l',false);press('r',false);dpC()});
  E.root.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;E.on(b,'pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');press(a,true)});for(const v of['pointerup','pointercancel','lostpointercapture'])E.on(b,v,()=>{b.classList.remove('on');press(a,false)})});
  const KM={ArrowLeft:'l',q:'l',ArrowRight:'r',d:'r',ArrowUp:'j',' ':'j',z:'j',ArrowDown:'t',s:'t',Shift:'t'};
  E.on(window,'keydown',e=>{const a=KM[e.key];if(a&&mode==='play'){e.preventDefault();if(!e.repeat)press(a,true)}});E.on(window,'keyup',e=>{const a=KM[e.key];if(a)press(a,false)});E.on(window,'blur',()=>{for(const a in hold)press(a,false);dpC()});

  /* ---------- effets ---------- */
  const puff=(x,y,n)=>{for(let i=0;i<n;i++)fx.push({k:'p',x,y:y-.1,vx:(Math.random()-.5)*8-p.face*3,vy:-Math.random()*5,t:0,l:.5+Math.random()*.3,r:.12+Math.random()*.2,c:Z.snow})};
  const burst=(x,y,cols,n)=>{for(let i=0;i<n;i++){const a=Math.random()*7,v=4+Math.random()*9;fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,t:0,l:.6+Math.random()*.5,r:.1+Math.random()*.16,c:cols[i%cols.length],g:14})}};
  const ring=(x,y)=>fx.push({k:'r',x,y,vx:0,vy:0,t:0,l:.4}),word=(x,y,s)=>fx.push({k:'w',x,y,vx:0,vy:-3,t:0,l:.9,s});
  const PEN=[784,880,988,1175,1319];let sn=0;
  function star(){stars++;snd(PEN[sn%5]*1.2,PEN[sn%5]*1.6,.1,'triangle',.07);sn++;if(stars%50===0&&hearts<3){hearts++;word(p.x,p.y-2.6,'+1 ❤️');try{MMG_API.SFX.ding()}catch(e){}}hud()}
  function hurt(dir){if(p.inv>0||mode!=='play')return;p.inv=2;p.g=false;p.pl=null;p.lp=null;p.roll=false;p.ch=0;p.vx=dir*7;p.vy=-10;if(!rm)shake=.35;vib(120);
    if(stars>0){const n=Math.min(12,stars);stars-=Math.min(stars,20);for(let i=0;i<n;i++)A.loose.push({x:p.x,y:p.y-1.2,vx:(i-n/2)*1.7,vy:-9-Math.random()*6,t:0});snd(900,300,.35,'triangle',.12)}else{hearts--;snd(400,150,.35,'square',.07);if(hearts<=0){hud();dead();return}}hud()}
  function pit(){hearts--;snd(500,90,.5,'triangle',.14);vib(150);hud();if(hearts<=0){spawn(cp||3);dead();return}spawn(B&&B.on?A.boss.x0+3:Math.max(cp,safe)||3)}

  /* ---------- physique ---------- */
  const spin=()=>!p.g||p.roll;
  function slope(x,s){const h=.3,a=A.H(x),z=A.H(x-h*s);let d=(a-z)*s;if(isNaN(d)||Math.abs(d)>.55){d=(A.H(x+h*s)-a)*s;if(isNaN(d)||Math.abs(d)>.55)d=0}return Math.atan(d/h)}
  function step(dt){
    if(p.inv>0)p.inv-=dt;if(p.cd>0)p.cd-=dt;if(jbuf>0)jbuf-=dt;const dir=hold.r-hold.l;
    if(p.lp){const L=p.lp;p.gs+=-Math.sin(p.la)*20*dt;p.gs=Math.max(11,p.gs);p.la+=p.gs*dt/L.r;p.x=L.x+Math.sin(p.la)*L.r;p.y=L.y-L.r+Math.cos(p.la)*L.r;p.ang=-p.la;
      if(p.la>=Math.PI*2){p.lp=null;p.x=L.x+.06;p.px=p.x;p.y=L.y;p.ang=0;p.gs=Math.max(p.gs,15);word(p.x,p.y-3,'Looping !')}return}
    if(dir&&p.ch<=0)p.face=dir;
    if(p.ch>0){p.ch=Math.min(1,p.ch+dt*1.1);p.gs=0;if(Math.random()<.5&&!rm)puff(p.x-p.face*.6,p.y,1)}
    if(p.g){
      const s=Math.sign(p.gs)||p.face,a=p.pl?0:slope(p.x,s);p.ang=a;
      if(!(Math.abs(p.gs)<1&&!dir&&Math.abs(a)<.45))p.gs+=Math.sin(a)*(p.roll?30:18)*dt;
      if(p.ch<=0){if(p.roll){p.gs-=Math.sign(p.gs)*(dir===-Math.sign(p.gs)?14:2.2)*dt;if(Math.abs(p.gs)<4&&!hold.t)p.roll=false}
        else if(dir){if(p.gs*dir<0)p.gs+=dir*42*dt;else if(Math.abs(p.gs)<RUN)p.gs+=dir*15*dt}
        else p.gs-=Math.sign(p.gs)*Math.min(Math.abs(p.gs),12*dt)}
      if(Math.abs(p.gs)>RUN&&!p.roll)p.gs-=Math.sign(p.gs)*2.2*dt;p.gs=cl(p.gs,-27,27);
      if(jbuf>0&&p.ch<=0){jbuf=0;p.vx=p.gs*Math.cos(a)+Math.sin(a)*JV*.7;p.vy=p.gs*Math.sin(a)-Math.cos(a)*JV;p.vy=Math.min(p.vy,-JV*.72);p.g=false;p.pl=null;p.jmp=1;p.roll=false;snd(360,820,.14,'triangle',.09);if(!hold.j)p.vy*=.6}
      else{const nx=p.x+p.gs*Math.cos(a)*dt;
        if(p.pl){p.px=p.x;p.x=nx;if(nx<p.pl.x-.3||nx>p.pl.x+p.pl.w+.3){p.pl=null;air(a)}}
        else{const ty=A.H(nx),na=slope(nx,s);
          if(isNaN(ty)){p.px=p.x;p.x=nx;air(a)}
          else if(p.y-ty>.8){p.gs=0}
          else if(ty-p.y>Math.max(.35,Math.abs(nx-p.x)*1.6)||(a*s<-.25&&(na-a)*s>.4&&Math.abs(p.gs)>8)){const fly=a*s<-.25;p.px=p.x;p.x=nx;air(a);if(fly){p.jmp=0;ring(p.x,p.y-1);word(p.x,p.y-2.8,'Envol !');snd(300,1000,.3,'sine',.08)}}
          else{p.px=p.x;p.x=nx;p.y=ty}}}
      if(p.g&&!p.pl&&![-4,-2,2,4,6].some(d=>isNaN(A.H(p.x+d)))&&!A.spikes.some(q=>Math.abs(q.x-p.x)<3))safe=p.x; /* une chute ramène au dernier sol sûr */
      if(p.g&&Math.abs(p.gs)>16&&Math.random()<.35)puff(p.x-p.face,p.y,1)
    }else{
      if(dir)p.vx=Math.abs(p.vx)<RUN||p.vx*dir<0?p.vx+dir*24*dt:p.vx;p.vy=Math.min(26,p.vy+G*dt);
      const nx=p.x+p.vx*dt,oy=p.y,ny=p.y+p.vy*dt,h0=A.H(p.x);let h=A.H(nx);p.px=p.x;
      if(!isNaN(h)&&ny>h+.85&&(isNaN(h0)||h<h0-.8)&&oy>h+.6){p.vx=0;h=A.H(p.x)}else p.x=nx;p.y=ny;
      if(p.vy>0)for(const q of A.plats)if(p.x>q.x-.3&&p.x<q.x+q.w+.3&&oy<=q.y+.12&&ny>=q.y){p.y=q.y;p.pl=q;land(0);break}
      if(!p.g&&!isNaN(h)&&p.y>=h&&p.vy>-2){p.y=h;const s=Math.sign(p.vx)||1;land(slope(p.x,s))}
      if(!p.g&&p.y>A.F(p.x)+7){pit();return}
    }
    if(p.x<.6){p.x=.6;p.gs=Math.max(0,p.gs);p.vx=Math.max(0,p.vx)}
    /* loopings, accélérateurs, ressorts */
    if(p.g&&!p.pl&&p.gs>0)for(const L of A.loops)if(p.px<L.x&&p.x>=L.x){if(p.gs>9){p.lp=L;p.la=0;p.gs=Math.max(p.gs,16);snd(260,1100,.6,'sine',.07);return}p.gs=-7;E.say('Prends de l’élan ! ⚡',1300)}
    if(p.g&&!p.pl)for(const b of A.boosts)if(Math.abs(b.x-p.x)<.9&&!(b.t>tm)){b.t=tm+.6;p.gs=Math.max(23,p.gs);p.face=1;snd(220,1400,.3,'sawtooth',.05);if(!rm)shake=.12;puff(p.x,p.y,10)}
    for(const s of A.springs){if(Math.abs(s.x-p.x)<.95&&Math.abs(s.y-p.y)<.9&&(p.vy>=0||p.g)&&!(s.t>tm)){s.t=tm+.4;if(p.g)p.vx=p.gs*.75;p.g=false;p.pl=null;p.roll=false;p.jmp=0;p.dash=0;p.vy=-s.v;snd(200,1300,.35,'square',.05);ring(s.x,s.y-.6);vib(20)}}
    const cx=p.x,cy=p.y-1;
    for(const s of A.stars)if(!s.g&&Math.abs(s.x-cx)<1.15&&Math.abs(s.y-cy)<1.35){s.g=1;star();fx.push({k:'s',x:s.x,y:s.y,vx:0,vy:-2,t:0,l:.3})}
    A.gifts.forEach((q,i)=>{if(!q.g&&Math.abs(q.x-cx)<1.4&&Math.abs(q.y-cy)<1.6){q.g=1;gifts|=1<<i;hud();try{MMG_API.SFX.level()}catch(e){}burst(q.x,q.y,['#ff5d5d','#ffd23f','#fff','#5de0a0'],26);E.say(`Cadeau caché ${bits(gifts)} / 3 !`,1600);vib([30,40,30])}});
    for(const q of A.cps)if(!q.g&&p.x>q.x){q.g=1;cp=q.x;snd(660,990,.25,'triangle',.1);word(q.x,q.y-3.2,'Lanterne allumée')}
    for(const b of A.blocks)if(!b.g){const dx=p.x-b.x,over=Math.abs(dx)<1.5&&p.y>b.y-1.55&&p.y-1.9<b.y;if(!over)continue;const v=p.g?Math.abs(p.gs):Math.abs(p.vx);
      if(p.roll&&(v>5||!p.g)){b.g=1;burst(b.x,b.y-.8,['#bdf3ff','#7fd4f2','#fff'],14);snd(1800,500,.16,'square',.05);star();star()}
      else if(!p.g&&p.vy>0&&p.y-p.vy*dt<=b.y-1.5){p.y=b.y-1.56;p.vy=-9;b.g=b.h?1:0;b.h=1;if(b.g)burst(b.x,b.y-.8,['#bdf3ff','#7fd4f2','#fff'],14);snd(1500,700,.1,'square',.05)}
      else{p.x=b.x+Math.sign(dx||-1)*1.51;p.gs=0;p.vx=0;if(!(b.t>tm)){b.t=tm+3;E.say('⚡ Turbo pour casser la glace !',1500)}}}
    for(const s of A.spikes)if(Math.abs(s.x-p.x)<.95&&p.y>s.y-.75&&p.y<s.y+.6)hurt(p.x<s.x?-1:1);
    for(const o of A.loose){o.t+=dt;o.vy+=26*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const h=A.H(o.x);if(!isNaN(h)&&o.y>h-.4&&o.vy>0){o.y=h-.4;o.vy*=-.62}if(o.t>.5&&Math.abs(o.x-cx)<1.1&&Math.abs(o.y-cy)<1.4){o.t=99;star()}}
    if(A.loose.length)A.loose=A.loose.filter(o=>o.t<4);
    for(const f of A.foes){if(f.dead||Math.abs(f.x-p.x)>34)continue;f.t+=dt;
      if(f.k==='m'){const nx=f.x+f.d*2.2*dt;if(Math.abs(nx-f.x0)>2.6||isNaN(A.H(nx+f.d))||Math.abs(A.H(nx)-f.y)>.4)f.d*=-1;else{f.x=nx;f.y=A.H(nx)}}
      else if(f.k==='b'){f.x=f.x0+Math.sin(f.t*1.1)*3;f.y=f.y0+Math.sin(f.t*2.6)*.7;f.d=Math.cos(f.t*1.1)>0?1:-1}
      else if(f.k==='s'){if(!f.go&&f.x0-p.x<7&&p.x-f.x0<1){f.go=tm+.45}if(f.go&&tm>f.go){f.vy=(f.vy||0)+30*dt;f.y+=f.vy*dt;if(f.y>A.F(f.x)){f.dead=1;burst(f.x,f.y-.4,['#bdf3ff','#fff'],10);snd(1600,400,.15,'square',.04);continue}}}
      const r=f.k==='s'?.7:1.15;if(Math.abs(f.x-cx)<r&&Math.abs(f.y-.75-cy)<1.35){
        if(spin()&&f.k!=='s'){f.dead=1;combo=p.g?1:combo+1;burst(f.x,f.y-.8,['#fff','#c9b6ff','#ffd23f'],16);snd(300+combo*120,900+combo*160,.16,'square',.06);word(f.x,f.y-2,combo>1?`Combo ×${combo} !`:'Pouf !');for(let i=0;i<combo&&i<5;i++)star();if(!p.g){p.vy=hold.j?-15:-11;p.dash=0}vib(25)}
        else hurt(p.x<f.x?-1:1)}}
    if(B)boss(dt);
    if(p.x>A.end&&!finished)clear();
  }
  function air(a){p.g=false;p.vx=p.gs*Math.cos(a);p.vy=p.gs*Math.sin(a);p.jmp=0}
  function land(a){p.g=true;p.dash=0;combo=0;p.gs=p.vx*Math.cos(a)+p.vy*Math.sin(a)*(Math.abs(a)>.12?1:0);p.ang=a;if(p.vy>14)puff(p.x,p.y,5);p.vy=0;if(p.roll&&!hold.t&&Math.abs(p.gs)<8)p.roll=false}

  /* boss : le Grand Nuage Grognon et son sac de cadeaux volés */
  function boss(dt){const x0=A.boss.x0,vw=E.W/cam.T;
    if(!B.on){if(p.x>x0+4){B.on=1;B.x=x0+vw+4;B.y=A.F(x0+5)-7;B.t=0;M=music('boss',.05);cp=x0-3>cp?Math.max(cp,0):cp;E.say('Le Grand Nuage Grognon ! Saute-lui dessus !',2800)}return}
    if(B.hp<=0){B.t+=dt;B.y+=dt*2.2;B.x+=Math.sin(B.t*30)*.05;if(Math.random()<.3)burst(B.x+(Math.random()-.5)*4,B.y+(Math.random()-.5)*2,['#ff5d5d','#ffd23f','#5de0a0','#fff'],8);if(B.t>1.8&&!finished){B.on=0;B.gone=1;burst(B.x,B.y,['#ff5d5d','#ffd23f','#5de0a0','#fff','#8fd3ff'],70);clear()}return}
    B.t+=dt;if(B.inv>0)B.inv-=dt;const hard=B.hp<4,gy=A.F(x0+6),cyc=B.t%(hard?5.5:6.5),mid=x0+vw/2;
    const tx=mid+Math.sin(B.t*(hard?1.25:.95))*(vw/2-2.4),ty=gy-(cyc>3.6?2.9+Math.abs(Math.sin(B.t*3))*.5:5.4+Math.sin(B.t*2)*.6);
    B.x+=(tx-B.x)*Math.min(1,dt*2.6);B.y+=(ty-B.y)*Math.min(1,dt*3);
    B.sh=(B.sh||1.6)-dt;if(B.sh<0&&cyc<3.6){B.sh=hard?.75:1.05;B.drops.push({x:B.x,y:B.y+1,vy:0,vx:hard?(Math.random()-.5)*5:0});snd(700,300,.12,'sine',.06)}
    for(const d of B.drops){d.vy+=22*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>gy-.3){d.g=1;burst(d.x,gy-.3,['#fff','#cfe4ff'],7)}else if(Math.abs(d.x-p.x)<1&&Math.abs(d.y-(p.y-1))<1.2){d.g=1;hurt(p.x<d.x?-1:1)}}
    B.drops=B.drops.filter(d=>!d.g);
    if(B.inv<=0&&Math.abs(B.x-p.x)<2.5&&Math.abs(B.y-(p.y-1))<2){if(spin()&&!p.g){B.hp--;B.inv=1.1;p.vy=-12;p.vx=(p.x<B.x?-1:1)*8;p.dash=0;if(!rm)shake=.3;vib(60);burst(B.x,B.y,['#fff','#9aa3c7','#ffd23f'],22);snd(160,60,.3,'square',.09);snd(700,1400,.2,'triangle',.08,.05);word(B.x,B.y-2.4,B.hp>0?`Encore ${B.hp} !`:'Gagné !');B.shk=.4;if(B.hp<=0){B.t=0;B.drops=[]}}else if(p.g&&!p.roll)hurt(p.x<B.x?-1:1)}
    if(B.shk>0)B.shk-=dt;
    p.x=cl(p.x,x0+.8,x0+vw-.8)}

  /* ---------- dessin ---------- */
  function layers(){const H=E.H,w=900,r=rand(li+11);LY={key:li+'|'+H,
    sky:layer(2,H,(x,W2,h)=>{const g=x.createLinearGradient(0,0,0,h*.8);Z.sky.forEach((q,i)=>g.addColorStop(i/2,q));x.fillStyle=g;x.fillRect(0,0,W2,h)}),
    far:layer(w,H,(x,W2,h)=>{x.fillStyle='#fff';for(let i=0;i<70;i++){x.globalAlpha=.25+r()*.7;x.beginPath();x.arc(r()*w,r()*h*.5,.6+r()*1.3,0,7);x.fill()}x.globalAlpha=1;
      if(Z.cave){x.fillStyle=Z.far;for(let i=0;i<18;i++){const X=i*50+r()*16+8,L2=h*(.1+r()*.22);x.beginPath();x.moveTo(X-24,0);x.lineTo(X+24,0);x.lineTo(X,L2);x.fill()}}
peaks(x,w,h,h*.6,h*.2,Z.far,Z.cave?'rgba(160,240,255,.3)':'rgba(255,255,255,.62)',r)}),
    mid:layer(w,H,(x,W2,h)=>{ridge(x,w,h,h*.63,h*.03,[[1,2,1],[3,.4,.6]],Z.mid);for(let i=0;i<22;i++){const X=30+i*39+r()*10,y=h*.65-Math.sin(X/w*Math.PI*2+2)*h*.028;
      if(Z.cave){x.fillStyle=i%3?'#2f56b0':'#36b4d4';x.globalAlpha=.75;const s=18+r()*34;x.beginPath();x.moveTo(X-s*.3,y+12);x.lineTo(X-s*.16,y-s);x.lineTo(X+s*.1,y-s*1.25);x.lineTo(X+s*.34,y+12);x.fill();x.globalAlpha=1}
      else if(Z.town&&i%2){const s=26+r()*16;x.fillStyle=Z.tree;x.fillRect(X-s/2,y-s*.8,s,s*1.1);x.beginPath();x.moveTo(X-s*.7,y-s*.75);x.lineTo(X,y-s*1.5);x.lineTo(X+s*.7,y-s*.75);x.fill();x.fillStyle='#ffd27a';x.fillRect(X-s*.22,y-s*.5,s*.16,s*.2);x.fillRect(X+s*.08,y-s*.5,s*.16,s*.2)}
      else pine(x,X,y+8,40+r()*46,Z.tree,'rgba(255,255,255,.5)')}
      const g=x.createLinearGradient(0,h*.62,0,h*.9);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.16)');x.fillStyle=g;x.fillRect(0,h*.6,w,h*.4)})}}
  const FL=Array.from({length:rm?0:42},(_,i)=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.9}));
  function bg(){const W=E.W,H=E.H;if(!LY||LY.key!==li+'|'+H)layers();c.drawImage(LY.sky,0,0,W,H);
    if(!Z.cave){const mx=W*.78,my=H*.17;c.fillStyle='rgba(255,250,220,.16)';c.beginPath();c.arc(mx,my,56,0,7);c.fill();c.fillStyle='#fff6d8';c.beginPath();c.arc(mx,my,32,0,7);c.fill();c.fillStyle='rgba(220,200,160,.35)';c.beginPath();c.arc(mx-9,my-6,6,0,7);c.arc(mx+10,my+8,8,0,7);c.fill()}
    const vy=cl(-cam.y*2.2,-60,60);
    const tile=(im,f,dy)=>{const w=900,o=((cam.x*cam.T*f)%w+w)%w;for(let x=-o;x<W;x+=w)c.drawImage(im,x,dy,w,H)};tile(LY.far,.06,vy*.4);
    if(Z.aurora){c.save();c.globalCompositeOperation='lighter';[['66,255,190',0],['120,140,255',2],['255,110,220',4]].forEach(([q,o],n)=>{const y0=H*(.16+n*.07);c.beginPath();for(let x=-20;x<=W+20;x+=18)c.lineTo(x,y0+Math.sin(x*.011+tm*.45+o)*34+Math.sin(x*.023-tm*.3)*12);for(let x=W+20;x>=-20;x-=18)c.lineTo(x,y0+150+Math.sin(x*.009+tm*.35+o)*26);const g=c.createLinearGradient(0,y0-30,0,y0+160);g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(.42,`rgba(${q},.36)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fill()});c.restore()}
    tile(LY.mid,.2,vy)}
  const SX=x=>(x-cam.x)*cam.T,SY=y=>(y-cam.y)*cam.T+E.H*.61;
  const img=(n,x,y,w,h)=>{const I=spr(n);if(!I)return false;const hh=h||w*I.naturalHeight/I.naturalWidth;c.drawImage(I,x-w/2,y-hh,w,hh);return true};
  function ground(){const T=cam.T,W=E.W,H=E.H,x0=Math.floor(cam.x/ST)*ST-ST,x1=cam.x+W/T+ST*2,runs=[];let r=null;
    for(let x=x0;x<=x1;x+=ST){const h=x>A.w?NaN:A.H(Math.max(0,x));if(isNaN(h)){r=null;continue}if(!r){r=[];runs.push(r)}r.push([SX(x),SY(h)])}
    const g=c.createLinearGradient(0,H*.45,0,H*1.05);g.addColorStop(0,Z.body[0]);g.addColorStop(1,Z.body[1]);
    for(const q of runs){if(q.length<2)continue;const a=q[0],z=q[q.length-1];c.beginPath();c.moveTo(a[0],a[1]);for(const o of q)c.lineTo(o[0],o[1]);c.lineTo(z[0],H+40);c.lineTo(a[0],H+40);c.closePath();c.fillStyle=g;c.fill();
      c.save();c.clip();
      /* rayures de sucre d'orge ou facettes, ancrées au monde */
      c.fillStyle='rgba(255,255,255,.09)';const s=T*3.2,o=((cam.x*T)%s+s)%s;for(let x=-o-H;x<W+s;x+=s){c.beginPath();c.moveTo(x,H+40);c.lineTo(x+s*.42,H+40);c.lineTo(x+s*.42+H*.8,H*.2);c.lineTo(x+H*.8,H*.2);c.fill()}
      /* trésors pris dans la glace : boules de Noël, étoiles, sucres d'orge, ancrés au monde */
      const k0=Math.floor(cam.x/3.4)-1,k1=Math.ceil((cam.x+W/T)/3.4)+1;for(let k=k0;k<=k1;k++)for(let l=0;l<4;l++){const R=((k*73+l*151)%97+97)%97,wx=(k+.2+(R%10)/14)*3.4,hy=A.F(cl(wx,0,A.w-1)),X=SX(wx),Y=SY(hy+2.4+l*2.9+(R%7)*.2),u=T*(.3+(R%5)*.06);if(Y>H||wx<0)continue;const q=R%4;c.globalAlpha=.5;
        if(q===0){c.fillStyle=['#ff7d8c','#ffd66b','#8fe3c0','#a9b8ff'][R%3+l%2];c.beginPath();c.arc(X,Y,u,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(X-u*.35,Y-u*.35,u*.25,0,7);c.fill();c.fillStyle='#ffe9b0';c.fillRect(X-u*.22,Y-u*1.28,u*.44,u*.32)}
        else if(q===1){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=T*.07;c.beginPath();for(let a=0;a<3;a++){const g1=a*Math.PI/3+R;c.moveTo(X-Math.cos(g1)*u,Y-Math.sin(g1)*u);c.lineTo(X+Math.cos(g1)*u,Y+Math.sin(g1)*u)}c.stroke()}
        else if(q===2){c.lineCap='round';c.lineWidth=u*.55;c.strokeStyle='#fff';c.beginPath();c.moveTo(X,Y+u*1.3);c.lineTo(X,Y-u*.4);c.arc(X+u*.6,Y-u*.4,u*.6,Math.PI,0);c.stroke();c.strokeStyle='#ff6b78';c.setLineDash([u*.4,u*.6]);c.stroke();c.setLineDash([])}}
      c.globalAlpha=1;c.lineJoin='round';const line=(d,w,col)=>{c.beginPath();q.forEach((o,i)=>i?c.lineTo(o[0],o[1]+d):c.moveTo(o[0],o[1]+d));c.strokeStyle=col;c.lineWidth=w;c.stroke()};
      line(T*.36,T*1.05,Z.edge);line(T*.18,T*.8,Z.snow);c.restore();
      line(0,T*.1,'rgba(255,255,255,.95)');
    }}
  function starI(x,y,s,ph){const I=spr('nu-etoile'),w=s*Math.max(.28,Math.abs(Math.cos(ph)));if(I)c.drawImage(I,x-w/2,y-s/2,w,s);else{c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y,s*.4,0,7);c.fill()}}
  function rr(x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
  function things(){const T=cam.T,vis=(x,m)=>x>cam.x-(m||3)&&x<cam.x+E.W/T+(m||3);
    for(const d of A.deco)if(vis(d.x,5)){const x=SX(d.x),y=SY(d.y)+T*.12;if(d.n==='cristal'){for(const [o,h,q] of[[-.35,.7,'#59d8ee'],[.3,.55,'#8a9bff'],[0,1.05,'#b6f4ff']]){const s=d.s*T;c.fillStyle=q;c.globalAlpha=.85;c.beginPath();c.moveTo(x+o*s-s*.17,y);c.lineTo(x+o*s-s*.13,y-h*s*.75);c.lineTo(x+o*s,y-h*s);c.lineTo(x+o*s+s*.15,y-h*s*.7);c.lineTo(x+o*s+s*.17,y);c.fill();c.globalAlpha=1}}else img(d.n,x,y,d.s*T)}
    for(const L of A.loops)if(vis(L.x,L.r+2)){const x=SX(L.x),y=SY(L.y-L.r),r=L.r*T;c.lineCap='butt';c.lineWidth=T*.75;c.strokeStyle=Z.edge;c.beginPath();c.arc(x,y,r+T*.3,0,7);c.stroke();c.strokeStyle='#e5484d';c.setLineDash([T*1.1,T*1.1]);c.stroke();c.setLineDash([]);c.lineWidth=T*.14;c.strokeStyle='#fff';c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
    for(const q of A.plats)if(vis(q.x+q.w/2,q.w)){const x=SX(q.x),y=SY(q.y),w=q.w*T;c.fillStyle=Z.body[1];rr(x,y,w,T*.85,T*.4);c.fill();c.fillStyle='rgba(255,255,255,.14)';for(let i=1;i<q.w;i+=1.6){c.fillRect(x+i*T,y+T*.3,T*.5,T*.5)}c.fillStyle=Z.edge;rr(x-T*.15,y,w+T*.3,T*.42,T*.2);c.fill();c.fillStyle=Z.snow;rr(x-T*.15,y-T*.06,w+T*.3,T*.32,T*.16);c.fill()}
    for(const b of A.boosts)if(vis(b.x)){const x=SX(b.x),y=SY(A.F(b.x)),a=Math.atan2(A.F(b.x+.4)-A.F(b.x-.4),.8);c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#ff5d5d';rr(-T*1.1,-T*.2,T*2.2,T*.34,T*.15);c.fill();c.fillStyle='#ffe27a';const o=rm?0:(tm*3)%1;for(let i=0;i<3;i++){const X=-T*.95+((i+o)%3)*T*.66;c.beginPath();c.moveTo(X,-T*.62);c.lineTo(X+T*.42,-T*.32);c.lineTo(X,-T*.02);c.lineTo(X+T*.14,-T*.32);c.fill()}c.restore()}
    for(const s of A.springs)if(vis(s.x)){const x=SX(s.x),y=SY(s.y),e=s.t>tm?1.5:1;c.strokeStyle='#e9eefc';c.lineWidth=T*.13;c.beginPath();for(let i=0;i<=6;i++)c.lineTo(x+(i%2?1:-1)*T*.4,y-i*T*.1*e);c.stroke();c.fillStyle='#ff5d5d';rr(x-T*.85,y-T*(.62*e+.3),T*1.7,T*.36,T*.18);c.fill();c.fillStyle='#fff';rr(x-T*.6,y-T*(.62*e+.24),T*1.2,T*.12,T*.06);c.fill()}
    for(const q of A.cps)if(vis(q.x)){const x=SX(q.x),y=SY(q.y)+T*.1;if(q.g){c.fillStyle='rgba(255,214,107,.35)';c.beginPath();c.arc(x,y-T*1.7,T*1.4,0,7);c.fill()}c.globalAlpha=q.g?1:.65;img('nu-lanterne',x,y,T*1.5);c.globalAlpha=1}
    for(const s of A.spikes)if(vis(s.x)){const x=SX(s.x),y=SY(s.y)+T*.1;for(let i=-1;i<2;i++){c.fillStyle=i?'#8fdcf5':'#d6f8ff';c.beginPath();c.moveTo(x+i*T*.5-T*.34,y);c.lineTo(x+i*T*.55,y-T*(i?.95:1.3));c.lineTo(x+i*T*.5+T*.34,y);c.fill()}}
    for(const b of A.blocks)if(!b.g&&vis(b.x)){const s=T*1.6,x=SX(b.x)-s/2,y=SY(b.y)-s;c.fillStyle='rgba(150,228,250,.88)';rr(x,y,s,s,T*.25);c.fill();c.strokeStyle='#e9fcff';c.lineWidth=T*.1;c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();c.moveTo(x+s*.2,y+s*.55);c.lineTo(x+s*.5,y+s*.2);c.moveTo(x+s*.35,y+s*.7);c.lineTo(x+s*.72,y+s*.28);c.stroke();if(b.h){c.strokeStyle='#4aa9cc';c.beginPath();c.moveTo(x+s*.5,y);c.lineTo(x+s*.4,y+s*.4);c.lineTo(x+s*.65,y+s*.6);c.stroke()}}
    for(const s of A.stars)if(!s.g&&vis(s.x))starI(SX(s.x),SY(s.y),T*.95,tm*3+s.x*.3);
    for(const s of A.loose)if(s.t<3||Math.floor(tm*12)%2)starI(SX(s.x),SY(s.y),T*.85,tm*8);
    A.gifts.forEach((q,i)=>{if(!q.g&&vis(q.x)){const x=SX(q.x),y=SY(q.y)+Math.sin(tm*3)*T*.15;c.fillStyle='rgba(255,226,122,.3)';c.beginPath();c.arc(x,y,T*(1.35+Math.sin(tm*4)*.1),0,7);c.fill();img('nl-cadeau',x,y+T*.9,T*1.7)}});
    for(const f of A.foes)if(!f.dead&&vis(f.x)){const x=SX(f.x),y=SY(f.y);
      if(f.k==='s'){const sh=f.go&&tm<f.go?Math.sin(tm*70)*2:0;c.fillStyle='#a8ecff';c.beginPath();c.moveTo(x-T*.55+sh,y-T*1.9);c.lineTo(x+T*.55+sh,y-T*1.9);c.lineTo(x+sh,y);c.fill();c.fillStyle='#e9fdff';c.beginPath();c.moveTo(x-T*.2+sh,y-T*1.9);c.lineTo(x+T*.1+sh,y-T*1.9);c.lineTo(x+sh,y-T*.3);c.fill();continue}
      c.save();c.translate(x,y);if(f.k==='b'){c.scale(f.d,1+Math.sin(tm*15)*.1);img('nu-oiseau',0,T*.2,T*1.9)}else snowG(T,f);c.restore()}
    if(!A.boss&&vis(A.end+2,12)){const x=SX(A.end+1),y=SY(A.F(A.end+1)),h=T*6;c.lineWidth=T*.5;for(const [ox] of[[0],[T*7]]){c.strokeStyle='#fff';c.beginPath();c.moveTo(x+ox,y);c.lineTo(x+ox,y-h);c.stroke();c.strokeStyle='#e5484d';c.setLineDash([T*.6,T*.6]);c.stroke();c.setLineDash([])}c.fillStyle='#e5484d';rr(x-T*.6,y-h-T*1.1,T*8.2,T*1.5,T*.5);c.fill();c.fillStyle='#fff';c.font=`700 ${T}px Fredoka,Nunito,sans-serif`;c.textAlign='center';c.fillText('ARRIVÉE',x+T*3.5,y-h);img('nl-lutin-r',x+T*4.2,y+T*.1-Math.abs(Math.sin(tm*5))*T*.4,T*2.4)}}
  /* boule de neige grognonne : personnage original dessiné ici */
  function snowG(T,f){const r=T*.85,w=Math.sin(f.t*9)*.09;c.rotate(w);c.fillStyle='#b9c6ea';c.beginPath();c.arc(0,-r*.95,r,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-r*.08,-r*1.05,r*.9,0,7);c.fill();c.fillStyle='#8b6cf0';c.beginPath();c.moveTo(-r*.75,-r*1.55);c.quadraticCurveTo(0,-r*2.1,r*.6,-r*1.55);c.quadraticCurveTo(0,-r*1.4,-r*.75,-r*1.55);c.fill();c.beginPath();c.arc(r*.1,-r*2,r*.2,0,7);c.fill();
    const d=f.d*r*.16;c.fillStyle='#2d2a4a';c.beginPath();c.arc(d-r*.3,-r*1.05,r*.12,0,7);c.arc(d+r*.3,-r*1.05,r*.12,0,7);c.fill();c.strokeStyle='#2d2a4a';c.lineWidth=r*.11;c.lineCap='round';c.beginPath();c.moveTo(d-r*.5,-r*1.36);c.lineTo(d-r*.15,-r*1.22);c.moveTo(d+r*.5,-r*1.36);c.lineTo(d+r*.15,-r*1.22);c.stroke();c.beginPath();c.arc(d,-r*.55,r*.2,Math.PI*1.15,Math.PI*1.85);c.stroke()}
  function bossDraw(){if(!B||(!B.on&&!B.gone)||B.gone)return;const T=cam.T,sh=B.shk>0?Math.sin(tm*60)*T*.2:0,x=SX(B.x)+sh,y=SY(B.y),w=T*6.4;
    c.save();c.translate(x+w*.3,y-T*.6);c.rotate(Math.sin(tm*2)*.08);c.fillStyle='#8a5a34';c.beginPath();c.ellipse(0,0,T*1.6,T*1.7,0,0,7);c.fill();c.fillStyle='#a87142';c.beginPath();c.ellipse(-T*.2,-T*.2,T*1.25,T*1.35,0,0,7);c.fill();c.restore();img('nl-cadeau',x+w*.24,y-T*1.4,T*1.3);img('tr-cadeau-v',x+w*.4,y-T*1.3,T*1.2);
    if(B.inv>0&&Math.floor(tm*16)%2)c.globalAlpha=.55;if(!img('fu-nuage',x,y+w*.34,w)){c.fillStyle='#9aa3c7';c.beginPath();c.arc(x,y,w*.35,0,7);c.fill()}c.globalAlpha=1;
    c.fillStyle='#e5484d';c.beginPath();c.moveTo(x-T*1.3,y-T*1.55);c.quadraticCurveTo(x-T*.2,y-T*4.2,x+T*1.5,y-T*2.9);c.quadraticCurveTo(x+T*.8,y-T*2.8,x+T*.9,y-T*1.65);c.fill();c.fillStyle='#fff';rr(x-T*1.6,y-T*1.95,T*2.8,T*.6,T*.3);c.fill();c.beginPath();c.arc(x+T*1.6,y-T*2.8,T*.4,0,7);c.fill();
    c.fillStyle='rgba(10,14,50,.6)';rr(E.W*.18,96,E.W*.64,18,9);c.fill();c.fillStyle='#ff5d5d';rr(E.W*.18+3,99,Math.max(0,(E.W*.64-6)*B.hp/6),12,6);c.fill();
    for(const d of B.drops){const X=SX(d.x),Y=SY(d.y);c.fillStyle='#b9d6ff';c.beginPath();c.arc(X,Y,T*.55,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X-T*.1,Y-T*.1,T*.42,0,7);c.fill()}}
  function hero(){const T=cam.T,x=SX(p.x),y=SY(p.y),sz=T*3.1;
    p.tr.push([p.x,p.y-1]);if(p.tr.length>9)p.tr.shift();const v=p.g?Math.abs(p.gs):Math.hypot(p.vx,p.vy);
    if(v>17&&!rm){c.lineCap='round';for(let i=1;i<p.tr.length;i++){c.strokeStyle=`rgba(120,220,255,${i*.045})`;c.lineWidth=T*(.3+i*.16);c.beginPath();c.moveTo(SX(p.tr[i-1][0]),SY(p.tr[i-1][1]));c.lineTo(SX(p.tr[i][0]),SY(p.tr[i][1]));c.stroke()}}
    if(!p.g&&!p.lp){const h=A.H(p.x);if(!isNaN(h)){c.fillStyle='rgba(20,25,80,.22)';c.beginPath();c.ellipse(x,SY(h),T*.8*cl(1-(h-p.y)/12,.3,1),T*.14,0,0,7);c.fill()}}
    if(p.inv>0&&mode==='play'&&Math.floor(tm*14)%2)return;
    const ball=(p.roll||(!p.g&&p.jmp))&&mode!=='clear'&&!p.lp||p.lp&&p.roll;
    c.save();
    if(ball){const cx=x+Math.sin(p.ang||0)*T*.95,cy=y-Math.cos(p.ang||0)*T*.95;c.translate(cx,cy);const I=POSE('');p.rot+=(p.ch>0?.55:.42)*p.face;c.fillStyle='rgba(120,220,255,.35)';c.beginPath();c.arc(0,0,T*1.22,0,7);c.fill();c.save();c.rotate(p.rot);if(ok(I)){c.beginPath();c.arc(0,0,T*1.08,0,7);c.clip();c.drawImage(I,-T*1.35,-T*1.35,T*2.7,T*2.7)}c.restore();c.strokeStyle='#e9fcff';c.lineWidth=T*.14;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,T*1.14,p.rot*1.4+i*2.1,p.rot*1.4+i*2.1+1.1);c.stroke()}if(p.ch>0){c.strokeStyle='#ffd23f';c.lineWidth=T*.2;c.beginPath();c.arc(0,0,T*1.5,-Math.PI/2,-Math.PI/2+p.ch*6.28);c.stroke()}}
    else{c.translate(x,y+T*.06);c.rotate(p.g||p.lp?p.ang:cl(p.vy*.012*p.face,-.3,.3));const n=mode==='clear'?'hello':p.inv>1.2&&time>1.5?'dizzy':!p.g&&!p.lp?(p.vy<0?'startled':'hold'):v>1?(Math.floor(tm*(6+v*.6))%2?'walk1':'walk2'):'',I=POSE(n);const bob=p.g&&v>1?Math.abs(Math.sin(tm*(8+v*.7)))*T*.13:0;
      if(v>12)c.transform(1,0,-.1*p.face,1,0,0);c.scale(p.face,1);if(ok(I))c.drawImage(I,-sz/2,-sz-bob,sz,sz);else{c.fillStyle='#6cc3f5';c.beginPath();c.arc(0,-T,T,0,7);c.fill()}}
    c.restore()}
  function effects(dt){const T=cam.T;for(const e of fx){e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.g)e.vy+=e.g*dt;const a=1-e.t/e.l;if(a<=0)continue;const x=SX(e.x),y=SY(e.y);c.globalAlpha=Math.min(1,a*1.5);
      if(e.k==='p'){c.fillStyle=e.c;c.beginPath();c.arc(x,y,e.r*T,0,7);c.fill()}else if(e.k==='r'){c.strokeStyle='#fff';c.lineWidth=T*.16*a;c.beginPath();c.arc(x,y,T*(.6+e.t*7),0,7);c.stroke()}else if(e.k==='s')starI(x,y,T*(1+e.t*3),0);
      else{c.font=`700 ${Math.round(T*.95)}px Fredoka,Nunito,sans-serif`;c.textAlign='center';c.lineWidth=5;c.strokeStyle='rgba(20,20,70,.7)';c.strokeText(e.s,x,y);c.fillStyle='#ffe27a';c.fillText(e.s,x,y)}}
    c.globalAlpha=1;fx=fx.filter(e=>e.t<e.l);if(fx.length>220)fx.splice(0,fx.length-220)}
  function weather(dt){const W=E.W,H=E.H,v=p.lp?0:p.g?p.gs:p.vx||0;c.fillStyle=Z.cave?'rgba(160,240,255,.7)':'#fff';for(const f of FL){f.y+=dt*.09*f.z*(Z.cave?.3:1);f.x-=dt*(.02+v*.018*f.z);if(f.y>1)f.y=0;if(f.x<0)f.x+=1;if(f.x>1)f.x-=1;c.globalAlpha=.45*f.z;c.beginPath();c.arc(f.x*W,f.y*H,1.6*f.z+.5,0,7);c.fill()}c.globalAlpha=1;
    if(Math.abs(v)>19&&!rm){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;for(let i=0;i<9;i++){const y=((i*137+tm*90)%100)/100*H*.7+H*.08,x=((i*311-tm*2400*Math.sign(v))%(W*1.4)+W*1.4)%(W*1.4);c.beginPath();c.moveTo(x,y);c.lineTo(x-90*Math.sign(v),y);c.stroke()}}}
  function camera(dt){const v=p.lp?14:p.g?Math.abs(p.gs):Math.abs(p.vx),wide=E.W>E.H,bossOn=B&&B.on;let T=wide?E.H/15:E.W/(12.5+cl((v-9)/14,0,1)*6);if(bossOn)T=Math.min(E.W/16,E.H/15);cam.T+=(T-cam.T)*Math.min(1,dt*(bossOn?3:1.6));
    const vw=E.W/cam.T,tx=bossOn?A.boss.x0:p.x-vw*(p.face>0?.33:.6),ty=(p.lp?p.lp.y-p.lp.r*.8:p.y)-1.2;cam.x+=(tx-cam.x)*Math.min(1,dt*(bossOn?3:7));if(!bossOn)cam.x=cl(cam.x,p.x-vw*.72,p.x-vw*.16);cam.x=Math.max(0,cam.x);cam.y+=(ty-cam.y)*Math.min(1,dt*(p.g?7:4.5));cam.y=cl(cam.y,p.y-11,p.y+6)}
  function frame(dt){tm+=dt;if(mode==='play'){time+=dt;const n=dt>.02?4:2;for(let i=0;i<n&&mode==='play';i++)step(dt/n);const s=fmt(time);if(el('nt').textContent!==s)el('nt').textContent=s;if(M)M.tick(dt)}
    else if(mode==='clear'&&p.g){p.gs*=1-Math.min(1,dt*3);p.x=Math.min(A.w-2,p.x+p.gs*dt);p.y=A.F(p.x);p.roll=false;if(!rm&&Math.random()<.2)burst(cam.x+Math.random()*E.W/cam.T,p.y-9,['#ff5d5d','#ffd23f','#5de0a0','#8fd3ff'],4)}else if(mode==='clear'){p.vy+=G*dt;p.y=Math.min(A.F(p.x),p.y+p.vy*dt);if(p.y>=A.F(p.x)){p.g=true;p.gs=0;p.ang=0}}
    else if(mode==='menu')cam.x=8+Math.sin(tm*.1)*5;
    if(mode!=='menu')camera(dt);if(shake>0)shake-=dt;c.save();if(shake>0&&!rm)c.translate((Math.random()-.5)*16*shake,(Math.random()-.5)*16*shake);
    bg();ground();things();bossDraw();if(mode!=='menu')hero();effects(dt);c.restore();weather(dt)}
  load(Math.min(LAST,get('turboU',1))-1);spawn(3);cam.x=2;cam.y=p.y;cam.T=E.W/13;menu();E.run(frame);
  window.__mmgN={E,id:'turbo',t:{st:()=>({mode,li,x:p.x,y:p.y,g:p.g,gs:p.gs,vx:p.vx,vy:p.vy,lp:!!p.lp,stars,hearts,gifts,time,end:A.end,w:A.w,cp,hp:B&&B.hp,boss:B&&B.on,bx:B&&B.x,by:B&&B.y,ch:p.ch,roll:p.roll}),A:()=>A,play,press,warp:x=>{spawn(x)},step:dt=>{if(mode==='play'){time+=dt;tm+=dt;step(dt)}},fix:o=>{if('hearts'in o)hearts=o.hearts;hud()}}};
  return {stop:E.stop}}
NGX.turbo=turbo;
window.MMG.push({id:'turbo',gift:true,t:'Mochi Turbo',d:'Fonce, saute, fais des loopings !',at:0,start:turbo,pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><defs><linearGradient id="ngt" x2="0" y2="1"><stop stop-color="#27368c"/><stop offset="1" stop-color="#ff9fc0"/></linearGradient></defs><rect width="48" height="48" fill="url(#ngt)"/><circle cx="38" cy="9" r="4.5" fill="#fff6d8"/><circle cx="30" cy="27" r="13" fill="none" stroke="#fff" stroke-width="4"/><circle cx="30" cy="27" r="13" fill="none" stroke="#e5484d" stroke-width="4" stroke-dasharray="5 5"/><path d="M0 40q24-6 48 0v8H0z" fill="#fff"/><path d="M2 20h10M1 26h13M3 32h9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>`,'walk1')});
})();
