'use strict';
const SHELL='chokai-shell-v15-1', MEDIA='chokai-media-v1';
const CORE=["./index.html","./manifest.webmanifest","./app-icon.png","./style.css?v=20","./speed-practice.js?v=24","./speed-points.js?v=4","./speed-gist.js?v=1","./speed-speech.js?v=1","./speed-response.js?v=51","./shin-intro.js?v=1","./lessons.js?v=9","./shin-mock-data.js?v=1","./speed-mocks.js?v=56","./shin-sound-data.js?v=2","./shin-speech-data.js?v=1","./shin-response-data.js?v=1","./shin-tasks-data.js?v=2","./shin-points-data.js?v=1","./shin-gist-data.js?v=2","./sou-pronunciation-data.js?v=3","./sou-grammar-1-data.js?v=2","./sou-grammar-2-data.js?v=2","./sou-course-shared.js?v=1","./sou-course-options.js?v=1","./sou-course-spoken.js?v=1","./sou-course-data.js?v=1","./shin-sounds.js?v=56","./speed-warmup-data.js?v=1","./speed-warmup.js?v=1","./reading-catalog.js?v=3","./reading-answer-key.js?v=50","./reading-reviewed.js?v=53","./reading-guides.js?v=54","./guided.js?v=56","./reading.js?v=56","./nhat-viet-lines.js?v=1","./nhat-viet.js?v=1","./study.css?v=3","./kana.js?v=1","./study.js?v=56","./practice-data.js?v=1","./practice.js?v=54","./viet.js?v=54","./phase5.css?v=54","./phase5-data.js?v=54","./phase5.js?v=54","./focus.css?v=1","./focus.js?v=2","./past-exam-data.js?v=1","./n3-engine.js?v=2","./n3-local.js?v=2","./quality-audit.js?v=1","./offline-packs.js?v=1","./n3-offline.js?v=2","./n3-hub.js?v=2","./n3-hub.css?v=2","./n3-next.js?v=1","./app.js?v=57","./supabase-session.mjs?v=1","./progress-sync.mjs?v=6","./progress-model.mjs?v=5"];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(SHELL);
    try{await cache.addAll(CORE);await self.skipWaiting()}catch(error){await caches.delete(SHELL);throw error}
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith('chokai-shell-')&&name!==SHELL)await caches.delete(name);
    await self.clients.claim();
  })());
});
function rangeBounds(header,size){
  const match=/^bytes=(\d*)-(\d*)$/.exec(header||'');
  if(!match||(!match[1]&&!match[2])||size<=0)return null;
  let a,b;
  if(!match[1]){const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return null;a=Math.max(0,size-suffix);b=size-1}
  else{a=Number(match[1]);b=match[2]?Math.min(Number(match[2]),size-1):size-1}
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||a>=size||b<a)return null;
  return {a,b};
}
async function sliceRange(response,header){
  const blob=await response.blob(),size=blob.size,r=rangeBounds(header,size);
  if(!r)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  const headers=new Headers(response.headers);
  headers.delete('Content-Encoding');headers.set('Content-Length',String(r.b-r.a+1));headers.set('Content-Range','bytes '+r.a+'-'+r.b+'/'+size);headers.set('Accept-Ranges','bytes');
  return new Response(blob.slice(r.a,r.b+1),{status:206,statusText:'Partial Content',headers});
}
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  if(req.mode==='navigate'){
    // The shell, not authentication or progress responses, is the offline fallback.
    event.respondWith(fetch(req).catch(async()=>await (await caches.open(SHELL)).match('./index.html')||Response.error()));
    return;
  }
  const shell=/\.(?:js|mjs|css|webmanifest|png)$/.test(url.pathname)&&!url.pathname.startsWith('/media/');
  const media=/^\/(?:media\/|reading\/|nhat-viet-v1\.bin$|nhat-viet-credits\.txt$)/.test(url.pathname);
  if(!shell&&!media)return;
  event.respondWith((async()=>{
    const cache=await caches.open(media?MEDIA:SHELL),range=req.headers.get('Range');
    // Cache entries are complete static files; Safari may request byte ranges.
    const cached=await cache.match(req.url,{ignoreSearch:media});
    if(cached&&cached.status===200)return range?sliceRange(cached,range):cached;
    return fetch(req);
  })());
});
