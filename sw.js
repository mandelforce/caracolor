const N='caracolor-61',F=['./','index.html','beach.html','manifest.json','icon.png','delta-logo.png','kofi.png','icon-192.png','icon-180.png','icon-167.png','icon-152.png',...['piano','epiano','harp','guitar','organ','flute','accordion','voices'].map(s=>'sounds/'+s+'.mp3')];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
