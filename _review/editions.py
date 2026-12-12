"""Test the first run, offline use, reading editions and their separate state."""
import os
from playwright.sync_api import sync_playwright
from browser_utils import until

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
    t = b.new_page(viewport={"width":390,"height":844})
    errors = []
    t.on("pageerror",lambda e:errors.append(str(e)))
    t.set_default_timeout(5000)
    t.goto(os.environ.get("URL","http://127.0.0.1:8772/?review"))
    t.wait_for_selector("dialog")
    t.evaluate("document.fonts.ready")
    if os.environ.get("CAPTURE"):
        t.screenshot(path="_review/welcome.png")
    t.check("dialog [value=warsh]")
    t.click("dialog .primary")
    t.select_option("#firstCity","مراكش")
    t.click("dialog .primary")
    assert t.evaluate("cfg.city==='مراكش'&&edition==='warsh'&&all.length===6214")
    assert t.evaluate("Array.from({length:365},(_,i)=>i+1).every(n=>Array.from({length:n},(_,i)=>portion(i,n)[2]).reduce((a,b)=>a+b)===divisions[edition][planUnit(n)].length)")
    def go(r):
        t.evaluate("r=>{location.hash=r}",r)
        until(t,"r=>route===r",arg=r.split('/')[0])
    go("install")
    if t.url.startswith("http") and "Zadona.html" not in t.url:
        until(t,"document.querySelector('#offline').textContent.includes('تم حفظ')")
    if "Zadona.html" not in t.url: t.context.set_offline(True)
    t.reload()
    t.context.set_offline(True)
    t.wait_for_selector("#offline")
    assert not t.locator("dialog").count()
    go("names")
    assert t.locator("details").count()==71
    assert t.evaluate("Array.from(document.querySelectorAll('details')).every(x=>x.querySelector('blockquote'))")
    go("plan")
    t.click("#planner .primary")
    go("read/1/3")
    t.click("#a3 button")
    assert t.evaluate("position()==='1:3'&&$('#a3').textContent.includes('مَلِكِ')")
    if os.environ.get("CAPTURE"):
        t.evaluate("scrollTo(0,0)")
        t.screenshot(path="_review/warsh.png")
    go("quran")
    t.check("[value=hafs]")
    assert t.evaluate("all.length===6236&&position()==='1:1'&&!get('plan')&&!get('marks')")
    t.check("[value=warsh]")
    assert t.evaluate("get('warsh:marks')[0]==='1:3'&&get('warsh:plan').days===30&&position()==='1:3'")
    go("read/9/1")
    assert not t.locator(".basmala").count()
    go("read/114/6")
    assert t.locator("#a6").count()==1
    assert not errors,errors
    print("Edition and offline checks passed")
