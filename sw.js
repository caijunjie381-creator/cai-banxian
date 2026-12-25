const CACHE='cai-banxian-app-shell-v10';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192-v10.png','./icon-512-v10.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cai-banxian-app-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function navigate(request){
 const c=await caches.open(CACHE),root=new URL('./',self.registration.scope).href;
 const offline=await c.match(root)||await c.match(new URL('./index.html',self.registration.scope).href);
 const controller=new AbortController(),timer=offline?setTimeout(()=>controller.abort(),3200):null;
 try{
  const response=await fetch(request,{cache:'no-store',signal:controller.signal});
  if(response.ok){await c.put(root,response.clone());return response;}
  return offline||response;
 }catch(error){if(offline)return offline;throw error;}
 finally{if(timer)clearTimeout(timer);}
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=self.registration.scope;
 if(e.request.method!=='GET'||!u.href.startsWith(scope))return;
 const known=ASSETS.map(x=>new URL(x,scope).href);
 if(e.request.mode==='navigate'){e.respondWith(navigate(e.request));return;}
 if(known.includes(u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
