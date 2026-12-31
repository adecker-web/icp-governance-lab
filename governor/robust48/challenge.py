"""Offline blind challenge. Run from governor after make refit48."""
import argparse
import json
import sys
from struct import iter_unpack
from evidence import src,out,require,profiles,materialize,sha,encode

domain = profiles()


def challenge(mode,respond):
    record = json.loads((src/(mode+'.json')).read_bytes())
    data = (out/(mode+'.bin')).read_bytes()
    require(sha(data)==record['digest'],'Unverified tree')
    stream = (w for w, in iter_unpack('<i',data))
    log = []
    costs = 0
    word = next(stream)
    while word>=0:
        k,q = divmod(word,len(domain))
        indices = [q,k-1] if k else [q]
        panels = [materialize(domain[i],['fault',domain[i]]) for i in indices]
        question = dict(question=len(log)+1,operation='different' if k else 'pass',panels=panels)
        answer = respond(question)
        require(type(answer) is bool,'One boolean is required per question')
        log.append((indices,answer))
        costs += len(panels)
        if answer:
            skip = 1
            while skip:
                skip += 1 if next(stream)>=0 else -1
        word = next(stream)
    index = -1-word
    def accepts(i):
        return all(a<=b for a,b in zip(domain[index],domain[i]))
    wrong = [i+1 for i,(qs,answer) in enumerate(log) if bool(sum(map(accepts,qs))%2)!=answer]
    require(len(wrong)<=1,'Contradictory transcript')
    return dict(status='unverified candidate',rule=index+1,minimums=domain[index],answers=len(log),
                evaluations=costs,disagreements=wrong,transcript=sha(encode(log)))


def exchange(question):
    print(json.dumps(question,separators=(',',':')),flush=True)
    line = sys.stdin.readline().strip()
    require(line in ('true','false'),'Missing or invalid answer')
    return line=='true'


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['compare','single'])
    try:
        print(json.dumps(challenge(parser.parse_args().mode,exchange)))
    except (ValueError,OSError,StopIteration) as err:
        print(json.dumps(dict(status='hold',reason=str(err))))
        sys.exit(2)
