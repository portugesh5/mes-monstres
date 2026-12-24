const CACHE='mes-monstres-v104';
/* Images : cache à part (IMG), gardé d'une version à l'autre. Une fois par version, on compare juste la taille
   en ligne (HEAD, quelques octets) : l'image n'est retéléchargée que si elle a vraiment changé.
   Les 3 applis partagent la même adresse (github.io) : on ne touche JAMAIS aux caches des autres (préfixe). */
const IMG='mes-monstres-img-1',isImg=p=>/\.(webp|png|jpe?g|svg)$/i.test(p);
let chain=Promise.resolve();
async function keepImages(){try{const to=await caches.open(IMG);for(const k of await caches.keys()){if(!k.startsWith('mes-monstres-')||k===IMG)continue;const c=await caches.open(k);
  for(const q of await c.keys()){const u=new URL(q.url);if(u.origin!==location.origin||!isImg(u.pathname))continue;if(!(await to.match(u.pathname))){const r=await c.match(q);if(r)await to.put(u.pathname,r)}}}}catch(e){}}
async function checkImage(path){const c=await caches.open(CACHE),mark=path+'?vu';if(await c.match(mark))return;
  const h=await fetch(path,{method:'HEAD',cache:'no-store'});if(!h.ok)return;const im=await caches.open(IMG),old=await im.match(path),n=h.headers.get('content-length');
  if(!old||!n||n!==old.headers.get('content-length')){const r=await fetch(path,{cache:'reload'});if(!r.ok)return;await im.put(path,r)}
  await c.put(mark,new Response(''))}
async function image(e){const path=new URL(e.request.url).pathname,im=await caches.open(IMG),m=await im.match(path);
  if(m){chain=chain.then(()=>checkImage(path)).catch(()=>{});return m}
  const r=await fetch(e.request);if(r.ok&&r.type==='basic'){im.put(path,r.clone()).catch(()=>{});caches.open(CACHE).then(c=>c.put(path+'?vu',new Response(''))).catch(()=>{})}return r}
const serveImage=e=>{const p=image(e);e.respondWith(p);e.waitUntil(p.then(()=>chain).catch(()=>{}))};
const FILES=['./','./index.html','./manifest.webmanifest','./config.js','./retour.js','./motion.js','./vivid.js','./life.js','./games-grand.js','./games-petite.js','./games-turbo.js','./games-etoiles.js','./histoires.js','./neo.css','./epure.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(keepImages().then(()=>caches.keys()).then(ks=>Promise.all(ks.filter(k=>k.startsWith('mes-monstres-')&&k!==CACHE&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* autres sites : seulement les modules Firebase et les polices (adresses versionnées : cache d'abord). La base de données (Firestore) n'est jamais mise en cache */
  const u=new URL(e.request.url);
  if(u.origin!==location.origin){if(/(^|\.)gstatic\.com$|^fonts\.googleapis\.com$/.test(u.hostname))e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c)).catch(()=>{})}return r})));return}
  if(isImg(u.pathname)){serveImage(e);return}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(!r.ok)return r;const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
