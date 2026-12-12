"""Compare local data to previously downloaded source files in the supplied directory."""
from pathlib import Path
from hashlib import sha256,sha512
import base64,json,sys,tarfile

source=Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]/'data'
def checked(name,checksum):
    raw=(source/name).read_bytes()
    assert sha256(raw).hexdigest()==checksum
    return json.loads(raw)
h=checked('uthmani','adaebb377c60eba1bab6ef652959c7a0b4ccb4d0ca42145945c14ecdbeb4b761')
names=checked('chapters','5b18adae945fcb6f9fbb865dd7dc596f89a63607a4e6617ca9e37f7f10d3386b')['chapters']
w=checked('warsh','f9d98e5089add2626479936ca48b8904508f208a5350855aa00ee8aa7b2b61aa')
local=json.loads((root/'quran.json').read_bytes())['chapters']
warsh=json.loads((root/'warsh.json').read_bytes())['surahs']
for i in range(114):
    assert names[i]['name']==local[i]['name']
    for rows,copy in [(h[str(i+1)],local[i]['verses']),(w[str(i+1)],warsh[i])]:
        assert len(rows)==len(copy)
        for n,(x,y) in enumerate(zip(rows,copy),1):
            assert x['chapter']==i+1 and x['verse']==n
            if isinstance(y,dict):
                assert x['number_in_hafs']==y['hafs']
                y=y['text']
            assert x['text']==y
package=source/'hisn.tgz'
assert base64.b64encode(sha512(package.read_bytes()).digest()).decode()=='uZb7HoGZ6/8Du3zhQi/b1hKyGeSmglcoob2tcVM+ZK0gc4wjxNEyu4T83oJZycGkHZm0UQPddu8aAKVShHawIg=='
with tarfile.open(package) as archive:
    assert json.load(archive.extractfile('package/package.json'))['license']=='CC-BY-4.0'
    records=json.load(archive.extractfile('package/data.json'))['data'][5:]
    assert [dict(id=x['id'],section=x['section'],text=x['arabic']) for x in records]==json.loads((root/'hisn.json').read_bytes())
print('Exact source matches: Hafs, Warsh, chapter names, Warsh crosswalk, Hisn records. No scholarly or legal sign-off.')
