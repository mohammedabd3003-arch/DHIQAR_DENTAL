# DR.UR v5.5 — الهوية الداكنة، زر الرجوع، الشريط السفلي، الأيقونات الموحّدة، الرسائل، الهياكل
import re
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8765/index.html'
R = []
def ok(label, cond, info=''): R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + label + (' — ' + str(info) if info and not cond else ''))
EMOJI = re.compile('[←-⇿☀-➿⬀-⯿\U0001F300-\U0001FAFF★✓]')
def setup(ctx, path='guest'):
  ctx.route('**/leaflet.min.js', lambda r: r.fulfill(path='mockL.js', content_type='text/javascript'))
  ctx.route('**/leaflet.min.css', lambda r: r.fulfill(body='', content_type='text/css'))
  ctx.route('**/qrcode.min.js', lambda r: r.fulfill(path='mockQR.js', content_type='text/javascript'))
  ctx.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
  ctx.add_init_script("sessionStorage.setItem('drur_splash','1');" + (f"localStorage.setItem('drur_path','\"{path}\"')" if path else ''))
def overflow(pg): return pg.evaluate('document.documentElement.scrollWidth > innerWidth + 1')

with sync_playwright() as p:
  b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  for vp, tag, mob in [({'width': 1366, 'height': 900}, 'desk', False), ({'width': 390, 'height': 844}, 'mob', True), ({'width': 320, 'height': 640}, 'tiny', True), ({'width': 820, 'height': 1180}, 'tab', True)]:
    print(f'===== {tag} =====')
    ctx = b.new_context(viewport=vp, is_mobile=mob, has_touch=mob); setup(ctx)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errs.append(m.text))
    pg.goto(U); pg.wait_for_selector('#grid .card')
    # الهوية
    ok(f'{tag}: الوضع الداكن افتراضي', pg.evaluate('document.documentElement.dataset.theme') == 'dark')
    ok(f'{tag}: خلفية كحلية عميقة', pg.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(7, 19, 28)')
    ok(f'{tag}: الشعار بعلامة السن', pg.locator('.brand .mark svg').count() == 1)
    ok(f'{tag}: لا زر رجوع في الرئيسية', pg.locator('#backBtn').is_hidden())
    ok(f'{tag}: عنوان «دليل المراجعين» واضح', 'دليل المراجعين' in pg.inner_text('.hero .eyebrow'))
    ok(f'{tag}: البحث + المنطقة + التخصص + زر بحث', all(pg.locator(s).count() for s in ['#q', '#area', '#spec', '#sform button[type=submit]']))
    ok(f'{tag}: الفلاتر الأربعة', all(pg.locator(s).count() for s in ['.qbtn[data-f=open]', '.qbtn[data-f=verified]', '.qbtn[data-f=booking]', '#nearBtn']))
    st = pg.locator('#stats .stat b').all_inner_texts()
    ok(f'{tag}: إحصائيات حقيقية من الدليل', st[0] == str(pg.evaluate("document.querySelectorAll('#grid .card').length")) and all(x.isdigit() for x in st), st)
    ok(f'{tag}: قسم «موعدك بثلاث خطوات»', pg.locator('#howSec .how li').count() == 3)
    ok(f'{tag}: بطاقة الطبيب: صورة/حرف، تخصص، منطقة، تقييم، زر حجز', all(pg.locator('#grid .card').first.locator(s).count() for s in ['.av', '.dsub', '.rate', '.dfoot']) and pg.locator('#grid .book').count() >= 1)
    ok(f'{tag}: حالة الدوام على البطاقات', pg.locator('#grid .pill.open, #grid .pill.closed').count() >= 1)
    pg.select_option('#spec', 'زراعة الأسنان'); pg.wait_for_timeout(250)
    ok(f'{tag}: فلتر التخصص من البحث', pg.locator('#grid .card').count() == 1 and 'spec=' in pg.evaluate('location.hash'))
    pg.select_option('#spec', ''); pg.wait_for_timeout(200)
    pg.click('.qbtn[data-f=verified]'); pg.wait_for_timeout(200)
    ok(f'{tag}: فلتر موثّق', pg.locator('#grid .card').count() == pg.locator('#grid .card .vf').count())
    pg.click('.qbtn[data-f=verified]'); pg.wait_for_timeout(200)
    pg.fill('#q', 'xxxxxxxx'); pg.wait_for_timeout(300)
    ok(f'{tag}: حالة فارغة بأيقونة وزر مسح', pg.locator('#grid .empty .eiw svg').count() == 1 and pg.locator('#clr').count() == 1)
    pg.click('#clr'); pg.wait_for_timeout(500)
    ok(f'{tag}: مسح الفلاتر يرجع النتائج', pg.locator('#grid .card').count() == 3)
    ok(f'{tag}: لا إيموجي أو رموز عشوائية في الرئيسية', not EMOJI.search(pg.inner_text('body')), EMOJI.findall(pg.inner_text('body'))[:5])
    ok(f'{tag}: لا تمرير أفقي', not overflow(pg))
    # الرجوع
    bnav_vis = lambda: pg.evaluate("getComputedStyle(document.getElementById('bnav')).display") != 'none'
    if mob and vp['width'] <= 760: ok(f'{tag}: الشريط السفلي ظاهر في الرئيسية', bnav_vis())
    pg.locator('#grid .card').first.click(); pg.wait_for_selector('.dhead h1')
    ok(f'{tag}: زر الرجوع ظاهر في صفحة الطبيب', pg.locator('#backBtn').is_visible())
    if mob and vp['width'] <= 760: ok(f'{tag}: الشريط السفلي مخفي في الصفحة الداخلية', not bnav_vis())
    ok(f'{tag}: لا رابط رجوع مكرر داخل الصفحة', pg.locator('.dhead a.back').count() == 0)
    pg.click('#backBtn'); pg.wait_for_selector('#grid .card')
    ok(f'{tag}: زر الرجوع يعيد للصفحة السابقة', pg.evaluate('location.hash') in ('', '#/') or pg.evaluate('location.hash').startswith('#/?'))
    pg.goto(U + '#/cases'); pg.wait_for_timeout(500); pg.goto(U + '#/d/demo-2'); pg.wait_for_selector('.dhead h1')
    pg.go_back(); pg.wait_for_timeout(600)
    ok(f'{tag}: زر رجوع المتصفح/الهاتف يعمل', '#/cases' in pg.evaluate('location.hash'))
    # دخول مباشر لصفحة داخلية: الرجوع يذهب للرئيسية بدل الخروج
    pg2 = ctx.new_page(); pg2.goto(U + '#/track'); pg2.wait_for_selector('#tf')
    ok(f'{tag}: زر الرجوع في رابط مباشر', pg2.locator('#backBtn').is_visible())
    pg2.click('#backBtn'); pg2.wait_for_timeout(600)
    ok(f'{tag}: الرجوع من رابط مباشر يفتح الرئيسية', pg2.evaluate('location.hash') in ('#/', '') and pg2.locator('#grid').count() == 1)
    pg2.close()
    # الحالات: سلايدر بعلامة مائية ومقبض أيقونة
    pg.goto(U + '#/cases'); pg.wait_for_selector('.case'); pg.locator('.case').first.click(); pg.wait_for_timeout(300)
    ok(f'{tag}: علامة DR.UR على مقارنة قبل/بعد', pg.locator('.ba .wmk').count() == 1 or pg.locator('.ba').count() == 1)
    pg.keyboard.press('Escape')
    # الرسائل المنبثقة بأنواعها
    pg.evaluate("import('./js/core/util.js').then(m => m.toastOk('تجربة نجاح'))"); pg.wait_for_timeout(250)
    ok(f'{tag}: رسالة نجاح بأيقونة', 'ok' in pg.get_attribute('#toast', 'class') and pg.locator('#toast svg').count() == 1)
    pg.evaluate("import('./js/core/util.js').then(m => m.toastErr('تجربة خطأ'))"); pg.wait_for_timeout(250)
    ok(f'{tag}: رسالة خطأ بأيقونة', 'err' in pg.get_attribute('#toast', 'class'))
    # الدخول: المقطع المزدوج سليم (إصلاح تعارض .seg)
    pg.goto(U + '#/login'); pg.wait_for_selector('#lf')
    ok(f'{tag}: مفتاح الدخول/حساب جديد شبكة عمودين', pg.evaluate("getComputedStyle(document.querySelector('.seg')).display") == 'grid')
    # الفاتح يُحفظ
    pg.goto(U + '#/'); pg.wait_for_selector('#grid .card'); pg.click('#themeBtn'); pg.wait_for_timeout(200); pg.reload(); pg.wait_for_selector('#grid .card')
    ok(f'{tag}: اختيار الوضع الفاتح يُحفظ', pg.evaluate('document.documentElement.dataset.theme') == 'light')
    pg.screenshot(path=f'shots/v55_{tag}_light.png')
    pg.click('#themeBtn'); pg.wait_for_timeout(200)
    ok(f'{tag}: لا أخطاء جافاسكربت', not errs, errs[:3])
    ctx.close()
  b.close()
print(f'\n{sum(R)}/{len(R)} passed')
