"use strict";
/* درع الأمان السوداني - تطوير الأدوات (يتحمل بعد كود index.html) */

/* ===== 1. المحادثة بذاكرة ===== */
const chatMemory=[];

async function askWorker(url,body){
 const res=await fetch(url,{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify(body),
  signal:AbortSignal.timeout(40000)
 });
 const data=await res.json();
 if(!res.ok||!data.ok||!data.reply) throw new Error(data.error||"failed");
 return data.reply.trim();
}

async function sendChat(){
 const input=byId("chatInput");
 const button=document.querySelector(".chat-input button");
 const question=input.value.trim();
 if(!question||button.disabled)return;
 input.value="";
 button.disabled=true;
 addChatMessage(question,"user");
 addChatMessage("جارٍ تجهيز الرد...","bot");
 const pending=byId("chatBody").lastElementChild;
 let answer="";
 try{
  answer=await askWorker(AI_ADVISOR_ENDPOINT,{message:question,history:chatMemory.slice(-10)});
 }catch(e){
  answer=getDeveloperInfoAnswer(question)||
   (window.queryLocalAdvisor?window.queryLocalAdvisor(question):"")||
   "ما قدرت أرد هسي، جرب تاني.";
 }
 chatMemory.push({role:"user",content:question},{role:"assistant",content:answer});
 chatMemory.splice(0,Math.max(0,chatMemory.length-10));
 renderChatText(pending,answer);
 button.disabled=false;
 byId("chatBody").scrollTop=byId("chatBody").scrollHeight;
}

/* ===== 2. كاشف الخداع ===== */
function localScamCheck(text){
 const t=window.normalizeShieldText?window.normalizeShieldText(text):text.toLowerCase();
 const rules=[
  [/كلمه (المرور|السر)|باسورد|الرقم السري/,"طلب كلمة المرور",3],
  [/otp|رمز|كود/,"طلب أو ذكر رمز تحقق",3],
  [/cvv|رقم البطاقه/,"طلب بيانات البطاقة",3],
  [/رقم (حسابك|الحساب)/,"طلب رقم حسابك",1],
  [/جايزه|فزت|ربحت|منحه/,"وعد بجائزة أو منحة",2],
  [/رسوم|ادفع/,"طلب دفع مقدم",2],
  [/بسرعه|مستعجل|حالا|ضروري/,"استعجال وضغط",1],
  [/هدد|حنقفل|حيتقفل|حظر|ايقاف/,"تهديد أو تخويف",2],
  [/http|www|رابط|لينك/,"رابط محتاج تحقق",1],
  [/حول|تحويل/,"طلب أو قصة تحويل",1]
 ];
 const found=rules.filter(r=>r[0].test(t));
 const score=found.reduce((sum,r)=>sum+r[2],0);
 const level=score>=3?"عالية 🔴":score===2?"متوسطة 🟠":"ما واضحة ⚪";
 let action="ما ترسل أي شي قبل ما تتصل بالشخص أو البنك برقم إنت عارفو.";
 if(score>=3) action="ما ترد وما ترسل أي بيانات. لو أرسلت خلاص، اتصل بالبنك هسي وغير كلمة المرور.";
 return "درجة الخطر: "+level+
  (found.length?"\nالعلامات:\n- "+found.map(r=>r[1]).join("\n- "):"\nما لقيت علامات معروفة، ودا ما معناه إنها آمنة.")+
  "\n\nتعمل شنو: "+action+"\n(فحص محلي محدود)";
}

async function inspectSocial(){
 const text=byId("socialInput").value.trim();
 if(!text){showResult("socialResult","أدخل الرسالة أو وصف الموقف.");return;}
 if(navigator.onLine!==false&&confirm("للتحليل الذكي حنرسل النص لخدمة ذكاء اصطناعي خارجية. امسح أي بيانات خاصة. توافق؟")){
  showResult("socialResult","جارٍ التحليل...");
  try{
   showResult("socialResult",await askWorker(AI_ADVISOR_ENDPOINT+"analyze",{message:text}));
   return;
  }catch(e){}
 }
 showResult("socialResult",localScamCheck(text));
}

/* ===== 3. المبالغ بالحروف ===== */
function under1000(n){
 const ones=["","واحد","اتنين","تلاتة","أربعة","خمسة","ستة","سبعة","تمانية","تسعة","عشرة","حداشر","اتناشر","تلتاشر","أربعتاشر","خمستاشر","ستاشر","سبعتاشر","تمنتاشر","تسعتاشر"];
 const tens=["","","عشرين","تلاتين","أربعين","خمسين","ستين","سبعين","تمانين","تسعين"];
 const hundreds=["","مية","ميتين","تلتمية","ربعمية","خمسمية","ستمية","سبعمية","تمنمية","تسعمية"];
 const parts=[];
 if(n>=100)parts.push(hundreds[Math.floor(n/100)]);
 const r=n%100;
 if(r>0&&r<20)parts.push(ones[r]);
 else if(r>=20){if(r%10)parts.push(ones[r%10]);parts.push(tens[Math.floor(r/10)]);}
 return parts.join(" و");
}

function amountInWords(n){
 if(n===0)return "صفر";
 const scales=[
  [1e9,"مليار","مليارين","مليارات"],
  [1e6,"مليون","مليونين","ملايين"],
  [1e3,"ألف","ألفين","آلاف"]
 ];
 const parts=[];
 for(const [size,one,two,few] of scales){
  const c=Math.floor(n/size);
  n%=size;
  if(!c)continue;
  if(c===1)parts.push(one);
  else if(c===2)parts.push(two);
  else parts.push(under1000(c)+" "+(c<=10?few:one));
 }
 if(n)parts.push(under1000(n));
 return parts.join(" و");
}

function calculateAmount(){
 const raw=byId("amountInput").value
  .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
  .replace(/٫/g,".")
  .replace(/[,،٬\s]/g,"");
 if(!/^\d{1,12}(\.\d{1,2})?$/.test(raw)){
  showResult("amountResult","أدخل مبلغ صحيح بالأرقام.");
  return;
 }
 const num=Number(raw);
 const whole=Math.floor(num);
 const cents=Math.round((num-whole)*100);
 const f=x=>x.toLocaleString("en-US");
 showResult("amountResult",
  "المبلغ: "+f(num)+
  "\nبالحروف: "+amountInWords(whole)+" جنيه"+(cents?" و"+under1000(cents)+" قرش":"")+
  "\n\nقارن قبل ما تحول:\nلو ناقص صفر: "+f(num/10)+"\nلو زايد صفر: "+f(num*10));
}

/* ===== 4. الإيصالات ===== */
function readStore(key){
 try{return JSON.parse(localStorage.getItem(key))||{};}catch(e){return {};}
}
function writeStore(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}
}

async function inspectReceipt(){
 const file=byId("receiptFile").files[0];
 if(!file){showResult("receiptResult","اختر صورة الإيصال أولاً.");return;}
 let note="";
 try{
  const digest=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());
  const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  const seen=readStore("shield_receipts");
  if(seen[hash]){
   note="⚠️ نفس ملف الصورة دا فحصتو قبل كدا في: "+seen[hash]+"\nلو دي معاملة جديدة، ما تقبلو.\n\n";
  }else{
   seen[hash]=new Date().toLocaleString("en-GB");
   writeStore("shield_receipts",seen);
  }
 }catch(e){}
 showResult("receiptResult",note+
  "الصورة ما بتثبت إن القروش وصلت. قبل ما تسلم:\n"+
  "١) افتح تطبيق البنك بتاعك وشوف سجل العمليات.\n"+
  "٢) طابق رقم العملية والمبلغ (عد الأصفار) والتاريخ.\n"+
  "٣) اتأكد إن رقم الحساب المستلم هو حقك.\n"+
  "لو العملية ما ظاهرة: ما تسلم أي حاجة.");
}

/* ===== 5. سجلي للحسابات والوكلاء ===== */
function checkReputation(){
 const name=byId("repName").value.trim();
 const notes=byId("repNotes").value.trim();
 if(!name){showResult("repResult","أدخل رقم الحساب أو اسم الوكيل.");return;}
 const key=window.normalizeShieldText?window.normalizeShieldText(name):name.toLowerCase();
 const book=readStore("shield_contacts");
 const old=book[key]||[];
 let text=old.length
  ?"ملاحظاتك السابقة عن «"+name+"»:\n- "+old.join("\n- ")
  :"ما عندك ملاحظات سابقة عن «"+name+"». ودا ما معناه إنو آمن.";
 if(notes){
  text+="\n\n"+localScamCheck(notes);
  if(confirm("تحفظ الملاحظة دي في سجلك على التلفون دا؟")){
   book[key]=old.concat(new Date().toLocaleDateString("en-GB")+": "+notes).slice(-20);
   text+=writeStore("shield_contacts",book)?"\n\n✅ اتحفظت.":"\n\nما قدرت أحفظها.";
  }
 }
 showResult("repResult",text);
}
