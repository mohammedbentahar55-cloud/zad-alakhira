"""Exercise the review build on port 8772, including stale GPS callbacks."""
from playwright.sync_api import sync_playwright
from browser_utils import until
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844})
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.add_init_script("navigator.geolocation.getCurrentPosition=(ok,fail)=>{window.acceptGPS=ok;window.refuseGPS=fail}")
    t.goto('http://127.0.0.1:8772/?review')
    t.click('dialog .primary')
    t.click('dialog [data-do=firstGPS]')
    t.evaluate('refuseGPS({code:1})')
    assert 'إذن' in t.inner_text('#geoNote')
    t.click('[data-do=gps]')
    t.select_option('#cities','سطات')
    t.evaluate("acceptGPS({coords:{latitude:33.2677,longitude:-7.5811}})")
    assert t.input_value('#cities')=='سطات'
    t.click('[data-do=gps]')
    t.evaluate("acceptGPS({coords:{latitude:33.2677,longitude:-7.5811}})")
    t.click('#nearCity')
    assert t.input_value('#cities')=='برشيد'
    t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    t.context.set_offline(True)
    t.check('[name=preferMinistry]')
    t.click('#geo button.primary')
    t.wait_for_selector('.prayerHero')
    assert t.evaluate("get('habous') && cfg.city==='برشيد' && !times().some(x=>x.official)")
    t.click('.brand')
    t.click('.continue a')
    t.wait_for_selector('.ayah')
    t.select_option('#jump','4')
    until(t,"position()==='1:4'")
    t.click('.brand')
    t.click('.planLink')
    t.click('#planner .primary')
    t.click('[data-do="finish:0"]')
    t.click('.brand')
    t.reload()
    t.wait_for_selector('.readHub')
    assert '٣٪' in t.inner_text('.miniRing')
    assert 'متابعة القراءة' in t.inner_text('.continue')
    t.click('.continue a')
    until(t,"route==='read' && part==='4'")
    t.click('.brand')
    t.wait_for_selector('.hero')
    t.evaluate('document.fonts.ready')
    for w in [320,360,390,768,850,851,900,1024,1360]:
        t.set_viewport_size({'width':w,'height':844})
        assert t.evaluate("Math.abs($('.brand img').getBoundingClientRect().x+$('.brand img').offsetWidth/2-innerWidth/2)<1"),w
        assert t.evaluate("Array.from(document.querySelectorAll('header a')).every(a=>{let r=a.getBoundingClientRect();return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})"),w
    t.set_viewport_size({'width':390,'height':844})
    t.evaluate("window.savedEvents=sceneEvents")
    pictures=set()
    for phase,index,offset in [('fajr',0,0),('sunrise',1,0),('day',2,0),('sunset',4,0),('night',5,0)]:
        result=t.evaluate("""([i,offset])=>{
          let now=Date.now()
          sceneEvents=savedEvents.map(e=>({...e,t:new Date(+e.t+now-savedEvents[i].t-offset-1000)}))
          tick()
          return $('.hero').dataset.scene
        }""",[index,offset])
        assert result==phase,result
        t.wait_for_timeout(320)
        data=t.locator('.landscape').screenshot()
        pictures.add(data)
        if os.getenv('CAPTURE'):
            t.screenshot(path='../work/'+phase+'9.png')
    assert len(pictures)==5
    assert not errors,errors
    print('Five scenes, logo centering, offline resume, GPS and fallback passed')
