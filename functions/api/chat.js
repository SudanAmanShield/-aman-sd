const DAILY_LIMIT = 3;
const rateMap = new Map();

export async function onRequestPost(context) {
  const { request, env } = context;
  const cors = { 'Content-Type': 'application/json; charset=utf-8' };
  try {
    const { text, deviceId } = await request.json();
    if (!text || text.trim().length < 3) {
      return new Response(JSON.stringify({ reply: '⚠️ يرجى كتابة السؤال أو لصق الرسالة المشبوهة أولاً.' }), { headers: cors });
    }
    const today = new Date().toISOString().slice(0, 10);
    const key = (deviceId || 'anon') + '_' + today;
    const used = rateMap.get(key) || 0;
    if (used >= DAILY_LIMIT) {
      return new Response(JSON.stringify({ limitReached: true, reply: '⏳ استهلكت حصتك اليومية المجانية (3 أسئلة ذكية). يمكنك استخدام الفحص المحلي أو العودة غداً!' }), { headers: cors });
    }
    rateMap.set(key, used + 1);
    const sysPrompt = 'أنت مساعد الأمن السيبراني في تطبيق درع الأمان السوداني. حلل الرسالة أو السؤال باللهجة السودانية المهذبة وبإيجاز شديد، وحدد هل هو احتيال بنكي أم آمن مع نصيحة واضحة.';
    let answer = '';
    if (env.GEMINI_KEY) {
      try {
        const gRes = await fetch('https://googleapis.com' + env.GEMINI_KEY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: sysPrompt + '\n\nالمستخدم: ' + text }] }] })
        });
        const gData = await gRes.json();
        answer = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch (e) {}
    }
    if (!answer && env.OPENROUTER_KEY) {
      try {
        const oRes = await fetch('https://openrouter.ai', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + env.OPENROUTER_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'meta-llama/llama-3.2-3b-instruct:free', messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: text }] })
        });
        const oData = await oRes.json();
        answer = oData?.choices?.[0]?.message?.content || '';
      } catch (e) {}
    }
    return new Response(JSON.stringify({ reply: answer || '⚠️ تعذر الرد من المحرك الذكي حالياً، جرب مرة أخرى.', remaining: DAILY_LIMIT - (used + 1) }), { headers: cors });
  } catch (err) {
    return new Response(JSON.stringify({ reply: '⚠️ حدث خطأ في معالجة الطلب.' }), { status: 400, headers: cors });
  }
}

