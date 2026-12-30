/* DengeTartı service worker: çevrimiçiyken her zaman güncel dosya, çevrimdışıyken son kopya */
const V='dt-v25';
const LIB='dt-lib-1';/* büyük model dosyaları: sürüm değişse de yeniden inmez */
const SHELL=['/','/app.js','/config.js','/lib/supabase.js','/lib/qrcode.js','/gym-data.js','/gym-anim.js','/gym.js','/gym.css','/cam.css','/lib/font/figtree.woff2','/lib/font/figtree-ext.woff2','/olcum-hesap.js','/olcum.js','/barkod.js','/olcum.css','/manifest.webmanifest','/icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==LIB).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.startsWith('/admin'))return;
  if(/^\/lib\/(pose|zxing)\//.test(u.pathname)){e.respondWith(caches.open(LIB).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.status===200&&!res.redirected)c.put(r,res.clone());return res}))));return}
  e.respondWith(fetch(r).then(res=>{if(res.ok&&!res.redirected){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('/'):undefined))))});

/* telefon bildirimleri (web push) */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'DengeTartı',{body:d.body||'',icon:'/icons/icon-192.png',badge:'/icons/icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'/'}})
    .then(()=>self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge().catch(()=>{}):0))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'/',self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.location.origin)&&'focus' in c){c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
