"use strict";

/* درع الأمان السوداني - Service Worker 19 */

const CACHE_NAME="sudan-shield-v120";

const APP_FILES=[
 "./","./index.html","./tools.js","./extra.js","./advisor-kb.js","./banks-kb.js",
 "./transfers-kb.js","./scams-kb.js","./app-kb.js",
 "./manifest.json","./icon-192.png","./icon-512.png"
];

const APP_URLS=new Set(
 APP_FILES.map(f=>new URL(f,self.registration.scope).href)
);

self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await Promise.allSettled(APP_FILES.map(async file=>{
   const response=await fetch(file,{cache:"reload"});
   if(response.ok) await cache.put(file,response);
  }));
  await self.skipWaiting();
 })());
});

self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys
   .filter(k=>k.startsWith("sudan-shield-") && k!==CACHE_NAME)
   .map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET") return;

 const url=new URL(request.url);
 if(url.origin!==self.location.origin) return;

 if(request.mode==="navigate") {
  event.respondWith((async()=>{
   try {
    const response=await fetch(request,{cache:"no-store"});
    if(response.ok) {
     const cache=await caches.open(CACHE_NAME);
     await cache.put("./index.html",response.clone());
    }
    return response;
   } catch(error) {
    return (await caches.match("./index.html")) ||
     new Response("أنت غير متصل بالإنترنت.",{
      status:503,
      headers:{"Content-Type":"text/plain; charset=utf-8"}
     });
   }
  })());
  return;
 }

 url.search="";
 url.hash="";
 if(!APP_URLS.has(url.href)) return;

 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  try {
   const response=await fetch(request,{cache:"no-store"});
   if(response.ok) {
    await cache.put(request,response.clone());
    return response;
   }
  } catch(e) {}
  return await cache.match(request,{ignoreSearch:true});
 })());
});
