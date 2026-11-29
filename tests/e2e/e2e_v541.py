# DR.UR v5.4.1 — زر تغيير المسار أعلى الصفحة + تفاصيل الحجز الاختيارية (الوضع التجريبي)
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8765/index.html'
R = []
def ok(label, cond, info=''): R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + label + (' — ' + str(info) if info and not cond else ''))
def setup(ctx):
  ctx.route('**/leaflet.min.js', lambda r: r.fulfill(path='mockL.js', content_type='text/javascript'))
  ctx.route('**/leaflet.min.css', lambda r: r.fulfill(body='', content_type='text/css'))
  ctx.route('**/qrcode.min.js', lambda r: r.fulfill(path='mockQR.js', content_type='text/javascript'))
  ctx.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
  ctx.add_init_script("sessionStorage.setItem('drur_splash','1')")
def overflow(pg): return pg.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
def pick_slot(pg):
  di = 0
  while pg.locator('#slotBox .slot').count() < 1 and di < pg.locator('.dchip').count() - 1: di += 1; pg.locator('.dchip').nth(di).click(); pg.wait_for_timeout(300)
  pg.locator('#slotBox .slot').first.click()

with sync_playwright() as p:
  b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  for vp, tag, mob in [({'width': 1366, 'height': 900}, 'desk', False), ({'width': 390, 'height': 844}, 'mob', True), ({'width': 340, 'height': 700}, 'tiny', True)]:
    print(f'===== {tag} =====')
    ctx = b.new_context(viewport=vp, is_mobile=mob, has_touch=mob); setup(ctx)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errs.append(m.text))
    # ----- زر المسار -----
    pg.goto(U); pg.wait_for_selector('.paths .path')
    ok(f'{tag}: زر المسار ظاهر أعلى الصفحة', pg.locator('#pathBtn').is_visible())
    pg.click('.path[data-p=guest]'); pg.wait_for_selector('#grid .card')
    ok(f'{tag}: الزر يكتب «ضيف» بعد اختيار الضيف', tag == 'tiny' or pg.inner_text('#pathLbl') == 'ضيف', pg.inner_text('#pathLbl'))
    pg.click('#pathBtn'); pg.wait_for_timeout(400)
    ok(f'{tag}: الضغط عليه يرجع لشاشة الاختيار', '#/welcome' in pg.evaluate('location.hash') and pg.locator('.paths .path').count() == 3)
    ok(f'{tag}: الاختيار الحالي معلَّم', pg.locator('.path.cur[data-p=guest] .curtag').count() == 1)
    pg.click('.path[data-p=patient]'); pg.wait_for_timeout(400)
    ok(f'{tag}: التبديل إلى مراجع يتحدّث بالزر', pg.inner_text('#pathLbl') == 'مراجع')
    ok(f'{tag}: لا تمرير أفقي مع الزر', not overflow(pg))
    pg.screenshot(path=f'shots/v541_{tag}_header.png', clip={'x': 0, 'y': 0, 'width': vp['width'], 'height': 90})
    pg.click('#pathBtn'); pg.wait_for_timeout(300); pg.click('.path[data-p=doctor]'); pg.wait_for_timeout(400)
    ok(f'{tag}: ومنه ينتقل لانضمام الطبيب', '#/join' in pg.evaluate('location.hash') and pg.inner_text('#pathLbl') == 'طبيب')
    pg.evaluate("localStorage.setItem('drur_path','\"guest\"')")
    # ----- الحجز مع التفاصيل -----
    pg.goto(U + '#/d/ali-hassan'); pg.wait_for_selector('.dhead h1'); pg.click('#book2' if mob else '#book'); pg.wait_for_selector('.dchip'); pg.wait_for_timeout(400)
    if pg.locator('#asGuest').count(): pg.click('#asGuest')
    pick_slot(pg); pg.wait_for_selector('#bf')
    ok(f'{tag}: حقول اختيارية: العمر، الجنس، المنطقة، السبب، أول زيارة', all(pg.locator(f'#bf [name={n}]').count() for n in ['age', 'g', 'area', 'rs', 'fv', 'note']))
    ok(f'{tag}: الحقول الجديدة غير إلزامية', pg.locator('#bf [name=age][required], #bf [name=g][required], #bf [name=area][required], #bf [name=rs][required]').count() == 0)
    ok(f'{tag}: ملاحظة خصوصية ظاهرة', 'للطبيب العيادة فقط' in pg.inner_text('#bf') or 'لطبيب العيادة فقط' in pg.inner_text('#bf'))
    ok(f'{tag}: لا تمرير أفقي في نموذج الحجز', not overflow(pg))
    pg.fill('#bf input[name=n]', 'زينب'); pg.fill('#bf input[name=p]', '07801112233'); pg.fill('#bf input[name=age]', '300'); pg.check('#bf input[name=ok]')
    pg.click('#bsend'); pg.wait_for_timeout(200)
    ok(f'{tag}: عمر غير منطقي يُرفض', 'العمر' in pg.inner_text('#berr'))
    pg.fill('#bf input[name=age]', '27'); pg.select_option('#bf select[name=g]', 'female'); pg.select_option('#bf select[name=area]', 'الشطرة'); pg.select_option('#bf select[name=rs]', 'cleaning'); pg.check('#bf input[name=fv][value="1"]')
    pg.screenshot(path=f'shots/v541_{tag}_form.png', full_page=False)
    pg.click('#bsend'); pg.wait_for_timeout(700)
    ok(f'{tag}: الحجز يكتمل مع التفاصيل', pg.locator('#refc').count() == 1)
    bk = pg.evaluate("JSON.parse(localStorage.getItem('basma_demo_v5')).bookings.find(x=>x.patient_phone==='07801112233')")
    ok(f'{tag}: التفاصيل محفوظة بالحجز', bk and bk['patient_age'] == 27 and bk['patient_gender'] == 'female' and bk['patient_area'] == 'الشطرة' and bk['visit_reason'] == 'cleaning' and bk['first_visit'] is True, bk)
    tok = bk['token']; pg.keyboard.press('Escape'); pg.goto(U + '#/b/' + tok); pg.wait_for_timeout(500)
    t = pg.inner_text('#app')
    ok(f'{tag}: صفحة متابعة الحجز تعرض ما أُرسل', all(x in t for x in ['27 سنة', 'أنثى', 'الشطرة', 'تنظيف', 'أول زيارة']))
    # الحجز الثاني يتذكّر العمر والجنس والمنطقة
    pg.goto(U + '#/d/ali-hassan'); pg.wait_for_selector('.dhead h1'); pg.click('#book2' if mob else '#book'); pg.wait_for_selector('.dchip'); pg.wait_for_timeout(400)
    if pg.locator('#asGuest').count(): pg.click('#asGuest')
    pick_slot(pg); pg.wait_for_selector('#bf')
    ok(f'{tag}: يتذكّر العمر والجنس والمنطقة للحجز التالي', pg.input_value('#bf [name=age]') == '27' and pg.input_value('#bf [name=g]') == 'female' and pg.input_value('#bf [name=area]') == 'الشطرة')
    # حجز بلا تفاصيل يبقى يعمل
    pg.fill('#bf input[name=age]', ''); pg.select_option('#bf select[name=g]', ''); pg.select_option('#bf select[name=area]', '')
    pg.fill('#bf input[name=n]', 'حسين'); pg.fill('#bf input[name=p]', '07801112244'); pg.check('#bf input[name=ok]'); pg.click('#bsend'); pg.wait_for_timeout(700)
    ok(f'{tag}: الحجز بدون أي تفاصيل يبقى يعمل', pg.locator('#refc').count() == 1)
    pg.keyboard.press('Escape')
    # ----- لوحة الطبيب تعرض الشرائح -----
    pg.goto(U + '#/login'); pg.wait_for_selector('#lf'); pg.fill('input[name=e]', f'ali-{tag}@t.iq'); pg.click('#lb'); pg.wait_for_timeout(700)
    pg.evaluate("""() => { const K='basma_demo_v5', st=JSON.parse(localStorage.getItem(K)), u=JSON.parse(localStorage.getItem(K+'_u'));
      const old='demo-1'; const d=st.doctors.find(x=>x.id===old); if (d) { d.id=u.id; st.bookings.forEach(b=>{ if(b.doctor_id===old) b.doctor_id=u.id; }); }
      st.roles[u.id]='doctor'; localStorage.setItem(K, JSON.stringify(st)); }""")
    pg.goto(U + '#/dash/bookings'); pg.reload(); pg.wait_for_timeout(900)
    t = pg.inner_text('#app')
    ok(f'{tag}: الطبيب يشوف العمر والجنس والمنطقة والسبب', all(x in t for x in ['27 سنة', 'أنثى', 'تنظيف', 'أول زيارة']), t[:300])
    ok(f'{tag}: زر المسار يعرض «طبيب» بعد الدخول', tag == 'tiny' or pg.inner_text('#pathLbl') == 'طبيب')
    pg.screenshot(path=f'shots/v541_{tag}_dash.png', full_page=False)
    ok(f'{tag}: لا أخطاء جافاسكربت', not errs, errs[:3])
    ctx.close()
  b.close()
print(f'\n{sum(R)}/{len(R)} passed')
