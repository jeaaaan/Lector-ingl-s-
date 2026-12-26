const C='lectura-v1',DIC='https://cdn.jsdelivr.net/npm/cmu-pronouncing-dictionary@3.0.0/index.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.json','icon-192.png',DIC])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.pathname.startsWith('/api/'))return;
 if(q.url==DIC){e.respondWith(caches.match(q).then(r=>r||fetch(q)));return}
 if(u.origin!=location.origin)return;
 e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(q,k))}return r}).catch(()=>caches.match(q).then(r=>r||caches.match('./'))))});
