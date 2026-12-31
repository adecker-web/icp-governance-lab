"""Negative controls. An unresolved search or incorrect proof must never pass."""
import contextlib
import io
import subprocess
import sys
from unittest.mock import patch

sys.path.insert(0, 'proof44')
from domain import out, require
from prove import discover
from search import analyze
from synthesize import lean, emit


def rejected(fn, message):
    try:
        fn()
    except ValueError as err:
        require(message in str(err), 'Wrong reason for rejection')
    else:
        raise ValueError('Negative control passed')


rejected(lambda: discover('NC', [0, 1, 2, 2]), 'Incomplete search order')
with patch('search.examples', return_value=[]):
    rejected(lambda: analyze('NC'), 'Unresolved target')
for args in [['NC', '--guess', '4'], ['II', '--guess', '-1'], ['WV'], ['--audit', 'NC']]:
    result = subprocess.run([sys.executable, 'proof44/prove.py', *args], capture_output=True, text=True)
    require(result.returncode == 2 and not result.stdout, 'Unsupported input accepted')

# Add the unjustified combined-funds test to a proved nICP → cICP rule.
original = emit(['NC'])[0].decode()
claim = 'theorem ruleNC : Claim .redeemN .redeemC true false false'
require(original.count(claim) == 1, 'Missing control theorem')
bad = out / 'FalseRule.lean'
bad.write_text(original.replace(claim, claim.replace('true false false', 'true true false')))
with contextlib.redirect_stdout(io.StringIO()):
    rejected(lambda: lean('FalseRule', [bad]), 'Unverified file')
require('error:' in (out / 'FalseRule.log').read_text(), 'No proof failure')
print('Rejected a false theorem, an unresolved search, bad rankings and unsupported requests')
