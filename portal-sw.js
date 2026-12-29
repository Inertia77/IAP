const base=self.registration.scope
const shell='iap-portal-static-v1'
const paths=['index.html','iap.webmanifest',...[16,32,64,180,192,512].map(n=>'icons/gate-'+n+'.png')]
const urls=paths.map(path=>new URL(path,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload',credentials:'omit'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('iap-portal-static-v')&&key!==shell)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('authorization')||req.headers.has('range'))return
 const key=req.url===base?urls[0]:req.url
 if(!urls.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(shell)
  try{
   const res=await fetch(key,{credentials:'omit',cache:'no-cache',redirect:'error'})
   if(res.ok){
    try{await cache.put(key,res.clone())}catch{}
    return res
   }
   return res.status>=500?await cache.match(key)||res:res
  }catch{return await cache.match(key)||Response.error()}
 })())
})