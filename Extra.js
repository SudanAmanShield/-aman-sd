"use strict";
/* إضافات درع الأمان: تم ضبط بياناتك جاهزة */
const EXTRA={
 whatsapp:"249969374320",
 bankak:"6707253 - الاسم: منتصر عبدالله يوسف ابكر",
 merchants:[
  {name:"إدارة درع الأمان (للاستفسار والتوثيق)",category:"خدمات رقمية",city:"ملوط / السودان",phone:"249969374320"}
 ]
};
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const openWhatsApp=(phone,text)=>window.open("https://wa.me"+phone+"?text="+encodeURIComponent(text),"_blank","noopener");

/* 1. زر التثبيت */
let installEvent=null;
const installButton=make("button","📲 ثبّت التطبيق على هاتفك","btn");
installButton.style.cssText="display:none;width:100%;margin:8px 0";
document.body.prepend(installButton);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;installButton.style.display="block";});
installButton.onclick=async()=>{if(!installEvent)return;installEvent.prompt();await installEvent.userChoice;installEvent=null;installButton.style.display="none";};
window.addEventListener("appinstalled",()=>{installButton.style.display="none";});

/* 2. طلب التوثيق عبر واتساب */
function sendMerchantRequest(){
 if(!merchantPayload)return;
 if(!EXTRA.whatsapp){showResult("merchantResult","رقم الواتساب لسه ما مضبوط. لم يتم إرسال الطلب.");return;}
 const p=merchantPayload;
 openWhatsApp(EXTRA.whatsapp,"طلب توثيق تاجر - درع الأمان\nالاسم: "+p.business_name+"\nالنشاط: "+p.category+"\nالمدينة: "+p.city+"\nالتواصل: "+p.contact+"\nالوصف: "+(p.description||"لا يوجد"));
 showResult("merchantResult","اضغط إرسال داخل واتساب عشان يصلنا الطلب."+(EXTRA.bankak?"\nرسوم المراجعة على حساب بنكك: "+EXTRA.bankak+"\nالرسوم للمراجعة ولا تضمن القبول.":""));
}

/* 3. دليل التجار */
if(EXTRA.merchants.length){
 const box=make("div",null,"result");
 box.append(make("h3","تجار راجعنا بياناتهم"),make("p","المراجعة ليست ضماناً. تأكد قبل أي تحويل."));
 for(const m of EXTRA.merchants){
  const b=make("button",m.name+" - "+m.category+" - "+m.city+" (واتساب)","btn");
  b.style.cssText="width:100%;margin-top:8px;text-align:right";
  b.onclick=()=>openWhatsApp(m.phone,"السلام عليكم، لقيتكم في درع الأمان");
  box.append(b);
 }
 byId("merchant").prepend(box);
}

/* 4. مساحة إعلانية */
if(EXTRA.whatsapp){
 const ad=make("button","📣 مساحة إعلانية - أعلن معنا","btn");
 ad.style.cssText="width:100%;margin:10px 0";
 ad.onclick=()=>openWhatsApp(EXTRA.whatsapp,"داير أعلن في درع الأمان");
 byId("home").after(ad);
}

/* 5. حاسبة الصرف بسعر يدخله المستخدم */
const fx=make("div",null,"field");
const fxAmount=make("input"),fxRate=make("input"),fxButton=make("button","احسب","btn"),fxOut=make("p");
fxAmount.placeholder="المبلغ بالعملة الأجنبية";fxRate.placeholder="سعر الوحدة بعملتك";
fxAmount.inputMode=fxRate.inputMode="decimal";
fxButton.type="button";
fx.append(make("label","💱 حاسبة الصرف (أدخل سعر اليوم بنفسك)"),fxAmount,fxRate,fxButton,fxOut);
byId("amountResult").after(fx);
fxButton.onclick=()=>{
 const n=v=>Number(v.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,،\s]/g,""));
 const total=n(fxAmount.value)*n(fxRate.value);
 fxOut.textContent=total>0?"الناتج: "+total.toLocaleString("en-US",{maximumFractionDigits:2}):"أدخل أرقام صحيحة.";
};

/* 6. قراءة الإيصال بالذكاء الاصطناعي */
const localReceipt=window.inspectReceipt;
window.inspectReceipt=async function(){
 await localReceipt();
 const file=byId("receiptFile").files[0];
 if(!file||!confirm("حنرسل صورة الإيصال لخدمة ذكاء اصطناعي خارجية لقراءتها. توافق؟"))return;
 const base=byId("receiptResult").textContent;
 showResult("receiptResult",base+"\n\nجارٍ قراءة الصورة...");
 try{
  const bmp=await createImageBitmap(file);
  const scale=Math.min(1,1280/Math.max(bmp.width,bmp.height));
  const canvas=make("canvas");
  canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);
  canvas.getContext("2d").drawImage(bmp,0,0,canvas.width,canvas.height);
  const image=canvas.toDataURL("image/jpeg",0.8).split(",")[1];
  showResult("receiptResult",base+"\n\n"+await askWorker(AI_ADVISOR_ENDPOINT+"receipt",{image}));
 }catch(e){showResult("receiptResult",base+"\n\nتعذرت قراءة الصورة. راجع سجل حسابك.");}
};
