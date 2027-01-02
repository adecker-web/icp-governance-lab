namespace Mix108

def select (p q raw : Nat) (guard absent : Bool) : Nat :=
  if absent then min p q else if guard then max (min p q) raw else raw

theorem kernel (p a b : Nat) (h : a ≤ b) (hb : 0 < b) :
    p * a / b ≤ p := by
  have m := Nat.mul_le_mul_left p h
  exact (Nat.le_of_mul_le_mul_right (Nat.le_trans (Nat.div_mul_le_self _ _) m) hb)

theorem mixture (p a b c d i j k l : Nat) (ha : a ≤ p) (hb : b ≤ p)
    (hc : c ≤ p) (hd : d ≤ p) (hw : 0 < i+j+k+l) :
    (a*i + b*j + c*k + d*l) / (i+j+k+l) ≤ p := by
  apply Nat.le_of_mul_le_mul_right _ hw
  refine Nat.le_trans (Nat.div_mul_le_self _ _) ?_
  rw [Nat.mul_add, Nat.mul_add, Nat.mul_add]
  exact Nat.add_le_add (Nat.add_le_add (Nat.add_le_add
    (Nat.mul_le_mul_right i ha) (Nat.mul_le_mul_right j hb))
    (Nat.mul_le_mul_right k hc)) (Nat.mul_le_mul_right l hd)

theorem bounded (p q raw : Nat) (guard absent : Bool) (h : raw ≤ p) :
    select p q raw guard absent ≤ p := by
  cases guard <;> cases absent <;> simp [select] <;> omega

theorem preserve (p q raw : Nat) (absent : Bool) (hp : 5000 ≤ p) (hq : 5000 ≤ q) :
    5000 ≤ select p q raw true absent := by
  cases absent <;> simp [select] <;> omega

theorem gate (p q raw : Nat) (h : raw ≤ p) :
    select p q raw true false > raw ↔ raw < p ∧ raw < q := by
  simp [select] <;> omega

theorem rank_tie (a b : Nat) (rivals : List Nat) (eq : a = b) :
    (rivals.filter (fun x => x > a)).length + 1 =
    (rivals.filter (fun x => x > b)).length + 1 := by rw [eq]

end Mix108
