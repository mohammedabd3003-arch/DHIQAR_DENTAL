// DR.UR © 2026 — جميع الحقوق محفوظة. ملكية خاصة، انظر LICENSE.
// حذف الحساب: صفحة واحدة لكل الأدوار — رابطها ثابت (#/delete-account) لتستخدمه المتاجر وصفحة الخصوصية
import { $, esc, errMsg, setApp, setMeta } from '../core/util.js';
import { S } from '../core/state.js';

const WORD = 'حذف';

export function pageDeleteAccount(refreshUser) {
  setMeta('حذف الحساب', 'احذف حسابك في دكتور أور وكل بياناتك.');
  const isDoc = ['doctor'].includes(S.role);
  const what = isDoc
    ? `<li>صفحتك في الدليل وكل معلوماتها وصورتك</li><li>كل حالاتك (قبل وبعد) وصورها</li><li>حجوزات عيادتك والتقييمات عليها</li><li>مستندات التوثيق وإشعاراتك</li>`
    : `<li>حسابك وإشعاراتك</li><li>تقييماتك</li><li>اسمك ورقمك من حجوزاتك (والمواعيد القادمة تُلغى)</li>`;
  const body = !S.me
    ? `<p>لحذف حسابك سجّل الدخول أولاً بنفس الحساب، ثم ارجع لهذه الصفحة.</p>
       <div class="acts"><a class="btn pri" href="#/login">تسجيل الدخول</a><a class="btn" href="#/">الرئيسية</a></div>
       <p class="hint" style="margin-top:14px">حجزت بلا حساب؟ الحجز محفوظ على جهازك فقط، وتقدر تلغيه من صفحة متابعة الحجز.</p>`
    : S.role === 'super_admin'
      ? `<p>أنت المدير الأعلى للمنصة، لذلك لا يُحذف حسابك مباشرة حتى لا تبقى المنصة بلا مدير.</p><p class="hint">انقل دور المدير الأعلى لحساب آخر من لوحة الإدارة أولاً.</p>`
      : `<p style="margin-top:0">الحساب: <b dir="ltr">${esc(S.me.email)}</b></p>
       <p>سيُحذف نهائياً ولا يمكن استرجاعه:</p><ul style="margin:0 0 14px;padding-inline-start:20px;line-height:1.9">${what}</ul>
       <form class="f" id="delf" novalidate>
         <label>للتأكيد اكتب كلمة «${WORD}»<input name="w" autocomplete="off" required></label>
         <p class="hint" id="derr" role="alert" style="color:var(--danger);margin:0"></p>
         <button class="btn del" id="delb">حذف حسابي نهائياً</button>
       </form>`;
  setApp(`<section class="band"><div class="wrap" style="max-width:640px"><h1 style="font-size:28px;margin-bottom:10px">حذف الحساب</h1>
    <div class="box">${body}</div>
    <p class="hint" style="margin-top:14px">التفاصيل في <a href="privacy.html#delete">سياسة الخصوصية</a>.</p></div></section>`);
  const f = $('#delf'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const err = $('#derr'), b = $('#delb'); err.textContent = '';
    if (f.w.value.trim() !== WORD) { err.textContent = `اكتب «${WORD}» بالضبط حتى نتأكد`; return; }
    b.disabled = true; b.textContent = 'جارٍ الحذف…';
    try {
      await S.api.deleteAccount();
      ['basma_bookings', 'basma_patient', 'basma_recent'].forEach(k => { try { localStorage.removeItem(k); } catch { } });
      await refreshUser();
      setApp(`<section class="band"><div class="wrap" style="max-width:640px"><div class="box"><h1 style="font-size:24px;margin:0 0 8px">تم حذف حسابك</h1><p>حُذفت بياناتك من دكتور أور. شكراً لاستخدامك المنصة.</p><a class="btn" href="#/">الرئيسية</a></div></div></section>`);
    } catch (er) { err.textContent = errMsg(er); b.disabled = false; b.textContent = 'حذف حسابي نهائياً'; }
  };
}
