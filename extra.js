"use strict";
/* إضافات درع الأمان: احتفال آمن لمرة واحدة مع صلاحية زمنية */
const EXTRA = {
  whatsapp: "249969374320",
  messengerUser: "61597918004651",
  bankak: "6707253 - الاسم: منتصر عبدالله يوسف ابكر",
  
  /* هنا تضع إعلان الزبون عندما يدفع لك */
  paidAdText: "", 
  paidAdPhone: "",

  /* قائمة التجار الموثوقين + الرمز السري + تاريخ الموافقة (ينتهي الاحتفال تلقائياً بعد 7 أيام للأمان) */
  merchants: [
    {
      name: "إدارة درع الأمان (للاستفسار والتوثيق)",
      category: "خدمات رقمية",
      city: "ملوط / السودان",
      phone: "249969374320",
      approvedDate: "2026-12-28"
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

/* توليد أو استرجاع البصمة السرية المؤقتة لهاتف مقدم الطلب */
function getDeviceToken() {
  try {
    let t = localStorage.getItem("shield_device_token");
    if (!t) {
      t = "SHD-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      localStorage.setItem("shield_device_token", t);
    }
    return t;
  } catch (e) {
    return "SHD-GUEST";
  }
}

/* نظام الاحتفال البصري الخاص بالتاجر الموثق */
function launchCelebration(merchantName) {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes shieldFall {
      0% { transform: translateY(-10vh) rotate(0deg) scale(0.8); opacity: 1; }
      100% { transform: translateY(105vh) rotate(720deg) scale(1.3); opacity: 0; }
    }
    .shield-confetti {
      position: fixed; top: -40px; z-index: 9999; font-size: 28px;
      pointer-events: none; animation: shieldFall linear forwards;
    }
  `;
  document.head.appendChild(style);

  const emojis = ["🎉", "🥳", "🎊", "✨", "🏆", "🌟", "🎈", "🛡️"];
  for (let i = 0; i < 50; i++) {
    const el = document.createElement("div");
    el.className = "shield-confetti";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 95 + "vw";
    el.style.animationDuration = (2.5 + Math.random() * 3) + "s";
    el.style.animationDelay = (Math.random() * 1.5) + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 6500);
  }

  const overlay = make("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:9998;background:#070e18e6;backdrop-filter:blur(6px);" +
    "display:grid;place-items:center;padding:20px;";

  const box = make("div");
  box.style.cssText =
    "background:linear-gradient(145deg,#183b39,#122234);border:2px solid #e9bd70;" +
    "border-radius:24px;padding:25px 20px;max-width:380px;text-align:center;" +
    "box-shadow:0 15px 40px #0009;color:#fff;";

  const icon = make("div", "🏆🥳🎉");
  icon.style.fontSize = "44px";

  const title = make("h2", "مبروك شريك النجاح!");
  title.style.cssText = "color:#e9bd70;margin:10px 0 8px;font-size:22px;";

  const desc = make(
    "p",
    "🎊✨ لقد تم توثيق «" + merchantName + "» رسمياً في درع الأمان السوداني! 🛡️🌟\nأصبح اسمكم الآن ضمن قائمة الموثوقين أمام جميع زوار المنصة."
  );
  desc.style.cssText = "font-size:14px;line-height:1.9;color:#edf4f7;margin:0 0 18px;";

  const closeBtn = make("button", "استلام شارة التوثيق والمتابعة 🚀", "btn gold");
  closeBtn.style.width = "100%";
  closeBtn.onclick = () => overlay.remove();

  box.append(icon, title, desc, closeBtn);
  overlay.append(box);
  document.body.appendChild(overlay);
}

/* فحص آمن: يشتغل لمرة واحدة فقط خلال 7 أيام من التوثيق ثم يحذف البصمة من الهاتف تلقائياً */
async function verifyMerchantIdentity() {
  try {
    const linkToken = new URLSearchParams(window.location.search).get("vip");
    const token = (linkToken || localStorage.getItem("shield_device_token") || "").trim().toUpperCase();
    if (!token) return;

    const res = await fetch(AI_ADVISOR_ENDPOINT + "verify-merchant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(10000)
    });
    const data = await res.json();
    if (!res.ok || !data.ok || !data.merchant) return;

    /* حذف الرمز من ذاكرة الهاتف بعد التطابق */
    localStorage.removeItem("shield_device_token");

    const approved = data.merchant.approvedDate;
    const days = approved ? (Date.now() - new Date(approved).getTime()) / 86400000 : 0;
    if (days <= 7) setTimeout(() => launchCelebration(data.merchant.name), 700);
  } catch (e) {}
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
/* 2. المساحة الإعلانية (رسالة احتفالية عبر واتساب) */
let adWrap = null;
function renderAd() {
  if (adWrap) adWrap.remove();
  adWrap = make("div");
  if (!EXTRA.whatsapp) return;
  adWrap.style.cssText = "text-align:center;margin:10px 0;";
  
  if (EXTRA.paidAdText) {
    const paidBox = make("button", "📢 إعلان ممول: " + EXTRA.paidAdText);
    paidBox.style.cssText =
      "width:100%;padding:10px 14px;font-size:12px;font-weight:700;border-radius:14px;" +
      "border:1px solid #19c79766;background:#132a36;color:#8ce7ca;";
    paidBox.onclick = () => openWhatsApp(
      EXTRA.paidAdPhone || EXTRA.whatsapp,
      "🎉🥳 أهلاً وسهلاً! تواصلت معكم عبر إعلانكم المميز في منصة درع الأمان ✨🌟"
    );
    adWrap.append(paidBox);
  } else {
    const ad = make("button", "📣 مساحة إعلانية متاحة - أعلن معنا");
    ad.style.cssText =
      "padding:7px 16px;font-size:12px;font-weight:700;border-radius:20px;" +
      "border:1px solid #e9bd7055;background:#2a251d;color:#e9bd70;";
    ad.onclick = () => {
      openWhatsApp(
        EXTRA.whatsapp,
        "🎉🥳 أهلاً وسهلاً بفريق درع الأمان! 🎊✨\nأرغب في حجز مساحة إعلانية والانضمام لشركاء النجاح في المنصة 🏆🌟\n\n⏱️ غالباً سوف يتم الرد خلال 24 ساعة بإذن الله."
      );
      alert(
        "🎉✨ شكراً لتواصلك مع درع الأمان!\n" +
        "⏱️ غالباً سوف يتم الرد خلال 24 ساعة، وفي حال تم التواصل معك سوف يتم إبلاغك بسعر الإعلان.\n" +
        "💳 حساب بنكك: " + EXTRA.bankak
      );
    };
    adWrap.append(ad);
  }
  byId("home").after(adWrap);
}

/* 3. طلب التوثيق عبر ماسنجر (يرسل الرمز السري لهاتف التاجر مع الطلب) */
window.sendMerchantRequest = function () {
  if (!merchantPayload) return;
  const p = merchantPayload;
  const deviceToken = getDeviceToken();
  
  const text =
    "🎉🥳 أهلاً وسهلاً بشريك النجاح «" + p.business_name + "» 🎊✨\n" +
    "يسعدنا جداً انضمام «" + p.business_name + "» إلى عائلة درع الأمان السوداني! 🛡️🏆🌟\n\n" +
    "📋 بيانات طلب التوثيق:\n" +
    "• الاسم التجاري: " + p.business_name + "\n" +
    "• مجال التميز: " + p.category + "\n" +
    "• الموقع: " + p.city + "\n" +
    "• وسيلة التواصل: " + p.contact + "\n" +
    "• نبذة النشاط: " + (p.description || "لا يوجد") + "\n" +
    "• رمز التفعيل الخاص: " + deviceToken + "\n\n" +
    "⏱️ غالباً سوف يتم الرد خلال 24 ساعة.\n" +
    "في حال تم التواصل معكم سوف يتم إبلاغكم بسعر التوثيق، وشكراً لثقتكم بنا 🎈🌿";

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  const messengerLink = "https:" + "//" + "m.me" + "/" + EXTRA.messengerUser + "?text=" + encodeURIComponent(text);
  window.open(messengerLink, "_blank", "noopener,noreferrer");

  showResult(
    "merchantResult",
    "🎉🥳 خطوة رائعة وموفقة يا «" + p.business_name + "»! 🎊✨\n" +
    "تم تجهيز رسالتك في ماسنجر، فقط اضغط (إرسال) داخل المحادثة (وإذا لم تظهر تلقائياً اضغط لصق).\n\n" +
    "⏱️ غالباً سوف يتم الرد خلال 24 ساعة.\n" +
    "💳 حساب بنكك المعتمد: " + EXTRA.bankak + "\n" +
    "📌 في حال تم التواصل معك سوف يتم إبلاغك بسعر التوثيق، وشكراً 🌿"
  );
};

/* 4. دليل التجار وبطاقات المشاركة */
let merchantBox = null;
function renderMerchants() {
  if (merchantBox) merchantBox.remove();
  merchantBox = null;
  if (!EXTRA.merchants.length) return;
  merchantBox = make("div", null, "result");
  merchantBox.append(
    make("h3", "🏅 تجار ووكلاء تمت مراجعتهم"),
    make("p", "المراجعة ليست ضماناً مطلقاً. تأكد دائماً قبل أي تحويل.")
  );
  for (const m of EXTRA.merchants) {
    const b = make("button", "🏆 " + m.name + " - " + m.category + " (" + m.city + ") 💬");
    b.style.cssText =
      "width:100%;margin-top:8px;padding:9px 12px;font-size:12px;text-align:right;" +
      "border-radius:12px;border:1px solid #293b50;background:#162638;color:#edf4f7;";
    b.onclick = () => openWhatsApp(m.phone, "🎉🥳 أهلاً وسهلاً بشريك النجاح «" + m.name + "» 🎊✨\nتواصلت معكم عبر دليل الموثوقين في درع الأمان السوداني 🛡️🏆");
    const s = make("button", "🔗 مشاركة بطاقة التوثيق", "btn");
    s.style.cssText = "display:block;width:auto;margin:6px auto 0;padding:5px 12px;font-size:11px;border-radius:16px;";
    s.onclick = () => share("🛡️ بطاقتنا في درع الأمان السوداني:\n" + APP_LINK + "/?m=" + encodeURIComponent(m.phone));
    merchantBox.append(b, s);
  }
  byId("merchant").prepend(merchantBox);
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

/* 8. فحص انتحال النطاقات محلياً */
const aiLinkCheck = window.inspectLink;
const domainNotes = raw => {
  let u;
  try { u = new URL(raw.includes("://") ? raw : "https://" + raw); } catch (e) { return ""; }
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (h === location.hostname) return "";
  const is = d => h === d || h.endsWith("." + d);
  const notes = [];
  const official = ["bankofkhartoum.com", "fib-sd.com"].some(is);
  if (official) notes.push("النطاق مطابق لنطاق بنك رسمي، لكن تأكد من مصدر الرابط.");
  else if (/bankofkhartoum|bank-?of-?khartoum|bankak|bankk|fawry|fib-?sd|faisal|(^|[.-])m?bok([.-]|$)/.test(h))
    notes.push("🔴 اسم يشبه بنكاً سودانياً لكنه ليس النطاق الرسمي.");
  if (["github.io","netlify.app","vercel.app","web.app","firebaseapp.com","blogspot.com","wixsite.com","weebly.com","000webhostapp.com","pages.dev","workers.dev"].some(is) || /\.(tk|ml|ga|cf|gq)$/.test(h))
    notes.push("🟠 استضافة أو نطاق مجاني، لا يستخدم لإدخال بيانات بنكية.");
  if (["bit.ly","tinyurl.com","t.co","cutt.ly","is.gd","rb.gy"].some(is)) notes.push("🟠 رابط مختصر يخفي الوجهة.");
  if (/\.apk$/i.test(u.pathname)) notes.push("🔴 ملف APK خارج المتجر الرسمي، لا تثبته.");
  return notes.join("\n");
};
window.inspectLink = async function () {
  const raw = byId("linkInput").value.trim();
  const notes = raw ? domainNotes(raw) : "";
  const run = aiLinkCheck();
  if (notes) showResult("linkResult", notes + "\n\n" + byId("linkResult").textContent);
  await run;
  const shown = byId("linkResult").textContent;
  if (notes && !shown.startsWith(notes)) showResult("linkResult", notes + "\n\n" + shown);
};

/* 9. مشاركة التطبيق */
const APP_LINK = "https://aman-sd.aman-shield.workers.dev";
const share = text => {
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else openWhatsApp("", text);
};
const shareButton = make("button", "📤 شارك التطبيق / حذّر صديقك", "btn gold");
shareButton.style.cssText = "display:block;width:auto;margin:6px auto;padding:6px 14px;font-size:12px;border-radius:18px;";
shareButton.onclick = () => share("⚠️ انتبه من إشعارات بنكك المزورة والروابط الوهمية! افحصها في درع الأمان السوداني:\n" + APP_LINK);
byId("home").after(shareButton);

/* 10. بطاقة التاجر الموثق */
function showMerchantCard(loaded) {
  const id = new URLSearchParams(location.search).get("m");
  if (!id) return;
  const m = EXTRA.merchants.find(x => x.phone === id);
  const overlay = make("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:9998;background:#070e18e6;display:grid;place-items:center;padding:20px;";
  const box = make("div");
  box.style.cssText = "background:#122234;border:2px solid " + (m ? "#e9bd70" : "#ef4444") + ";border-radius:20px;padding:22px;max-width:360px;text-align:center;color:#fff;";
  const actions = make("div");
  actions.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;";
  if (m) {
    const contact = make("button", "💬 تواصل مع التاجر عبر واتساب", "btn");
    contact.style.cssText = "width:auto;margin:0;padding:8px 14px;font-size:12px;background:#16a34a;color:#fff;border:0;border-radius:16px;";
    contact.onclick = () => openWhatsApp(m.phone, "أهلاً بكم، تواصلت معكم عبر بطاقتكم الموثقة في درع الأمان السوداني");
    actions.append(contact);
  }
  const close = make("button", "إغلاق", "btn");
  close.style.cssText = "width:auto;margin:0;padding:8px 14px;font-size:12px;border-radius:16px;";
  close.onclick = () => overlay.remove();
  actions.append(close);
  box.append(
    make("h2", m ? "🏅 تاجر تمت مراجعته" : loaded ? "⚠️ غير موجود في قائمة الموثقين" : "⏳ تعذر التحقق الآن، تأكد من الإنترنت"),
    make("p", m ? m.name + " - " + m.category + " (" + m.city + ") - " + m.phone : "لا تعتمد على هذا الرابط كإثبات توثيق."),
    make("p", "المراجعة ليست ضماناً. تأكد من وصول المال في حسابك قبل أي تسليم."),
    actions
  );
  overlay.append(box);
  document.body.appendChild(overlay);
}

/* 11. البيانات السحابية */
const DATA_KEY = "shield_public_data";
function applyPublicData(d) {
  if (!d || !Array.isArray(d.merchants)) return;
  EXTRA.merchants = d.merchants;
  EXTRA.paidAdText = d.paidAdText || "";
  EXTRA.paidAdPhone = d.paidAdPhone || "";
}
async function fetchPublicData() {
  const res = await fetch(AI_ADVISOR_ENDPOINT + "public-data", { cache: "no-store", signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error("load");
  return data;
}
function renderAll() {
  renderAd();
  renderMerchants();
}
(async function startPublicData() {
  try { applyPublicData(JSON.parse(localStorage.getItem(DATA_KEY))); } catch (e) {}
  renderAll();
  let loaded = false;
  try {
    const data = await fetchPublicData();
    loaded = true;
    applyPublicData(data);
    renderAll();
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch (e) {}
  verifyMerchantIdentity();
  showMerchantCard(loaded);
})();

/* 12. لوحة الإدارة السحابية */
(async function adminPanel() {
  if (btoa(new URLSearchParams(location.search).get("admin") || "") !== "NjcwNzI1Mw==") return;

  const overlay = make("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:10000;background:#070e18f2;overflow:auto;padding:16px;";
  const box = make("div");
  box.style.cssText = "max-width:420px;margin:0 auto;background:#122234;border:2px solid #e9bd70;border-radius:20px;padding:18px;color:#fff;";
  overlay.append(box);
  document.body.appendChild(overlay);

  const close = make("button", "إغلاق", "btn");
  close.style.cssText = "width:100%;margin-top:8px;";
  close.onclick = () => overlay.remove();

  const status = make("p", "⏳ جارٍ تحميل البيانات من السحابة...");
  box.append(make("h2", "🔐 لوحة الإدارة"), status, close);

  let cloud;
  try { cloud = await fetchPublicData(); }
  catch (e) {
    status.textContent = "⚠️ تعذر تحميل البيانات. أغلق وافتح اللوحة مرة أخرى حتى لا تُمسح بياناتك المحفوظة.";
    return;
  }
  applyPublicData(cloud);
  let merchants = EXTRA.merchants.map(m => ({ ...m }));
  status.textContent = "";
  close.remove();
  status.remove();

  const field = (label, value, type) => {
    const wrap = make("label", label);
    wrap.style.cssText = "display:block;font-size:12px;margin-top:8px;";
    const input = make("input");
    input.type = type || "text";
    input.value = value || "";
    input.style.cssText = "display:block;box-sizing:border-box;width:100%;margin-top:4px;padding:9px;border-radius:10px;border:1px solid #293b50;background:#0b1726;color:#fff;color-scheme:dark;";
    wrap.append(input);
    box.append(wrap);
    return input;
  };
  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  const digits = v => v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^0-9]/g, "");

  const password = field("كلمة السر", "", "password");
  const list = make("div");
  box.append(make("h3", "التجار الحاليون"), list, make("h3", "إضافة / تعديل تاجر"));
  const name = field("الاسم التجاري");
  const category = field("نوع النشاط");
  const city = field("المدينة");
  const phone = field("رقم الهاتف (مع مفتاح الدولة)", "", "tel");
  const token = field("رمز التفعيل (فارغ = يبقى الرمز السابق)");
  const date = field("تاريخ الموافقة", today, "date");
  let editing = null;

  const drawList = () => {
    list.replaceChildren();
    if (!merchants.length) list.append(make("p", "لا يوجد تجار."));
    merchants.forEach(m => {
      const row = make("div");
      row.style.cssText = "display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px;";
      const title = make("span", m.name + " - " + m.phone);
      title.style.flex = "1";
      const edit = make("button", "✏️", "btn");
      const del = make("button", "🗑️ حذف", "btn");
      edit.style.cssText = del.style.cssText = "width:auto;margin:0;padding:5px 9px;font-size:11px;";
      edit.onclick = () => {
        editing = m;
        name.value = m.name; category.value = m.category; city.value = m.city;
        phone.value = m.phone; token.value = m.token || ""; date.value = m.approvedDate;
        name.focus();
      };
      del.onclick = () => {
        merchants = merchants.filter(x => x !== m);
        if (editing === m) editing = null;
        drawList();
        status.textContent = "تم الحذف من القائمة، اضغط حفظ للنشر.";
      };
      row.append(title, edit, del);
      list.append(row);
    });
  };

  box.append(make("h3", "الإعلان الممول"));
  const adText = field("نص الإعلان (فارغ = لا إعلان)", EXTRA.paidAdText);
  const adPhone = field("رقم واتساب المعلن", EXTRA.paidAdPhone, "tel");

  const save = make("button", "💾 حفظ ونشر للجميع الآن", "btn gold");
  save.style.cssText = "width:100%;margin-top:12px;";
  save.onclick = async () => {
    if (!password.value) { status.textContent = "⚠️ أدخل كلمة السر."; return; }
    let next = merchants.slice();
    if ([name, category, city, phone, token].some(i => i.value.trim())) {
      if (!name.value.trim() || !digits(phone.value)) {
        status.textContent = "⚠️ أدخل الاسم التجاري ورقم الهاتف.";
        return;
      }
      const merchant = {
        name: name.value.trim(), category: category.value.trim(), city: city.value.trim(),
        phone: digits(phone.value), token: token.value.trim().toUpperCase(), approvedDate: date.value || today
      };
      const index = next.findIndex(m => m === editing || m.phone === merchant.phone);
      if (editing) merchant.prevPhone = editing.prevPhone || editing.phone;
      if (index >= 0) next[index] = merchant;
      else next.push(merchant);
    }
    const data = { paidAdText: adText.value.trim(), paidAdPhone: digits(adPhone.value), merchants: next };
    save.disabled = true;
    status.textContent = "⏳ جارٍ الحفظ...";
    try {
      const res = await fetch(AI_ADVISOR_ENDPOINT + "admin-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.value, ...data }),
        signal: AbortSignal.timeout(15000)
      });
      const result = await res.json();
      if (!res.ok || !result.ok) throw new Error(result.error || "فشل الحفظ");
      editing = null;
      [name, category, city, phone, token].forEach(i => { i.value = ""; });
      const visible = { ...data, merchants: next.map(({ token, prevPhone, ...rest }) => rest) };
      merchants = visible.merchants.map(m => ({ ...m }));
      applyPublicData(visible);
      try { localStorage.setItem(DATA_KEY, JSON.stringify(visible)); } catch (e) {}
      renderAll();
      drawList();
      status.textContent = "✅ تم الحفظ والنشر. قد يظهر للآخرين خلال دقيقة أو أكثر.";
    } catch (e) {
      status.textContent = "❌ " + e.message;
    }
    save.disabled = false;
  };

  box.append(save, status, close);
  drawList();
})();
