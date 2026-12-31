"""Independent challenge responses, no access to the learner state."""
from collections import Counter
from pathlib import Path
import unittest
import sys

sys.path.insert(0,'robust48')
from challenge import challenge
from evidence import check
from search import Space


def six(p):
    seats = p['seats']
    voters = [s for s in seats if s[3]]
    return bool(p['evidence'] and p['checks'] and len(voters)>=6 and
                all(max(Counter(s[j] for s in seats).values())<=2 for j in [0,1]) and
                len({s[2] for s in seats})>=4 and len({s[2] for s in voters})>=3)


def answer(flip):
    def respond(query):
        votes = list(map(six,query['panels']))
        yes = votes[0] if query['operation']=='pass' else votes[0]!=votes[1]
        return yes!=(query['question']==flip)
    return respond


class Check(unittest.TestCase):
    def test_challenge(self):
        for mode,limit in [('compare',19),('single',23)]:
            normal = challenge(mode,answer(0))
            for i in range(normal['answers']+1):
                result = challenge(mode,answer(i))
                self.assertEqual(list(result['minimums']),[1,1,5,5,4,6,3])
                self.assertEqual(result['disagreements'],[i] if i else [])
                self.assertLessEqual(result['answers'],limit)
                self.assertEqual(result['status'],'unverified candidate')
            for invalid in [1,'true',None]:
                with self.assertRaises(ValueError):
                    challenge(mode,lambda _:invalid)

    def test_corrupt_tree(self):
        space = Space()
        raw = Path('build/48/compare.bin').read_bytes()
        for bad in [b'\xff'*4+raw[4:], b'\x00'*4+raw[4:],b'\x7f'*4]:
            with self.assertRaises((ValueError,StopIteration)):
                check(space,bad,19,True)
        with self.assertRaises(ValueError):
            check(space,raw,19,False)


if __name__=='__main__':
    unittest.main()
