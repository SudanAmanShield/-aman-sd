"use strict";

/* ==========================================
   درع الأمان السوداني
   محرك المستشار المحلي
   الإصدار 3.0
   advisor-kb.js
   ========================================== */

const SHIELD_ADVISOR_VERSION = "3.0";

/* توحيد النص العربي */

function normalizeShieldText(value) {
 return String(value || "")
  .toLowerCase()
  .replace(/[أإآ]/g,"ا")
  .replace(/ى/g,"ي")
  .replace(/ة/g,"ه")
  .replace(/ؤ/g,"و")
  .replace(/ئ/g,"ي")
  .replace(/ـ/g,"")
  .replace(/[\u064B-\u065F\u0670]/g,"")
  .replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
  .replace(/[^\p{L}\p{N}\s]/gu," ")
  .replace(/\s+/g," ")
  .trim();
}

/* الكلمات العامة التي لا تكفي وحدها للمطابقة */

const SHIELD_STOP_WORDS = new Set([
 "في","من","عن","على","علي","مع","الى","لي",
 "ده","دا","دي","هو","هي","ما","هل","كيف",
 "شنو","عايز","عاوزه","ممكن","عندي","عند",
 "انا","انت","بتاع","بتاعت","لو","لما","كان",
 "كل","اي","او","و","يا","زول","ليهو","ليها",
 "عشان","بس","لسه","لسا","شوف","وريني"
]);

/* مصادر المعرفة الأربعة */

function getShieldKnowledgeSources() {
 if(typeof window==="undefined") return [];

 return [
  {
   name:"banks",
   data:window.SHIELD_BANKS_KB
  },
  {
   name:"transfers",
   data:window.SHIELD_TRANSFERS_KB
  },
  {
   name:"scams",
   data:window.SHIELD_SCAMS_KB
  },
  {
   name:"app",
   data:window.SHIELD_APP_KB
  }
 ];
}

/* جمع جميع الإجابات المتاحة */

function getShieldKnowledge() {
 const items=[];

 for(const source of getShieldKnowledgeSources()) {
  if(!Array.isArray(source.data)) continue;

  for(const item of source.data) {
   if(
    item &&
    typeof item.id==="string" &&
    Array.isArray(item.keywords) &&
    typeof item.answer==="string"
   ) {
    items.push({
     ...item,
     category:source.name
    });
   }
  }
 }

 return items;
}

/* استخراج الكلمات المهمة */

function shieldImportantWords(text) {
 return normalizeShieldText(text)
  .split(" ")
  .filter(word=>
   word.length>1 &&
   !SHIELD_STOP_WORDS.has(word)
  );
}

/* مطابقة العبارة ككلمات كاملة */

function shieldContainsPhrase(text,phrase) {
 return (" "+text+" ").includes(" "+phrase+" ");
}

/* حساب درجة المطابقة */

function scoreShieldItem(question,item) {
 const normalizedQuestion=normalizeShieldText(question);

 if(!normalizedQuestion) return 0;

 const questionWords=new Set(
  shieldImportantWords(normalizedQuestion)
 );

 let score=0;
 let strongestMatch=0;

 for(const keyword of item.keywords) {
  const normalizedKeyword=normalizeShieldText(keyword);

  if(!normalizedKeyword) continue;

  const words=shieldImportantWords(normalizedKeyword);

  if(!words.length) continue;

  const fullMatch=shieldContainsPhrase(
   normalizedQuestion,
   normalizedKeyword
  );

  if(fullMatch) {
   const value=words.length===1 ? 4 : 8;
   strongestMatch=Math.max(strongestMatch,value);
   continue;
  }

  let matched=0;

  for(const word of words) {
   if(questionWords.has(word)) matched++;
  }

  if(words.length>1 && matched===words.length) {
   strongestMatch=Math.max(strongestMatch,6);
  }
 }

 score+=strongestMatch;

 /* تعزيز محدود حسب اسم الخدمة */

 const categoryHints={
  banks:["بنكك","بنك","فيصل","فوري","bankak","fawry","fib"],
  transfers:["تحويل","حولت","ارسال","استلام","مبلغ","رصيد","ايصال"],
  scams:["نصب","احتيال","محتال","نصاب","اختراق","مزور","مشبوه"],
  app:["التطبيق","درع","المستشار","المطور","الاداه"]
 };

 const hints=categoryHints[item.category] || [];

 const categoryMatch=hints.some(word=>
  questionWords.has(normalizeShieldText(word))
 );

 if(score>0 && categoryMatch) score+=1;

 return score;
}

/* الرد الافتراضي */

function getShieldFallback() {
 return "يا زول، ما قدرت أحدد سؤالك بدقة من المعلومات المتاحة محلياً. ممكن توضّح لي أكثر: هل تقصد بنكك، فوري، تحويل، إيصال، رابط مشبوه، احتيال أو إحدى أدوات درع الأمان؟ 🛡️";
}

/* المستشار المحلي */

function queryLocalAdvisor(question) {
 const normalizedQuestion=normalizeShieldText(question);

 if(!normalizedQuestion) {
  return "اكتب سؤالك أولاً، وأنا أحاول أساعدك.";
 }

 const rankedResults=getShieldKnowledge()
  .map(item=>({
   item,
   score:scoreShieldItem(normalizedQuestion,item)
  }))
  .filter(result=>result.score>=4)
  .sort((a,b)=>b.score-a.score);

 if(!rankedResults.length) {
  return getShieldFallback();
 }

 const best=rankedResults[0];
 const second=rankedResults[1];

 /* لا نجزم عند وجود تطابق ضعيف ومتشابه */

 if(
  second &&
  best.score===second.score &&
  best.score<=5
 ) {
  return "ممكن توضّح لي أكثر؟ هل سؤالك عن "+
   best.item.keywords[0]+
   " أم عن "+
   second.item.keywords[0]+"؟";
 }

 return best.item.answer;
}

/* معلومات تشخيصية عن الملفات المحملة */

function getShieldAdvisorStatus() {
 const sources=getShieldKnowledgeSources();

 const sourceStatus={};

 for(const source of sources) {
  sourceStatus[source.name]={
   loaded:Array.isArray(source.data),
   count:Array.isArray(source.data)
    ? source.data.length
    : 0
  };
 }

 const knowledgeCount=getShieldKnowledge().length;

 return {
  ready:knowledgeCount>0,
  fullyLoaded:sources.every(source=>
   Array.isArray(source.data) &&
   source.data.length>0
  ),
  knowledgeCount,
  version:SHIELD_ADVISOR_VERSION,
  sources:sourceStatus
 };
}

/* التصدير للواجهة الأصلية */

if(typeof window!=="undefined") {
 window.queryLocalAdvisor=queryLocalAdvisor;
 window.getShieldAdvisorStatus=getShieldAdvisorStatus;
 window.normalizeShieldText=normalizeShieldText;
}
