// N changes with every update. S changes only when one of the files in REST changes: they are big, and a phone keeps them from one update to the next
const N='caracolor-86',S='caracolor-rest-1';
const PAGES=['./','beach.html','manifest.json'],REST=['icon.png','delta-logo.png','kofi.png','icon-192.png','icon-180.png','icon-167.png','icon-152.png',...['piano','epiano','harp','guitar','organ','flute','accordion','voices','drums-rock','drums-machine','drums-electro'].map(s=>'sounds/'+s+'.mp3')];
// only face paint needs the face finder. It comes in the background, and nothing waits for it
const FACE=['face-api.js','tiny_face_detector_model-weights_manifest.json','tiny_face_detector_model.bin','face_landmark_68_model-weights_manifest.json','face_landmark_68_model.bin'].map(s=>'faces/'+s);
// 'no-cache' asks the server whether the copy the browser has is still the newest, so nothing is loaded twice
const get=async(c,L)=>{const have=new Set((await c.keys()).map(r=>r.url)),F=L.filter(f=>!have.has(new URL(f,self.registration.scope).href));if(F.length)await c.addAll(F.map(f=>new Request(f,{cache:'no-cache'})))};
const faces=()=>caches.open(S).then(c=>get(c,FACE)).catch(()=>{});
self.addEventListener('install',e=>e.waitUntil(caches.open(S).then(c=>get(c,REST)).then(()=>caches.open(N)).then(c=>c.addAll(PAGES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N&&x!==S&&x.startsWith('caracolor-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='faces')e.waitUntil(faces())});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;const u=new URL(e.request.url),q=/\/index\.html$/.test(u.pathname)?new URL('./',u).href:e.request;e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
