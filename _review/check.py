"""Run with python3 _review/check.py from the repository root. Human approval is separate."""
from pathlib import Path
from datetime import date
import json
import re


def read(path):
    return json.loads(Path(path).read_text(encoding='utf8'))


seen = set()
for path in ['catalog.json', '_review/drafts.json']:
    for item in read(path):
        code = item['id']
        assert re.fullmatch('[A-Za-z0-9]+', code) and code not in seen, code
        seen.add(code)
        assert item['sections'] and all(k in 'verse hadith dua names heart story quiz library morning evening'.split() for k in item['sections']), code
        assert all(item[k].strip() for k in ['source', 'title', 'body']), code
        assert item['url'].startswith('https://'), code
        if path == 'catalog.json':
            assert item['status'] == 'approved' and item['reviewedBy'].strip(), code
            date.fromisoformat(item['reviewedOn'])
        else:
            assert item['status'] == 'pending', code
        if 'quiz' in item['sections']:
            assert 0 <= item['answer'] < len(item['choices']) and len(set(item['choices'])) >= 2, code
        if 'heart' in item['sections']:
            assert item['tags'].strip(), code
        for field in ['book', 'video', 'audio']:
            if field in item:
                assert re.fullmatch(r'media/[\w-]+\.\w+', item[field]) and Path(item[field]).is_file(), code
for icon in read('manifest.json')['icons']:
    png = Path(icon['src']).read_bytes()
    assert icon['sizes'] == 'x'.join(str(int.from_bytes(png[i:i+4], 'big')) for i in [16, 20])
print(len(seen), 'records checked for structure only')
