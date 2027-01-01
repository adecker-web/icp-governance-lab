import Std
namespace Transitions77

-- Each theorem concerns the specified field. No theorem assumes the network executes a request.
abbrev Members := Nat → Prop
def replace (prior add remove : Members) : Members :=
  fun n => (prior n ∨ add n) ∧ ¬ remove n

theorem removed (p a r : Members) (n : Nat) (h : r n) : ¬ replace p a r n :=
  fun included => included.2 h

theorem added (p a r : Members) (n : Nat) (ha : a n) (hr : ¬ r n) :
    replace p a r n := ⟨Or.inr ha, hr⟩

theorem unrelated (p a r : Members) (n : Nat) (ha : ¬ a n) (hr : ¬ r n) :
    replace p a r n ↔ p n := by simp [replace, ha, hr]

theorem no_extra (p a r : Members) (n : Nat) (h : replace p a r n) : p n ∨ a n := h.1

def deploy (p : Nat → Nat) (subnet revision : Nat) : Nat → Nat :=
  fun s => if s = subnet then revision else p s

theorem targeted (p : Nat → Nat) (s v : Nat) : deploy p s v s = v := by simp [deploy]
theorem isolated (p : Nat → Nat) (s t v : Nat) (h : t ≠ s) : deploy p s v t = p t := by
  simp [deploy, h]

structure Engine where
  old : Nat
  next : Nat
  progress : Nat

def compatible (p q : Engine) : Prop :=
  p.progress ≤ 10000 ∧ q.progress ≤ 10000 ∧
  ((p.old = q.old ∧ p.next = q.next) ∨ (p.progress = 0 ∧ q.old = p.old) ∨
   (p.progress = 10000 ∧ q.old = p.next))

theorem split_keeps_versions (p q : Engine) (h : compatible p q)
    (l : 0 < p.progress) (u : p.progress < 10000) :
    p.old = q.old ∧ p.next = q.next := by
  rcases h.2.2 with v | h | h
  · exact v
  · exact (Nat.ne_of_gt l h.1).elim
  · exact (Nat.ne_of_lt u h.1).elim

theorem new_pair_starts_from_active (p q : Engine) (h : compatible p q)
    (c : ¬ (p.old = q.old ∧ p.next = q.next)) :
    (p.progress = 0 ∧ q.old = p.old) ∨ (p.progress = 10000 ∧ q.old = p.next) :=
  h.2.2.resolve_left c

inductive Operation where
  | motion
  | write (result : Nat)

def change (op : Operation) (state : Nat) : Nat :=
  match op with
  | .motion => state
  | .write v => v

theorem no_motion_write (v : Nat) : change .motion v = v := rfl

def review (signals : List Nat) (prior supported : Bool) : Nat :=
  if 1 ∈ signals then 1
  else if signals.length = 10 ∧ (∀ x ∈ signals, x = 0) ∧ prior = false ∧ supported = true then 0 else 2

theorem hold (s : List Nat) (p ok : Bool) (stop : 1 ∈ s) : review s p ok = 1 := by
  simp [review, stop]

theorem defer (s : List Nat) (p ok : Bool) (stop : review s p true = 2) :
    review s p ok = 2 := by
  by_cases h : 1 ∈ s
  · simp [review, h] at stop
  · cases ok <;> simp_all [review]

theorem unsupported (s : List Nat) (p : Bool) : review s p false ≠ 0 := by
  unfold review
  split <;> simp

end Transitions77
