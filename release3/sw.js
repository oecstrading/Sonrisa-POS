const files=['./','commercial.js','food.jpg','index.html','theme.css','app.js','screens.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const cache='sonrisa-v3.0.4';
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sonrisa-v3')&&k!==cache).map(k=>caches.delete(k))))])));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
});
