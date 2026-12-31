import Std
set_option autoImplicit false
namespace Learn60

-- Reply r packs question r/2 and answer r%2.
def errors (t : Nat) : List Nat → Nat
  | [] => 0
  | r::rs => (if t.testBit (r/2) == (r%2 == 1) then 0 else 1) + errors t rs

def keep (d rs : List Nat) : List Nat := d.filter fun t => errors t rs ≤ 2

def settle (f : Nat → Nat) (d rs : List Nat) : Option Nat :=
  match keep d rs with
  | [] => none
  | a::xs => if xs.all (fun x => f x == f a) then some (f a) else none

theorem survives (d rs : List Nat) (t : Nat) (h : t ∈ d) (b : errors t rs ≤ 2) :
    t ∈ keep d rs := List.mem_filter.mpr ⟨h, by simpa using b⟩

theorem correct (f : Nat → Nat) (d rs : List Nat) (t v : Nat) (h : t ∈ d)
    (b : errors t rs ≤ 2) (done : settle f d rs = some v) : f t = v := by
  have ok := survives d rs t h b
  unfold settle at done
  cases l : keep d rs with
  | nil => rw [l] at ok; contradiction
  | cons a xs =>
    rw [l] at done ok
    simp only at done
    split at done
    · rename_i agree
      have eq := Option.some.inj done
      rcases List.mem_cons.mp ok with rfl | mem
      · exact eq
      · exact (beq_iff_eq.mp (List.all_eq_true.mp agree t mem)).trans eq
    · contradiction

def grant (t : Nat) : Nat :=
  let m := t % 16 ||| t / 16
  if m.testBit 0 && !m.testBit 1 && !(m.testBit 2 && m.testBit 3) then 1 else 0

theorem noSupport (f : Nat → Nat) (d rs : List Nat) (h : keep d rs = []) :
    settle f d rs = none := by simp [settle,h]
theorem conflict : settle grant [0,1] [0,1,0,1] = none := by decide
theorem missing : settle grant [0,1,2,5,8] [] = none := by decide
theorem impossible : settle grant [0,1] [0,1,0,1,0,1] = none := by decide
theorem threeWrong : grant 2 = 0 ∧ errors 2 [1,1,1] = 3 ∧
    settle grant [0,1,2,5,8] [1,1,1] = some 1 := by decide

def checked (d rs : List Nat) (t : Nat) : Bool :=
  rs.length ≤ 8 && rs.all (· < (if d == [0,1] then 2 else 8)) &&
    errors t rs == 2 && keep d rs == [t]

#print axioms Learn60.survives
#print axioms Learn60.correct
#print axioms Learn60.noSupport
#print axioms Learn60.conflict
#print axioms Learn60.missing
#print axioms Learn60.impossible
#print axioms Learn60.threeWrong
end Learn60
