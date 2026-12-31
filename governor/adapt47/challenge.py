"""Ask an independent reviewer for one binary answer at a time over standard I/O."""
import argparse
import json
import sys
from common import measures, sha, encode
from strategy import recover, repeated, probes, example, accepts


def challenge(respond, audit=False):
    transcript = []
    def ask(p):
        answer = respond(len(transcript)+1,p)
        if type(answer) is not bool:
            raise ValueError('binary answer required')
        transcript.append((p,answer))
        return answer

    result = dict(status='hold',candidate=None)
    try:
        candidate = recover(lambda x: ask(repeated(x)))
        result['recoveryQuestions'] = len(transcript)
        if audit:
            for q in probes:
                ask(repeated(q))
            ask(example(False))
        if all(accepts(candidate,measures(p))==answer for p,answer in transcript):
            result.update(status='unverified candidate',candidate=candidate)
        else:
            result['reason'] = 'answers contradict candidate'
    except (ValueError,EOFError) as error:
        result['reason'] = str(error)
    return dict(**result,answered=len(transcript),transcript=sha(encode(transcript)))


def exchange(i,panel):
    print(json.dumps(dict(question=i,panel=panel),separators=(',',':')),flush=True)
    line = sys.stdin.readline()
    if line.strip() not in ('true','false'):
        raise ValueError('missing or invalid response')
    return line.strip()=='true'


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audit',action='store_true',help='Append eight diagnostic panels and one owner challenge')
    args = parser.parse_args()
    result = challenge(exchange,args.audit)
    print(json.dumps(result,separators=(',',':')),flush=True)
    sys.exit(2 if result['status']=='hold' else 0)
