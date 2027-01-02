"""Rebuild the SNS cohort from all 6,778 public NNS filings, before reading live placements."""
from pathlib import Path
import sys,json
sys.path.insert(0,'risk127')
from collect import archive
status={'REJECTED':2,'EXECUTED':4}
rows=[[p['proposal_id'],p['executed_timestamp_seconds'],status[p['status']]]
      for p in archive('--cached' in sys.argv) if p['action']=='CreateServiceNervousSystem']
assert rows==json.loads(Path('impact128/launches.json').read_bytes())
print(len(rows),'SNS filings verified from the full historical interval')
