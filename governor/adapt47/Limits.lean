import Release
open SSGI.Curriculum
set_option autoImplicit false
namespace Drift

def allows (r x : Profile) : Bool :=
  decide (r.evidence ≤ x.evidence ∧ r.checks ≤ x.checks ∧
    r.outsideProvider ≤ x.outsideProvider ∧ r.outsideOwner ≤ x.outsideOwner ∧
    r.families ≤ x.families ∧ r.approvals ≤ x.approvals ∧ r.supporting ≤ x.supporting)

theorem panelQuery (r : Profile) (p : Panel) (seven : p.seats.length = 7) :
    infer r p = allows r (SSGI.Curriculum.measure p) := by
  simp [infer, allows, seven]

theorem lengthBound {xs ys : List Nat} (nd : xs.Nodup) (sub : xs ⊆ ys) :
    xs.length ≤ ys.length := by
  induction xs generalizing ys with
  | nil => simp
  | cons x xs ih =>
    obtain ⟨hx, rest⟩ := List.nodup_cons.mp nd
    have hmem : x ∈ ys := sub (by simp)
    have hlen := List.length_erase_of_mem hmem
    have hpos := List.length_pos_of_mem hmem
    have h := ih (ys := ys.erase x) rest (by
      intro v hv
      have ne : v ≠ x := by intro e; exact hx (e ▸ hv)
      exact (List.mem_erase_of_ne ne).mpr (sub (List.mem_cons_of_mem x hv)))
    rw [List.length_cons]
    omega

/-- A query and its two continuations. Both queries and guesses are drawn from A. -/
inductive Tree (A : Type) where
  | leaf (v : A)
  | ask (q : A) (yes no : Tree A)

variable {A : Type}

def walk (f : A → Bool) : Tree A → A
  | .leaf v => v
  | .ask q y n => if f q then walk f y else walk f n

def height : Tree A → Nat
  | .leaf _ => 0
  | .ask _ y n => max (height y) (height n) + 1

def cost (f : A → Bool) : Tree A → Nat
  | .leaf _ => 0
  | .ask q y n => (if f q then cost f y else cost f n) + 1

theorem budget (f : A → Bool) (t : Tree A) : cost f t ≤ height t := by
  induction t with
  | leaf => simp [cost, height]
  | ask q y n hy hn => simp only [cost, height]; split <;> omega

def leaves : Tree A → List A
  | .leaf v => [v]
  | .ask _ y n => leaves y ++ leaves n

theorem reaches (f : A → Bool) (t : Tree A) : walk f t ∈ leaves t := by
  induction t with
  | leaf => simp [walk, leaves]
  | ask q y n hy hn =>
    simp only [walk, leaves, List.mem_append]
    split
    · exact Or.inl hy
    · exact Or.inr hn

theorem capacity (t : Tree A) : (leaves t).length ≤ 2 ^ height t := by
  induction t with
  | leaf => simp [leaves, height]
  | ask q y n hy hn =>
    simp only [leaves, List.length_append, height, Nat.pow_succ]
    have h₁ := Nat.pow_le_pow_right (n := 2) (by decide) (Nat.le_max_left (height y) (height n))
    have h₂ := Nat.pow_le_pow_right (n := 2) (by decide) (Nat.le_max_right (height y) (height n))
    omega

end Drift
#print axioms Drift.panelQuery
#print axioms Drift.lengthBound
#print axioms Drift.budget
#print axioms Drift.reaches
#print axioms Drift.capacity
