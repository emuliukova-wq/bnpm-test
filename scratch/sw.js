// Кэш для коридорного теста: всё, что раз загрузилось, дальше берётся с телефона (быстро и без интернета).
const C='bnpm-test';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C);const hit=await c.match(r,{ignoreSearch:true});
  // html и скрипты — сначала сеть (чтобы правки доезжали), без сети — из кэша; картинки — сначала кэш
  const fresh=/\.(html|js|css|webmanifest)$/.test(new URL(r.url).pathname)||r.mode==='navigate';
  if(hit&&!fresh)return hit;
  try{const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}catch(err){if(hit)return hit;throw err}})());});
