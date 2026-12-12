"""Inject failures at the local server, including real failed SW installs."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,sys
from browser_utils import until
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=sys.argv[1],**kw)
    def log_message(self,*args):pass
    def do_GET(self):
        global remaining
        if self.path==target and remaining:
            remaining-=1
            self.send_error(status)
        else:super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for target,status,remaining in [('/sw.js',403,10),('/assets/amiri.txt',403,10),('/assets/amiri.txt',503,1),('denied',0,0)]:
        t=b.new_page(viewport={'width':375,'height':812})
        if target=='denied':
            t.add_init_script("Object.defineProperty(window,'caches',{get(){throw new DOMException('blocked','SecurityError')}})")
        t.goto('http://127.0.0.1:%s/?review#install'%server.server_port)
        t.click('dialog [data-do=skip]',timeout=5000)
        if status!=503:
            until(t,"$('#offline').textContent.includes('لم يكتمل')")
            message=t.inner_text('#offlineDetails')
            print(message,flush=True)
            if not status:
                assert 'SecurityError' in message
                continue
            assert '403' in message and target[1:] in message
            remaining=0
            t.evaluate("window.dispatchEvent(new Event('online'))")
        until(t,"$('#offline').textContent.includes('تم حفظ')")
        assert t.evaluate("$('#offlineProgress').position===1")
        t.context.close()
    print('Failure reporting, automatic recovery and progress passed')
server.shutdown()
