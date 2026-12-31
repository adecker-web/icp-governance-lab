import Std
/- The bounds below assume independent clause ranks and correct inputs.
   The reader and network are outside these statements. -/
namespace Challenge69
inductive Call where | proceed | hold | defer deriving DecidableEq
open Call

def combine : Call → Call → Call
  | hold, _ | _, hold => hold
  | defer, _ | _, defer => defer
  | _, _ => proceed

theorem noRelease (a b : Call) :
    combine a b = proceed ↔ a = proceed ∧ b = proceed := by
  cases a <;> cases b <;> simp [combine]

theorem preserveHold (b : Call) : combine hold b = hold := by
  cases b <;> rfl

def answer (grant ban : Nat) : Call :=
  if grant > ban then proceed else if ban > 0 then hold else defer

theorem robustGrant {grant ban minGrant maxBan : Nat}
    (allow : minGrant > maxBan) (hg : minGrant ≤ grant) (hb : ban ≤ maxBan) :
    answer grant ban = proceed := by
  unfold answer
  split <;> first | rfl | omega

theorem robustHold {grant ban maxGrant minBan : Nat}
    (block : minBan ≥ maxGrant) (positive : minBan > 0)
    (hg : grant ≤ maxGrant) (hb : minBan ≤ ban) : answer grant ban = hold := by
  unfold answer
  split
  · omega
  · split <;> first | rfl | omega

-- When the two adverse endpoints are both attainable, they witness the
-- need for more evidence unless there is no applicable rule at all.
theorem unresolved {g0 g1 b0 b1 : Nat} (lo : g0 ≤ b1)
    (hi : b0 = 0 ∨ b0 < g1) (positive : 0 < g1 ∨ 0 < b1) :
    answer g0 b1 ≠ answer g1 b0 := by
  unfold answer
  repeat' first | split | omega | decide

theorem hiddenPair {α : Type} (f : α → Call) {x y : α} (same : x = y) :
    f x ≠ proceed ∨ f y = proceed := by
  subst y
  by_cases h : f x = proceed
  · exact Or.inr h
  · exact Or.inl h
end Challenge69
