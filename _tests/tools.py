from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w in (360,1200):
  t=b.new_page(viewport={'width':w,'height':840})
  t.set_default_timeout(6000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  t.on('console',lambda m:print(m.text[:140]) if m.type=='error' else None)
  t.goto('http://127.0.0.1:8899/zad-alakhira/#install')
  t.click('[data-do=advance]');t.select_option('#firstCity',label='برشيد');t.click('[data-do=advance]')
  t.get_by_text('تم حفظ ملفات',exact=False).wait_for(timeout=15000)
  t.context.set_offline(True);t.reload()
  for name in t.evaluate('Object.keys(pages)'):
   t.evaluate('n=>location.hash=n',name)
   t.wait_for_selector('main[data-route="'+name+'"]')
   assert t.evaluate("""Array.from(document.querySelectorAll('a[href^="#"]')).every(a=>Object.hasOwn(pages,a.hash.slice(1).split('/')[0]))"""),name
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
   assert 'undefined' not in t.inner_text('main')
   if name=='counter':t.click('#count')
   if name=='daily':t.locator('.item input').first.check()
   if name=='qiyam':t.check('#nightCheck')
   if name=='alerts':
    t.click('#alerts details summary');t.click('[data-do=playCall]');t.wait_for_timeout(500);assert t.evaluate('player?.currentTime>0');t.click('#silence')
  assert not errors,errors
  print(w,'offline PASS')
