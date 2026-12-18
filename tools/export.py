"""python3 tools/export.py /path/to/Dossier — export public previews only."""
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit
from collections import Counter

root = Path(sys.argv[1])
rows = json.loads((root / 'DossierWidget/widget_cases.json').read_text())
reviews = json.loads((root / 'Dossier/case_certification.json').read_text())['cases']
categories = dict(giudiziari='Casi giudiziari', omicidi='Omicidi', terrorismo='Terrorismo',
                  serialKiller='Serial killer', criminalitaOrganizzata='Criminalità organizzata',
                  misteri='Misteri', rapimenti='Rapimenti', scomparse='Persone scomparse',
                  truffe='Truffe celebri', coldCase='Cold case')
featured = ['INT-JFK-1963', 'INT-COOPER-1971', 'INT-MONALISA-1911', 'INT-LINCOLN-1865',
            'INT-GARDNER-1990', 'INT-CHRISTIE-1926', 'US-ALCATRAZ-1962', 'INT-DYATLOV-1959']
cases = []
for r in sorted(rows, key=lambda x: featured.index(x['id']) if x['id'] in featured else 10+x['x']):
    rev = reviews[r['id']]
    urls = [s['u'] for s in rev.get('web', [])] + [rev.get('wiki', {}).get('url')]
    sources = list(dict.fromkeys(u for u in urls if u and urlsplit(u).scheme == 'https' and urlsplit(u).hostname))
    if not sources:
        raise ValueError(r['id'])
    cases.append(dict(id=r['id'], title=r['t'], titleEN=r['te'], city=r['c'], country=r['co'],
                      year=r['y'], category=categories[r['cat']], summary=r['s'], summaryEN=r['se'],
                      status={'coldCase':'cold','inCorso':'incorso'}.get(r['st'],r['st']),
                      reviewed=rev['at'], sources=sources))
assert len(cases) == len({c['id'] for c in cases})
print(len(cases), len({c['country'] for c in cases}), Counter(c['status'] for c in cases))
Path(__file__).resolve().parents[1].joinpath('cases-data.js').write_text(
    'window.DOSSIER_CASES = [\n' + ',\n'.join(json.dumps(c, ensure_ascii=False) for c in cases) + '\n];\n')
