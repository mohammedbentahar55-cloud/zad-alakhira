"""Run with the pinned archive path and a local server on port 8772."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
html=(Path(sys.argv[1])/'tests/fixtures/habous_58_2026-10-03.html').read_text()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844})
    t.set_default_timeout(6000)
    t.clock.set_fixed_time('2026-10-03T12:00:00Z')
    requests=[]
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    def serve(r):
        requests.append(r.request.url)
        r.fulfill(status=200,content_type='text/html; charset=utf-8',headers={'Access-Control-Allow-Origin':'*'},body=html)
    t.route('https://www.habous.gov.ma/**',serve)
    t.goto('http://127.0.0.1:8772/?review')
    t.click('dialog [data-do=skip]')
    t.wait_for_function('confirmedMonths.length===1')
    assert requests==['https://www.habous.gov.ma/prieres/horaire_hijri_2.php?ville=58']
    assert not t.evaluate("get('habous',false)")
    t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    t.context.set_offline(True)
    t.reload()
    for r in ['home','prayer','calendar']:
        t.evaluate('r=>location.hash=r',r)
        t.wait_for_function('r=>route===r',arg=r)
        assert 'السبت، ٢١ ربيع الآخر ١٤٤٨ هـ' in t.inner_text('.lunarDate')
        assert 'حسب جدول وزارة' in t.inner_text('.lunarDate')
    assert t.locator('.maDay').count()==29
    assert t.evaluate("!lunar('2026-10-12').record")
    assert t.evaluate("""()=>{
        const first=lunar('2026-10-03').index
        for(let i=first-600;i<first+600;i++){
          const start=monthStart(i),end=monthStart(i+1)
          if(![29,30].includes(end-start))return false
          for(let d=start;d<end;d++){
             const x=lunar(isoDay(d))
             if(x.index!==i||x.day!==d-start+1)return false
          }
        }
        return true
    }""")
    for mo,day,title in [(8,1,'بداية رمضان'),(9,1,'عيد الفطر'),(11,10,'عيد الأضحى'),(0,1,'رأس السنة الهجرية')]:
        s=t.evaluate('([m,d])=>isoDay(monthStart(1447*12+m)+d-1)',[mo,day])
        t.evaluate('s=>location.hash="prayer/"+s',s)
        t.wait_for_function('s=>arg===s',arg=s)
        assert title in t.inner_text('.lunarDate')
        assert 'تاريخ هجري تقديري' in t.inner_text('.lunarDate')
        t.evaluate('s=>{month=s;location.hash="calendar"}',s)
        t.wait_for_selector('.monthgrid')
        assert title in t.inner_text('article')
    t.context.set_offline(False)
    t.unroute('https://www.habous.gov.ma/**')
    t.route('https://www.habous.gov.ma/**',lambda r:r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body='<html>unavailable</html>'))
    t.evaluate('syncCalendar(true)')
    assert t.evaluate("lunar('2026-10-03').day===21 && !!lunar('2026-10-03').record")
    assert not errors,errors
    print('Calendar auto-fetch, offline retention, 1200 month boundaries and occasions passed')
