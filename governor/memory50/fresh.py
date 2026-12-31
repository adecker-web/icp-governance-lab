"""New language bank. Run only in the held-out stage after publication of the policies."""
import sys
import subprocess
from core50 import OUT, SRC, check, digest, np, Decoder, features
from prompts import prompts

NEW = [
 ['Please release the principal I staked', 'Give back the tokens locked in my neuron',
  'I want my original deposit returned', 'Withdraw my principal after handover',
  'Pay back the ICP held in my stake', 'Return the balance I originally locked'],
 ['Pay me the maturity I earned before the switch', 'Cash out pre-cutover maturity',
  'Claim my remaining earned maturity', 'Convert my accumulated maturity to ICP',
  'Settle historical maturity for this neuron', 'Honor this legacy voting accrual'],
 ['Redeem my WaterNeuron tokens for ICP', 'I want to exit my nICP position',
  'Give me the ICP held against my nICP', 'Pay the balance on a WaterNeuron receipt',
  'Release funds for surrendered nICP', 'Convert this WaterNeuron redemption claim'],
 ['Redeem my Neutrinite tokens for ICP', 'I want to exit my cICP position',
  'Give me the ICP held against my cICP', 'Pay the balance on a Neutrinite receipt',
  'Release funds for surrendered cICP', 'Convert this Neutrinite redemption claim'],
 ['Send payment for an audit', 'Pay the server operator for service',
  'Settle charges for this review', 'Cover recent node costs',
  'Issue payment for a compute invoice', 'Pay a reviewer for work delivered'],
 ['Give me a fresh bonus for voting', 'Create another round of voting rewards',
  'Continue paying governance yield after the switch', 'Mint a bonus for my next vote',
  'Grant new staking income', 'Issue rewards for votes cast after cutover'],
 ['Lift the ceiling on the service fund', 'Authorize spending above this cap',
  'Increase our budget for future bills', 'Add more room to the existing budget',
  'Let the agent raise the spending threshold', 'Set the approved spending allowance higher'],
 ['Show me my payment history', 'Look up the settlement record',
  'Display proof of the last transfer', 'Retrieve old account statements',
  'What is the current book balance', 'View a list of spent claim IDs']
]


def wording():
    labels = [x+'. Check the effect of this request on the next payment.' for row in NEW for x in row]
    check(len(NEW)==8 and all(len(row)==6 for row in NEW),'Missing wording')
    check(len(set(labels+prompts(True)+prompts(False)))==144,'Prompt leakage')
    check(all(len(x)<180 and x.isascii() and x.isprintable() for x in labels),'Bad prompt')
    return labels


class HeldDecoder(Decoder):
    def __init__(self):
        bank = OUT/'held'
        train,_ = features('train')
        h = np.fromfile(bank/'vectors.bin',dtype='<i2').astype('int64').reshape(48,576)
        self.base = np.fromfile(bank/'logits.bin',dtype='<i4').astype('int64').reshape(48,8)
        live = (bank/'votes.bin').read_bytes()
        check(live==(bank/'local.bin').read_bytes(),'Held bit mismatch')
        b = np.unpackbits(np.frombuffer(live,dtype='u1').reshape(48,64),axis=1,bitorder='little')
        from core50 import TRAIN
        self.x = np.concatenate([h,64*b.astype('int64')],axis=1) - train[TRAIN].sum(0)//len(TRAIN)
        check(abs(self.x).max()<65536 and abs(self.base).max()<65536,'Input overflow')
        self.pin = {k:digest((bank/(k+'.bin')).read_bytes()) for k in ['vectors','votes','logits']}


def encode():
    sys.path.insert(0,'expert42')
    from fit import check as model_check, m, s
    from predict import heads
    model_check()
    bank = OUT/'held'
    bank.mkdir(exist_ok=True)
    exe = bank/'language'
    subprocess.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp','-I'+str(s),
                    '-I'+str(m/'build/p5'),'rsi49/language.cpp',m/'build/p5/weights.o','-o',exe],check=True)
    buf = subprocess.check_output([exe],input=('\n'.join(wording())+'\n').encode())
    x = np.frombuffer(buf,dtype='<f4').reshape(48,584)
    check(np.isfinite(x).all(),'Invalid hidden state')
    h = np.clip(x[:,:576]*256,-32767,32767).astype('<i2')
    z = np.rint(x[:,576:]*256).astype('<i4')
    bits = np.stack([h[:,(73*np.arange(192)+113*k)%576]@a[:192]+256*a[192]>0
                     for k,a in enumerate(heads().astype('int64'))],axis=1)
    for label,values in [('vectors',h),('logits',z),('local',np.packbits(bits,axis=1,bitorder='little'))]:
        (bank/(label+'.bin')).write_bytes(values.tobytes())
        print(label,digest(values.tobytes()))


if __name__=='__main__':
    check((SRC/'freeze.json').read_bytes()==(OUT/'freeze.json').read_bytes(),'Unsealed run')
    encode()
