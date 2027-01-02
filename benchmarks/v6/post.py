"""Emulate GitHub's object API. No network or credentials."""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location("post", Path(__file__).resolve().parents[2] / "governor/watch125/post.py")
post = importlib.util.module_from_spec(spec)
spec.loader.exec_module(post)
calls = []
key = "a" * 40


def mock(method, route, body):
    calls.append((method, route, body))
    return {"sha": key, "ref": "refs/heads/phase125-evidence", "object": {"sha": key}}


post.call = mock
for parent in ("", key):
    calls.clear()
    assert post.publish(parent, b'{"phase":125,"stage":"evidence"}') == key
    assert calls[1][2]["tree"] == [dict(path="latest.json", type="blob", mode="100644", sha=key)]
    assert calls[2][2]["parents"] == ([key] if parent else [])
    if parent:
        assert calls[3] == ("PATCH", "refs/heads/phase125-evidence", {"sha": key, "force": False})
    else:
        assert calls[3] == ("POST", "refs", {"ref": "refs/heads/phase125-evidence", "sha": key})
print("Verified publication target and parent selection")
