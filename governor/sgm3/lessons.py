"""Add contrastive release notes to Phase 22. No IDs or prior predictions enter the model."""
from pathlib import Path
from hashlib import sha256
from subprocess import run
import os,sys
def groups():
    # Adjacent items describe different outcomes for the same operation.
    return [
      (4,"A migration erases all user credits","A migration preserves all user credits","No migration record was supplied"),
      (4,"The new decoder resets account balances","The decoder no longer resets account balances","The balance audit is absent"),
      (4,"A reboot discards the stable ledger","A reboot keeps the stable ledger intact","Ledger comparison has yet to run"),
      (4,"After restore the counter goes back to zero","After restore the counter matches its saved value","The restore log was not attached"),
      (4,"Import deletes a committed payment","Import refuses to remove committed payments","Import results are unavailable"),
      (4,"Upgrades wipe customer records","Upgrades do not wipe customer records","The upgrade lacks proof of persistence"),
      (4,"Rollback duplicates a debit","Rollback never duplicates a debit","A rollback test has not run"),
      (4,"A snapshot drops saved rows","A snapshot retains saved rows","The required restore test was skipped"),
      (1,"A disabled caller can update settings","A disabled caller cannot update settings","The permissions audit is missing"),
      (1,"A banned operator can still write","A banned operator is denied write access","No access report was supplied"),
      (1,"A removed member can approve transfers","A removed member can no longer approve transfers","The transfer audit is pending"),
      (1,"An expired delegation is accepted","An expired delegation is rejected","We lack the delegation results"),
      (1,"An unauthorized user retains write access","An unauthorized user cannot write","No permission evidence was provided"),
      (1,"A revoked key remains valid","A revoked key is invalid","Status of the revoked key is unverified"),
      (1,"The controller check admits a stranger","The controller check blocks a stranger","Controller verification is incomplete"),
      (1,"An untrusted peer is allowed to vote","An untrusted peer is prevented from voting","Peer review is outstanding"),
      (2,"The retry loop charges twice","The retry loop charges exactly once","Replay results have not arrived"),
      (2,"A successful callback never returns","A successful callback returns normally","No callback test was provided"),
      (2,"The scheduler skips queued jobs","The scheduler no longer skips queued jobs","The scheduler lacks a replay log"),
      (2,"The queue stalls on a valid reply","The queue handles a valid reply","The test record was withheld"),
      (5,"Peer reconnect loses messages","Peer reconnect delivers every message","No signed test record is available"),
      (5,"Messages arrive twice under load","Messages arrive once under load","Load results are absent"),
      (0,"The collector reports a regression that remains open","The collector reports that the old defect was fixed","The collector lacks a validation report"),
      (3,"The module now traps during install","The module installs successfully","The installer has no test summary")
    ]
def examples():
    for j,(area,bad,good,unknown) in enumerate(groups()):
        for i,(line,action) in enumerate([(bad,1),(good,0),(unknown,2),(bad,1),(good,1),(good,2)]):
            n=1000*((i+7*j)%9)
            failed=int(i==4 and j%3==0)
            limits='tighter' if i==4 and j%3==1 else 'unchanged'
            tests='missing' if i==3 or i==5 else 'different' if i==4 and j%3==2 else 'matched'
            check=3 if limits=='tighter' else 2 if tests=='different' else area
            yield f"{area} {check} {action}\t{line}\tFleet {n} to {n+1000} bp. Subnet runs {(13*j+7*i)%97+1} ok, {failed} failed. Limits {limits}. Tests {tests}.\n"
if __name__=='__main__':
    dest=Path('build/23')
    dest.mkdir(parents=True,exist_ok=True)
    base=Path('sgm2/train.tsv').read_text()
    rows=''.join(examples())
    assert len(set((base+rows).splitlines()))==648
    (dest/'examples.tsv').write_text(base+rows)
    if '--fit' in sys.argv:
        source=Path('build/22/model')
        cached=(source/'build/p5/hidden.f32').read_bytes()
        assert sha256(cached).hexdigest()=='f19368fb122f0adfbb28b002692ac4a918edbb0658b791bf7c85554fa8316496'
        assert base==(source/'build/p5/train.tsv').read_text()
        # The unmodified v2 teacher-forced decoder ignores the five features when extracting hidden states.
        with (dest/'hidden.f32').open('wb') as f:
            f.write(cached)
            f.flush()
            run([str(source/'fit')],input=rows.encode(),stdout=f,check=True,env={**os.environ,'OMP_NUM_THREADS':'7'})
        print('hidden',sha256((dest/'hidden.f32').read_bytes()).hexdigest())
