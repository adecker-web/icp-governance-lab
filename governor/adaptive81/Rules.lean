import Std
namespace Adaptive81

-- These lemmas specify the policy for one rollout or one membership bit.
def stage (current target : Nat) : Nat := min (current + 2000) target

theorem advance (c t : Nat) (h : c < t) :
    c < stage c t ∧ stage c t ≤ t ∧ stage c t ≤ c + 2000 := by
  unfold stage
  omega

def delayed (current target : Nat) : Nat :=
  if current < target then stage current target else current

theorem never_reduce (c t : Nat) : c ≤ delayed c t := by
  unfold delayed stage
  split <;> omega

theorem completed (c t : Nat) (h : t ≤ c) : delayed c t = c := by
  exact if_neg (Nat.not_lt.mpr h)

def addBit (present add : Bool) : Bool := add && !present
def dropBit (present remove : Bool) : Bool := remove && present
def revise (present add remove : Bool) : Bool :=
  (present && !(dropBit present remove)) || addBit present add

theorem preserve_unrelated (p : Bool) : revise p false false = p := by
  cases p <;> decide

theorem desired (p a r : Bool) (h : (a && r) = false) :
    revise p a r = ((p && !r) || a) := by
  cases p <;> cases a <;> cases r <;> simp_all [revise, addBit, dropBit]

theorem minimal (p a r : Bool) :
    (addBit p a || dropBit p r) = (p != revise p a r) := by
  cases p <;> cases a <;> cases r <;> decide

theorem idempotent (p a r : Bool) (h : (a && r) = false) :
    revise (revise p a r) a r = revise p a r := by
  cases p <;> cases a <;> cases r <;> simp_all [revise, addBit, dropBit]

def guard (held : Bool) : Nat := if held then 1 else 2
theorem no_grant (b : Bool) : guard b ≠ 0 := by cases b <;> decide
theorem hold : guard true = 1 := by decide
end Adaptive81
