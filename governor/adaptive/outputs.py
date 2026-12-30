from pathlib import Path as P
import csv,json
out={x['id']:[int(x[k]) for k in ['primary','secondary','shape','margin','tokens']] for x in csv.DictReader(open('adaptive/replay.csv'))}
p=P('adaptive/outputs.json')
s=json.dumps(out,separators=(',',':'))+'\n'
if p.exists():assert p.read_text()==s
else:p.write_text(s)
