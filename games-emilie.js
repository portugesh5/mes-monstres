/* Jeux de emilie : chaque jeu se branche via window.MMG (voir CLAUDE.md, « Jeux branchés »). */
window.MMG=window.MMG||[];
/* Trois jeux pour une petite qui ne lit pas encore : tout est dit à voix haute (say) et montré en dessins.
   Aucun échec possible, grosses cibles (64 px et plus), tient sans défiler en 390×844, animations douces.
   habille : Le Dressing du mochi · jardin : Le Jardin magique · orchestre : L'Orchestre des animaux */
(function(){
  const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
  const $s=q=>document.querySelector('#sheet '+q);
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const talk=t=>{try{say(t)}catch(e){}};
  const snd=(f,...a)=>{try{f(...a)}catch(e){}};
  /* une session de jeu : minuteries et écouteurs coupés d'un coup par stop() */
  /* SFX, buzz et `game` vivent dans le bloc du script principal : on passe par window.MMG_API (setGame, SFX, buzz) ;
     sons de secours refaits avec tone() si le pont manque, et chaque jeu s'arrête aussi de lui-même dès que sa feuille quitte la page. */
  const PENTA=[523,587,659,784,880,1047,1175,1319];
  const T_=(...a)=>{try{tone(...a)}catch(e){}};
  const SFX0={ding(){T_(880,1320,.18,'triangle',.2);T_(1320,1760,.22,'triangle',.15,.1)},pop(){T_(600,1100,.1,'sine',.16)},
    bubble(){T_(500+Math.random()*500,1300+Math.random()*600,.08,'sine',.1)},level(){[523,659,784,1047,1319].forEach((f,i)=>T_(f,f*1.01,.28,'triangle',.18,i*.11))},
    melody(){[0,2,4,7,4,5,3,2,0,4,7].forEach((n,i)=>T_(PENTA[n%8],PENTA[n%8],.35,'triangle',.14,i*.26))}};
  const API=()=>window.MMG_API||{};
  const SFX=new Proxy({},{get:(_,n)=>()=>{try{((API().SFX&&API().SFX[n])?API().SFX:SFX0)[n]()}catch(e){}}});
  const buzz=p=>{try{API().buzz?API().buzz(p):navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
  function session(){
    const tm=[],ls=[];let alive=true,root=null,wd=0;
    const S={get alive(){return alive&&(!root||root.isConnected)},
      bind(el){root=el;wd=setInterval(()=>{if(!root.isConnected)S.stop()},400);window.__mmgE=S;S.handle={stop(){S.stop()}};try{API().setGame&&API().setGame(S.handle)}catch(e){}},
      later(fn,ms){const id=setTimeout(()=>{if(S.alive)fn()},ms);tm.push(id);return id},
      later(fn,ms){const id=setTimeout(()=>{if(alive)fn()},ms);tm.push(id);return id},
      on(t,ev,fn,o){t.addEventListener(ev,fn,o);ls.push([t,ev,fn,o])},
      stop(){alive=false;clearInterval(wd);tm.forEach(clearTimeout);for(const [t,ev,fn,o] of ls)t.removeEventListener(ev,fn,o);document.querySelectorAll('.mmg-ghost').forEach(g=>g.remove());try{speechSynthesis.cancel()}catch(e){}}};
    return S;
  }
  /* après un glisser, on avale le clic qui suit (sinon il pourrait viser le fond) */
  let dragEnd=0;
  document.addEventListener('click',e=>{if(performance.now()-dragEnd<120){e.stopPropagation();e.preventDefault()}},true);
  /* glisser-déposer au doigt ; un simple toucher appelle tap() */
  function draggable(ses,el,{html,size,onDrop,onTap,onStart}){
    ses.on(el,'pointerdown',e=>{
      e.preventDefault();const x0=e.clientX,y0=e.clientY,id=e.pointerId;let gh=null;
      const mv=ev=>{if(ev.pointerId!==id)return;if(!gh&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){gh=document.createElement('div');gh.className='mmg-ghost';gh.style.width=gh.style.height=size+'px';gh.innerHTML=html();document.body.appendChild(gh);onStart&&onStart()}
        if(gh){gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px'}};
      const up=ev=>{if(ev.pointerId!==id)return;window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
        if(!ses.alive){gh&&gh.remove();return}
        if(gh){dragEnd=performance.now();const ok=onDrop(ev.clientX,ev.clientY);if(ok||RM())gh.remove();else{const r=el.getBoundingClientRect();gh.style.transition='left .3s,top .3s,opacity .3s';gh.style.left=(r.left+r.width/2)+'px';gh.style.top=(r.top+r.height/2)+'px';gh.style.opacity='0';setTimeout(()=>gh.remove(),320)}}
        else onTap&&onTap()};
      window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
    });
  }
  const inRect=(x,y,r,pad=0)=>x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad;
  const STAR=(c='#ffc93c')=>`<svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M20 3l5 10.5 11.5 1.6-8.3 8 2 11.4L20 29l-10.2 5.5 2-11.4-8.3-8L15 13.5z" fill="${c}" stroke="#e0a21c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  /* le vrai mochi de l'enfant (mêmes images que la chambre) qui réagit à côté de la consigne : poses dès le stade 3, base sinon ou avec une tenue */
  const moSrc=k=>{let src='';try{src=monSrc(k,'')}catch(e){}const m=/evo-([bp])(\d)\.webp$/.exec(src),PO=['walk1','walk2','startled','sit','dizzy','hello','hold','curious'];
    return n=>{if(!n||!m)return src;const st=+m[2];if(PO.includes(n)&&(st<3||(m[1]+st==='b6'&&/walk/.test(n))))return src;return `img/evo-${m[1]}${m[2]}-${n}.webp`}};
  const moHtml=id=>`<img class="mmg-mo" id="${id}" alt="">`;
  function moBind(el,k){const get=moSrc(k),base=get('');if(!el)return {set(){},dance(){}};el.src=base;el.onerror=()=>{if(el.getAttribute('src')!==base)el.src=base};
    ['hello','love','curious','startled','walk1','walk2','sad'].forEach(n=>{const i=new Image();i.src=get(n)});let t=0,iv=0;
    const set=(n,ms)=>{clearTimeout(t);clearInterval(iv);if(!el.isConnected)return;el.src=get(n);el.classList.remove('hop');void el.offsetWidth;if(n)el.classList.add('hop');if(ms)t=setTimeout(()=>{if(el.isConnected)el.src=base},ms)};
    const dance=ms=>{clearTimeout(t);clearInterval(iv);let i=0;iv=setInterval(()=>{if(!el.isConnected){clearInterval(iv);return}el.src=get(i++%2?'walk1':'walk2')},230);t=setTimeout(()=>{clearInterval(iv);if(el.isConnected)el.src=base},ms||1600)};
    return {set,dance}}
  const mochiOf=(k,expr)=>{try{return monster(k,{expr,lv:Math.max(__life.level(__life.xpOf(k)),2)})}catch(e){return ''}};
  const bravo=()=>rnd(['Bravo !','Super !','Ouiii !','Génial !','Trop bien !']);

  /* ---------- styles (une seule fois) ---------- */
  const css=`
.mmg{user-select:none;-webkit-user-select:none}
.mmg h3{margin:0 0 6px}
.mmg-mo{width:64px;height:64px;object-fit:contain;flex:none;filter:drop-shadow(0 3px 5px rgba(80,40,120,.2))}.mmg-mo.hop{animation:mmghop .5s cubic-bezier(.3,1.6,.5,1)}@keyframes mmghop{40%{transform:translateY(-10px) scale(1.06)}}@media (prefers-reduced-motion:reduce){.mmg-mo.hop{animation:none}}
.mmg-bub{display:flex;align-items:center;gap:10px;justify-content:center;min-height:64px;margin:0 0 6px}
.mmg-ico{width:58px;height:58px;border-radius:18px;background:rgba(255,255,255,.75);display:grid;place-items:center;box-shadow:0 3px 10px rgba(80,40,120,.12)}
.mmg-ico svg{width:46px;height:46px}
.mmg-ear{width:64px;height:64px;border-radius:50%;font-size:28px;background:#fff;border:3px solid #ffb3d1;box-shadow:0 3px 10px rgba(80,40,120,.15)}
.mmg-stars{display:flex;gap:2px}.mmg-stars i{width:30px;height:30px;opacity:.22;transition:opacity .3s,transform .3s}.mmg-stars i.on{opacity:1;transform:scale(1.15)}
.mmg .acts{margin-top:8px}
.mmg-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.15);filter:drop-shadow(0 8px 10px rgba(60,30,80,.3))}
.mmg-ghost svg{width:100%;height:100%}
@keyframes mmgPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes mmgWig{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes mmgHop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-16px) scale(1.06,.94)}70%{transform:translateY(0) scale(.96,1.05)}}
@keyframes mmgUp{from{transform:translate(-50%,0);opacity:1}to{transform:translate(-50%,-70px);opacity:0}}
@keyframes mmgFlash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
@keyframes mmgFlap{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.35)}}
@keyframes mmgFloat{0%,100%{transform:translate(-50%,-50%)}50%{transform:translate(-50%,calc(-50% - 8px))}}
@keyframes mmgSpin{to{transform:rotate(360deg)}}
.mmg .pulse{animation:mmgPulse 1.1s ease-in-out infinite}
.mmg .wig{animation:mmgWig .45s ease-in-out}
/* Dressing */
.hb-st{position:relative;width:230px;height:230px;margin:0 auto;border-radius:28px;background:#ffe6f2 url(img/jeu-dressing.webp) center/cover;box-shadow:0 6px 18px -8px rgba(120,60,110,.4);touch-action:none;overflow:hidden}
.hb-st>svg.mon{position:absolute;left:12%;top:23%;width:76%;height:76%;z-index:2} /* place au-dessus de la tête pour les chapeaux */
.hb-back,.hb-front{position:absolute;inset:0;z-index:1}.hb-front{z-index:3}
.hb-it{position:absolute;transform:translate(-50%,-50%);touch-action:none;cursor:pointer}
.hb-it svg{width:100%;height:100%;display:block}
.hb-it.new{animation:mmgPop .35s ease-out}
@keyframes mmgPop{0%{transform:translate(-50%,-50%) scale(.3)}70%{transform:translate(-50%,-50%) scale(1.15)}100%{transform:translate(-50%,-50%) scale(1)}}
.hb-tray{display:grid;grid-template-columns:repeat(5,64px);gap:6px;justify-content:center;margin-top:10px}
.hb-tray button{width:64px;height:64px;border-radius:18px;background:rgba(255,255,255,.85);border:2px solid #f3d6ff;padding:6px;touch-action:none;box-shadow:0 2px 6px rgba(80,40,120,.1)}
.hb-tray button svg{width:100%;height:100%;pointer-events:none}
.hb-photo{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:9}
.hb-photo.go{animation:mmgFlash .7s ease-out}
.hb-st.polar{box-shadow:0 0 0 10px #fff,0 0 0 10px #fff,0 14px 24px rgba(60,30,80,.25);transform:rotate(-3deg);transition:transform .4s}
.hb-snap{display:inline-block;background:#fff;padding:8px 8px 26px;border-radius:6px;box-shadow:0 8px 18px rgba(60,30,80,.2);transform:rotate(-3deg);margin-top:6px}
.hb-snap .hb-st{width:150px;height:150px;border-radius:4px;transform:none}
.mmg-cam{width:86px;height:86px;border-radius:50%;font-size:40px;background:linear-gradient(135deg,#ff8fc0,#b99cf0);color:#fff;border:0;box-shadow:0 6px 16px rgba(180,80,160,.35)}
/* Jardin */
.jd-st{position:relative;height:300px;border-radius:24px;overflow:hidden;background:url(img/jeu-potager.webp) center/100% 100%,linear-gradient(#bfe6ff,#e7f6ff 58%,#8fd48a 58%,#6fbf6a 66%,#a0724f 66%,#8a5f40);touch-action:none}
.jd-sun,.jd-can{position:absolute;top:10px;width:78px;height:78px;border-radius:50%;border:0;background:transparent;padding:0;touch-action:none;z-index:4}
.jd-sun{right:10px}.jd-can{left:10px;border-radius:20px}
.jd-sun svg,.jd-can svg{width:100%;height:100%;pointer-events:none}
.jd-sun .rays{transform-origin:50% 50%}.jd-sun.glow .rays{animation:mmgSpin 3s linear infinite}
.jd-sun.glow{filter:drop-shadow(0 0 18px #ffd84a)}
.jd-plots{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:space-evenly}
.jd-p{width:64px;height:72px;border:0;background:transparent;padding:0;position:relative;touch-action:none}
.jd-p .hole{position:absolute;left:4px;right:4px;bottom:6px;height:26px;border-radius:50%;background:#4a2d1b;box-shadow:0 0 0 3px #a87a50,inset 0 5px 0 rgba(0,0,0,.25)}
.jd-p .seed{position:absolute;left:50%;bottom:20px;width:14px;height:10px;margin-left:-7px;border-radius:50%;background:#f4d9a0;opacity:0;transition:opacity .3s}
.jd-p.planted .seed{opacity:1}
.jd-p.wet .hole{background:#3f2617}
.jd-p.hint .hole{animation:mmgPulse 1s ease-in-out infinite;box-shadow:0 0 0 4px rgba(255,255,255,.7),inset 0 5px 0 rgba(0,0,0,.25)}
.jd-fl{position:absolute;left:50%;bottom:24px;width:64px;margin-left:-32px;height:0;pointer-events:none;transition:height 1.2s ease-out}
.jd-fl .stem{position:absolute;left:50%;bottom:0;width:6px;margin-left:-3px;height:100%;background:#3fa34d;border-radius:3px}
.jd-fl .leaf{position:absolute;left:50%;bottom:30%;width:20px;height:10px;background:#55c060;border-radius:0 14px 0 14px;transform-origin:0 50%}
.jd-fl .bloom{position:absolute;left:50%;top:-26px;width:56px;height:56px;margin-left:-28px;transform:scale(0);transition:transform .6s cubic-bezier(.3,1.6,.5,1) .9s}
.jd-fl.open .bloom{transform:scale(1)}
.jd-fl .bloom svg{width:100%;height:100%}
.jd-fl.sprout{height:22px}.jd-fl.grown{height:110px}
.jd-num{position:absolute;font:900 26px/1 system-ui;color:#fff;-webkit-text-stroke:1.5px #6b3fa0;animation:mmgUp 1.4s ease-out forwards;pointer-events:none;z-index:6}
.jd-drop{position:absolute;width:10px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#5ab8ff;z-index:5;pointer-events:none;transition:transform .55s ease-in,opacity .55s}
.jd-bf{position:absolute;width:40px;height:34px;z-index:5;pointer-events:none;transition:left 1.6s ease-in-out,top 1.6s ease-in-out;transform:translate(-50%,-50%)}
.jd-bf .w{transform-origin:50% 50%;animation:mmgFlap .3s ease-in-out infinite}
.jd-bf.rest{animation:mmgFloat 2s ease-in-out infinite}
.jd-pk{display:flex;gap:12px;justify-content:center;margin-top:10px}
.jd-pk button{width:88px;height:96px;border:0;background:transparent;padding:0;touch-action:none}
.jd-pk button>svg{width:100%;height:100%;pointer-events:none}
.jd-pk button.dim{opacity:.35}
/* Orchestre */
.oc-st{position:relative;border-radius:24px;padding:14px 6px 10px;background:#6a5a9a url(img/jeu-orchestre.webp) 50% 100%/132% auto;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 10px;min-height:290px;align-content:flex-end}
.oc-a{width:104px;height:118px;border:0;background:transparent;padding:0;position:relative;touch-action:manipulation;border-radius:24px;transition:filter .2s}
.oc-a svg{width:100%;height:100%;pointer-events:none;overflow:visible}
.oc-a.lit{filter:drop-shadow(0 0 14px var(--g)) brightness(1.08)}
.oc-a.lit svg{animation:mmgHop .45s ease-out}
.oc-a.dance svg{animation:mmgHop .6s ease-in-out infinite}
.oc-a .halo{position:absolute;left:50%;bottom:4px;width:80px;height:14px;margin-left:-40px;border-radius:50%;background:var(--g);opacity:0;transition:opacity .2s}
.oc-a.lit .halo{opacity:.55}
.oc-n{position:absolute;font-size:24px;pointer-events:none;animation:mmgUp 1.1s ease-out forwards;z-index:3}
.oc-go{display:flex;gap:10px;justify-content:center;margin-top:10px}
.oc-go button{min-height:68px;min-width:68px;border-radius:22px;font-size:30px;padding:0 18px;border:0;background:linear-gradient(135deg,#ffd166,#ff8fc0);color:#fff;box-shadow:0 5px 14px rgba(180,80,160,.3);font-weight:900}
.oc-go button.ghost{background:#fff;color:#7a4fc0;border:3px solid #e3d4ff;box-shadow:none}
.oc-st.wait .oc-a{opacity:.92}
@media (prefers-reduced-motion:reduce){.mmg *,.mmg-ghost{animation:none!important;transition:none!important}.jd-fl .bloom{transform:scale(1)}.jd-fl:not(.open) .bloom{transform:scale(0)}}
`;
  if(!document.getElementById('mmg-em-css')){const st=document.createElement('style');st.id='mmg-em-css';st.textContent=css;document.head.appendChild(st)}

  /* ======================================================================
     1. Le Dressing du mochi : glisser des habits et des autocollants dessinés
     ====================================================================== */
  const CN={rouge:'#ff5a5f',bleu:'#4a9fe0',jaune:'#ffc93c',vert:'#45c070',rose:'#ff8fc0',violet:'#9b6cf0'};
  /* slot : hat (tête), eyes (yeux), bow (côté de la tête), neck (cou), cape (derrière), null = autocollant posé où on veut */
  const IT=[
    {id:'haut',ty:'chapeau',c:'bleu',sl:'hat',w:1.25,svg:`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="82" rx="46" ry="12" fill="#2f6fb0"/><path d="M24 80V30q0-10 10-10h32q10 0 10 10v50z" fill="#4a9fe0"/><rect x="24" y="62" width="52" height="11" fill="#ffc93c"/><ellipse cx="40" cy="36" rx="6" ry="12" fill="#fff" opacity=".35"/></svg>`},
    {id:'couronne',ty:'chapeau',c:'jaune',sl:'hat',w:1.15,svg:`<svg viewBox="0 0 100 100"><path d="M10 82L14 34l20 22 16-34 16 34 20-22 4 48z" fill="#ffc93c" stroke="#e0a21c" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="66" r="7" fill="#ff5a5f"/><circle cx="28" cy="70" r="5" fill="#4a9fe0"/><circle cx="72" cy="70" r="5" fill="#45c070"/></svg>`},
    {id:'bonnet',ty:'chapeau',c:'rouge',sl:'hat',w:1.2,svg:`<svg viewBox="0 0 100 100"><path d="M14 78Q14 26 56 24q24 0 34 22-6-4-14-2Q86 60 86 78z" fill="#ff5a5f"/><rect x="8" y="70" width="84" height="18" rx="9" fill="#fff"/><circle cx="88" cy="40" r="10" fill="#fff"/></svg>`},
    {id:'pointu',ty:'chapeau',c:'violet',sl:'hat',w:1.15,svg:`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="44" ry="10" fill="#7a4fc0"/><path d="M22 82L50 6l28 76z" fill="#9b6cf0"/><path d="M47 40l3-7 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5z" fill="#ffc93c"/><circle cx="40" cy="64" r="3" fill="#fff"/><circle cx="60" cy="54" r="2.5" fill="#fff"/></svg>`},
    {id:'lcoeur',ty:'lunettes',c:'rose',sl:'eyes',w:1.15,svg:`<svg viewBox="0 0 100 50"><path d="M27 42S6 30 6 18a10 10 0 0 1 21-4 10 10 0 0 1 21 4c0 12-21 24-21 24z" fill="#ff8fc0" stroke="#e5508f" stroke-width="3"/><path d="M73 42S52 30 52 18a10 10 0 0 1 21-4 10 10 0 0 1 21 4c0 12-21 24-21 24z" fill="#ff8fc0" stroke="#e5508f" stroke-width="3"/><path d="M46 18q4-4 8 0" stroke="#e5508f" stroke-width="3" fill="none"/><ellipse cx="18" cy="18" rx="4" ry="3" fill="#fff" opacity=".7"/><ellipse cx="64" cy="18" rx="4" ry="3" fill="#fff" opacity=".7"/></svg>`},
    {id:'lrond',ty:'lunettes',c:'vert',sl:'eyes',w:1.15,svg:`<svg viewBox="0 0 100 50"><circle cx="26" cy="25" r="18" fill="rgba(180,240,200,.45)" stroke="#45c070" stroke-width="6"/><circle cx="74" cy="25" r="18" fill="rgba(180,240,200,.45)" stroke="#45c070" stroke-width="6"/><path d="M44 22q6-6 12 0" stroke="#45c070" stroke-width="5" fill="none"/><ellipse cx="19" cy="18" rx="5" ry="3" fill="#fff" opacity=".8"/><ellipse cx="67" cy="18" rx="5" ry="3" fill="#fff" opacity=".8"/></svg>`},
    {id:'letoile',ty:'lunettes',c:'jaune',sl:'eyes',w:1.2,svg:`<svg viewBox="0 0 100 50"><path d="M26 3l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffe27a" stroke="#e0a21c" stroke-width="3" stroke-linejoin="round"/><path d="M74 3l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffe27a" stroke="#e0a21c" stroke-width="3" stroke-linejoin="round"/><path d="M45 22q5-4 10 0" stroke="#e0a21c" stroke-width="3" fill="none"/></svg>`},
    {id:'noeud',ty:'noeud',c:'rose',sl:'bow',w:.75,svg:`<svg viewBox="0 0 100 70"><path d="M50 35L10 10q-8 25 0 50z" fill="#ff8fc0" stroke="#e5508f" stroke-width="3" stroke-linejoin="round"/><path d="M50 35L90 10q8 25 0 50z" fill="#ff8fc0" stroke="#e5508f" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="35" r="11" fill="#e5508f"/><circle cx="20" cy="28" r="3" fill="#fff"/><circle cx="80" cy="42" r="3" fill="#fff"/></svg>`},
    {id:'papillon',ty:'noeud',c:'bleu',sl:'neck',w:.7,svg:`<svg viewBox="0 0 100 60"><path d="M50 30L12 8q-6 22 0 44z" fill="#4a9fe0" stroke="#2f6fb0" stroke-width="3" stroke-linejoin="round"/><path d="M50 30L88 8q6 22 0 44z" fill="#4a9fe0" stroke="#2f6fb0" stroke-width="3" stroke-linejoin="round"/><rect x="41" y="20" width="18" height="20" rx="6" fill="#2f6fb0"/><circle cx="24" cy="24" r="3" fill="#fff"/><circle cx="76" cy="36" r="3" fill="#fff"/></svg>`},
    {id:'caper',ty:'cape',c:'rouge',sl:'cape',w:3,svg:`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 6q20 8 40 0l26 86q-46 12-92 0z" fill="#ff5a5f"/><path d="M30 6q20 8 40 0l4 12q-24 8-48 0z" fill="#c93a40"/><path d="M50 30l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffc93c"/></svg>`},
    {id:'capev',ty:'cape',c:'vert',sl:'cape',w:3,svg:`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 6q20 8 40 0l26 86q-46 12-92 0z" fill="#45c070"/><path d="M30 6q20 8 40 0l4 12q-24 8-48 0z" fill="#2e9a54"/><circle cx="36" cy="52" r="6" fill="#fff" opacity=".6"/><circle cx="62" cy="66" r="8" fill="#fff" opacity=".6"/><circle cx="48" cy="80" r="5" fill="#fff" opacity=".6"/></svg>`},
    {id:'etoile',ty:'etoile',c:'jaune',sl:null,w:.6,svg:STAR()},
    {id:'coeur',ty:'coeur',c:'rouge',sl:null,w:.6,svg:`<svg viewBox="0 0 40 40"><path d="M20 35S4 25 4 14a8 8 0 0 1 16-4 8 8 0 0 1 16 4c0 11-16 21-16 21z" fill="#ff5a5f" stroke="#c93a40" stroke-width="2"/><ellipse cx="12" cy="13" rx="3" ry="2" fill="#fff" opacity=".7"/></svg>`},
    {id:'fleur',ty:'fleur',c:'rose',sl:null,w:.6,svg:`<svg viewBox="0 0 40 40">${[0,72,144,216,288].map(a=>`<ellipse cx="20" cy="9" rx="7" ry="9" fill="#ff8fc0" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="7" fill="#ffc93c"/></svg>`},
    {id:'arc',ty:'arc',c:null,sl:null,w:.8,svg:`<svg viewBox="0 0 60 40"><path d="M6 34a24 24 0 0 1 48 0" stroke="#ff5a5f" stroke-width="5" fill="none"/><path d="M12 34a18 18 0 0 1 36 0" stroke="#ffc93c" stroke-width="5" fill="none"/><path d="M18 34a12 12 0 0 1 24 0" stroke="#45c070" stroke-width="5" fill="none"/><path d="M24 34a6 6 0 0 1 12 0" stroke="#4a9fe0" stroke-width="5" fill="none"/><ellipse cx="9" cy="34" rx="8" ry="5" fill="#fff"/><ellipse cx="51" cy="34" rx="8" ry="5" fill="#fff"/></svg>`},
  ];
  const ITB=Object.fromEntries(IT.map(x=>[x.id,x]));
  const blob=c=>`<svg viewBox="0 0 48 48"><path d="M24 4c10 0 20 6 20 18s-8 22-20 22S4 36 4 24 12 4 24 4z" fill="${CN[c]}"/><ellipse cx="16" cy="16" rx="5" ry="3" fill="#fff" opacity=".6"/></svg>`;
  const ASK=[
    ...['bleu','rouge','jaune','vert','rose','violet'].map(c=>({t:`Mets-lui quelque chose de ${c} !`,ico:blob(c),ok:it=>it.c===c})),
    {t:'Mets-lui un chapeau !',ico:ITB.haut.svg,ok:it=>it.ty==='chapeau'},
    {t:'Donne-lui des lunettes !',ico:ITB.lrond.svg,ok:it=>it.ty==='lunettes'},
    {t:'Mets-lui une cape de super-héros !',ico:ITB.caper.svg,ok:it=>it.ty==='cape'},
    {t:'Fais-lui un joli nœud !',ico:ITB.noeud.svg,ok:it=>it.ty==='noeud'},
    {t:'Colle une étoile !',ico:ITB.etoile.svg,ok:it=>it.ty==='etoile'},
    {t:'Colle un cœur !',ico:ITB.coeur.svg,ok:it=>it.ty==='coeur'},
  ];
  function habille(k){
    const ses=session(),SZ=230;let stars=0,ask=null,worn={},stk=[],done=false,spot=0;
    openSheet(`<div class="game mmg"><h3>Le Dressing du mochi</h3>
      <div class="mmg-bub"><span class="mmg-ico" id="hbask"></span><button class="mmg-ear" id="hbear" aria-label="Réécouter">🔊</button><span class="mmg-stars" id="hbstars">${[0,1,2].map(()=>`<i>${STAR()}</i>`).join('')}</span></div>
      <div class="hb-st" id="hbst"><div class="hb-back" id="hbback"></div>${mochiOf(k,'happy')}<div class="hb-front" id="hbfront"></div><div class="hb-photo" id="hbflash"></div></div>
      <div class="hb-tray" id="hbtray">${IT.map(it=>`<button data-hbi="${it.id}" aria-label="${it.ty}">${it.svg}</button>`).join('')}</div>
      <div class="acts" style="justify-content:center"><button class="btn light" data-close="1">Arrêter</button></div></div>`);
    ses.bind($s('.mmg'));
    const st=$s('#hbst'),front=$s('#hbfront'),back=$s('#hbback');
    const ev=(st.querySelector('svg.mon')?.dataset.eye||'120,150,60').split(',').map(Number),f=SZ*.76/240;
    const ex=SZ*.12+ev[0]*f,ey=SZ*.23+ev[1]*f,hw=(ev[2]||60)*f;
    const anchor=it=>({hat:[ex,ey-hw*.5-it.w*Math.min(hw,60)*.3],eyes:[ex,ey+2],bow:[ex+hw*.62,ey-hw*.6],neck:[ex,ey+hw*.95],cape:[ex,ey+hw*1.12]})[it.sl];
    const SPOTS=[[.18,.2],[.82,.22],[.15,.75],[.85,.72],[.5,.9],[.3,.45],[.7,.5]];
    const setAsk=()=>{
      const free=ASK.filter(a=>a!==ask&&!Object.values(worn).concat(stk).some(id=>a.ok(ITB[id])));
      ask=rnd(free.length?free:ASK.filter(a=>a!==ask));$s('#hbask').innerHTML=ask.ico;talk(ask.t);
      $s('#hbask').classList.remove('wig');void $s('#hbask').offsetWidth;$s('#hbask').classList.add('wig')};
    const check=it=>{if(done||!ask||!ask.ok(it))return;stars++;const i=$s('#hbstars').children[stars-1];i&&i.classList.add('on');snd(SFX.ding);buzz(30)
      ask=null;$s('#hbask').innerHTML=STAR();
      if(stars>=3){done=true;ses.later(()=>{talk('Bravo ! Trois étoiles ! On prend une photo ?');photoBtn()},700);return}
      talk(bravo()+' Une étoile !');ses.later(setAsk,2200)};
    const place=(it,x,y)=>{
      let el;
      if(it.sl){const old=Object.entries(worn).find(([s])=>s===it.sl);if(old){const o=st.querySelector(`[data-slot="${it.sl}"]`);o&&o.remove()}
        worn[it.sl]=it.id;[x,y]=anchor(it)}
      else{if(stk.length>=6){const o=front.querySelector('.hb-it[data-stk]');if(o){stk.splice(stk.indexOf(o.dataset.id),1);o.remove()}}stk.push(it.id)}
      const w=it.w*(it.sl==='hat'?Math.min(hw,60):hw)*(it.sl?1:1.25);
      el=document.createElement('div');el.className='hb-it new';el.dataset.id=it.id;if(it.sl)el.dataset.slot=it.sl;else el.dataset.stk='1';
      el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${w*(it.sl==='eyes'?.5:it.sl==='bow'?.7:it.sl==='neck'?.6:it.sl==='cape'?.62:it.id==='arc'?.67:1)}px`;el.innerHTML=it.svg;
      (it.sl==='cape'?back:front).appendChild(el);
      snd(SFX.pop);const born=performance.now();
      el.addEventListener('pointerdown',e=>{if(performance.now()-born<500)return;e.preventDefault();e.stopPropagation();el.remove();if(it.sl)delete worn[it.sl];else stk.splice(stk.indexOf(it.id),1);snd(tone,700,400,.12,'sine',.1)});
      check(it)};
    $s('#hbtray').querySelectorAll('[data-hbi]').forEach(b=>{const it=ITB[b.dataset.hbi];
      draggable(ses,b,{size:76,html:()=>it.svg,
        onTap:()=>{if(it.sl)place(it);else{const s=SPOTS[spot++%SPOTS.length];place(it,s[0]*SZ,s[1]*SZ)}},
        onDrop:(x,y)=>{const r=st.getBoundingClientRect();if(!inRect(x,y,r,20))return false;place(it,Math.max(10,Math.min(SZ-10,x-r.left)),Math.max(10,Math.min(SZ-10,y-r.top)));return true}})});
    $s('#hbear').onclick=()=>talk(ask?ask.t:(done?'Appuie sur l’appareil photo !':'Habille ton mochi !'));
    const photoBtn=()=>{if(!ses.alive||$s('#hbcam'))return;const b=document.createElement('button');b.className='mmg-cam pulse';b.id='hbcam';b.setAttribute('aria-label','Photo');b.textContent='📸';$s('#hbask').replaceWith(b);b.onclick=shoot};
    let shot=false;
    const shoot=()=>{if(shot)return;shot=true;talk('Cheese !');
      ses.later(()=>{$s('#hbflash').classList.add('go');snd(noise,.12,3000,.25);snd(tone,1800,900,.08,'square',.05);st.classList.add('polar');buzz(40)},500);
      ses.later(()=>{const snap=st.cloneNode(true);snap.removeAttribute('id');snap.classList.remove('polar');snap.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));snap.querySelector('.hb-photo')?.remove();
        const sc=150/SZ;snap.querySelectorAll('.hb-it').forEach(n=>{for(const p of ['left','top','width','height'])n.style[p]=(parseFloat(n.style[p])*sc)+'px';n.classList.remove('new')});
        gameEnd(k,'habille',true,5,`<span class="hb-snap">${snap.outerHTML}</span><br>Quelle belle tenue ! Trois étoiles gagnées.`)},2600)};
    ses.later(()=>{talk('Habille ton mochi ! Glisse les habits sur lui.');ses.later(setAsk,2600)},300);
    return ses.handle;
  }

  /* ======================================================================
     2. Le Jardin magique : graine de la bonne couleur → planter → arroser → soleil
     ====================================================================== */
  const FC=[['rouge','rouges','#ff5a5f'],['jaune','jaunes','#ffc93c'],['bleue','bleues','#4a9fe0'],['rose','roses','#ff8fc0'],['violette','violettes','#9b6cf0']];
  const bloomSvg=c=>`<svg viewBox="0 0 60 60">${[0,60,120,180,240,300].map(a=>`<ellipse cx="30" cy="13" rx="9" ry="12" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="1" transform="rotate(${a} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="9" fill="#ffe27a"/><circle cx="27" cy="29" r="1.6" fill="#5a3a1a"/><circle cx="33" cy="29" r="1.6" fill="#5a3a1a"/><path d="M27 33q3 2.5 6 0" stroke="#5a3a1a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
  const packSvg=c=>`<svg viewBox="0 0 88 96"><path d="M8 14h72l-4 78H12z" fill="#fff8e8" stroke="#d9b98a" stroke-width="3"/><path d="M8 14l8-10h56l8 10z" fill="#f0dcb4"/>${bloomSvg(c).replace('<svg ','<svg x="17" y="20" width="54" height="54" ')}<path d="M44 86V78" stroke="#3fa34d" stroke-width="4"/><circle cx="30" cy="84" r="3" fill="#c9a06a"/><circle cx="58" cy="84" r="3" fill="#c9a06a"/></svg>`;
  const SUN=`<svg viewBox="0 0 80 80"><g class="rays">${Array.from({length:10},(_,i)=>`<path d="M40 2l4 12h-8z" fill="#ffb627" transform="rotate(${i*36} 40 40)"/>`).join('')}</g><circle cx="40" cy="40" r="22" fill="#ffd84a" stroke="#ffb627" stroke-width="3"/><circle cx="33" cy="38" r="2.6" fill="#7a4a10"/><circle cx="47" cy="38" r="2.6" fill="#7a4a10"/><path d="M33 46q7 6 14 0" stroke="#7a4a10" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="28" cy="45" r="3.5" fill="#ff8fc0" opacity=".6"/><circle cx="52" cy="45" r="3.5" fill="#ff8fc0" opacity=".6"/></svg>`;
  const CAN=`<svg viewBox="0 0 80 80"><path d="M14 30h40v34q0 8-8 8H22q-8 0-8-8z" fill="#5ab8ff" stroke="#2f80c8" stroke-width="3"/><path d="M54 40l20-16 4 5-18 18z" fill="#5ab8ff" stroke="#2f80c8" stroke-width="3" stroke-linejoin="round"/><ellipse cx="76" cy="26" rx="4" ry="6" fill="#2f80c8" transform="rotate(-40 76 26)"/><path d="M20 30q14-22 28 0" stroke="#2f80c8" stroke-width="5" fill="none"/><circle cx="34" cy="50" r="8" fill="#fff" opacity=".5"/></svg>`;
  const BF=c=>`<svg viewBox="0 0 40 34"><g class="w"><path d="M20 17C14 2 2 4 4 14s10 8 16 3z" fill="${c}"/><path d="M20 17C26 2 38 4 36 14s-10 8-16 3z" fill="${c}"/><path d="M20 18c-6 4-12 12-6 13s6-6 6-13zM20 18c6 4 12 12 6 13s-6-6-6-13z" fill="${c}" opacity=".8"/></g><rect x="18.5" y="9" width="3" height="18" rx="1.5" fill="#4a3060"/><path d="M19 10q-3-6-6-6M21 10q3-6 6-6" stroke="#4a3060" stroke-width="1.2" fill="none"/></svg>`;
  function jardin(k){
    const ses=session();let n=0,oops=0,phase='color',cur=null,plot=-1,cols=mix(FC);const bfs=[];
    openSheet(`<div class="game mmg"><h3>Le Jardin magique</h3>
      <div class="mmg-bub">${moHtml('jdmo')}<span class="mmg-ico" id="jdask"></span><button class="mmg-ear" id="jdear" aria-label="Réécouter">🔊</button><span class="mmg-ico" id="jdcount" style="font:900 26px system-ui;color:#3fa34d">0</span></div>
      <div class="jd-st" id="jdst"><button class="jd-can" id="jdcan" aria-label="Arrosoir">${CAN}</button><button class="jd-sun" id="jdsun" aria-label="Soleil">${SUN}</button>
        <div class="jd-plots">${[0,1,2,3,4].map(i=>`<button class="jd-p" data-jdp="${i}" aria-label="Terre"><span class="jd-fl"><i class="stem"></i><i class="leaf"></i><i class="leaf" style="transform:scaleX(-1)"></i><span class="bloom"></span></span><i class="hole"></i><i class="seed"></i></button>`).join('')}</div></div>
      <div class="jd-pk" id="jdpk"></div>
      <div class="acts" style="justify-content:center"><button class="btn light" data-close="1">Arrêter</button></div></div>`);
    ses.bind($s('.mmg'));
    const MO=moBind($s('#jdmo'),k);
    const st=$s('#jdst'),plots=[...st.querySelectorAll('.jd-p')],sun=$s('#jdsun'),can=$s('#jdcan');
    const hint=el=>{[sun,can,...plots,...$s('#jdpk').children].forEach(x=>x.classList.remove('pulse','hint'));if(!el)return;(Array.isArray(el)?el:[el]).forEach(x=>x.classList.add(x.classList.contains('jd-p')?'hint':'pulse'))};
    const ASKT={color:()=>`Choisis les graines ${cur[1]} !`,plant:()=>'Touche la terre pour planter la graine !',water:()=>'Arrose la graine avec l’arrosoir !',sun:()=>'Touche le soleil pour que la fleur pousse !'};
    const ICO={plant:`<svg viewBox="0 0 48 48"><ellipse cx="24" cy="36" rx="18" ry="7" fill="#5e3d27"/><ellipse cx="24" cy="30" rx="5" ry="4" fill="#f4d9a0"/><path d="M24 6v14m-6-6 6 6 6-6" stroke="#7a4fc0" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,water:CAN,sun:SUN};
    const setPhase=p=>{phase=p;$s('#jdask').innerHTML=p==='color'?bloomSvg(cur[2]):ICO[p];talk(ASKT[p]());
      hint(p==='plant'?plots.filter(x=>!x.classList.contains('planted')):p==='water'?can:p==='sun'?sun:null)};
    const round=()=>{if(!ses.alive)return;cur=cols[n%cols.length];const pk=mix([cur,...mix(FC.filter(c=>c!==cur)).slice(0,2)]);
      $s('#jdpk').innerHTML=pk.map(c=>`<button data-jdk="${c[0]}" aria-label="Graines">${packSvg(c[2])}</button>`).join('');
      $s('#jdpk').querySelectorAll('[data-jdk]').forEach(b=>b.onclick=()=>{if(phase!=='color')return;const c=FC.find(x=>x[0]===b.dataset.jdk);
        if(c===cur){snd(SFX.ding);MO.set('hello',1400);$s('#jdpk').querySelectorAll('button').forEach(x=>{if(x!==b)x.classList.add('dim')});setPhase('plant')}
        else{oops++;MO.set('curious',1600);b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');snd(tone,330,300,.15,'sine',.1);talk(`Celles-là sont ${c[1]}. Cherche les graines ${cur[1]} !`)}});
      setPhase('color')};
    plots.forEach((p,i)=>p.onclick=()=>{if(phase!=='plant'||p.classList.contains('planted'))return;plot=i;p.classList.add('planted');snd(SFX.pop);setPhase('water')});
    const pour=()=>{if(phase!=='water')return;phase='pouring';MO.set('startled',1500);hint(null);const p=plots[plot],r=p.getBoundingClientRect(),sr=st.getBoundingClientRect(),cx=r.left-sr.left+r.width/2;
      can.style.transition='left .5s,top .5s,transform .4s';can.style.left=Math.max(0,cx-70)+'px';can.style.top='120px';can.style.transform='rotate(25deg)';
      for(let d=0;d<5;d++)ses.later(()=>{const dr=document.createElement('i');dr.className='jd-drop';dr.style.left=(cx-10+Math.random()*20)+'px';dr.style.top='150px';st.appendChild(dr);requestAnimationFrame(()=>{dr.style.transform='translateY(80px)';dr.style.opacity='0'});setTimeout(()=>dr.remove(),700);snd(SFX.bubble)},450+d*140);
      ses.later(()=>{p.classList.add('wet');p.querySelector('.jd-fl').classList.add('sprout');can.style.left='';can.style.top='';can.style.transform='';setPhase('sun')},1500)};
    draggable(ses,can,{size:78,html:()=>CAN,onStart:()=>{can.style.opacity='.3'},
      onTap:pour,
      onDrop:(x,y)=>{can.style.opacity='';if(phase!=='water')return false;const r=plots[plot].getBoundingClientRect();if(!inRect(x,y,r,40)){talk('Mets l’arrosoir sur la graine !');return false}pour();return true}});
    ses.on(window,'pointerup',()=>{can.style.opacity=''});
    sun.onclick=()=>{if(phase!=='sun')return;phase='grow';MO.set('love',2200);hint(null);sun.classList.add('glow');snd(SFX.level);
      const p=plots[plot],fl=p.querySelector('.jd-fl');fl.querySelector('.bloom').innerHTML=bloomSvg(cur[2]);fl.classList.remove('sprout');fl.classList.add('grown','open');
      ses.later(()=>{sun.classList.remove('glow');n++;$s('#jdcount').textContent=n;butterfly(p);count()},1700)};
    const butterfly=p=>{const sr=st.getBoundingClientRect(),r=p.getBoundingClientRect(),b=document.createElement('span');b.className='jd-bf';b.innerHTML=BF(rnd(['#ff8fc0','#b99cf0','#ffb627','#5ab8ff','#7be0ad']));
      const fromL=Math.random()<.5;b.style.left=(fromL?-30:sr.width+30)+'px';b.style.top=(40+Math.random()*60)+'px';st.appendChild(b);bfs.push(b);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.left=(r.left-sr.left+r.width/2+(Math.random()*24-12))+'px';b.style.top=(r.top-sr.top-118)+'px'}));setTimeout(()=>b.classList.add('rest'),1700)};
    const count=()=>{const nums=Array.from({length:n},(_,i)=>i+1),grown=plots.filter(x=>x.querySelector('.jd-fl.grown'));
      talk(n===1?'Une fleur !':nums.join(', ')+' fleurs !');MO.dance(900+n*650);
      grown.forEach((p,i)=>ses.later(()=>{const sr=st.getBoundingClientRect(),r=p.getBoundingClientRect(),e=document.createElement('span');e.className='jd-num';e.textContent=i+1;e.style.left=(r.left-sr.left+r.width/2)+'px';e.style.top=(r.top-sr.top-150)+'px';st.appendChild(e);setTimeout(()=>e.remove(),1500);snd(tone,PENTA[i%8],PENTA[i%8],.18,'triangle',.12)},i*650));
      const wait=900+n*650;
      if(n>=5){ses.later(()=>{talk('Cinq fleurs ! Ton jardin magique est magnifique !');MO.set('love');bfs.forEach(b=>{b.style.top=(parseFloat(b.style.top)-30)+'px'});snd(SFX.melody)},wait);
        ses.later(()=>gameEnd(k,'jardin',true,oops?4:5,'Cinq fleurs ont poussé dans ton jardin magique, et les papillons sont venus !'),wait+3200)}
      else ses.later(round,wait+400)};
    $s('#jdear').onclick=()=>talk(ASKT[phase]?ASKT[phase]():'Regarde ta fleur pousser !');
    ses.later(()=>{talk('Bienvenue dans le jardin magique ! On va faire pousser cinq fleurs.');ses.later(round,3000)},300);
    return ses.handle;
  }

  /* ======================================================================
     3. L'Orchestre des animaux : jeu libre + écho (2, 3 puis 4 notes)
     ====================================================================== */
  const face=(y=56)=>`<circle cx="40" cy="${y}" r="4" fill="#3a2a4a"/><circle cx="64" cy="${y}" r="4" fill="#3a2a4a"/><circle cx="41.5" cy="${y-1.5}" r="1.4" fill="#fff"/><circle cx="65.5" cy="${y-1.5}" r="1.4" fill="#fff"/><path d="M47 ${y+8}q5 5 10 0" stroke="#3a2a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="${y+8}" rx="5" ry="3" fill="#ff8fc0" opacity=".55"/><ellipse cx="72" cy="${y+8}" rx="5" ry="3" fill="#ff8fc0" opacity=".55"/>`;
  const AN=[
    {id:'ourson',n:'L’ourson',f:392,g:'#ffb36b',svg:`<svg viewBox="0 0 104 118"><circle cx="26" cy="30" r="12" fill="#c98a52"/><circle cx="78" cy="30" r="12" fill="#c98a52"/><circle cx="26" cy="30" r="6" fill="#f2c79a"/><circle cx="78" cy="30" r="6" fill="#f2c79a"/><ellipse cx="52" cy="58" rx="36" ry="32" fill="#d99a5e"/><ellipse cx="52" cy="68" rx="14" ry="10" fill="#f2c79a"/><ellipse cx="52" cy="63" rx="4" ry="3" fill="#3a2a4a"/>${face(54)}<ellipse cx="52" cy="102" rx="24" ry="12" fill="#ff7a5c"/><ellipse cx="52" cy="100" rx="20" ry="7" fill="#ffd0b8"/><path d="M30 92l-10-12M74 92l10-12" stroke="#a5683a" stroke-width="5" stroke-linecap="round"/></svg>`},
    {id:'grenouille',n:'La grenouille',f:523,g:'#7be0ad',svg:`<svg viewBox="0 0 104 118"><circle cx="32" cy="30" r="14" fill="#5cc98a"/><circle cx="72" cy="30" r="14" fill="#5cc98a"/><circle cx="32" cy="30" r="8" fill="#fff"/><circle cx="72" cy="30" r="8" fill="#fff"/><circle cx="33" cy="31" r="4.5" fill="#3a2a4a"/><circle cx="73" cy="31" r="4.5" fill="#3a2a4a"/><ellipse cx="52" cy="64" rx="40" ry="30" fill="#5cc98a"/><ellipse cx="52" cy="74" rx="26" ry="16" fill="#c6f2d8"/><path d="M36 58q16 12 32 0" stroke="#2f8a58" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="62" rx="5" ry="3" fill="#ff8fc0" opacity=".55"/><ellipse cx="74" cy="62" rx="5" ry="3" fill="#ff8fc0" opacity=".55"/><rect x="24" y="96" width="56" height="10" rx="5" fill="#ffc93c"/>${[30,40,50,60,70].map((x,i)=>`<rect x="${x}" y="90" width="7" height="${14-i}" rx="2" fill="${['#ff5a5f','#ffb627','#45c070','#4a9fe0','#9b6cf0'][i]}"/>`).join('')}</svg>`},
    {id:'lapin',n:'Le lapin',f:587,g:'#ff8fc0',svg:`<svg viewBox="0 0 104 118"><ellipse cx="38" cy="22" rx="9" ry="22" fill="#fff" stroke="#f3c6dc" stroke-width="2"/><ellipse cx="66" cy="22" rx="9" ry="22" fill="#fff" stroke="#f3c6dc" stroke-width="2"/><ellipse cx="38" cy="24" rx="4" ry="14" fill="#ffc2dc"/><ellipse cx="66" cy="24" rx="4" ry="14" fill="#ffc2dc"/><ellipse cx="52" cy="66" rx="34" ry="30" fill="#fff" stroke="#f3c6dc" stroke-width="2"/>${face(62)}<path d="M50 66l2 2 2-2" fill="#ff8fc0"/><path d="M70 92q10-4 14 6" stroke="#ffc93c" stroke-width="3" fill="none"/><circle cx="86" cy="100" r="7" fill="#ffc93c" stroke="#e0a21c" stroke-width="2"/><circle cx="74" cy="106" r="6" fill="#ffc93c" stroke="#e0a21c" stroke-width="2"/></svg>`},
    {id:'poussin',n:'Le poussin',f:659,g:'#ffd84a',svg:`<svg viewBox="0 0 104 118"><path d="M52 10q6 8 0 14q-6-6 0-14" fill="#ffb627"/><ellipse cx="52" cy="64" rx="36" ry="38" fill="#ffd84a"/><ellipse cx="22" cy="70" rx="8" ry="16" fill="#ffc21a" transform="rotate(20 22 70)"/><ellipse cx="82" cy="70" rx="8" ry="16" fill="#ffc21a" transform="rotate(-20 82 70)"/>${face(56)}<path d="M46 64l6 6 6-6z" fill="#ff8a3d"/><rect x="58" y="72" width="34" height="7" rx="3.5" fill="#9b6cf0" transform="rotate(-18 58 72)"/><circle cx="72" cy="68" r="1.6" fill="#fff"/><circle cx="80" cy="65" r="1.6" fill="#fff"/></svg>`},
    {id:'baleine',n:'La baleine',f:784,g:'#8fd3ff',svg:`<svg viewBox="0 0 104 118"><path d="M50 22q-4-12 4-14M54 22q4-12 12-10M46 22q-8-10-16-6" stroke="#5ab8ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 70q0-38 40-38t40 34q0 30-40 30Q14 96 14 70z" fill="#6fc0f5"/><path d="M90 70q12-14 10-24-8 4-12 14" fill="#6fc0f5"/><path d="M22 80q30 16 64 0q-4 14-32 14T22 80z" fill="#d4efff"/>${face(64)}<circle cx="50" cy="46" r="3" fill="#fff" opacity=".6"/></svg>`},
  ];
  /* chaque animal a son timbre : contrebasse douce, marimba, clochettes, flûte, chant de baleine */
  const voice=i=>{const f=AN[i].f;try{
    if(i===0){tone(f/2,f/2*.97,.45,'triangle',.28);tone(f,f,.25,'sine',.08)}
    else if(i===1){tone(f,f,.22,'sine',.26);tone(f*4,f*4,.06,'sine',.05)}
    else if(i===2){tone(f*2,f*2,.5,'triangle',.12);tone(f*3,f*3,.35,'sine',.05);tone(f,f,.4,'sine',.12)}
    else if(i===3){tone(f,f*1.01,.42,'triangle',.2);tone(f*2,f*2,.3,'sine',.04)}
    else{tone(f*.98,f,.7,'sine',.22);tone(f*1.5,f*1.5,.5,'sine',.04)}}catch(e){}};
  function orchestre(k){
    const ses=session();let mode='libre',seq=[],pos=0,round=0,replays=0,lock=false;const LEN=[2,3,4];
    openSheet(`<div class="game mmg"><h3>L’Orchestre des animaux</h3>
      <div class="mmg-bub">${moHtml('ocmo')}<span class="mmg-ico" id="ocask">🎵</span><button class="mmg-ear" id="ocear" aria-label="Réécouter">🔊</button><span class="mmg-stars" id="ocstars">${[0,1,2].map(()=>`<i>${STAR()}</i>`).join('')}</span></div>
      <div class="oc-st" id="ocst">${AN.map((a,i)=>`<button class="oc-a" data-oca="${i}" style="--g:${a.g}" aria-label="${a.n}"><i class="halo"></i>${a.svg}</button>`).join('')}</div>
      <div class="oc-go" id="ocgo"><button id="ocsimon" class="pulse" aria-label="Jeu de l’écho">👂 ▶</button></div>
      <div class="acts" style="justify-content:center"><button class="btn light" data-close="1">Arrêter</button></div></div>`);
    ses.bind($s('.mmg'));
    const MO=moBind($s('#ocmo'),k);
    const st=$s('#ocst'),A=[...st.querySelectorAll('.oc-a')],ico=$s('#ocask');
    const light=(i,ms=480)=>{const a=A[i];a.classList.remove('lit');void a.offsetWidth;a.classList.add('lit');voice(i);ses.later(()=>a.classList.remove('lit'),ms);
      const r=a.getBoundingClientRect(),sr=st.getBoundingClientRect(),n=document.createElement('span');n.className='oc-n';n.textContent=rnd(['♪','♫','♩']);n.style.left=(r.left-sr.left+r.width/2)+'px';n.style.top=(r.top-sr.top)+'px';n.style.color=AN[i].g;st.appendChild(n);setTimeout(()=>n.remove(),1150)};
    const play=()=>{lock=true;st.classList.add('wait');ico.textContent='👂';MO.set('curious');talk('Écoute bien !');
      seq.forEach((i,j)=>ses.later(()=>light(i,520),1300+j*800));
      ses.later(()=>{lock=false;pos=0;st.classList.remove('wait');ico.textContent='👆';MO.set('hello',1200);talk('À toi !')},1300+seq.length*800+150)};
    const newSeq=n=>{const s=[];while(s.length<n){const i=Math.floor(Math.random()*AN.length);if(i!==s[s.length-1])s.push(i)}return s};
    const startRound=()=>{seq=newSeq(LEN[round]);st.dataset.seq=seq.join(',');play()};
    const ear=$s('#ocear');ear.onclick=()=>{if(mode==='simon'&&!lock)play();else if(mode==='libre')talk('Touche les animaux pour faire de la musique ! Appuie sur l’oreille pour jouer à l’écho.')};
    $s('#ocsimon').onclick=()=>{if(mode!=='libre')return;mode='simon';$s('#ocgo').innerHTML=`<button id="ocagain" class="ghost" aria-label="Réécouter">🔁</button>`;$s('#ocagain').onclick=()=>{if(!lock)play()};talk('Jeu de l’écho ! Les animaux jouent, puis tu les touches dans le même ordre.');ses.later(startRound,3600)};
    A.forEach((a,i)=>a.addEventListener('pointerdown',e=>{e.preventDefault();if(!ses.alive)return;
      if(mode==='libre'){light(i);MO.dance(700);return}
      if(mode!=='simon'||lock)return;light(i);
      if(i===seq[pos]){pos++;if(pos<seq.length)return;
        lock=true;round++;const s=$s('#ocstars').children[round-1];s&&s.classList.add('on');
        if(round>=LEN.length){mode='fin';ses.later(()=>{talk('Bravo ! Quel beau concert !');MO.dance(3400);A.forEach(x=>x.classList.add('dance'));[0,1,2,3,4,3,2,1,0].forEach((n,j)=>ses.later(()=>voice(n),j*260))},500);
          ses.later(()=>gameEnd(k,'orchestre',true,replays<=1?5:4,'Tu as joué un concert de 2, puis 3, puis 4 notes !'),4200);return}
        ses.later(()=>{talk(bravo()+' Encore une note de plus !');MO.set('love',1800);A.forEach(x=>x.classList.add('dance'))},450);ses.later(()=>A.forEach(x=>x.classList.remove('dance')),2000);ses.later(startRound,2600)}
      else{lock=true;replays++;ses.later(()=>{snd(tone,440,392,.25,'sine',.08);MO.set('curious');talk('On réécoute ensemble !')},450);ses.later(play,1800)}}));
    ses.later(()=>talk('Touche les animaux pour faire de la musique ! Puis appuie sur l’oreille pour jouer à l’écho.'),300);
    return ses.handle;
  }

  const ICON=s=>`<span class="dp"><svg viewBox="0 0 48 48" width="84" height="84">${s}</svg></span>`;
  window.MMG.push(
    {id:'habille',t:'Le Dressing du mochi',d:'Habille ton mochi et prends la photo !',little:true,at:0,start:habille,
     pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><rect width="48" height="48" fill="#ffe3f0"/><path d="M0 0h48v6H0z" fill="#ffc2dc"/><path d="M17 15l3-6 4 4 4-4 3 6z" fill="#ffd23f" stroke="#e0a830" stroke-width="1"/><circle cx="8" cy="20" r="2" fill="#fff"/><path d="M39 18l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.5z" fill="#ffb627"/></svg>`,'love')},
    {id:'jardin',t:'Le Jardin magique',d:'Plante, arrose, et fais pousser des fleurs.',little:true,at:1,start:jardin,
     pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><rect width="48" height="48" fill="#dff3ff"/><circle cx="40" cy="9" r="5" fill="#ffd23f"/><rect x="0" y="38" width="48" height="10" fill="#8a5f40"/><rect x="0" y="36" width="48" height="3" fill="#7ccf72"/><path d="M8 37V24" stroke="#3fa34d" stroke-width="2"/><circle cx="8" cy="21" r="4" fill="#ff8fc0"/><circle cx="8" cy="21" r="1.6" fill="#ffd23f"/><path d="M40 37V27" stroke="#3fa34d" stroke-width="2"/><circle cx="40" cy="25" r="3.4" fill="#b99cf0"/><circle cx="40" cy="25" r="1.3" fill="#ffd23f"/></svg>`,'hello')},
    {id:'orchestre',t:'L’Orchestre des animaux',d:'Fais de la musique et répète l’air !',little:true,at:2,start:orchestre,
     pic:k=>MMG_API.icon(k,`<svg viewBox="0 0 48 48" preserveAspectRatio="none"><rect width="48" height="48" fill="#ece3ff"/><path d="M8 18V8l7-2v10" stroke="#7a4fc0" stroke-width="2" fill="none"/><circle cx="6" cy="18" r="2.6" fill="#7a4fc0"/><circle cx="13" cy="16" r="2.6" fill="#7a4fc0"/><path d="M38 14V5" stroke="#ff8fc0" stroke-width="2"/><circle cx="36" cy="14" r="2.6" fill="#ff8fc0"/><circle cx="6" cy="40" r="5" fill="#5cc98a"/><circle cx="4" cy="36" r="2" fill="#fff"/><circle cx="8" cy="36" r="2" fill="#fff"/><circle cx="42" cy="40" r="5" fill="#ffd84a"/><path d="M42 33q2 2 0 4q-2-2 0-4" fill="#ffb627"/></svg>`,'walk2')}
  );
})();
