import json,csv
from pathlib import Path as P
answers={x['id']:[int(x[k]) for k in ['risk','check','stance','margin','tokens']] for x in csv.DictReader(open('rollback/replay.csv'))}
f=P('rollback/outputs.json')
s=json.dumps(answers,separators=(',',':'))+'\n'
if f.exists():assert f.read_text()==s
else:f.write_text(s)
