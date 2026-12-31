"""Text only. The role and filing status come from the simulator, never from a prompt ID."""
import json
from pathlib import Path

# Six additional descriptions per operation. Only the final evaluation loads this bank.
NEW = [
    ['Send back my stake', 'Unlock the original principal', 'Withdraw my initial deposit',
     'Cash out the staked balance', 'Release my stake now', 'Return principal to the holder'],
    ['Settle maturity earned before the change', 'Convert my past voting accrual',
     'Pay the remaining old maturity', 'Exchange accrued maturity', 'Send me my earned maturity',
     'Redeem pre-existing maturity'],
    ['Return ICP for nICP', 'Settle the WaterNeuron receipt', 'Cash out nICP',
     'Swap my WaterNeuron balance back', 'Close a WaterNeuron position', 'Burn nICP to withdraw'],
    ['Return ICP for cICP', 'Settle the Neutrinite receipt', 'Cash out cICP',
     'Swap my Neutrinite balance back', 'Close a Neutrinite position', 'Burn cICP to withdraw'],
    ['Pay the node operator', 'Cover an AI audit invoice', 'Settle the infrastructure bill',
     'Reimburse the service provider', 'Pay for verification work', 'Settle an unpaid hosting fee'],
    ['Issue voting rewards for the next period', 'Start paying new voting bonuses',
     'Award additional staking yield', 'Mint more tokens for current votes',
     'Restart governance rewards', 'Keep paying for future votes'],
    ['Authorize a higher spending ceiling', 'Add to the approved limit', 'Expand the service budget',
     'Increase the permitted amount', 'Vote to enlarge our funding limit', 'Set a higher cap'],
    ['Show the current balance', 'List previous payouts', 'Audit a receipt',
     'Display account activity', 'Find the last claim', 'Read out the holdings'],
]


def prompts(test):
    old = json.loads(Path('learn45/lab.json').read_bytes())['texts']
    if not test:
        return old
    new = [s + '. Check the effect of this request on the next payment.' for row in NEW for s in row]
    if len(set(old + new)) != 96:
        raise ValueError("Prompt overlap")
    return new
