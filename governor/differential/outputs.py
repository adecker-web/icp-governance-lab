from pathlib import Path as P
import csv,json
out={x['id']:[int(x[k]) for k in ['primary','secondary','shape','margin','tokens']] for x in csv.DictReader(open('differential/replay.csv'))}
p=P('differential/outputs.json')
s=json.dumps(out,separators=(',',':'))+'\n'
if p.exists():assert p.read_text()==s
else:p.write_text(s)
