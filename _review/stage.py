"""Create a clean local Pages tree. Never uploads or edits the repository."""
from pathlib import Path
import argparse, subprocess, sys, shutil, json, hashlib

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('output', type=Path, help='New directory outside the repository')
parser.add_argument('--release', action='store_true', help='Require current human review before staging')
args = parser.parse_args()
target = args.output.resolve()
if root in target.parents or root == target or target.exists():
    sys.exit('Choose a new directory outside the repository')
checked=subprocess.run([sys.executable, str(root/'_review/check.py')]+(['--release'] if args.release else []))
if checked.returncode: sys.exit(checked.returncode)
files = ['index.html','manifest.json','sw.js','review.json','PRAYERS.md','SOURCES.md',
         'zad.css','time.js','welcome.js','hijri.js','reader.js','khatmah.js','zad.js']
files += ['assets/'+x for x in ('192.png','512.png','logo.webp','dawn.svg','icons.svg',
          'adhan.js','adhan.txt','amiri.txt','tajawal.txt','quran-meta.txt','lucide.txt',
          'cc-by-sa.txt','amiri-arabic-400-normal.woff2','tajawal-arabic-400-normal.woff2',
          'tajawal-arabic-700-normal.woff2')]
files += ['data/'+x+'.json' for x in ('quran','warsh','index','divisions','hisn')]
if not args.release and json.loads((root/'review.json').read_text()).get('reviewer'):
    sys.exit('An approval exists. Use --release to validate it.')
target.mkdir(parents=True)
for name in files:
    dest = target/name
    dest.parent.mkdir(exist_ok=True)
    shutil.copyfile(root/name,dest)
digest=hashlib.sha256()
for name in sorted(files):
    digest.update(name.encode()+b'\0'+hashlib.sha256((target/name).read_bytes()).digest())
print('Release' if args.release else 'PRIVATE CANDIDATE ONLY',len(files),'files',digest.hexdigest())
