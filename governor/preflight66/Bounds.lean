-- Declarative contracts and timing implications. No theorem assumes an actual rollback.
namespace Preflight66

def permits (cap load : Nat) : Prop := load ≤ cap

theorem lowerTest (cap : Nat) : permits cap (cap - 1) := by unfold permits; omega

theorem atTest (cap : Nat) : permits cap cap := by unfold permits; omega

theorem upperTest (cap : Nat) : ¬ permits cap (cap + 1) := by unfold permits; omega

theorem separates (old next : Nat) (reduced : next < old) :
    permits old (next+1) ∧ ¬ permits next (next+1) := by unfold permits; omega

theorem minimal (old next x : Nat) (prior : permits old x) (lost : ¬ permits next x) :
    next+1 ≤ x ∧ next < old := by unfold permits at *; omega

theorem witnessExists (old next : Nat) :
    (∃ x, permits old x ∧ ¬ permits next x) ↔ next < old := by
  constructor
  · rintro ⟨x, a, b⟩
    exact (minimal old next x a b).2
  · intro h
    exact ⟨next+1, separates old next h⟩

theorem relaxation (old next load : Nat) (raised : old ≤ next) (ok : permits old load) :
    permits next load := by unfold permits at *; omega

theorem staticMiss (old next ref : Nat) (h : ref ≤ next) (cut : next < old) :
    permits next ref ∧ (∃ x, permits old x ∧ ¬ permits next x) :=
  ⟨h, (witnessExists old next).2 cut⟩

theorem preFiling (record stamp filed vote : Nat)
    (ordered : record ≤ stamp) (early : stamp < filed) (valid : filed ≤ vote) :
    record < filed ∧ stamp < vote := by omega

theorem tieExcluded (stamp filing : Nat) (tie : stamp = filing) :
    ¬ stamp < filing := by omega

theorem headStart (stamp filed vote : Nat) (early : stamp < filed) (order : filed ≤ vote) :
    vote-stamp = (filed-stamp)+(vote-filed) := by omega

theorem sameRevision (a b c : String) (input : a = b) (candidate : b = c) : a = c :=
  Eq.trans input candidate

end Preflight66
#print axioms Preflight66.lowerTest
#print axioms Preflight66.atTest
#print axioms Preflight66.upperTest
#print axioms Preflight66.separates
#print axioms Preflight66.minimal
#print axioms Preflight66.witnessExists
#print axioms Preflight66.relaxation
#print axioms Preflight66.staticMiss
#print axioms Preflight66.preFiling
#print axioms Preflight66.tieExcluded
#print axioms Preflight66.headStart
#print axioms Preflight66.sameRevision
