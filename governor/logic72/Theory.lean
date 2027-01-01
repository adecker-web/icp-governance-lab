import Std
namespace Logic72
-- "Only if" is an upper bound. An "if" rule is a lower bound.
def accepts (lo hi p : Prop) : Prop := (lo → p) ∧ (p → hi)

theorem combine (l u l' u' p : Prop) :
    (accepts l u p ∧ accepts l' u' p) ↔ accepts (l ∨ l') (u ∧ u') p := by
  unfold accepts
  constructor
  · rintro ⟨⟨h,k⟩,⟨i,j⟩⟩
    exact ⟨fun e => e.elim h i,fun a => ⟨k a,j a⟩⟩
  · rintro ⟨h,k⟩
    exact ⟨⟨fun a => h (.inl a),fun a => (k a).1⟩,⟨fun a => h (.inr a),fun a => (k a).2⟩⟩

theorem required_is_not_sufficient : accepts False True False ∧ accepts False True True := by
  simp [accepts]

theorem conflict (p : Prop) : ¬ accepts True False p := fun h => h.2 (h.1 trivial)

-- The actual facts must still be in the set of completions. The proof makes
-- no claim about what the English author meant or how the facts were acquired.
theorem allCompletions {α : Type} (actual : α) (ok lo hi : α → Prop)
    (consistent : ok actual) (p : Prop) (follows : accepts (lo actual) (hi actual) p) :
    ((∀ s, ok s → lo s) → p) ∧ ((∀ s, ok s → ¬ hi s) → ¬ p) :=
  ⟨fun h => follows.1 (h actual consistent),fun h hp => h actual consistent (follows.2 hp)⟩

def bit (n j : Nat) : Bool := n.testBit j
def literal (i n : Nat) : Bool :=
  if i < 3 then bit n i else !(bit n (i - 3))

def agrees (h a b c : Nat) : Bool :=
  (literal h 1 == (a == 1)) && (literal h 2 == (b == 1)) && (literal h 4 == (c == 1))

def majority (a b c : Bool) : Bool := (a && b) || (a && c) || (b && c)
def represents (r : Nat → Bool → Bool) (lo hi bad : Nat) : Bool :=
  (List.range 8).all (fun s =>
    ((r s false) == (!(bit lo s))) &&
    ((r s true) == bit hi s) &&
    ((!(r s false || r s true)) == bit bad s))

end Logic72
