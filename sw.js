const C='bv-v6',F=['/','/manifest.webmanifest','/img/logo.png','/img/icon-192.png'];
/* Ne gère que le site public : les outils internes (live-camion, toupies) ne passent pas par ce cache */
const mine=u=>u.origin===location.origin&&!/^\/(live-camion|toupies)/.test(u.pathname);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!mine(new URL(e.request.url)))return;
  const u=new URL(e.request.url),reseau=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r});
  /* fichiers dont le nom change à chaque version : gardés sur le téléphone, jamais retéléchargés */
  if(/^\/img\/(w|anim)\//.test(u.pathname)||/^\?v=\w+$/.test(u.search)){e.respondWith(caches.match(e.request).then(r=>r||reseau()));return}
  /* pages : toujours la version du site ; si le réseau ne répond pas en 2,5 s, la dernière version vue, s'il y en a une */
  const n=reseau();n.catch(()=>{});
  e.respondWith(new Promise((ok,ko)=>{const garde=()=>caches.match(e.request);const t=setTimeout(()=>garde().then(r=>r&&ok(r)),2500);
    n.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);garde().then(r=>r?ok(r):ko(x))})}))});
