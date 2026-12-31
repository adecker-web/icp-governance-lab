"""Use the actual learned profile and frozen Phase 45 scores. Refuse ambiguous outcomes."""
from score import sealed
from proofs import check_file, profile
from design import save, out, src, require


def instantiate(learner):
    require(learner['remaining']==1 and learner['rule'] is not None,'No unique adaptive rule')
    template = (src/'Release.template').read_text()
    require(template.count('__PROFILE__')==1,'Bad proof template')
    return template.replace('__PROFILE__',profile(learner['rule'])).encode()


if __name__=='__main__':
    f,_ = sealed()
    model = f['snapshots'][-1]['models']['adaptive']
    digest = save('Release.lean',instantiate(model))
    proof = check_file(out/'Release.lean','Release')
    require(proof['declarations']==4 and proof['digest']==digest, 'Missing proof')
    print('Proved the learned panel rule and joint decision for arbitrary safe batches',digest)
