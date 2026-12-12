from playwright.sync_api import sync_playwright
from browser_utils import until
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 ctx=b.new_context(geolocation=dict(latitude=33.57,longitude=-7.59),permissions=['geolocation'])
 t=ctx.new_page();t.set_default_timeout(4000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 url='http://127.0.0.1:8772/'
 t.goto(url+'?review')
 t.wait_for_selector('#left')
 t.click('dialog [data-do=skip]') if t.locator('dialog').count() else None
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 def go(s):
  t.evaluate('s=>{history.replaceState(null,"","#"+s);render()}',s)
 def check(test):
  assert t.evaluate(test),test
 check('chapters.length===114&&all.length===6236&&hisn.length===293')
 check('Array.from({length:365},(_,i)=>i+1).every(n=>Array.from({length:n},(_,i)=>portion(i,n)[2]).reduce((a,b)=>a+b)===divisions[edition][planUnit(n)].length)')
 go('plan');t.click('[data-period=custom]');t.fill('[name=days]','45');t.click('#planner .primary');t.click('[data-do^=finish]');check('get("plan").done[0]===0')
 t.select_option('#portion','44');until(t,"arg==='44'");check("document.body.textContent.includes('الناس')")
 go('quran');t.fill('#filter','البقرة');assert t.locator('#results a:visible').first.inner_text().strip()=='البقرة'
 t.locator('#results a:visible').click();t.wait_for_selector('#a286')
 t.select_option('#jump','255');t.wait_for_timeout(500)
 check("position()==='2:255'")
 t.click('#a255 button');go('saved');t.click('.item');t.wait_for_timeout(300);check("position()==='2:255'")
 go('location');t.click('[data-do=gps]');until(t,"document.querySelector('#geo').dataset.gps==='yes'")
 t.select_option('#cities','مراكش');t.select_option('[name=method]','Karachi');t.fill('[name=fajr]','5');t.click('#geo button');t.wait_for_selector('#when')
 check("cfg.city==='مراكش'&&cfg.zone===morocco&&cfg.method==='Karachi'&&cfg.offsets.fajr===5")
 check("(()=>{const before=times()[0].t;cfg.offsets.fajr=0;return before-times()[0].t===300000})()")
 check("adhan.Qibla(coords())>88&&adhan.Qibla(coords())<96")
 check("Object.keys(methods).every(k=>{cfg.method=k;return times('2026-03-15').every(x=>isFinite(x.t))})")
 go('qibla');t.click('[data-do=compass]');t.evaluate('heading({alpha:30,absolute:true})');check("$('#status').innerText.includes('330')")
 go('calendar');last=t.inner_text('h2');t.locator('[data-do^=month]').last.click();assert last!=t.inner_text('h2');t.click('.monthgrid a');t.wait_for_selector('#when')
 for r in ['morning','evening']:
  go(r);t.locator('.dhikr button').first.click();assert '١' in t.locator('.dhikr button').first.inner_text()
 go('counter');t.click('#count');check("get('count'+date())===1")
 go('daily');t.locator('input[type=checkbox]').first.check()
 go('alerts');t.check('[name=prayer]');t.fill('[name=morning]','08:00');t.click('form .primary');check("get('alerts').morning==='08:00'")
 t.evaluate("remind(times()[2].t)");check("get('fired')===date()+clock(times()[2].t)")
 ctx.set_offline(True);t.reload();t.wait_for_selector('#alerts')
 go('daily');assert t.locator('input[type=checkbox]').first.is_checked()
 go('read/114/6');t.wait_for_selector('#a6');check("get('marks').includes('2:255')")
 go('hisn');t.fill('#filter','النوم');assert t.locator('details:visible').count()>0
 go('names');assert t.locator('details').count()>40
 go('heart');assert t.locator('details').count()==7
 go('settings');t.click('[data-do=dark]');check("get('dark')");t.click('[data-do=dark]')
 t.goto(url);t.wait_for_selector('#left');check('chapters.length===0')
 ctx.set_offline(False);t.goto(url+'?review');t.wait_for_selector('#left')
 t.click('dialog [data-do=skip]') if t.locator('dialog').count() else None
 t.evaluate(open(os.environ['AXE_PATH']).read())
 for r in t.evaluate("Object.keys(pages)"):
  go(r if r!='read' else 'read/1/1')
  v=t.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
  assert not v,(r,v)
  for w in [320,390,768,900,1360]:
   t.set_viewport_size(dict(width=w,height=844))
   for size in [18,26]:
    assert not t.evaluate("n=>{document.documentElement.style.fontSize=n+'px';return document.body.scrollWidth>innerWidth+1}",size),(r,w,size)
 print('errors',errors)
 assert not errors
 print('done')
