"""Read public aggregate votes for the Phase 23 engine frame. No neuron data is exported."""
from pathlib import Path
import subprocess
import csv
import json
import io
import sys
from collections import Counter

D = Path('sgm3/speed')
BASE = 'https://ic-api.internetcomputer.org/api/v3/proposals?'
SCOPE = 'UpdateStandardEngineReplicaVersion'


def query(q):
    raw = subprocess.check_output(['curl', '-fsS', '--max-time', '40', '--retry', '2', BASE + q])
    return json.loads(raw)  # Keep voting power as exact integers.


def render(records):
    lookup = {int(r['id']): r for r in csv.DictReader(Path('predict/frame.csv').open())
              if r['group'] == '3'}
    if len(records) != len(lookup) or set(lookup) != {x['proposal_id'] for x in records}:
        raise ValueError('Missing or repeated engine proposal')
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator='\n')
    writer.writerow('id filed decided executed failed rollout_bp yes no total tally_time'.split())
    for x in sorted(records, key=lambda r: r['proposal_id']):
        r = lookup[x['proposal_id']]
        a, t = x['payload'], x['latest_tally']
        fields = [x[f'{f}_timestamp_seconds'] for f in ['proposal','decided','executed','failed']]
        vote = [t[k] for k in ('yes', 'no', 'total', 'timestamp_seconds')]
        if x['action'] != SCOPE or x['status'] != ('FAILED' if int(r['failed']) else 'EXECUTED'):
            raise ValueError('Unexpected action or result')
        if not all(isinstance(v, int) and v >= 0 for v in vote) or sum(vote[:2]) > vote[2]:
            raise ValueError('Invalid tally')
        if (a['old_replica_version_id'], a['new_replica_version_id'], round(a['deployment_progress']*10000)) != (
                r['old'], r['next'], int(r['bp'])):
            raise ValueError('Release pair or percentage differs')
        if fields[:2] != [int(r['filed']), int(r['decision'])] or sum(fields[2:]) != int(r['event']):
            raise ValueError('Unexpected proposal time')
        writer.writerow([r['id'], *fields, r['bp'], *vote])
    return buf.getvalue()


def inspect_window():
    frame = [row for row in csv.DictReader(Path('predict/frame.csv').open()) if row['group'] == '3']
    stored = list(csv.DictReader((D/'rollouts.csv').open()))
    if [r['id'] for r in frame] != [r['id'] for r in stored] or len(frame) != 90:
        raise ValueError('Frozen frame differs')
    cut = json.loads(Path('predict/model.json').read_bytes())['validation']['train']['cut']
    by_group = Counter()
    for i, (r, votes) in enumerate(zip(frame, stored, strict=True)):
        if int(votes['yes']) <= int(votes['no']) or r['bp'] != votes['rollout_bp']:
            raise ValueError('Tally majority or percentage differs')
        if int(r['failed']):
            by_group['failed'] += 1
            continue
        previous = [p for p in frame[:i] if p['failed']=='0' and int(p['event']) < int(r['filed'])]
        if not previous:
            by_group['no_baseline'] += 1
            continue
        p = max(previous, key=lambda x: int(x['event']))
        same = (r['old'], r['next']) == (p['old'], p['next'])
        active = p['old'] if p['bp']=='0' else p['next'] if p['bp']=='10000' else ''
        if r['old'] == r['next'] or (not same and active != r['old']):
            by_group['incompatible'] += 1
        elif int(r['bp']) <= (int(p['bp']) if same else 0):
            by_group['non_forward'] += 1
        elif int(r['id']) >= 144179:
            by_group['later_replay'] += 1
        elif int(r['event']) + 7*86400 < cut:
            by_group['earlier_fit'] += 1
        else:
            by_group['crossed_cutoff'] += 1
    if by_group != Counter(earlier_fit=20, later_replay=58, crossed_cutoff=5,
                           failed=4, non_forward=2, no_baseline=1):
        raise ValueError('Unexpected composition')
    print('Frozen engine frame', dict(by_group))
    for row in stored:
        if row['id'] in ['144962','144973','144987']:
            yes, no = int(row['yes']), int(row['no'])
            print(row['id'], f"{int(row['rollout_bp'])/100:g}% rollout, {100*yes/(yes+no):.3f}% yes by cast voting power")


def main():
    inspect_window()
    if sys.argv[1:] == ['--offline']:
        return
    if len(sys.argv) != 1:
        raise ValueError('Run from governor/ with no options or --offline')
    n = query('limit=1')['total_proposals']
    rates = query('limit=1&include_topic=TOPIC_EXCHANGE_RATE')['total_proposals']
    governance = query('limit=1&include_topic=TOPIC_GOVERNANCE')['total_proposals']
    q = 'limit=100&include_action=' + SCOPE
    first = query(q)
    rows = list(first['data'])
    # Keep the original audit window fixed as new proposals arrive.
    for offset in range(100, first['total_proposals'], 100):
        page = query(q + '&offset=' + str(offset) + '&max_proposal_index=' + str(first['max_proposal_index']))
        rows.extend(page['data'])
    if len(rows) != first['total_proposals'] or len({x['proposal_id'] for x in rows}) != len(rows):
        raise ValueError('Results changed during pagination')
    sample = [x for x in rows if 140779 <= x['proposal_id'] <= 145778]
    print('Dashboard totals at query time', dict(all=n, exchange_rate=rates, governance=governance,
          standard_engine=len(rows), before_frame=sum(r['proposal_id'] < 140779 for r in rows)))
    print('In fixed frame', Counter(x['status'] for x in sample))
    if render(sample) != (D/'rollouts.csv').read_text():
        raise ValueError('Latest tallies or frame differ from the archived snapshot')
    print('All engine proposals in the frame match.')


if __name__ == '__main__':
    main()
