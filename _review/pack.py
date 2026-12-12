"""Build an offline file-only demo. Run at repository root after checking sources."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re,base64,json,hashlib
def read(name):
    return Path(name).read_text(encoding='utf-8')
def uri(name,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(Path(name).read_bytes()).decode()
html=read('index.html')
html=re.sub(r'<link\s[^>]+>', '', html)
html=html[:html.index('<script src=')]
css=re.sub(r'url\((assets/[^)]+)\)',lambda m:'url('+uri(m[1].split('#')[0],'font/woff2' if m[1].endswith('woff2') else 'image/svg+xml')+('#'+m[1].split('#')[1] if '#' in m[1] else '')+')',read('zad.css'))
html=html.replace('<header>', '<style>'+css+'</style>'+read('assets/icons.svg').replace('<svg ','<svg style="display:none" ',1)+'<header>')
scripts=[read(s).replace('location.protocol === "file:"',"true") for s in ['assets/adhan.js','time.js','hijri.js','welcome.js','reader.js','khatmah.js']]
js=read('zad.js')
begin=js.index('const review =')
end=js.index('    hafs = datasets')
data=[json.loads(read('data/'+s+'.json')) for s in ('quran','hisn','index','warsh','divisions')]
js=js[:begin]+'''const review=true;
async function start(){
 if(location.protocol!=='file:'&&!['localhost','127.0.0.1'].includes(location.hostname))throw Error("Open the downloaded file locally");
 theme();
 {
 const datasets='''+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'+js[end:]
scripts.append(js[:js.index('if ("serviceWorker" in navigator)')])
html+=''.join('<script>'+s+'\n</script>' for s in scripts)+'</html>'
html=html.replace('assets/icons.svg#','#').replace('assets/logo.webp',uri('assets/logo.webp','image/webp'))
hashes=" ".join("'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'" for s in re.findall(r'<script>(.*?)</script>',html,re.S))
html=html.replace("script-src 'self';","script-src "+hashes+";")
with ZipFile('_review/Zadona-preview.zip','w',compression=ZIP_DEFLATED) as z:
    z.writestr('Zadona.html',html)
    for name in ['SOURCES.md','PRAYERS.md','README.md',*Path('assets').glob('*.txt')]:
        z.write(name)
