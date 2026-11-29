# LAUNCH_SETUP.md — خطوات الإطلاق اللي تسويها إنت (مرة واحدة)

كل الخطوات من المتصفح، بدون برمجة. رتبتها حسب الأهمية.

---

> **v5.4.1:** شغّل `supabase/migrations/005_booking_details.sql` في SQL Editor قبل رفع الملفات، وقبل نشر دالة `delete-account` (لأنها تمسح الأعمدة الجديدة).

## 0) ترقية قاعدة البيانات لنسخة 5.4 (مرة واحدة، إلزامية قبل رفع الموقع)
1. Supabase ← Table Editor: صدّر نسخة احتياطية من الجداول (مثل ما سويت قبل 003).
2. Supabase ← **SQL Editor** ← New query ← الصق كل محتوى `supabase/migrations/004_moderation_tracking.sql` ← **Run**. لازم تطلع **Success**.
3. ما يتغير شي من بياناتك: الحالات المنشورة تبقى منشورة، وكل حجز يأخذ رقماً مثل UR-7KD3QF.
4. إذا صار أي خطأ: دزلي صورته، ولا تشغّل غيره. للتراجع يوجد `004_moderation_tracking_down.sql`.

> ارفع ملفات الموقع (Commit + Push) **بعد** نجاح الخطوة 2، لأن الواجهة الجديدة تستخدم الأعمدة الجديدة.

---

## 1) تفعيل حذف الحساب (إلزامي للمتاجر) — 5 دقائق
1. افتح **supabase.com** ← مشروعك ← من القائمة الجانبية **Edge Functions**.
2. اضغط **Deploy a new function** ← **Via Editor**.
3. الاسم بالضبط: `delete-account`
4. امسح الكود الموجود، والصق كل محتوى الملف `supabase/functions/delete-account/index.ts`.
5. اضغط **Deploy**. خلي خيار **Verify JWT** مفعّل (الافتراضي).
6. **جرّبه بحساب تجريبي** (مو حسابك): سجّل حساباً جديداً ببريد ثاني ← افتح `#/delete-account` ← اكتب «حذف» ← احذف. لازم تطلع «تم حذف حسابك»، ويختفي الحساب من Authentication ← Users.

> لا تحتاج أي مفتاح: Supabase يعطي الدالة مفاتيحها من الداخل، وما تظهر بالموقع أبداً. إذا طلع خطأ، دزلي صورته.

## 2) البريد (رسائل التفعيل واستعادة كلمة المرور) — 10 دقائق
يحل تنبيه «Bounce Backs» اللي وصلك، ويخلي الرسائل تطلع باسم «دكتور أور».
1. **Gmail:** فعّل التحقق بخطوتين من myaccount.google.com ← Security، ثم أنشئ **App Password** (16 حرف).
2. **Supabase** ← Authentication ← **Emails** ← **SMTP Settings** ← Enable custom SMTP:
   | الحقل | القيمة |
   |---|---|
   | Sender email | بريد Gmail اللي سويت له App Password |
   | Sender name | دكتور أور |
   | Host | `smtp.gmail.com` |
   | Port | `465` |
   | Username | نفس بريد Gmail |
   | Password | الـ App Password (مو كلمة مرور Gmail) |
3. احفظ، وجرّب «نسيت كلمة المرور» على بريدك.
4. **احذف الحسابات الوهمية** من Authentication ← Users (أي بريد تجريبي غير حقيقي).

> Gmail يسمح بعدد محدود من الرسائل يومياً، يكفي للبداية. لاحقاً مع نمو المستخدمين ننتقل لخدمة بريد مخصصة.

## 3) روابط الدخول
Supabase ← Authentication ← **URL Configuration**:
- **Site URL:** `https://mohammedabd3003-arch.github.io/DHIQAR_DENTAL/`
- **Redirect URLs:** أضف نفس الرابط.

## 4) روبوت صفحات Google (SEO)
GitHub ← المستودع ← **Settings ← Secrets and variables ← Actions ← New repository secret** (ثلاثة):
| Name | Secret |
|---|---|
| `SUPABASE_URL` | نفس الرابط في config.js |
| `SUPABASE_ANON_KEY` | نفس المفتاح العام في config.js (أبداً مو secret key) |
| `SITE_URL` | `https://mohammedabd3003-arch.github.io/DHIQAR_DENTAL` |

ثم **Actions ← Build SEO pages ← Run workflow**. بدون الأسرار صار الروبوت يتخطى بهدوء بدل ما يفشل ويدزلك إيميل كل يوم.

## 5) بريد الدعم في صفحة الخصوصية
افتح `privacy.html` وبدّل `[بريد الدعم]` ببريد تريده يظهر للناس (المتاجر تطلبه). يفضّل بريد مخصص للتطبيق مو بريدك الشخصي.

## 6) الخرائط (اختياري الآن)
الخارطة تشتغل على خوادم OpenStreetMap العامة، وتكفي لعدد زيارات قليل. لما يكبر الاستخدام، أو إذا لاحظت إن الخارطة ما تحمّل داخل التطبيق:
1. سوِّ حساب عند مزود خرائط بمفتاح، واقرأ شروط **الاستخدام التجاري** وحدود الخطة المجانية قبل ما تختار.
2. ضع رابط الطبقات في `config.js` → `TILE_URL` وحقوقه في `TILE_ATTRIBUTION`.
3. أضف نطاق المزود إلى `img-src` في سطر Content-Security-Policy داخل `index.html` (التطبيق يضيفه تلقائياً).
