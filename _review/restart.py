"""Exercise a real HTTPS cold start on loopback with the server stopped."""
import base64,hashlib,json,ssl,subprocess,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_utils import until

root=Path(sys.argv[1]).resolve()
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args): pass

with TemporaryDirectory() as tmp,sync_playwright() as pw:
    key,cert=[str(Path(tmp)/x) for x in ('key','cert')]
    subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',key,'-out',cert],check=True,stderr=subprocess.DEVNULL)
    public=subprocess.check_output(['openssl','pkey','-in',key,'-pubout','-outform','DER'])
    pin=base64.b64encode(hashlib.sha256(public).digest()).decode()
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain(cert,key)
    server.socket=tls.wrap_socket(server.socket,server_side=True)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url='https://127.0.0.1:%s/'%server.server_port
    if '--review' in sys.argv: url+='?review'
    def launch(offline):
        c=pw.chromium.launch_persistent_context(str(Path(tmp)/'profile'),executable_path='/usr/bin/chromium',
            args=['--no-sandbox','--ignore-certificate-errors-spki-list='+pin],offline=offline)
        t=c.new_page()
        t.set_default_timeout(9000)
        t.on('pageerror',lambda e:print(str(e)[:150]))
        response=t.goto(url+'#install')
        assert response.from_service_worker==offline
        if not offline:t.click('dialog [data-do=skip]')
        until(t,"$('#offline')?.textContent.includes('تم حفظ')")
        assert t.evaluate('isSecureContext && !!navigator.serviceWorker.controller')
        return c,t
    def go(r):
        t.evaluate('r=>location.hash=r',r)
        until(t,'r=>route===r',arg=r.split('/')[0])
    c,t=launch(False)
    assert t.evaluate("""async()=>{const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('zad:')));
        await cache.put('data/hisn.json',new Response('<html>Login</html>'));
        return cache.delete('data/warsh.json')}""")
    t.evaluate('cacheStatus()')
    until(t,"$('#offline').textContent.includes('لم يكتمل')")
    t.click('[data-do=checkOffline]')
    until(t,"$('#offline').textContent.includes('تم حفظ')")
    for ed in ['hafs','warsh']:
        go('quran')
        t.check('[name=edition][value='+ed+']')
        go('plan')
        t.click('#planner .primary')
        go('read/1/3')
        t.click('#a3 button')
    before=t.evaluate('JSON.stringify(localStorage)')
    c.close()
    server.shutdown()
    server.server_close()
    c,t=launch(True)
    after=t.evaluate('JSON.stringify(localStorage)')
    assert json.loads(before)==json.loads(after)
    for ed,n in [('warsh',6214),('hafs',6236)]:
        go('quran')
        t.check('[name=edition][value='+ed+']')
        assert t.evaluate("position()==='1:3'&&get(editionKey('marks'))[0]==='1:3'&&get(editionKey('plan')).days===30")
        assert t.evaluate('all.length')==n
        go('read/114/6')
        t.wait_for_selector('#a6')
    for r in ('morning','evening'):
        go(r)
        t.wait_for_selector('.dhikr')
    assert t.evaluate('hisn.length')==293
    c.close()
    print('HTTPS verified, damaged and missing files repaired, server stopped, offline browser restart passed')
