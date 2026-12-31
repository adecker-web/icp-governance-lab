set_option autoImplicit false
namespace Reports52

def err (x y : Bool) : Nat := if x = y then 0 else 1
def apart {n : Nat} (x y : Fin n → Bool) : Nat := match n with
 | 0 => 0
 | m+1 => err (x 0) (y 0) + apart (n := m) (fun i => x i.succ) (fun i => y i.succ)

theorem binary (x y z : Bool) : err x z ≤ err x y + err z y := by
  cases x <;> cases y <;> cases z <;> decide

theorem triangle {n : Nat} (x y z : Fin n → Bool) :
    apart x z ≤ apart x y + apart z y := by
  induction n with
  | zero => simp [apart]
  | succ n ih =>
    have a := binary (x 0) (y 0) (z 0)
    have b := ih (fun i => x i.succ) (fun i => y i.succ) (fun i => z i.succ)
    simp only [apart]
    omega

theorem impossible {n : Nat} (x y z : Fin n → Bool)
    (sep : 3 ≤ apart x z) (one : apart x y ≤ 1) (other : apart z y ≤ 1) : False := by
  have h := triangle x y z
  omega

theorem certified {W A : Type} {n : Nat} (answers : W → Fin n → Bool)
    (decision : W → A) (claim actual : W) (seen : Fin n → Bool)
    (checked : ∀ z, decision z ≠ decision claim → 3 ≤ apart (answers claim) (answers z))
    (truth : apart (answers actual) seen ≤ 1)
    (accepted : apart (answers claim) seen ≤ 1) :
    decision actual = decision claim := by
  apply Classical.byContradiction
  intro h
  exact impossible _ _ _ (checked actual h) accepted truth

theorem rejectRival {n : Nat} (x y z : Fin n → Bool)
    (sep : 3 ≤ apart x z) (one : apart z y ≤ 1) : 1 < apart x y := by
  have h := triangle x y z
  omega

theorem ambiguity {A : Type} {n : Nat} (a b : A) (conflict : a ≠ b)
    (x z seen : Fin n → Bool) (hx : apart x seen ≤ 1) (hz : apart z seen ≤ 1) :
    ¬ ∃ decide : (Fin n → Bool) → A,
        (∀ v, apart x v ≤ 1 → decide v = a) ∧ (∀ v, apart z v ≤ 1 → decide v = b) := by
  rintro ⟨f, h, k⟩
  exact conflict ((h seen hx).symm.trans (k seen hz))

theorem twoIsInsufficient :
    ∃ x z seen : Fin 2 → Bool, apart x z = 2 ∧ apart x seen ≤ 1 ∧ apart z seen ≤ 1 := by
  exact ⟨fun _ => false, fun _ => true, fun i => decide (i.val = 0), by decide⟩

end Reports52
#print axioms Reports52.binary
#print axioms Reports52.triangle
#print axioms Reports52.impossible
#print axioms Reports52.certified
#print axioms Reports52.rejectRival
#print axioms Reports52.ambiguity
#print axioms Reports52.twoIsInsufficient
