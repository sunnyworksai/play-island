// The preview is local. Keep this cache confined to the scope which installed it.
const PREFIX='play-island-private:'+self.registration.scope+':';
const CACHE=PREFIX+'de04077ebb07';
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(FILES.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const url=new URL(req.url);url.hash='';url.search='';
 if(url.href===self.registration.scope)url.pathname+='index.html';
 if(!FILES.some(f=>new URL(f,self.registration.scope).href===url.href))return;
 event.respondWith(caches.open(CACHE).then(c=>c.match(url.href)).then(hit=>hit||fetch(req)));
});
