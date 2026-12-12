"""Run with the pinned Habous archive directory as the first argument."""
import sys, io, wave
from pathlib import Path
from playwright.sync_api import sync_playwright

fixture=(Path(sys.argv[1])/'tests/fixtures/habous_58_2026-10-03.html').read_text()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(timezone_id='America/Los_Angeles',viewport={'width':390,'height':844},permissions=['geolocation'],geolocation={'latitude':33.2677,'longitude':-7.5811})
    t.set_default_timeout(4000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto('http://127.0.0.1:8772/?review#prayer')
    t.click('dialog [data-do=skip]')
    t.wait_for_selector('#now')
    t.evaluate('document.fonts.ready')
    t.screenshot(path='_review/prayer.png')
    t.click('article a[href="#location"]')
    t.click('[data-do=gps]')
    t.wait_for_function("$('#geo').dataset.near==='برشيد'")
    assert t.input_value('[name=zone]')=='Africa/Casablanca'
    t.select_option('#cities','الدار البيضاء')
    t.click('#geo button')
    t.wait_for_selector('#when')
    t.route('https://www.habous.gov.ma/**',lambda r:r.abort())
    t.click('.prayerSource summary')
    t.check('#habous')
    t.wait_for_function('!checking')
    assert 'تقديرية' in t.inner_text('.prayerSource')
    print(t.evaluate('''html=>{
     const d='2026-10-03',table=readTable(html,cfg.city,d)
     if(!table||readTable(html,'سطات',d)||readTable(html,cfg.city,'2026-12-12'))throw Error('validation')
     save('table58',table);acceptCalendar(table,cfg.city)
     const dates=Object.keys(table).filter(s=>ministryDay(s))
     if(dates.length!==22||table['2026-10-12']||times(d).some(x=>!x.official)||!ministryDay(d).hijri.startsWith('21 '))throw Error('archive')
     cfg.offsets.fajr=5
     if(times(d).some(x=>x.official))throw Error('offset')
     cfg.offsets={}
     return [dates.length,table[d].hijri,hijri(d)]
    }''',fixture))
    t.click('article a[href="#alerts"]')
    t.click('#alerts summary')
    audio=io.BytesIO()
    with wave.open(audio,'wb') as w:
        w.setparams((1,2,8000,8000,'NONE','NONE'))
        w.writeframes(bytes(32000))
    t.set_input_files('#callFile',{'name':'silence.wav','mimeType':'audio/wav','buffer':audio.getvalue()})
    t.wait_for_function("async()=>!!(await recording())")
    t.click('[data-do=playCall]')
    t.click('#silence')
    t.evaluate("save('alerts',{audio:'on'});remind(times()[0].t)")
    t.wait_for_selector('#silence')
    t.click('[data-do=removeCall]')
    t.wait_for_function("async()=>!(await recording())")
    t.context.set_offline(True)
    t.goto('http://127.0.0.1:8772/?review#prayer/2026-10-03')
    t.reload()
    t.wait_for_selector('#now')
    assert 'جدول وزارة' in t.inner_text('.prayerSource')
    t.evaluate("month='2026-10-03';location.hash='calendar'")
    t.wait_for_selector('.monthgrid')
    assert t.inner_text('a[href="#prayer/2026-10-03"] .maDay')=='٢١'
    assert not t.locator('a[href="#prayer/2026-10-12"] .maDay').count()
    t.click('a[href="#prayer/2026-10-03"]')
    t.wait_for_selector('.prayerSource')
    assert '٢١ ربيع الآخر' in t.inner_text('.hijriSlot')
    assert not errors,errors
    print('Offline timetable, audio, location, fallback passed')
