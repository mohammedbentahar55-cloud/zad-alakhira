"""Run local release checks on a repository subpath with no external services."""
import math
import os
from playwright.sync_api import sync_playwright
from browser_utils import until
url=os.environ.get('RC_URL','http://127.0.0.1:8080/work/rc11/')
def bearing(lat,lon):
    p,k,dl=map(math.radians,(lat,21.4225241,39.8261818-lon))
    return math.degrees(math.atan2(math.sin(dl),math.cos(p)*math.tan(k)-math.sin(p)*math.cos(dl)))%360

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for device in ('iPhone 13','Pixel 5','Desktop Chrome'):
        ctx=b.new_context(**pw.devices[device],permissions=['notifications'])
        t=ctx.new_page()
        t.set_default_timeout(6000)
        failures=[]
        t.on('pageerror',lambda e:failures.append(str(e)))
        t.on('response',lambda r: failures.append(r.url) if r.url.startswith(url) and r.status>=400 else None)
        t.add_init_script("""window.violations=[];document.addEventListener('securitypolicyviolation',e=>violations.push(e.violatedDirective))""")
        t.goto(url+'?review')
        t.click('dialog [data-do=skip]')
        t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        until(t,"!!navigator.serviceWorker.controller")
        ctx.set_offline(True)
        t.reload()
        until(t,"!!document.querySelector('.readHub')")
        def go(path):
            t.evaluate("s=>location.hash=s",path)
            until(t,'s=>route===s',arg=path.split('/')[0])
        for name,point in t.evaluate('Object.entries(cities)')+[['Sydney',[-33.86,151.2]],['New York',[40.71,-74]],['Tokyo',[35.67,139.69]]]:
            actual=t.evaluate('p=>adhan.Qibla(new adhan.Coordinates(...p))',point)
            assert abs((actual-bearing(*point)+180)%360-180)<0.001,(name,actual)
        go('qibla')
        t.evaluate("heading({webkitCompassHeading:90,webkitCompassAccuracy:5})")
        assert '90°' in t.inner_text('#status')
        t.evaluate("heading({webkitCompassHeading:-1,webkitCompassAccuracy:-1})")
        assert '90°' in t.inner_text('#status')
        t.evaluate("window.DeviceOrientationEvent={requestPermission:()=>new Promise(r=>window.grant=r)};void compass()")
        go('home')
        t.evaluate("grant('granted')")
        go('qibla')
        t.evaluate("window.dispatchEvent(Object.assign(new Event('deviceorientation'),{absolute:true,alpha:57}))")
        assert 'ثابت' in t.inner_text('#status')
        go('alerts')
        t.evaluate("save('alerts',{prayer:'on'});remind(times()[1].t)")
        assert not t.evaluate("get('fired')")
        t.evaluate("remind(times()[2].t);remind(times()[2].t)")
        until(t,"async()=> (await (await navigator.serviceWorker.ready).getNotifications()).length===1")
        assert t.evaluate("async()=>{const [n]=await (await navigator.serviceWorker.ready).getNotifications();n.close();return n.title.includes('الظهر')}")
        t.click('[data-do=mute]')
        go('read/2/15')
        until(t,"position()==='2:15'")
        t.evaluate("location.hash='read/2/99999'")
        until(t,"route==='quran'")
        assert t.evaluate("position()==='2:15'")
        go('prayer/2026-02-31')
        assert t.input_value('#when')==t.evaluate('date()')
        go('install')
        until(t,"$('#offline').textContent.includes('تم حفظ')")
        for r in t.evaluate('Object.keys(pages)'):
            go('read/1/1' if r=='read' else r)
            assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(device,r)
            assert t.evaluate("""Array.from(main.querySelectorAll('a[href^="#"]')).every(a=>Object.hasOwn(pages,a.hash.slice(1).split('/')[0]))""")
            assert not t.evaluate("violations.length"),(device,r,t.evaluate('violations'))
        assert not failures,failures
        print(device,'offline routes, compass, bearings, notification, cache, CSP passed',flush=True)
        ctx.close()
