import Std
namespace Replan83

inductive Guard where
  | hold
  | defer
  deriving DecidableEq

def guard (earlier current : Guard) : Guard :=
  if earlier = .hold ∨ current = .hold then .hold else .defer

theorem cannot_release_hold (g : Guard) : guard .hold g = .hold ∧ guard g .hold = .hold := by
  simp [guard]

def ready (age : Nat) (newer changed pending checks : Bool) : Bool :=
  age ≤ 120 && newer && changed && !pending && checks

theorem missing_blocks (a : Nat) (u c p : Bool) : ready a u c p false = false := by
  simp [ready]

theorem expired_blocks (a : Nat) (u c p b : Bool) (h : a > 120) :
    ready a u c p b = false := by
  simp [ready, Nat.not_le.mpr h]

def recovers (done seen goal : Nat) : Bool :=
  done < seen && seen < goal

theorem residual_only (done seen goal : Nat) (h : recovers done seen goal = true) :
    done < seen ∧ 0 < goal - seen ∧ seen + (goal - seen) = goal := by
  simp [recovers] at h
  omega

def keep (before change add remove : Bool) : Bool :=
  if change then (before && !remove) || add else before

theorem unrelated (p a r : Bool) : keep p false a r = p := by rfl

def lost (wasAdded wasRemoved present : Bool) :=
  (wasAdded && !present) || (wasRemoved && present)

theorem protect_prefix (a r p : Bool) (h : lost a r p = false) :
    (a = true → p = true) ∧ (r = true → p = false) := by
  cases a <;> cases r <;> cases p <;> simp_all [lost]

def price (base extra probability : Nat) :=
  base + 2 * min 10000 (extra * probability)

theorem one_step (base p : Nat) : price base 0 p = base := by simp [price]

theorem higher_risk (base extra p q : Nat) (h : p ≤ q) :
    price base extra p ≤ price base extra q := by
  have hm := Nat.mul_le_mul_left extra h
  unfold price
  omega

theorem bound (base n p : Nat) : base ≤ price base n p ∧ price base n p ≤ base + 20000 := by
  unfold price
  omega

def choose (current challenger : Nat) := if challenger < current then challenger else current

theorem cheaper (a b : Nat) : choose a b ≤ a ∧ choose a b ≤ b := by
  unfold choose
  split <;> omega

theorem ranking (xs : List Nat) (start : Nat) :
    xs.foldl choose start ≤ start ∧ ∀ v ∈ xs, xs.foldl choose start ≤ v := by
  induction xs generalizing start with
  | nil => simp
  | cons x xs ih =>
    have step := ih (choose start x)
    have pair := cheaper start x
    rw [List.foldl_cons]
    constructor
    · exact Nat.le_trans step.1 pair.1
    · intro v hv
      rcases List.mem_cons.mp hv with h | h
      · subst v
        exact Nat.le_trans step.1 pair.2
      · exact step.2 v h
end Replan83
