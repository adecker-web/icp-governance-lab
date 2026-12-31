"""Run the original decoder offline for blinded challenges. No labels enter the encoder."""
from pathlib import Path
import sys
sys.path.insert(0,'gen51')
from data import compile_encoder,extract,canonical,out,json
rows=json.loads((out/'forward.json').read_bytes())
compile_encoder('original','build/42/model/build/p5/weights.o',True)
outputs=extract('outside','original',rows)[:,579:586].astype(int).tolist()
(out/'outside.json').write_bytes(canonical(outputs))
