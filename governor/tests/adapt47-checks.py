"""Negative controls for the change investigator. No network or private keys."""
import sys
import unittest

sys.path.insert(0,'adapt47')
from challenge import challenge
from strategy import (accepts, assess, example, expanded_rule, investigate, measures, probes,
                      recover, repeated, space, start)

strict = (*start[:5],6,3)
weak = (*start[:5],4,3)


def teacher(t):
    return lambda p: accepts(t,measures(p))


class TestAdaptation(unittest.TestCase):
    def test_interface(self):
        for y in [None,2,0,1,'true',{},False.__class__]:
            with self.assertRaises(ValueError):
                recover(lambda _:y)
        def drops_later(p):
            return teacher(strict)(p) if measures(p) in probes else None
        self.assertEqual(investigate(drops_later,strict,True,47),('missing answer',None))

    def test_authority(self):
        for ref,auth,v in [(strict,None,47),(strict,'false',47),(strict,False,47),(strict,True,46),
                           (strict,True,None),(None,True,47),(start,True,47),('bad',True,47),
                           ((True,*strict[1:]),True,47)]:
            self.assertIsNone(investigate(teacher(strict),ref,auth,v)[1])
        self.assertEqual(investigate(teacher(strict),strict,True,47),('verified for simulation',strict))
        self.assertEqual(investigate(teacher(weak),weak,True,47),('weaker safeguard',None))

    def test_limits(self):
        for i,r in enumerate(probes[1:]+[strict]):
            self.assertIn(r,space)
            self.assertEqual([k for k,p in enumerate(probes) if accepts(r,p)!=accepts(start,p)],
                             [(i+1)%8])
        self.assertTrue(all(expanded_rule(repeated(p))==accepts(start,p) for p in probes))
        self.assertNotEqual(expanded_rule(example(False)),expanded_rule(example(True)))
        self.assertEqual(investigate(expanded_rule,start,True,47),('contradiction',None))
        self.assertEqual(assess(strict,[(start,False),(start,True)],
                                reference=strict,authorized=True,version=47),'contradiction')

    def test_challenge(self):
        def independent(_,p):
            from collections import Counter
            seats = p['seats']
            yes = [x for x in seats if x[-1]]
            return bool(p['evidence'] and p['checks'] and len(yes)>=6 and
                        all(max(Counter(x[j] for x in seats).values())<=2 for j in [0,1]) and
                        len({x[2] for x in seats})>=4 and len({x[2] for x in yes})>=3)
        a = challenge(independent)
        b = challenge(independent,True)
        self.assertEqual(a['candidate'],strict)
        self.assertEqual(b['candidate'],strict)
        self.assertEqual(a['status'],'unverified candidate')
        self.assertLessEqual(a['answered'],15)
        self.assertEqual(b['answered'],9+a['answered'])
        self.assertEqual(challenge(lambda _,p:expanded_rule(p),True)['status'],'hold')
        self.assertEqual(challenge(lambda _,p:None)['status'],'hold')

    def test_replay(self):
        for r in space[::241]+[start,strict,weak,space[-1]]:
            calls = []
            def binary(q):
                calls.append(q)
                return accepts(r,q)
            self.assertEqual(recover(binary),r)
            self.assertLessEqual(len(calls),15)
            self.assertEqual(len(calls),len(set(calls)))


if __name__=='__main__':
    unittest.main()
