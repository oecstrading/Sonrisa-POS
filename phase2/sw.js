const files=['./','index.html','theme.css','app.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const cache='sonrisa-qa-v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
});
