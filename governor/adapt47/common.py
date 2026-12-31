"""Pinned inputs and shared artifact checks. Run from governor/."""
import json
import sys
from pathlib import Path

sys.path.insert(0,'curriculum46')
from design import require, encode, sha, measures, materialize, profiles, full
from proofs import setup, check_file, profile, roster
from model import inputs, unpack, run

src = Path('adapt47')
out = Path('build/47')
out.mkdir(exist_ok=True,parents=True)


def save(name,data):
    raw = data if isinstance(data,bytes) else encode(data)
    if (src/name).exists():
        require(raw==(src/name).read_bytes(),'Published bytes differ for '+name)
    (out/name).write_bytes(raw)
    return sha(raw)


def read(path,pin):
    raw = Path(path).read_bytes()
    require(sha(raw)==pin,'Unexpected source '+path)
    return json.loads(raw)


frozen = read('curriculum46/frozen.json','fb5347967bb88921fd06fa40f77bafa5c61f5912cbf7450d896582db023cbfee')
start = tuple(frozen['snapshots'][-1]['models']['adaptive']['rule'])
require(start==(1,1,5,5,4,5,3), 'Wrong prior policy')


def prepare():
    require(sha((src/"PROTOCOL.md").read_bytes())=="f25a41c4ad2d7752987a0101c8b8d0d9f05ab260dc39f2026f8de700c34554cd",
            "Changed Phase 47 protocol")
    for path,pin in frozen['source'].items():
        require(sha(Path(path).read_bytes())==pin,'Changed dependency '+path)
    setup()
    release = Path('curriculum46/Release.lean')
    require(sha(release.read_bytes())=='df6b5fd4dc0144c7085aff0b4ee84bbdd50d85d4a993d02e625c61c114fc23fb',
            'Changed release theorem')
    check_file(release,'Release','Release')
    votes = inputs(out.parent/'45/lab.json')
    weights = read('learn45/weights.json',frozen['source']['learn45/weights.json'])
    w = unpack(weights['checkpoints'][3]['recursive'])
    answers = [run(row['history'],votes,'recursive',w)[0] for row in frozen['tests']]
    require(answers==frozen['batches'], 'Payment regression')
    print('Replayed',sum(map(len,answers)),'frozen payment decisions from matched live Lab inputs')


if __name__=='__main__':
    prepare()
