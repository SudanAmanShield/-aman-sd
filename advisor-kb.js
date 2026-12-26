"use strict";

/* درع الأمان السوداني - محرك المستشار المحلي 4.0 */

const SHIELD_ADVISOR_VERSION = "4.0";

function normalizeShieldText(value) {
 return String(value || "")
  .toLowerCase()
  .replace(/[\u064B-\u065F\u0670ـ]/g,"")
  .replace(/[أإآ]/g,"ا")
  .replace(/ى/g,"ي")
  .replace(/ة/g,"ه")
  .replace(/ؤ/g,"و")
  .replace(/ئ/g,"ي")
  .replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
  .replace(/[^\p{L}\p{N}\s]/gu," ")
  .replace(/\s+/g," ")
  .trim();
}

const SHIELD_STOP_WORDS = new Set([
 "في","من","عن","على","علي","مع","الى","لي","ده","دا","دي","هو","هي",
 "ما","هل","كيف","شنو","عايز","عاوز","داير","ممكن","عندي","عند","انا",
 "انت","بتاع","بتاعت","لو","لما","كان","كل","اي","او","و","يا","زول",
 "ليهو","ليها","عشان","بس","لسه","لسا","شوف","وريني"
].map(normalizeShieldText));

/* إزالة أدوات التعريف من أول الكلمة */
function stemShieldWord(word) {
 for(const p of ["وال","بال","فال","كال","لل","ال"]) {
  if(word.startsWith(p) && word.length-p.length>=3) return word.slice(p.length);
 }
 return word;
}

function shieldTokens(text) {
 const all=normalizeShieldText(text).split(" ").filter(Boolean);
 const important=all.filter(w=>w.length>1 && !SHIELD_STOP_WORDS.has(w));
 return (important.length ? important : all).map(stemShieldWord);
}

/* هل الكلمتين بينهم غلطة واحدة فقط؟ */
function shieldAlmostSame(a,b) {
 if(a.length<5 || b.length<5 || Math.abs(a.length-b.length)>1) return false;
 let i=0;
 while(i<a.length && i<b.length && a[i]===b[i]) i++;
 return a.slice(i+1)===b.slice(i+1) ||
  a.slice(i+1)===b.slice(i) ||
  a.slice(i)===b.slice(i+1);
}

function getShieldKnowledgeSources() {
 if(typeof window==="undefined") return [];
 return [
  {name:"scams",data:window.SHIELD_SCAMS_KB},
  {name:"transfers",data:window.SHIELD_TRANSFERS_KB},
  {name:"banks",data:window.SHIELD_BANKS_KB},
  {name:"app",data:window.SHIELD_APP_KB}
 ];
}

function getShieldKnowledge() {
 const items=[];
 for(const source of getShieldKnowledgeSources()) {
  if(!Array.isArray(source.data)) continue;
  for(const item of source.data) {
   if(item && typeof item.id==="string" &&
      Array.isArray(item.keywords) && typeof item.answer==="string") {
    items.push({...item,category:source.name});
   }
  }
 }
 return items;
}

function scoreShieldItem(question,item) {
 const q=shieldTokens(question);
 if(!q.length) return 0;
 const qText=" "+q.join(" ")+" ";
 let best=0, hits=0;

 for(const keyword of item.keywords) {
  const words=shieldTokens(keyword);
  if(!words.length) continue;
  const n=words.length;
  let exact=0, fuzzy=0;
  for(const w of words) {
   if(q.includes(w)) exact++;
   else if(q.some(x=>shieldAlmostSame(x,w))) fuzzy++;
  }
  const matched=exact+fuzzy*0.8;
  let value=0;
  if(qText.includes(" "+words.join(" ")+" ")) value=4+3*(n-1);
  else if(exact+fuzzy===n) value=(n===1?4:3+2*(n-1))*(matched/n);
  else if(n>=3 && exact+fuzzy===n-1) value=4;
  if(value>0) hits++;
  best=Math.max(best,value);
 }

 return best ? best+0.3*Math.min(hits-1,3) : 0;
}

let shieldLastOptions=[];

function getShieldFallback() {
 return "ما قدرت أحدد سؤالك. اكتب الحصل بجملة قصيرة، مثلاً:\n"+
  "• حولت بالغلط\n• زول طلب مني رمز التحقق\n• وصلني رابط غريب\n• تلفوني اتسرق\n\n"+
  "ولو قروشك في خطر هسي، اتصل بالبنك فوراً من قناة رسمية.";
}

function queryLocalAdvisor(question) {
 const text=normalizeShieldText(question);
 if(!text) return "اكتب سؤالك أولاً.";

 /* المستخدم اختار رقم من القائمة */
 if(/^[123]$/.test(text) && shieldLastOptions[Number(text)-1]) {
  const chosen=shieldLastOptions[Number(text)-1];
  shieldLastOptions=[];
  return chosen.answer;
 }
 shieldLastOptions=[];

 let results=getShieldKnowledge()
  .map(item=>({item,score:scoreShieldItem(text,item)}))
  .filter(r=>r.score>=3)
  .sort((a,b)=>b.score-a.score);

 /* التحية ما تغطي على السؤال الحقيقي */
 const real=results.filter(r=>!["greeting","thanks"].includes(r.item.id));
 if(real.length) results=real;

 if(!results.length) return getShieldFallback();

 const best=results[0];
 const close=results.filter(r=>best.score-r.score<0.5).slice(0,3);

 if(close.length>1 && best.score<7) {
  shieldLastOptions=close.map(r=>r.item);
  return "سؤالك ممكن يكون عن واحد من ديل، اكتب الرقم:\n"+
   shieldLastOptions.map((x,i)=>(i+1)+") "+x.keywords[0]).join("\n");
 }

 return best.item.answer;
}

function getShieldAdvisorStatus() {
 const sources={};
 for(const s of getShieldKnowledgeSources()) {
  const count=Array.isArray(s.data)?s.data.length:0;
  sources[s.name]={loaded:count>0,count};
 }
 const knowledgeCount=getShieldKnowledge().length;
 return {
  ready:knowledgeCount>0,
  fullyLoaded:Object.values(sources).every(s=>s.loaded),
  knowledgeCount,
  version:SHIELD_ADVISOR_VERSION,
  sources
 };
}

if(typeof window!=="undefined") {
 window.queryLocalAdvisor=queryLocalAdvisor;
 window.getShieldAdvisorStatus=getShieldAdvisorStatus;
 window.normalizeShieldText=normalizeShieldText;
}
