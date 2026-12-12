"""Offline release checks. No changes to review.json are made."""
from pathlib import Path
from datetime import date
from hashlib import sha256
import json
import sys

root = Path(__file__).resolve().parents[1]
files = {k: (root / 'data' / (k + '.json')).read_bytes()
         for k in ('quran', 'hisn', 'index', 'warsh', 'divisions')}
hashes = {k: sha256(b).hexdigest() for k, b in files.items()}
assert hashes['divisions']=='4ad1f375e3c4217eecc56fd8186c1889ac57188276c9cd2ebba1915d5f22991d'
w = json.loads(files['warsh'])['surahs']
assert len(w)==114 and sum(map(len,w))==6214
assert hashes['warsh']=='f587d8d7a239a60e13b9e9241f978d4f1acc4fa657569ab93e80579855eff73a'
q = json.loads(files['quran'])['chapters']
h = json.loads(files['hisn'])
g = json.loads(files['index'])
assert len(q) == 114 and sum(len(x['verses']) for x in q) == 6236
assert hashes['quran'] == '0bc0d21fb34ce59c471482bbdf13a5715679b54f907df2182c46c5687bc91745'
assert len(h) == len(set(x['id'] for x in h)) == 293
assert all(x['section'] and x['text'] for x in h)
for key in ('morning','evening'):
    assert set(g[key]) <= {x['id'] for x in h if x['section']=='أذكار الصباح والمساء'}
for r in [*g['names'].values(), *sum(g['heart'].values(),[])]:
    s,v = map(int, r.split(':'))
    assert 1 <= s <= 114 and 1 <= v <= len(q[s-1]['verses'])
    assert any(v in x['hafs'] for x in w[s-1])
assert len(g['names'])==71
for icon in json.loads((root/'manifest.json').read_text())['icons']:
    png = (root / icon['src']).read_bytes()
    assert icon['sizes'] == 'x'.join(str(int.from_bytes(png[i:i+4], 'big')) for i in [16, 20])
print(json.dumps(hashes, indent=2))
if '--release' in sys.argv:
    approval = json.loads((root/'review.json').read_text())
    if not approval['reviewer'].strip() or not approval['date'] or hashes != approval['sha256']:
        sys.exit('BLOCKED: human approval missing or stale')
    date.fromisoformat(approval['date'])
