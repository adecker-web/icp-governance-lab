"""Validate target selection and digest extraction using local generated files."""
import gzip
import hashlib
import importlib.util
import os
from pathlib import Path
import tempfile

spec = importlib.util.spec_from_file_location("builder", Path(__file__).resolve().parents[2] / "governor/watch125/build.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)
rev = "0" * 40
for sha, roles in [(rev, "42"), (rev, "11"), (rev, "7"), (rev, " "), (rev, "1 2"), ("master", "1"), (rev + "\n", "1")]:
    try:
        builder.targets(sha, roles)
    except ValueError:
        continue
    raise AssertionError("Accepted invalid build arguments")
assert len(set(builder.targets(rev, "123456"))) == 6
with tempfile.TemporaryDirectory() as d:
    os.chdir(d)
    for role, (package, stem, name, service) in builder.TARGETS.items():
        output = Path("bazel-bin/rs") / package / (stem + ".wasm.gz")
        did = Path("rs") / package / service
        for f in (output, did):
            f.parent.mkdir(parents=True, exist_ok=True)
        did.write_text("service : {}")
        module = b"\x00asm\x01\x00\x00\x00"
        raw = gzip.compress(module)
        output.write_bytes(raw)
        data = builder.inspect_output(role)
        assert data["file"] == name + ".wasm.gz"
        assert data["module"] == hashlib.sha256(module).hexdigest()
        assert data["digest"] == hashlib.sha256(raw).hexdigest()
        assert data["service"] == hashlib.sha256(did.read_bytes()).hexdigest()
        output.write_bytes(gzip.compress(b"bad"))
        try:
            builder.inspect_output(role)
        except ValueError:
            continue
        raise AssertionError("Accepted malformed output")
print("Six build targets and output checks passed")
