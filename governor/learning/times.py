"""Derive execution dates independently from the frozen, public Phase 9 frame."""
import csv,json,sys
from pathlib import Path
events=[]
for a in csv.DictReader(Path('predict/frame.csv').open()):
    if a['group']!='3' or a['failed']!='0':continue
    events.append([int(a[k]) if k not in ('old','next') else a[k] for k in ['id','filed','decision','event','old','next','bp']])
assert len({v[0] for v in events})==len(events)
data='[\n'+',\n'.join(' '+json.dumps(x,separators=(',',':')) for x in events)+'\n]\n'
file=Path('learning/times.json')
if '--write' in sys.argv:file.write_text(data)
assert file.read_text()==data
