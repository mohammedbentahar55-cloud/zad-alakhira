"""Run after serving the repository on port 8772. No state is written to the repo."""
from playwright.sync_api import sync_playwright
from browser_utils import until
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844})
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    url=os.environ.get('URL','http://127.0.0.1:8772/?review')
    t.goto(url+'#quran')
    t.click('dialog [data-do=skip]')
    if 'Zadona.html' not in url:
        t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        t.context.set_offline(True)
        t.reload()
    t.click('[data-book=page]')
    for edition in ['hafs','warsh']:
        t.check('[name=edition][value='+edition+']')
        t.fill('#filter','الحمد لله رب')
        t.wait_for_selector('.verseHit')
        for k,n in [('juz',30),('hizb',60),('page',604),('surah',114)]:
            t.click('[data-list='+k+']')
            assert t.locator('#results a').count()==n
        t.click('#results a')
        t.wait_for_selector('.leaf')
        result=t.evaluate("""()=>{
          const before=location.hash,seen=new Map(),nums=[]
          for(let p=1;p<=604;p++){
            const first=pageStart(p)
            ;[arg,part]=all[first-1].split(':')
            history.replaceState(null,'','#'+pageRoute(p))
            const el=document.createElement('section')
            el.innerHTML=pageReader()
            for(const x of el.querySelectorAll('.segment'))seen.set(x.dataset.ref,(seen.get(x.dataset.ref)||'')+x.textContent)
            for(const x of el.querySelectorAll('.medal'))nums.push(x.dataset.do.slice(5))
          }
          history.replaceState(null,'',before)
          render()
          return [seen.size,nums.length,all.every((r,i)=>{const [s,v]=r.split(':');return seen.get(r)===chapters[s-1].verses[v-1]&&nums[i]===r})]
        }""")
        print(edition,result)
        count=6236 if edition=='hafs' else 6214
        assert result==[count,count,True]
        t.click('#fontPanel')
        t.locator('#readerSize').press('ArrowRight')
        t.click('#night')
        t.click('#fontPanel')
        t.click('#focusRead')
        t.wait_for_selector('body.focused')
        print('fullscreen',t.evaluate('!!document.fullscreenElement'))
        t.click('#focusRead')
        t.wait_for_timeout(300)
        t.select_option('#folioJump',index=85)
        until(t,'pageNumber===86')
        t.wait_for_timeout(300)
        assert t.evaluate("get(editionKey('lastPage'))===86")
        t.click('.readingBar a')
        t.click('article .primary')
        t.wait_for_selector('.leaf')
        assert t.evaluate("pageNumber===86")
        t.click('.readingBar a')
        t.wait_for_selector('#filter')
    assert not errors,errors
