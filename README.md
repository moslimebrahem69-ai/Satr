# سطر — Satr | بيئة تطوير مصغّرة (Mini IDE)

محرر أكواد + تشغيل + تحليل بالذكاء الاصطناعي، يشتغل على الموبايل (كتطبيق PWA) واللابتوب. موجّه لطلاب الميكاترونيكس وتكنولوجيا الحاسب.

**المطوّر:** مسلم إبراهيم

## المميزات
- محرر CodeMirror 6: تلوين لـ 30 لغة تقريباً، إكمال تلقائي، أقواس تلقائية، بحث، تعليق سريع، ورموز برمجة فوق الكيبورد على الموبايل.
- تشغيل:
  - **JavaScript وPython** جوه المتصفح (Web Worker / Pyodide) ويشتغلوا أوفلاين بعد أول تحميل.
  - **HTML** معاينة مباشرة، و**JSON** تحقق وتنسيق.
  - **C / C++ / Java / C# / Rust / Go / PHP / Ruby / Kotlin / Swift / Lua / Perl / Bash / R / Haskell / Pascal / Fortran / TypeScript** عن طريق مشغّل بعيد بالترتيب: مشغّلك الخاص (RUNNER_URL) ← Compiler Explorer ← Wandbox.
  - **Arduino:** محاكي مبسّط يشغّل setup() ثم loop() ويعرض Serial وحركة الأطراف مع الزمن.
- أخطاء المترجم بتتحوّل لعلامات على الأسطر في المحرر، وزرار «صلّحه بالـ AI».
- أدوات AI (Gemini): تحليل شامل، شرح، تصليح، تحسين أداء، تعليقات، اختبارات، تحويل بين اللغات، وأسئلة.
- ملفات متعددة، قوالب جاهزة (خوارزميات، هياكل بيانات، ميكاترونيكس)، استيراد/تحميل، مشاركة بلينك، ونسخ احتياطي.
- ثيم فاتح وداكن هادي، وحجم خط وتفاف أسطر.

## التشغيل
```bash
npm install
cp .env.example .env.local   # GEMINI_API_KEY لأدوات الـ AI
npm run dev
```

## النشر على Vercel
GitHub ثم Import في Vercel (Framework Preset = Next.js)، وأضف `GEMINI_API_KEY` (واختياري `RUNNER_URL`, `RUNNER_KEY`, `NEXT_PUBLIC_SITE_URL`) ثم Deploy. **لا تحط مفاتيح حقيقية في `.env.example`.**

## مشغّل الأكواد
خدمة Piston العامة (emkc.org) بقت محصورة بقائمة بيضاء من فبراير 2026، فمش ينفع الاعتماد عليها. الموقع بيجرّب Compiler Explorer وWandbox تلقائياً، لكنهم خدمات مجانية خارجية ممكن تتغير أو تحدّ الاستخدام.
للاستقرار الأفضل شغّل مشغّل خاص متوافق مع Piston (مفتوح المصدر):
1. على سيرفر فيه Docker: `git clone https://github.com/engineer-man/piston && cd piston && docker compose up -d api`
2. ثبّت اللغات المطلوبة من الـ CLI (راجع توثيق Piston).
3. اضبط `RUNNER_URL=https://عنوان-السيرفر/api/v2` في Vercel.

## ملاحظات
- Python بيحمّل Pyodide (~10MB) من CDN أول مرة.
- الـ rate limit في الذاكرة (30 تشغيل و15 طلب AI كل 10 دقائق لكل IP).
- الملفات محفوظة في localStorage على الجهاز.
- محاكي Arduino بيختبر المنطق بس، ومش بيمثل الأجهزة ولا التوقيت الحقيقي، وبيدعم مجموعة أساسية من دوال Arduino.
# Satr
