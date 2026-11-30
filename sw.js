/* LOKI_FEAST service worker: app shell is cached on first visit so the app opens offline.
   Bump VERSION whenever index.html changes so installed copies refresh. */
const VERSION='loki-feast-v4-creator-auth';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./assets/dishes/masala-dosa.webp','./assets/dishes/idli-sambar.webp','./assets/dishes/veg-biryani.webp','./assets/dishes/paneer-butter-masala.webp','./assets/dishes/lemon-rice.webp','./assets/dishes/chicken-curry.webp','./assets/dishes/spaghetti-pomodoro.webp','./assets/dishes/pancakes.webp','./assets/dishes/vegetable-soup.webp','./assets/dishes/chocolate-cake.webp','./assets/dishes/dal-tadka.webp','./assets/dishes/aloo-paratha.webp','./assets/dishes/ven-pongal.webp','./assets/dishes/chicken-tikka.webp','./assets/dishes/curd-rice.webp','./assets/dishes/rava-kesari.webp','./assets/dishes/extra-dessert-gallery.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const fonts=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(u.origin!==location.origin&&!fonts)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}));
});
