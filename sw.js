const CACHE='cai-banxian-app-shell-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cai-banxian-app-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=self.registration.scope;
 if(e.request.method!=='GET'||!u.href.startsWith(scope))return;
 const known=ASSETS.map(x=>new URL(x,scope).href);
 if(e.request.mode==='navigate'){
   e.respondWith(caches.open(CACHE).then(async c=>{
     const hit=await c.match(new URL('./',scope).href);
     if(hit){e.waitUntil(fetch(e.request).then(r=>{if(r.ok)return c.put(new URL('./',scope).href,r.clone());}).catch(()=>{}));return hit;}
     return fetch(e.request).catch(()=>c.match(new URL('./index.html',scope).href));
   }));return;
 }
 if(known.includes(u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
