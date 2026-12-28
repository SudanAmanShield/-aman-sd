"use strict";
/* إضافات درع الأمان: نسخة نهائية مضمونة مع نص ترحيبي مطوّر */
const EXTRA = {
  whatsapp: "249969374320",
  messengerUser: "mntsr.hnyn.almsha.r",
  bankak: "6707253 - الاسم: منتصر عبدالله يوسف ابكر",
  
  /* هنا تضع إعلان الزبون عندما يدفع لك */
  paidAdText: "", 
  paidAdPhone: "",

  merchants: [
    {
      name: "إدارة درع الأمان (للاستفسار والتوثيق)",
      category: "خدمات رقمية",
      city: "ملوط / السودان",
      phone: "249969374320"
    }
  ]
};

const make = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

const openWhatsApp = (phone, text) => {
  const cleanPhone = String(phone).replace(/[^0-9]/g, "");
  const fullUrl = "https:" + "//" + "wa.me" + "/" + cleanPhone + "?text=" + encodeURIComponent(text);
  window.open(fullUrl, "_blank", "noopener,noreferrer");
};

/* 0. تحديث نص الترحيب الرئيسي (صيغة شاملة للجنسين وأكثر احترافية) */
const heroSection = byId("home");
if (heroSection) {
  const heroSmall = heroSection.querySelector("small");
  const heroTitle = heroSection.querySelector("h2");
  const heroDesc = heroSection.querySelector("p");

  if (heroSmall) {
    heroSmall.textContent = "🛡️ درعك الرقمي الأول لحماية أموالك ومعاملاتك";
  }
  if (heroTitle) {
    heroTitle.textContent = "أهلاً بكِ وأهلاً بك في درع الأمان السوداني.. خليك واعي واحمِ قروشك";
  }
  if (heroDesc) {
    heroDesc.textContent =
      "مرحباً بزائرنا الكريم وزائرتنا الكريمة في منصتكم المتكاملة للأمان الرقمي. صُمم هذا التطبيق ليكون حارسك الشخصي في كل معاملة مالية؛ سواء كنتِ تاجرة أو كنتَ عميلاً، نوفر لكم أدوات ذكية لفحص الإيصالات، كشف الروابط المزيفة، توثيق التجار المعتمدين، ومستشاراً ذكياً يرافقكم خطوة بخطوة لتجنب الاحتيال وحفظ حقوقكم.";
  }
}

/* 1. زر التثبيت (صغير وأنيق بلون أزرق هادئ) */
let installEvent = null;
const installButton = make("button", "📲 ثبّت التطبيق على هاتفك");
installButton.style.cssText =
  "display:none;margin:10px auto 0;padding:7px 14px;font-size:12px;font-weight:700;" +
  "border-radius:20px;border:1px solid #3b82f666;background:#1e3a5f;color:#93c5fd;";
document.querySelector(".container").prepend(installButton);

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installEvent = e;
  installButton.style.display = "inline-block";
});
installButton.onclick = async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null;
  installButton.style.display = "none";
};
window.addEventListener("appinstalled", () => {
  installButton.style.display = "none";
});

/* 2. المساحة الإعلانية */
if (EXTRA.whatsapp) {
  const adWrap = make("div");
  adWrap.style.cssText = "text-align:center;margin:10px 0;";
  
  if (EXTRA.paidAdText) {
    const paidBox = make("button", "📢 إعلان ممول: " + EXTRA.paidAdText);
    paidBox.style.cssText =
      "width:100%;padding:10px 14px;font-size:12px;font-weight:700;border-radius:14px;" +
      "border:1px solid #19c79766;background:#132a36;color:#8ce7ca;";
    paidBox.onclick = () => openWhatsApp(EXTRA.paidAdPhone || EXTRA.whatsapp, "السلام عليكم، شفت إعلانكم في درع الأمان");
    adWrap.append(paidBox);
  } else {
    const ad = make("button", "📣 مساحة إعلانية متاحة - أعلن معنا");
    ad.style.cssText =
      "padding:7px 16px;font-size:12px;font-weight:700;border-radius:20px;" +
      "border:1px solid #e9bd7055;background:#2a251d;color:#e9bd70;";
    ad.onclick = () => openWhatsApp(EXTRA.whatsapp, "السلام عليكم، أرغب في الإعلان داخل تطبيق درع الأمان");
    adWrap.append(ad);
  }
  byId("home").after(adWrap);
}

/* 3. طلب التوثيق عبر ماسنجر */
window.sendMerchantRequest = function () {
  if (!merchantPayload) return;
  const p = merchantPayload;
  const text =
    "طلب توثيق تاجر - درع الأمان السوداني\n" +
    "• الاسم التجاري: " + p.business_name + "\n" +
    "• النشاط: " + p.category + "\n" +
    "• المدينة/الفرع: " + p.city + "\n" +
    "• التواصل التجاري: " + p.contact + "\n" +
    "• الوصف: " + (p.description || "لا يوجد");

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  const messengerLink = "https:" + "//" + "m.me" + "/" + EXTRA.messengerUser;
  window.open(messengerLink, "_blank", "noopener,noreferrer");

  showResult(
    "merchantResult",
    "✅ تم نسخ بيانات طلبك تلقائياً وفتح ماسنجر؛ فقط اضغط (لصق) وأرسل الرسالة.\n" +
    "رسوم المراجعة عبر بنكك: " + EXTRA.bankak + "\n" +
    "(ملاحظة: الرسوم للمراجعة الفنية ولا تضمن القبول النهائي)."
  );
};

/* 4. دليل التجار */
if (EXTRA.merchants.length) {
  const box = make("div", null, "result");
  box.append(
    make("h3", "🏅 تجار ووكلاء تمت مراجعتهم"),
    make("p", "المراجعة ليست ضماناً مطلقاً. تأكد دائماً قبل أي تحويل.")
  );
  for (const m of EXTRA.merchants) {
    const b = make("button", m.name + " - " + m.category + " (" + m.city + ") 💬");
    b.style.cssText =
      "width:100%;margin-top:8px;padding:9px 12px;font-size:12px;text-align:right;" +
      "border-radius:12px;border:1px solid #293b50;background:#162638;color:#edf4f7;";
    b.onclick = () => openWhatsApp(m.phone, "السلام عليكم، تواصلت معكم عبر دليل درع الأمان");
    box.append(b);
  }
  byId("merchant").prepend(box);
}

/* 5. حاسبة الصرف */
const fx = make("div", null, "field");
const fxAmount = make("input"),
  fxRate = make("input"),
  fxButton = make("button", "احسب التحويل", "btn"),
  fxOut = make("p");
fxAmount.placeholder = "المبلغ بالعملة الأجنبية (مثلاً 100)";
fxRate.placeholder = "سعر الوحدة بعملتك";
fxAmount.inputMode = fxRate.inputMode = "decimal";
fxButton.type = "button";
fxButton.style.marginTop = "8px";
fx.append(make("label", "💱 حاسبة الصرف السريعة (أدخل سعر اليوم)"), fxAmount, fxRate, fxButton, fxOut);
byId("amountResult").after(fx);
fxButton.onclick = () => {
  const n = v => Number(v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,،\s]/g, ""));
  const total = n(fxAmount.value) * n(fxRate.value);
  fxOut.textContent = total > 0 ? "الناتج: " + total.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "أدخل أرقاماً صحيحة.";
};

/* 6. قراءة الإيصال بالذكاء الاصطناعي */
const localReceipt = window.inspectReceipt;
window.inspectReceipt = async function () {
  await localReceipt();
  const file = byId("receiptFile").files[0];
  if (!file || !confirm("هل تريد تحليل صورة الإيصال بالذكاء الاصطناعي لاستخراج البيانات؟")) return;
  const base = byId("receiptResult").textContent;
  showResult("receiptResult", base + "\n\n⏳ جارٍ قراءة الإيصال بالذكاء الاصطناعي...");
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const canvas = make("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
    const aiReply = await askWorker(AI_ADVISOR_ENDPOINT + "receipt", { image });
    showResult("receiptResult", base + "\n\n🤖 تحليل الذكاء الاصطناعي:\n" + aiReply);
  } catch (e) {
    showResult("receiptResult", base + "\n\n⚠️ تعذر التحليل الذكي حالياً، اعتمد على الفحص المحلي وسجل البنك.");
  }
};

/* 7. فاحص الروابط بالذكاء الاصطناعي */
const localLinkCheck = window.inspectLink;
window.inspectLink = async function () {
  localLinkCheck();
  const raw = byId("linkInput").value.trim();
  if (!raw || navigator.onLine === false) return;
  const base = byId("linkResult").textContent;
  showResult("linkResult", base + "\n\n⏳ جارٍ فحص الرابط بالذكاء الاصطناعي...");
  try {
    const aiReply = await askWorker(AI_ADVISOR_ENDPOINT + "analyze", {
      message: "افحص هذا الرابط بحثاً عن علامات تصيد أو انتحال بنوك سودانية: " + raw
    });
    showResult("linkResult", base + "\n\n🤖 رأي الذكاء الاصطناعي:\n" + aiReply);
  } catch (e) {
    showResult("linkResult", base);
  }
};
