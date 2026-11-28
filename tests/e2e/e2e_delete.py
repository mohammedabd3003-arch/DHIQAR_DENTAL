# اختبار حذف الحساب في الوضع التجريبي (الواجهة + منطق الحذف)
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8765/index.html'
res = []
def ok(n, c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n)
def login(pg, e, up=False):
    pg.goto(U + '#/login' + ('?m=up' if up else '')); pg.wait_for_selector('#lf'); pg.fill('input[name=e]', e); pg.click('#lb'); pg.wait_for_timeout(700)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}); ctx.add_init_script("try{sessionStorage.setItem('drur_splash','1');if(!localStorage.getItem('drur_path'))localStorage.setItem('drur_path','\"guest\"')}catch(e){}"); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(U + '#/'); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(600)
    pg.goto(U + '#/delete-account'); pg.wait_for_timeout(500)
    ok('زائر: يطلب تسجيل الدخول', pg.locator('a[href="#/login"]').count() > 0 and pg.locator('#delf').count() == 0)
    # طبيب
    pg.goto(U + '#/join'); pg.wait_for_selector('#jup'); pg.click('#jup'); pg.wait_for_selector('#lf'); pg.fill('input[name=e]', 'dr.del@test.iq'); pg.click('#lb'); pg.wait_for_timeout(700); pg.wait_for_selector('#pf')
    pg.check('#pf input[name=terms]')
    pg.fill('#pf input[name=name]', 'د. للحذف'); pg.fill('#pf input[name=slug]', 'dr-del'); pg.fill('#pf input[name=phone]', '07808624299'); pg.check('#pf input[name=day][value="0"]')
    pg.fill('#pf input[name=open_from]', '09:00'); pg.fill('#pf input[name=open_to]', '17:00'); pg.evaluate("document.querySelector('#ps').click()"); pg.wait_for_timeout(1500)
    ok('طبيب: الصفحة أُنشئت', pg.evaluate("JSON.parse(localStorage.basma_demo_v5).doctors.some(d=>d.slug==='dr-del')"))
    pg.goto(U + '#/dash/account'); pg.wait_for_timeout(800)
    ok('لوحة الطبيب: زر حذف حسابي', pg.locator('a[href="#/delete-account"]').count() > 0)
    pg.goto(U + '#/delete-account'); pg.wait_for_timeout(500)
    ok('طبيب: قائمة ما سيُحذف تذكر الحالات', 'حالاتك' in pg.inner_text('#app'))
    pg.fill('#delf input[name=w]', 'نعم'); pg.click('#delb'); pg.wait_for_timeout(300)
    ok('كلمة تأكيد خاطئة ترفض', 'بالضبط' in pg.inner_text('#derr'))
    pg.fill('#delf input[name=w]', 'حذف'); pg.click('#delb'); pg.wait_for_timeout(900)
    ok('طبيب: رسالة تم الحذف', 'تم حذف حسابك' in pg.inner_text('#app'))
    ok('طبيب: الصفحة لم تعد موجودة', not pg.evaluate("JSON.parse(localStorage.basma_demo_v5).doctors.some(d=>d.slug==='dr-del')"))
    ok('طبيب: خرج من الحساب', pg.evaluate("localStorage.getItem('basma_demo_v5_u')") in (None, 'null'))
    # مريض بحجز
    login(pg, 'pat.del@test.iq')
    pg.evaluate("""(()=>{const s=JSON.parse(localStorage.basma_demo_v5);const u=s.users['pat.del@test.iq'];const t=new Date(Date.now()+5*864e5).toISOString();
      s.bookings.push({id:'bkx',token:'tok-x',doctor_id:'demo-1',patient_id:u,patient_name:'مريض حذف',patient_phone:'07801231234',start_at:t,end_at:t,status:'confirmed',created_at:t});localStorage.basma_demo_v5=JSON.stringify(s);})()""")
    pg.reload(); pg.wait_for_timeout(600)
    pg.goto(U + '#/my'); pg.wait_for_timeout(600)
    ok('حجوزاتي: رابط حذف حسابي', pg.locator('a[href="#/delete-account"]').count() > 0)
    pg.goto(U + '#/delete-account'); pg.wait_for_timeout(500)
    pg.fill('#delf input[name=w]', 'حذف'); pg.click('#delb'); pg.wait_for_timeout(900)
    bk = pg.evaluate("JSON.parse(localStorage.basma_demo_v5).bookings.find(b=>b.id==='bkx')")
    ok('مريض: الموعد القادم أُلغي ومُحي الاسم والرقم', bk and bk['status'] == 'cancelled' and bk['patient_name'] == 'مستخدم محذوف' and bk['patient_phone'] == '07000000000')
    # المدير الأعلى
    login(pg, 'admin@demo.iq'); pg.goto(U + '#/delete-account'); pg.wait_for_timeout(500)
    ok('المدير الأعلى: لا نموذج حذف', pg.locator('#delf').count() == 0 and 'المدير الأعلى' in pg.inner_text('#app'))
    pg.goto('http://127.0.0.1:8765/privacy.html'); ok('الخصوصية: قسم حذف الحساب', pg.locator('#delete').count() == 1)
    ok('بدون أخطاء JS ' + str(errs[:2]), not errs)
    b.close()
print(f"\n{sum(res)}/{len(res)} passed")
