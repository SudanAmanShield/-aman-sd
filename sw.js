"use strict";

/* ==========================================
   درع الأمان السوداني
   Service Worker
   الإصدار 10
   ========================================== */

const CACHE_NAME="sudan-shield-v10";

const APP_FILES=[
 "./",
 "./index.html",

 /* محرك المستشار المحلي */

 "./advisor-kb.js",

 /* خزائن المعرفة المستقلة */

 "./banks-kb.js",
 "./transfers-kb.js",
 "./scams-kb.js",
 "./app-kb.js",

 /* ملفات التطبيق الأساسية */

 "./manifest.json",
 "./icon-192.png",
 "./icon-512.png"
];

/* المسارات المسموح بتخزينها */

const APP_URLS=new Set(
 APP_FILES.map(file=>
  new URL(file,self.registration.scope).href
 )
);

/* تثبيت النسخة الجديدة */

self.addEventListener("install",event=>{
 event.waitUntil(
  (async()=>{
   const cache=await caches.open(CACHE_NAME);

   await Promise.allSettled(
    APP_FILES.map(async file=>{
     const response=await fetch(file,{
      cache:"reload"
     });

     if(response.ok) {
      await cache.put(file,response);
     }
    })
   );

   await self.skipWaiting();
  })()
 );
});

/* تفعيل النسخة الجديدة وحذف القديمة */

self.addEventListener("activate",event=>{
 event.waitUntil(
  (async()=>{
   const keys=await caches.keys();

   await Promise.all(
    keys
     .filter(key=>key!==CACHE_NAME)
     .filter(key=>key.startsWith("sudan-shield-"))
     .map(key=>caches.delete(key))
   );

   await self.clients.claim();
  })()
 );
});

/* التحقق من الملفات الأساسية */

function isAppFile(url) {
 const cleanURL=new URL(url.href);
 cleanURL.search="";
 cleanURL.hash="";

 return APP_URLS.has(cleanURL.href);
}

/* معالجة طلبات التطبيق */

self.addEventListener("fetch",event=>{
 const request=event.request;

 if(request.method!=="GET") return;

 const url=new URL(request.url);

 /* لا نتدخل في المواقع الخارجية */

 if(url.origin!==self.location.origin) return;

 /* لا نخزن طلبات API أو الخدمات الخلفية */

 if(
  url.pathname.includes("/rest/") ||
  url.pathname.includes("/auth/") ||
  url.pathname.includes("/storage/") ||
  url.pathname.includes("/functions/") ||
  url.pathname.includes("/api/")
 ) {
  return;
 }

 /* الصفحة الرئيسية: الشبكة أولاً */

 if(request.mode==="navigate") {
  event.respondWith(
   (async()=>{
    try {
     const response=await fetch(request);

     if(response && response.ok) {
      const cache=await caches.open(CACHE_NAME);

      await cache.put(
       "./index.html",
       response.clone()
      );
     }

     return response;

    } catch(error) {
     const cachedPage=await caches.match(
      "./index.html"
     );

     if(cachedPage) return cachedPage;

     return new Response(
      "أنت غير متصل بالإنترنت. يرجى الاتصال بالشبكة والمحاولة مرة أخرى.",
      {
       status:503,
       headers:{
        "Content-Type":"text/plain; charset=utf-8"
       }
      }
     );
    }
   })()
  );

  return;
 }

 /* الملفات الأساسية: الكاش أولاً */

 if(isAppFile(url)) {
  event.respondWith(
   (async()=>{
    const cache=await caches.open(CACHE_NAME);

    const cachedResponse=await cache.match(
     request,
     {
      ignoreSearch:true
     }
    );

    if(cachedResponse) {
     return cachedResponse;
    }

    try {
     const response=await fetch(request);

     if(response && response.ok) {
      await cache.put(
       request,
       response.clone()
      );
     }

     return response;

    } catch(error) {
     return new Response(
      "الملف غير متاح حالياً. اتصل بالإنترنت وحاول مجدداً.",
      {
       status:503,
       headers:{
        "Content-Type":"text/plain; charset=utf-8"
       }
      }
     );
    }
   })()
  );
 }
});
