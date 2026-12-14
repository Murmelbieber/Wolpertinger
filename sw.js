// Service Worker: speichert die komplette App inkl. aller Fotos für die Offline-Nutzung unterwegs.
// __VERSION__ wird beim Deployment durch die Commit-ID ersetzt, damit Updates ankommen.
const CACHE='wolpertinger-__VERSION__';
importScripts('data.js');
const CORE=['./','index.html','style.css','app.js','data.js','manifest.webmanifest',
 'fonts/inter.woff2','fonts/outfit.woff2',
 'i18n/ui.js','i18n/en.js','lib/qrcode.js','avatar.js',
 'icons/icon.svg','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/qr-share.png'];
const PICS=self.TIERE.flatMap(f=>f.pics.map(p=>p.f));

self.addEventListener('install',e=>{
 // App-Dateien müssen alle da sein; ein einzelnes fehlendes Foto darf das Update aber nicht blockieren
 const R=u=>new Request(u,{cache:'reload'});
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(R)).then(()=>Promise.all(PICS.map(u=>c.add(R(u)).catch(()=>{}))))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wolpertinger-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
 if(req.mode==='navigate'){
  // Seite: erst Netz (für Updates), sonst aus dem Speicher
  e.respondWith(fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('index.html',copy));return r})
   .catch(()=>caches.match('index.html',{ignoreSearch:true})));
  return;
 }
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{
  if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy))}
  return r;
 })));
});
