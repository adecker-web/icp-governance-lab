namespace Watch125
-- Whole-second model. These results do not certify a clock, a build or a network query.
def opportunities (w b h : Nat) := min 3600 (w - b - h)

theorem cutoff (w b h t : Nat) (slot : t < 3600) :
    t < opportunities w b h ↔ t + b + h < w := by
  unfold opportunities
  omega

theorem tightens (w b h extra : Nat) :
    opportunities w b (h + extra) ≤ opportunities w b h := by
  unfold opportunities
  omega

theorem full (w b h : Nat) :
    opportunities w b h = 3600 ↔ 3599 + b + h < w := by
  unfold opportunities
  omega

def witnessed (first prep seen second initial current : Nat)
    (openBefore openAfter sameIdentity built : Bool) : Prop :=
  first ≤ prep ∧ prep ≤ seen ∧ seen < second ∧ second < initial ∧ second < current ∧
  openBefore ∧ openAfter ∧ sameIdentity ∧ built

theorem beforeBoth (a b c d x y : Nat) (p q r s : Bool)
    (good : witnessed a b c d x y p q r s) : c < min x y := by
  unfold witnessed at good
  omega

theorem noMissingBuild (a b c d x y : Nat) (p q r : Bool) :
    ¬ witnessed a b c d x y p q r false := by simp [witnessed]

theorem noLateCredit (a b c d x y : Nat) (p q r s : Bool) (late : x ≤ c ∨ y ≤ c) :
    ¬ witnessed a b c d x y p q r s := by
  intro good
  have earlier := beforeBoth a b c d x y p q r s good
  omega

-- A veto can remove a prior approval, never create one.
def permit (prior missing : Bool) := prior && !missing
theorem priorRequired (p m : Bool) (h : permit p m = true) :
    p = true ∧ m = false := by simpa [permit] using h
end Watch125
