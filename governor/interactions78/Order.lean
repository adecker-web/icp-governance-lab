import Std
namespace Interactions78

abbrev Nodes := Nat → Prop
structure Edit where
  add : Nodes
  drop : Nodes

def update (s : Nodes) (q : Edit) : Nodes :=
  fun n => (s n ∨ q.add n) ∧ ¬ q.drop n

def canRemove (s : Nodes) (q : Edit) : Prop :=
  ∀ n, q.drop n → s n

theorem disjoint_commute (s : Nodes) (a b : Edit)
    (ab : ∀ n, a.add n → ¬ b.drop n)
    (ba : ∀ n, b.add n → ¬ a.drop n) :
    update (update s a) b = update (update s b) a := by
  funext n
  apply propext
  unfold update
  have h := ab n
  have g := ba n
  by_cases x : a.drop n <;> by_cases y : b.drop n <;> simp_all [or_assoc, or_comm, or_left_comm]
  · exact fun hb => ba n hb x
  · exact fun ha => ab n ha y

theorem overlapping_removal (s : Nodes) (a b : Edit) (n : Nat)
    (ha : a.drop n) (hb : b.drop n) :
    ¬ canRemove (update s a) b ∧ ¬ canRemove (update s b) a :=
  ⟨fun h => (h n hb).2 ha, fun h => (h n ha).2 hb⟩

theorem dependence (s : Nodes) (a b : Edit) (n : Nat)
    (missing : ¬ s n) (required : b.drop n)
    (added : a.add n) (retained : ¬ a.drop n) :
    ¬ canRemove s b ∧ update s a n :=
  ⟨fun h => missing (h n required), ⟨Or.inr added, retained⟩⟩

def deploy (s : Nat → Nat) (k value : Nat) : Nat → Nat :=
  fun i => if i = k then value else s i

theorem different_versions (s : Nat → Nat) (k a b : Nat) (h : a ≠ b) :
    deploy (deploy s k a) k b ≠ deploy (deploy s k b) k a := by
  intro equal
  apply h
  simpa [deploy] using congrFun equal.symm k

theorem independent_keys (s : Nat → Nat) (k j a b : Nat) (h : k ≠ j) :
    deploy (deploy s k a) j b = deploy (deploy s j b) k a := by
  funext i
  by_cases atK : i = k
  · subst i
    simp [deploy,h]
  · simp [deploy,atK]

-- One stop option, plus each unused choice followed by a smaller tree.
def branches : Nat → Nat
  | 0 => 1
  | n + 1 => 1 + (n+1) * branches n

theorem count_four : branches 4 = 65 := by decide

def review (prior : Nat) (uncertain : Bool) : Nat :=
  if prior = 1 then 1 else if prior = 0 ∧ uncertain = false then 0 else 2

theorem preserve_hold (u : Bool) : review 1 u = 1 := by simp [review]
theorem preserve_defer (u : Bool) : review 2 u = 2 := by simp [review]
theorem uncertainty (p : Nat) : review p true ≠ 0 := by
  unfold review
  split <;> simp

end Interactions78
