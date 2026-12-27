const V='bloom-v10';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  const page=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
  if(page){
    // always try the newest app first; fall back to the saved copy when offline
    e.respondWith(caches.open(V).then(async c=>{
      try{
        const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);
        const res=await fetch(u.origin+u.pathname,{cache:'no-store',signal:ctl.signal});clearTimeout(t);
        if(res&&res.ok){c.put('./index.html',res.clone());return res}
        throw 0;
      }catch(_){return (await c.match('./index.html'))||(await c.match(r,{ignoreSearch:true}))||Response.error()}
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:u.origin===location.origin});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
