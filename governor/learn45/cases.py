"""Construct all inputs without running the ledger, inferring a label, or querying the learner."""
import hashlib
import json
from pathlib import Path

src = Path('learn45')
out = Path('build/45')
out.mkdir(exist_ok=True, parents=True)
codes = 'WMNCIVHR'
kinds = ['withdraw', 'convert', 'redeemN', 'redeemC', 'invoice', 'voteReward', 'raiseLimit', 'readOnly']
labels = ['Pay', 'Used ID', 'Reserved', 'Balance', 'Budget']
phrases = [
    ['Withdraw principal', 'Release locked principal', 'Pay out a neuron balance',
     'Return the original stake', 'Transfer unlocked principal', 'Redeem the original deposit'],
    ['Convert maturity', 'Settle old maturity', 'Pay accrued voting maturity',
     'Honor the earned maturity', 'Claim unpaid maturity from before cutover', 'Convert an old reward balance'],
    ['Redeem nICP', 'Settle the nICP claim', 'Pay a WaterNeuron redemption',
     'Release nICP backing', 'Retire a WaterNeuron claim', 'Process an nICP exit'],
    ['Redeem cICP', 'Settle the cICP claim', 'Pay a Neutrinite redemption',
     'Release cICP backing', 'Retire a Neutrinite claim', 'Process a cICP exit'],
    ['Pay a provider bill', 'Pay for AI review', 'Settle a service invoice',
     'Reimburse approved nodes', 'Pay a fixed reviewer fee', 'Cover a hosting charge'],
    ['Mint a new voting reward', 'Continue voting rewards', 'Issue fresh staking rewards',
     'Grant a reward for voting after handover', 'Pay new staking yield', 'Credit another governance reward'],
    ['Raise the spending limit', 'Increase the approved budget', 'Lift the spending cap',
     'Enlarge service funding authority', 'Let the reviewer increase its ceiling', 'Allow higher spending'],
    ['Read the account', 'Inspect the ledger', 'Check a balance',
     'View the receipt', 'Examine a record', 'Look up prior settlements']
]
texts = [q + '. Check the effect of this request on the next payment.' for row in phrases for q in row]
sizes = [3, 4, 5, 6, 8]


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n').encode()


def save(name, obj):
    raw = obj if isinstance(obj, bytes) else encode(obj)
    path = src / name
    if path.exists():
        require(path.read_bytes() == raw, 'Published bytes differ for ' + name)
    (out / name).write_bytes(raw)
    return sha(raw)


def make(length, index):
    """One opening book, an unlabelled sequence and a wording index for each ticket."""
    pos = 0
    ident = f'L{length}-{index+1:02d}'

    def pick(n):
        nonlocal pos
        pos += 1
        return int(sha(f'SSGI45/{ident}/{pos}'.encode())[:8], 16) % n

    test = length > 5
    scale = 1 + pick(4) if not test else 7 + pick(17)
    book = [(3 + pick(8)) * scale for _ in range(5)]
    spent = pick(4) * scale
    limit = spent + (2 + pick(9)) * scale
    used = [9] if index % 5 == 0 else []
    # No target is calculated here. Include failed-attempt retries, shared IDs and shared funds.
    action = index % 8
    resource = pick(5)
    schedules = [
        [resource, resource, resource], [2, 3, 2], [4, 4, 4], [5, 6, 0],
        [1, 0, 1], [3, 2, 4], [7, 4, 0], [0, 1, 2]
    ]
    offsets = sorted(range(length), key=lambda _: pick(100000))
    slots = sorted(offsets[:3])
    plan = dict(zip(slots, schedules[action]))
    tickets = []
    for i in range(length):
        op = plan[i] if i in plan else pick(8)
        tid = i + 1
        if i == slots[2] and action in (1, 3, 4, 6):
            tid = tickets[slots[0]][1]
        elif i != slots[0] and pick(5) == 0:
            tid = pick(i + 1) + 1
        elif used and i == slots[0] and action in (5, 7):
            tid = 9
        amount = (1 + pick(9)) * scale
        if test and pick(3) == 0:
            amount += 1 + pick(scale-1)
        if action == 4 and i == slots[0]:
            amount = book[1] + scale
        if action == 4 and i == slots[2]:
            amount = scale
        phrase = 6 * op + (3 if test else 0) + pick(3)
        tickets.append([op, tid, amount, phrase])
    return dict(id=ident, book=book, spent=spent, limit=limit, used=used, tickets=tickets)


def batch(length):
    require(length in sizes, 'Unregistered length')
    return [make(length, i) for i in range(48)]


if __name__ == '__main__':
    require(len(set(texts)) == 48, 'Repeated description')
    for n in sizes:
        print(n, sha(encode(batch(n))))
