const V='csov-v4';
const SHELL=['./','index.html','style.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
const TILE=/tile\.opentopomap\.org|basemaps\.cartocdn\.com|tile\.openstreetmap\.org|tile\.waymarkedtrails\.org|cdnjs\.cloudflare\.com/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='csov-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
async function trim(){const c=await caches.open('csov-tiles');const ks=await c.keys();if(ks.length>4000)for(const k of ks.slice(0,ks.length-3500))await c.delete(k);}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(TILE.test(u.host)){ /* csempék: előbb a gyorsítótár */
    e.respondWith(caches.open('csov-tiles').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;
      try{const r=await fetch(e.request);if(r.ok||r.type==='opaque'){c.put(e.request,r.clone());if(Math.random()<.02)trim();}return r;}catch(err){return hit||Response.error();}}));return;}
  if(u.origin===location.origin){ /* app: előbb a hálózat, offline a gyorsítótár */
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));}
});
