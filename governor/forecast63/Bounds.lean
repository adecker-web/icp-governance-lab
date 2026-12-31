-- Conditional statements about the event definitions, the cap, and policy timing.
namespace Forecast63

def byTime (issued filed horizon : Nat) : Prop :=
  issued < filed ∧ filed ≤ issued + horizon

theorem noLookahead (issued filed h : Nat) (early : filed ≤ issued) :
    ¬ byTime issued filed h := by
  unfold byTime
  omega

theorem nested (issued filed a b : Nat) (h : a ≤ b)
    (hit : byTime issued filed a) : byTime issued filed b := by
  unfold byTime at *
  omega

theorem settledBeforeTraining (t h seen issued : Nat) (buffer : t + h + 600 ≤ seen)
    (known : seen ≤ issued) : t + h < issued := by omega

theorem subset (sub all : Nat) : min sub all ≤ all := by omega

theorem increasing (a b c d : Nat) (first : a ≤ b) (second : c ≤ d) :
    min a c ≤ min b d := by omega

theorem normalize (a b c d : Nat) (ab : a ≤ b) (bc : b ≤ c) (cd : c ≤ d)
    (endCap : d ≤ 1000000) :
    a + (b - a) + (c - b) + (d - c) + (1000000 - d) = 1000000 := by omega

theorem delayCannotAccelerate (arrival wait deadline : Nat)
    (checked : arrival + wait ≤ deadline) : arrival ≤ deadline := by omega

theorem noNewPermission (model verified : Bool)
    (ok : (model && verified) = true) : model = true := by
  cases model <;> simp_all
end Forecast63

#print axioms Forecast63.noLookahead
#print axioms Forecast63.nested
#print axioms Forecast63.settledBeforeTraining
#print axioms Forecast63.subset
#print axioms Forecast63.increasing
#print axioms Forecast63.normalize
#print axioms Forecast63.delayCannotAccelerate
#print axioms Forecast63.noNewPermission
