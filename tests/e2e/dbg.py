from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8765/index.html'
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ctx=b.new_context(viewport={'width':1200,'height':900})
  ctx.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css')); ctx.route('**/leaflet.min.js',lambda r:r.fulfill(path='mockL.js',content_type='text/javascript'))
  pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(U+'#/login?m=up');pg.wait_for_selector('#lf');pg.fill('input[name=e]','s@t.iq');pg.click('#lb');pg.wait_for_timeout(600)
  pg.fill('#pf input[name=name]','د. سامي');pg.click('#ps');pg.wait_for_timeout(1500)
  pg.goto(U+'#/dash/stats');pg.wait_for_timeout(1200)
  print(pg.locator('.tile').count(), pg.inner_text('#dc')[:400], errs)
  pg.screenshot(path='shots/dbg_stats.png')
