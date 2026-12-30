/* Service worker — cache all local assets for offline use */
const CACHE='ttkt-v11';
const AUDIO_CACHE='ttkt-audio-v6';
const ASSETS=[
  './',
  './index.html',
  './manifest.json',
  './css/app.css',
  './js/data.js',
  './js/scenarios-q2.js',
  './js/quizzes-q2.js',
  './js/books.js',
  './js/data-q2.js',
  './js/data-q3.js',
  './js/quizzes-q3.js',
  './js/scenarios-q3.js',
  './js/data-q4.js',
  './js/quizzes-q4.js',
  './js/scenarios-q4.js',
  './js/data-q5.js',
  './js/quizzes-q5.js',
  './js/scenarios-q5.js',
  './js/data-q6.js',
  './js/quizzes-q6.js',
  './js/scenarios-q6.js',
  './js/data-q7.js',
  './js/quizzes-q7.js',
  './js/scenarios-q7.js',
  './js/store.js',
  './js/audio-index.js',
  './js/audio.js',
  './js/voice.js',
  './js/speech.js',
  './js/quizzes.js',
  './js/scenarios.js',
  './js/scenarios-more.js',
  './js/skills.js',
  './js/practice.js',
  './js/extra-vocab.js',
  './js/app.js',
  './vendor/hanzi-writer.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];
self.addEventListener('install', ev=>{
  ev.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(ASSETS);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', ev=>{
  ev.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE && k!==AUDIO_CACHE && k!=='ttkt-hanzi-v1').map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', ev=>{
  const req=ev.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  /* cache Hanzi Writer character data from jsDelivr for offline writing practice */
  if(url.hostname==='cdn.jsdelivr.net' && /hanzi-writer/i.test(url.href)){
    ev.respondWith((async()=>{
      const c=await caches.open('ttkt-hanzi-v1');
      const hit=await c.match(req);
      if(hit) return hit;
      try{
        const res=await fetch(req);
        if(res && res.ok) c.put(req, res.clone());
        return res;
      }catch(e){
        if(hit) return hit;
        throw e;
      }
    })());
    return;
  }
  if(url.origin!==self.location.origin) return; /* don't cache Drive audio */
  if(/\/audio\//.test(url.pathname)){
    ev.respondWith((async()=>{
      const c=await caches.open(AUDIO_CACHE);
      const hit=await c.match(req);
      if(hit) return hit;
      try{
        const res=await fetch(req);
        if(res && res.ok) c.put(req, res.clone());
        return res;
      }catch(e){
        if(hit) return hit;
        throw e;
      }
    })());
    return;
  }
  ev.respondWith((async()=>{
    const cached=await caches.match(req, {ignoreSearch:true});
    if(cached){
      /* stale-while-revalidate for html/js/css */
      ev.waitUntil(fetch(req).then(res=>{
        if(res && res.ok) caches.open(CACHE).then(c=>c.put(req, res.clone()));
      }).catch(()=>{}));
      return cached;
    }
    try{
      const res=await fetch(req);
      if(res && res.ok){
        const c=await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    }catch(e){
      if(req.mode==='navigate'){
        const fallback=await caches.match('./index.html');
        if(fallback) return fallback;
      }
      throw e;
    }
  })());
});
