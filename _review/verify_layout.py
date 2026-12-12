"""Compare divisions with the Tanzil and King Fahd Complex snapshots listed in SOURCES.md."""
from pathlib import Path
import sys,json
root=Path(__file__).resolve().parents[1]/"data"
def load(p):
    return json.loads(p.read_bytes())
src=Path(sys.argv[1])
qm=src/'qm/examples/data-check/data'
indexes=load(src/'chapters')['indexes']
data=load(root/'divisions.json')
for k,name in [('hafs','hafsData_v2-0.json'),('warsh','warshData_v2-1.json')]:
    d=data[k]
    rows=load(qm/name)
    text=load(root/'quran.json')['chapters'] if k=='hafs' else load(root/'warsh.json')['surahs']
    refs=[(s,v) for s,c in enumerate(text,1) for v in range(1,1+len(c['verses'] if k=='hafs' else c))]
    assert refs==[(x['sura_no'],x['aya_no']) for x in rows]
    if k=='hafs':
        for item in ['page','juz','hizb']:
            assert [refs[i-1] for i in d[item]]==[(x['sura'],x['aya']) for x in indexes[item+'s'][::4 if item=='hizb' else 1]]
        print('Hafs page differences from alternative KFGQPC v2.0:',sum(p!=r['page'] for p,r in zip([i for i,(a,b) in enumerate(zip(d['page'],d['page'][1:]+[6237]),1) for _ in range(a,b)],rows)))
    else:
        bounds=load(qm/'warsh-boundaries.json')
        assert d['hizb']==bounds['HizbQuarterList'][1:-1:4]
        assert d['juz']==bounds['JuzList'][1:-1]
        for i,x in enumerate(rows,1):
            p,*end=map(int,x['page'].split('-'))
            assert d['page'][p-1]<=i<(d['page']+[6215])[p]
            assert d['juz'][x['jozz']-1]<=i<(d['juz']+[6215])[x['jozz']]
            if end:
                s,v=refs[i-1]
                record=text[s-1][v-1]
                assert indexes['pages'][p]['aya']==record['hafs'][1]
                assert indexes['pages'][p]['sura']==s
                assert record['text'][d['split'][str(p+1)]:]==x['aya_text'].split('  ')[1].split('\xa0')[0]
    print(k,len(refs),'verse numbers, 604 page starts, 30 juz and 60 hizb starts verified')
