// Offline-Start und Empfang geteilter Dateien
const C='wp-v11',SHARE='wp-share',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^wp-v/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(u.origin!==location.origin)return; // intervals.icu nie zwischenspeichern
 if(e.request.method==='POST'&&u.pathname.endsWith('/share')){
  e.respondWith((async()=>{
   try{const file=(await e.request.formData()).get('file');if(file)await(await caches.open(SHARE)).put('shared.csv',new Response(await file.text()))}catch(x){}
   return Response.redirect('./?share=1',303)})());return}
 if(e.request.method!=='GET')return;
 // erst Netz (Updates kommen sofort an), ohne Verbindung der Zwischenspeicher
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,copy)))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
