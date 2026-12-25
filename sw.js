/* Mini GP sin conexión. El juego (index.html): primero la red, para tener siempre la última versión; si no hay red o tarda más de 4 s, la copia guardada.
   El resto (librería 3D, coche, texturas, iconos): la copia guardada al momento y se actualiza por detrás. */
const C='minigp-1',PAGE='index.html',FILES=[PAGE,'manifest.webmanifest','lib/three.module.min.js','img/car3d.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
  ...['aerial_asphalt_01','brushed_concrete','corrugated_iron','dirt_aerial_02','dry_ground_01','farm_soil','grass_ground','gravel_floor_02','withered_grass','worn_asphalt'].map(t=>'img/tex/'+t+'_diff_1k.jpg')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith('minigp-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const page=q.mode==='navigate';if(page&&!/\/(index\.html)?$/.test(u.pathname))return;
  e.respondWith((async()=>{const c=await caches.open(C),key=page?PAGE:q,old=await c.match(key,{ignoreSearch:true});
    const net=fetch(page?u.href:q,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status===200)e.waitUntil(c.put(key,r.clone()));return r;});
    if(!old)return net;
    if(!page){e.waitUntil(net.catch(()=>{}));return old;}
    return Promise.race([net.then(r=>r.ok?r:old),new Promise(k=>setTimeout(()=>k(old),4000))]).catch(()=>old);})());});
