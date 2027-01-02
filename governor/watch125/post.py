"""Publish one JSON file on the isolated reports branch, with a fast-forward check."""
import base64
import json
import os
from pathlib import Path
import re
import subprocess

REPO = "adecker-web/icp-governance-lab"
BRANCH = "phase125-evidence"


def call(method, route, body):
    args = ["gh", "api", "--method", method, "repos/" + REPO + "/git/" + route, "--input", "-"]
    return json.loads(subprocess.check_output(args, input=json.dumps(body).encode()))


def publish(parent, raw):
    if parent and not re.fullmatch("[0-9a-f]{40}", parent):
        raise ValueError("Bad parent")
    data = json.loads(raw)
    if data.get("phase") != 125 or data.get("stage") not in ("evidence", "receipt") or len(raw) > 3500000:
        raise ValueError("Bad evidence")
    blob = call("POST", "blobs", dict(content=base64.b64encode(raw).decode(), encoding="base64"))
    tree = call("POST", "trees", dict(tree=[dict(path="latest.json", mode="100644", type="blob", sha=blob["sha"])]))
    commit = call("POST", "commits", dict(message="Phase 125 public " + data["stage"],
                                         tree=tree["sha"], parents=[parent] if parent else []))["sha"]
    if parent:
        ref = call("PATCH", "refs/heads/" + BRANCH, dict(sha=commit, force=False))
    else:
        ref = call("POST", "refs", dict(ref="refs/heads/" + BRANCH, sha=commit))
    if ref["object"]["sha"] != commit or ref["ref"] != "refs/heads/" + BRANCH:
        raise RuntimeError("Unexpected branch result")
    return commit


if __name__ == "__main__":
    if os.environ["GITHUB_REPOSITORY"] != REPO or os.environ["GITHUB_REF"] != "refs/heads/main":
        raise RuntimeError("Wrong project or ref")
    value = publish(os.environ["PARENT"], Path("build/125/latest.json").read_bytes())
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        print("commit=" + value, file=out)
