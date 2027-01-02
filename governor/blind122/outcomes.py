"""Optional historical context for the two example pairs. Run only after scoring."""
from pathlib import Path
import json
import subprocess
import sys

rows=[]
for i in [137001,137083,134921,138846]:
    data=(Path(f"build/122/recheck-{i}.json").read_bytes() if "--cached" in sys.argv else
          subprocess.check_output(["curl","-fsSL","--max-time","45","--retry","2",f"https://ic-api.internetcomputer.org/api/v3/proposals/{i}"]))
    p=json.loads(data)
    if p["proposal_id"]!=i or bool(p["executed_timestamp_seconds"])!=(p["status"]=="EXECUTED"):
        raise ValueError("Check ID and execution history")
    rows.append([i,p["title"],p["action_nns_function"] or p["action"],p["status"]])
if rows != json.loads(Path("blind122/outcomes.json").read_text()):
    sys.exit("Example history differs from the public archive")
print("Both pairs of filing titles, actions and historical statuses matched.")
