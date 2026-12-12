"""Pin the actual bytes served for this release. Run after editing staged files."""
from pathlib import Path
import hashlib,json,sys
def refresh(root,check=False):
    worker=root/'sw.js'
    text=worker.read_text()
    marker='// End offline manifest'
    _,tail=text.split(marker,1)
    files=['apple-touch-icon.png','index.html','manifest.json','review.json','PRAYERS.md','SOURCES.md',
           'zad.css','time.js','welcome.js','hijri.js','reader.js','khatmah.js','zad.js']
    files+=['assets/'+x for x in ('192.png','512.png','logo.webp','dawn.svg','icons.svg',
          'adhan.js','adhan.txt','amiri.txt','tajawal.txt','quran-meta.txt','lucide.txt',
          'cc-by-sa.txt','amiri-arabic-400-normal.woff2','tajawal-arabic-400-normal.woff2',
          'tajawal-arabic-700-normal.woff2')]
    files+=['data/'+x+'.json' for x in ('quran','warsh','index','divisions','hisn')]
    manifest={f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in files}
    content='const hashes = '+json.dumps(manifest,indent=2)+';\n'+marker+tail
    if check and content!=text:sys.exit('Stale offline manifest. Run python _review/cache_manifest.py')
    if not check:worker.write_text(content)
    return files+['sw.js']
if __name__=='__main__':refresh(Path(__file__).resolve().parents[1])
