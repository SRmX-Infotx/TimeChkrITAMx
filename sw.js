// Guarda la app para usarla sin internet. Al cambiar un archivo, cambia también V, version.js y versiones.json.
const V='taller-melamina-2026-12-27T00:48:27+01:00',FONTS='taller-melamina-fuentes',STATE='taller-melamina-estado',F=['./', 'app.js', 'index.html', 'logo-m-167.png', 'logo-m-180.png', 'logo-m-192.png', 'logo-m-512.png', 'logo-m-maskable.png', 'manifest.webmanifest', 'modelo.js', 'pdf.js', 'version.js', 'versiones.json', 'vista3d.js'];
// Letras de Google: se guardan una vez. Si no se pueden bajar, la app usa las del dispositivo.
async function fonts(){
  try{
    const c=await caches.open(FONTS),html=await(await fetch('index.html',{cache:'reload'})).text(),css=html.match(/https:\/\/fonts\.googleapis\.com\/[^"]+/)?.[0].replaceAll('&amp;','&');if(!css||await c.match(css))return;
    const r=await fetch(css);if(!r.ok)return;const urls=[...(await r.clone().text()).matchAll(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g)].map(m=>m[0]);
    await Promise.all(urls.map(async u=>{const f=await fetch(u);if(f.ok)await c.put(u,f)}));await c.put(css,r);
  }catch{}
}
const active=async()=>{const r=await(await caches.open(STATE)).match('activa');return r?r.text():null};
self.addEventListener('install',e=>e.waitUntil((async()=>{
  try{await(await caches.open(V)).addAll(F.map(f=>new Request(f,{cache:'reload'})))}catch(x){await caches.delete(V);throw x}
  await Promise.race([fonts(),new Promise(r=>setTimeout(r,8000))]);await self.skipWaiting();
})()));
// Una versión nueva queda guardada, pero se sigue usando la anterior: la página cambia 'activa' cuando la persona pulsa Actualizar.
// El almacén es común a todos los sitios de esta cuenta: solo se tocan los nombres de esta app.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  let a=await active();if(!a||!await caches.has(a)){a=V;await(await caches.open(STATE)).put('activa',new Response(V))}
  const p=await(await(await caches.open(STATE)).match('anterior'))?.text();
  for(const n of await caches.keys())if(n.startsWith('taller-melamina-')&&![a,p,V,FONTS,STATE].includes(n))await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(FONTS).then(async c=>await c.match(q.url)||fetch(q)));return}
  if(u.origin!==location.origin||(u.pathname.endsWith('/version.js')&&u.search))return;
  e.respondWith((async()=>{const a=await active(),c=await caches.open(a&&await caches.has(a)?a:V);return await c.match(q.mode==='navigate'?'index.html':q,{ignoreSearch:true})||fetch(q)})());
});
