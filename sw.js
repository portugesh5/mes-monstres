const CACHE='mes-monstres-v90';
const FILES=['./','./index.html','./manifest.webmanifest','./mochi-192.png','./mochi-512.png','./config.js','./motion.js','./vivid.js','./life.js','./games-rodrigo.js','./games-emilie.js','./histoires.js','./neo.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* autres sites : seulement les modules Firebase et les polices (adresses versionnées : cache d'abord). La base de données (Firestore) n'est jamais mise en cache */
  const u=new URL(e.request.url);
  if(u.origin!==location.origin){if(/(^|\.)gstatic\.com$|^fonts\.googleapis\.com$/.test(u.hostname))e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c)).catch(()=>{})}return r})));return}
  /* images : depuis le cache tout de suite (mise à jour en arrière-plan), sinon réseau */
  if(new URL(e.request.url).pathname.includes('/img/')){e.respondWith(caches.open(CACHE).then(ca=>ca.match(e.request,{ignoreSearch:true}).then(m=>{const n=fetch(e.request).then(r=>{if(r.ok)ca.put(e.request,r.clone()).catch(()=>{});return r});if(m){n.catch(()=>{});return m}return n})));return}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(!r.ok)return r;const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
