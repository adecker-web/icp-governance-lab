"""Build only predefined DFINITY targets in an isolated disposable Linux checkout."""
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time

BAZEL = {
    "9.3.3": "24f30faa845410547a4fdeaa8d083e2eb9e95438b996ca76a0102ff8ef171334",
    "7.6.1": "ac6249d1192aea9feaf49dfee2ab50c38cee2454b00cf29bbec985a11795c025",
    "8.6.0": "9860da9c9386bbc023feed8f43af3105d338727d77b644fa6aeca45a4a11957c",
    "9.2.0": "7668a95db1250f12c40407251e4e203b4ec8bf39bc495d2f485b2d8c99048694",
}
# Role -> Bazel package, output stem, public artifact stem, service file
TARGETS = {
    "1": ("sns/root", "sns-root-canister", "sns-root-canister", "canister/root.did"),
    "2": ("sns/governance", "sns-governance-canister", "sns-governance-canister", "canister/governance.did"),
    "3": ("ledger_suite/icrc1/ledger", "ledger_canister", "ic-icrc1-ledger", "ledger.did"),
    "4": ("sns/swap", "sns-swap-canister", "sns-swap-canister", "canister/swap.did"),
    "5": ("ledger_suite/icrc1/archive", "archive_canister", "ic-icrc1-archive", "archive.did"),
    "6": ("ledger_suite/icrc1/index-ng", "index_ng_canister", "ic-icrc1-index-ng", "index-ng.did"),
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def targets(revision, roles):
    if not re.fullmatch("[a-f0-9]{40}", revision) or not re.fullmatch("[1-6]{1,6}", roles) or roles != "".join(sorted(set(roles))):
        raise ValueError("Invalid build selection")
    return [f"//rs/{TARGETS[k][0]}:{TARGETS[k][1]}.wasm.gz" for k in roles]


def inspect_output(role):
    package, stem, name, service = TARGETS[role]
    raw = (Path("bazel-bin/rs") / package / (stem + ".wasm.gz")).read_bytes()
    if not 0 < len(raw) <= 4194304:
        raise ValueError("Unexpected output size")
    module = gzip.decompress(raw)
    if not module.startswith(b"\0asm\x01\0\0\0"):
        raise ValueError("Invalid Wasm header")
    return dict(role=int(role), file=name + ".wasm.gz", digest=sha(raw), bytes=len(raw),
                module=sha(module), service=sha((Path("rs") / package / service).read_bytes()))


def distribution(folder):
    # The 2025 rules use a single URL for pigz. Supply a byte-identical archive
    # to Bazel's distdir. The upstream digest check is still mandatory.
    directory = Path(folder) / "distdir"
    directory.mkdir()
    name = "pigz-2.8.tar.gz"
    expected = "eb872b4f0e1f0ebe59c9f7bd8c506c4204893ba6a8492de31df416f0d5170fd0"
    for host in ("sources.buildroot.net", "distfiles.macports.org", "zlib.net"):
        path = directory / name
        result = subprocess.run(["curl", "--proto", "=https", "-fsSL", "--max-time", "30",
                                 f"https://{host}/pigz/{name}", "-o", path])
        if result.returncode == 0 and sha(path.read_bytes()) == expected:
            print("Verified", name, expected, host, flush=True)
            break
        path.unlink(missing_ok=True)
    return directory


def build(revision, roles):
    selected = targets(revision, roles)
    version = Path(".bazelversion").read_text().strip()
    if version not in BAZEL or Path("user.bazelrc").exists():
        raise ValueError("Unrecognized Bazel version or local overrides")

    def clean():
        if subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip() != revision or subprocess.check_output(["git", "status", "--porcelain"]):
            raise RuntimeError("Checkout is not clean or has moved")

    clean()
    start = int(time.time())
    with tempfile.TemporaryDirectory() as folder:
        binary = Path(folder) / "bazel"
        url = f"https://releases.bazel.build/{version}/release/bazel-{version}-linux-x86_64"
        subprocess.run(["curl", "--proto", "=https", "-fsSL", "--retry", "3", url, "-o", binary], check=True)
        if sha(binary.read_bytes()) != BAZEL[version]:
            raise ValueError("Bazel digest mismatch")
        binary.chmod(0o700)
        dist = distribution(folder)
        env = dict(VERSION=revision, PATH=folder + ":" + os.environ["PATH"],
                   HOME=os.environ["HOME"], USER=os.environ.get("USER", "runner"), LANG="C.UTF-8")
        subprocess.run([binary, "--nosystem_rc", "--nohome_rc", "build", "--config=local", "--config=stamped",
                        f"--distdir={dist}", "--jobs=4", "--show_timestamps", "--color=no", "--curses=no",
                        "--progress_report_interval=30", *selected], env=env, check=True)
    clean()
    files = [inspect_output(role) for role in roles]
    return dict(revision=revision, roles=roles, bazel=version, start=start, finish=int(time.time()), files=files)


if __name__ == "__main__":
    result = build(sys.argv[1], sys.argv[2])
    wire = json.dumps(result, separators=(",", ":"))
    print("BUILD125 " + wire)
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a") as dest:
            print("result=" + wire, file=dest)
