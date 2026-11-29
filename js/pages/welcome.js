// DR.UR © 2026 — جميع الحقوق محفوظة.
// شاشة اختيار المسار (طبيب / مراجع / ضيف)، صفحة «انضم كطبيب»، ومتابعة الحجز برقمه
import { $, esc, errMsg, setApp, setMeta, store } from '../core/util.js';
import { S } from '../core/state.js';
import { icon } from '../core/icons.js';

const I = {
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3v5a5 5 0 0010 0V3"/><path d="M12 13v3a4 4 0 008 0v-1"/><circle cx="20" cy="13" r="2"/></svg>',
  pat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  guest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
};
export const JOIN_STEPS = ['الحساب', 'المعلومات المهنية والعيادة', 'المستندات', 'المراجعة والإرسال', 'قرار الإدارة'];
export const joinSteps = at => `<ol class="jsteps" aria-label="خطوات طلب الانضمام">${JOIN_STEPS.map((t, i) => `<li class="${i < at ? 'done' : i === at ? 'on' : ''}" ${i === at ? 'aria-current="step"' : ''}>${i + 1}. ${t}</li>`).join('')}</ol>`;

export function pageWelcome() {
  setMeta('أهلاً بك في DR.UR', 'منصة تجمع أطباء الأسنان والمرضى في مكان واحد.');
  setApp(`<section class="welcome"><div class="head"><span class="wm"><b>DR.</b><i>UR</i></span>
    <h1 style="font-size:clamp(24px,4vw,34px)">أهلاً بك في عالم DR.UR</h1><p>منصة تجمع أطباء الأسنان والمرضى في مكان واحد.</p></div>
    <nav class="paths" aria-label="اختر طريقة الدخول">
      <a class="path doc" href="#/join" data-p="doctor"><span class="pi">${I.doc}</span><b>أنا طبيب</b><span>انضم إلى مجتمع الأطباء وقدّم طلب اعتمادك.</span><span class="go">ابدأ الطلب ${icon('chevron', 'ic sm')}</span></a>
      <a class="path pat" href="#/" data-p="patient"><span class="pi">${I.pat}</span><b>أنا مراجع</b><span>اكتشف الأطباء والخدمات واحجز موعدك.</span><span class="go">ابحث عن طبيب ${icon('chevron', 'ic sm')}</span></a>
      <a class="path" href="#/" data-p="guest"><span class="pi">${I.guest}</span><b>متابعة كضيف</b><span>استكشف المنصة دون إنشاء حساب.</span><span class="go">تصفح المنصة ${icon('chevron', 'ic sm')}</span></a>
    </nav><p class="hint" style="text-align:center;margin:0">لديك حساب؟ <a href="#/login" style="color:var(--teal-ink)">سجّل الدخول</a> · يمكنك تغيير اختيارك في أي وقت من زر «${S.me ? 'حسابك' : 'طريقتك'}» أعلى الصفحة.</p></section>`);
  const cur = S.me ? (S.role === 'doctor' ? 'doctor' : S.role === 'patient' ? 'patient' : '') : store.get('drur_path', '');
  document.querySelectorAll('.path').forEach(a => {
    if (a.dataset.p === cur) { a.classList.add('cur'); a.setAttribute('aria-current', 'true'); a.insertAdjacentHTML('afterbegin', '<span class="curtag">اختيارك الحالي</span>'); }
    a.addEventListener('click', () => store.set('drur_path', a.dataset.p));
  });
}

export function pageJoin() {
  store.set('drur_path', 'doctor');
  setMeta('انضم كطبيب', 'قدّم طلب انضمامك إلى دليل أطباء الأسنان في DR.UR.');
  if (S.me && S.role === 'doctor') { location.hash = '#/dash'; return; }
  if (S.me && ['admin', 'super_admin', 'moderator'].includes(S.role)) {
    setApp(`<section class="band"><div class="wrap" style="max-width:640px"><div class="msg">أنت داخل بحساب إداري. للانضمام كطبيب استخدم حساباً منفصلاً.</div></div></section>`); return;
  }
  if (S.me) { location.hash = '#/dash'; return; } // حساب مراجع موجود: يكمل الطلب من لوحته
  setApp(`<section class="band"><div class="wrap" style="max-width:760px">
    <span class="eyebrow">${icon('stethoscope')}بوابة الأطباء</span><h1 style="font-size:clamp(26px,4vw,36px);margin:12px 0 10px">انضم إلى دليل أطباء الأسنان</h1>
    <p style="color:var(--muted);margin:0 0 22px">طلب واحد بخمس خطوات. تبقى صفحتك غير ظاهرة وصلاحيات الطبيب مغلقة حتى تراجع الإدارة بياناتك ومستندات مزاولة المهنة.</p>
    ${joinSteps(0)}
    <div class="info">
      <div class="box"><h3>ماذا تحتاج؟</h3><ul style="margin:8px 0 0;padding-inline-start:18px;color:var(--muted);line-height:1.9"><li>بريد إلكتروني ورقم هاتف</li><li>اختصاصك ومنطقة العيادة وعنوانها</li><li>صورة إجازة ممارسة المهنة أو هوية النقابة</li></ul></div>
      <div class="box" style="display:grid;gap:10px;align-content:start"><h3>ابدأ الآن</h3><p class="hint">أنشئ حساب الطبيب، ثم أكمل بياناتك المهنية ومستنداتك.</p>
        <a class="btn pri" href="#/login?m=up&as=doctor" id="jup">إنشاء حساب طبيب</a><a class="btn" href="#/login?as=doctor">لدي حساب</a></div>
    </div>
    <p class="hint" style="margin-top:16px">بالمتابعة توافق على <a href="terms.html" style="color:var(--teal-ink)">شروط الانضمام والاستخدام</a> و<a href="privacy.html" style="color:var(--teal-ink)">سياسة الخصوصية</a>.</p>
  </div></section>`);
}

export function pageTrackLookup(params) {
  setMeta('متابعة حجز');
  setApp(`<section class="band"><div class="wrap auth"><span class="eyebrow">${icon('calendarCheck')}حجوزاتي</span><h1 style="font-size:28px;margin:12px 0 6px">متابعة حجز</h1>
    <p style="color:var(--muted);margin:0 0 18px">اكتب رقم الحجز الذي ظهر لك عند الحجز (مثل UR-7KD3QF) وآخر 4 أرقام من الهاتف المستخدم في الحجز.</p>
    <form class="f box" id="tf" novalidate><label>رقم الحجز<input name="r" dir="ltr" autocomplete="off" autocapitalize="characters" placeholder="UR-XXXXXX" value="${esc(params.get('r') || '')}" required></label>
    <label>آخر 4 أرقام من الهاتف<input name="l" dir="ltr" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" required></label>
    <p class="hint" id="terr" role="alert" style="color:var(--danger);margin:0"></p><button class="btn pri" id="tb">عرض الحجز</button></form>
    <p class="hint" style="margin-top:14px">لا نعرض أي حجز إلا عند تطابق الرقمين معاً، حفاظاً على خصوصية المراجعين.</p></div></section>`);
  $('#tf').onsubmit = async e => {
    e.preventDefault(); const f = e.target, err = $('#terr'), b = $('#tb'); err.textContent = '';
    let ref = f.r.value.trim().toUpperCase().replace(/\s+/g, ''); if (/^[A-Z0-9]{6}$/.test(ref)) ref = 'UR-' + ref;
    const l4 = f.l.value.trim();
    if (!/^UR-[A-Z0-9]{6}$/.test(ref)) return err.textContent = 'رقم الحجز بصيغة UR- ثم 6 أحرف وأرقام';
    if (!/^\d{4}$/.test(l4)) return err.textContent = 'اكتب آخر 4 أرقام من هاتفك';
    b.disabled = true;
    try { const t = await S.api.findBooking(ref, l4); if (!t) { err.textContent = 'لم نجد حجزاً بهذه البيانات. تأكد من الرقمين.'; b.disabled = false; return; } location.hash = '#/b/' + t; }
    catch (er) { err.textContent = errMsg(er); b.disabled = false; }
  };
}
