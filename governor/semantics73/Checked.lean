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

namespace Semantics73
open Logic72
set_option maxRecDepth 5000
set_option maxHeartbeats 4000000
def registry (h : Nat) : List Bool := (List.range 8).map (fun i => literal h i)
theorem exceptions (x y : Prop) : (x ∧ ¬ y) → (y → False) := fun e => e.2
theorem different {α : Type} (a b : α → Bool) (s : α) (h : a s ≠ b s) : a ≠ b := by
  intro e
  exact h (congrFun e s)
def old_0_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 1 s) (literal 0 s) (literal 2 s)))
theorem bounds_old_0_0 : represents old_0_0 232 232 0 = true := by decide
def old_0_1 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 1 s) (literal 0 s) (literal 2 s)))
theorem bounds_old_0_1 : represents old_0_1 232 232 0 = true := by decide
def old_0_2 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 0 s) (literal 1 s) (literal 2 s)))
theorem bounds_old_0_2 : represents old_0_2 232 232 0 = true := by decide
def old_0_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && (literal 1 s)) || ((literal 2 s) && ((literal 0 s) || (literal 1 s)))))
theorem bounds_old_0_3 : represents old_0_3 232 232 0 = true := by decide
def old_1_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem bounds_old_1_0 : represents old_1_0 80 80 0 = true := by decide
def old_1_1 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem bounds_old_1_1 : represents old_1_1 80 80 0 = true := by decide
def old_1_2 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) && (!(literal 0 s))))
theorem bounds_old_1_2 : represents old_1_2 80 80 0 = true := by decide
def old_1_3 (s : Nat) (p : Bool) : Bool := (p == (!((!(literal 2 s)) || (literal 0 s))))
theorem bounds_old_1_3 : represents old_1_3 80 80 0 = true := by decide
def old_2_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 0 s) (literal 1 s) (literal 2 s)))
theorem bounds_old_2_0 : represents old_2_0 232 232 0 = true := by decide
def old_2_1 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 0 s) (literal 1 s) (literal 2 s)))
theorem bounds_old_2_1 : represents old_2_1 232 232 0 = true := by decide
def old_2_2 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 1 s) (literal 0 s) (literal 2 s)))
theorem bounds_old_2_2 : represents old_2_2 232 232 0 = true := by decide
def old_2_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && (literal 2 s)) || ((literal 0 s) && ((literal 1 s) || (literal 2 s)))))
theorem bounds_old_2_3 : represents old_2_3 232 232 0 = true := by decide
def old_3_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 1 s))))
theorem bounds_old_3_0 : represents old_3_0 48 48 0 = true := by decide
def old_3_1 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 1 s))))
theorem bounds_old_3_1 : represents old_3_1 48 48 0 = true := by decide
def old_3_2 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) && (!(literal 1 s))))
theorem bounds_old_3_2 : represents old_3_2 48 48 0 = true := by decide
def old_3_3 (s : Nat) (p : Bool) : Bool := (p == (!((!(literal 2 s)) || (literal 1 s))))
theorem bounds_old_3_3 : represents old_3_3 48 48 0 = true := by decide
def old_4_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem bounds_old_4_0 : represents old_4_0 80 80 0 = true := by decide
def old_4_1 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem bounds_old_4_1 : represents old_4_1 80 80 0 = true := by decide
def old_4_2 (s : Nat) (p : Bool) : Bool := (p == ((!(literal 0 s)) && (literal 2 s)))
theorem bounds_old_4_2 : represents old_4_2 80 80 0 = true := by decide
def old_4_3 (s : Nat) (p : Bool) : Bool := (p == (!((literal 0 s) || (!(literal 2 s)))))
theorem bounds_old_4_3 : represents old_4_3 80 80 0 = true := by decide
def old_5_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && (literal 5 s))))
theorem bounds_old_5_0 : represents old_5_0 174 174 0 = true := by decide
def old_5_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && (literal 5 s))))
theorem bounds_old_5_1 : represents old_5_1 174 174 0 = true := by decide
def old_5_2 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && (!(literal 2 s)))))
theorem bounds_old_5_2 : represents old_5_2 174 174 0 = true := by decide
def old_5_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 0 s) || (!(literal 2 s)))))
theorem bounds_old_5_3 : represents old_5_3 174 174 0 = true := by decide
theorem unique_0 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_0_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_0_0 : represents p_0_0 17 17 0 = true := by decide
theorem unique_1 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_1_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 1 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_1_0 : represents p_1_0 0 170 0 = true := by decide
theorem unique_2 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_2_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 2 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_2_0 : represents p_2_0 0 250 0 = true := by decide
theorem unique_3 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_3_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 0 s) && (!(literal 1 s)))))) || p)
theorem bounds_p_3_0 : represents p_3_0 216 255 0 = true := by decide
theorem unique_4 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_4_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 5 s))))))
theorem bounds_p_4_0 : represents p_4_0 234 234 0 = true := by decide
def p_4_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 5 s)))))
theorem bounds_p_4_1 : represents p_4_1 234 234 0 = true := by decide
def p_4_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 5 s)))))
theorem bounds_p_4_2 : represents p_4_2 224 224 0 = true := by decide
def p_4_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 5 s))))
theorem bounds_p_4_3 : represents p_4_3 224 224 0 = true := by decide
def p_4_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 5 s))))
theorem bounds_p_4_4 : represents p_4_4 224 224 0 = true := by decide
theorem distinct_4_0_2 : (p_4_0 1 false ≠ p_4_2 1 false) ∨ (p_4_0 1 true ≠ p_4_2 1 true) := by decide
theorem unique_5 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_5_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_5_0 : represents p_5_0 252 51 204 = true := by decide
theorem conflict_5 : p_5_0 2 false = false ∧ p_5_0 2 true = false := by decide
theorem unique_6 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_6_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 0 s) || (!(literal 1 s)))) && (!(literal 2 s))))
theorem bounds_p_6_0 : represents p_6_0 11 11 0 = true := by decide
theorem unique_7 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_7_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem bounds_p_7_0 : represents p_7_0 0 205 0 = true := by decide
theorem unique_8 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_8_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 5 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem bounds_p_8_0 : represents p_8_0 0 205 0 = true := by decide
theorem unique_9 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_9_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 0 s)) && (!((literal 1 s) && (!(literal 1 s)))))) || p)
theorem bounds_p_9_0 : represents p_9_0 250 255 0 = true := by decide
theorem unique_10 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_10_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 5 s))))))
theorem bounds_p_10_0 : represents p_10_0 234 234 0 = true := by decide
def p_10_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 5 s)))))
theorem bounds_p_10_1 : represents p_10_1 234 234 0 = true := by decide
def p_10_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 5 s)))))
theorem bounds_p_10_2 : represents p_10_2 224 224 0 = true := by decide
def p_10_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 5 s))))
theorem bounds_p_10_3 : represents p_10_3 224 224 0 = true := by decide
def p_10_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 5 s))))
theorem bounds_p_10_4 : represents p_10_4 224 224 0 = true := by decide
theorem distinct_10_0_2 : (p_10_0 1 false ≠ p_10_2 1 false) ∨ (p_10_0 1 true ≠ p_10_2 1 true) := by decide
theorem unique_11 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_11_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_11_0 : represents p_11_0 238 51 204 = true := by decide
theorem conflict_11 : p_11_0 2 false = false ∧ p_11_0 2 true = false := by decide
theorem unique_12 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_12_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem bounds_p_12_0 : represents p_12_0 0 0 0 = true := by decide
theorem unique_13 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_13_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 1 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem bounds_p_13_0 : represents p_13_0 0 204 0 = true := by decide
theorem unique_14 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_14_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 4 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_14_0 : represents p_14_0 0 187 0 = true := by decide
theorem unique_15 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_15_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_15_0 : represents p_15_0 184 255 0 = true := by decide
theorem unique_16 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_16_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 1 s))))))
theorem bounds_p_16_0 : represents p_16_0 170 170 0 = true := by decide
def p_16_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 1 s)))))
theorem bounds_p_16_1 : represents p_16_1 170 170 0 = true := by decide
def p_16_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 1 s)))))
theorem bounds_p_16_2 : represents p_16_2 32 32 0 = true := by decide
def p_16_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 1 s))))
theorem bounds_p_16_3 : represents p_16_3 34 34 0 = true := by decide
def p_16_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 1 s))))
theorem bounds_p_16_4 : represents p_16_4 32 32 0 = true := by decide
theorem distinct_16_0_2 : (p_16_0 1 false ≠ p_16_2 1 false) ∨ (p_16_0 1 true ≠ p_16_2 1 true) := by decide
theorem distinct_16_0_3 : (p_16_0 3 false ≠ p_16_3 3 false) ∨ (p_16_0 3 true ≠ p_16_3 3 true) := by decide
theorem distinct_16_2_3 : (p_16_2 1 false ≠ p_16_3 1 false) ∨ (p_16_2 1 true ≠ p_16_3 1 true) := by decide
theorem unique_17 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_17_0 (s : Nat) (p : Bool) : Bool := ((!((literal 1 s) || (literal 2 s))) || p) && ((!(literal 2 s)) || (!p))
theorem bounds_p_17_0 : represents p_17_0 252 15 240 = true := by decide
theorem conflict_17 : p_17_0 4 false = false ∧ p_17_0 4 true = false := by decide
theorem unique_18 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_18_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_18_0 : represents p_18_0 0 0 0 = true := by decide
theorem unique_19 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_19_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem bounds_p_19_0 : represents p_19_0 0 204 0 = true := by decide
theorem unique_20 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_20_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_20_0 : represents p_20_0 0 234 0 = true := by decide
theorem unique_21 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_21_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_21_0 : represents p_21_0 184 255 0 = true := by decide
theorem unique_22 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_22_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 3 s))))))
theorem bounds_p_22_0 : represents p_22_0 170 170 0 = true := by decide
def p_22_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 3 s)))))
theorem bounds_p_22_1 : represents p_22_1 170 170 0 = true := by decide
def p_22_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 3 s)))))
theorem bounds_p_22_2 : represents p_22_2 160 160 0 = true := by decide
def p_22_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 3 s))))
theorem bounds_p_22_3 : represents p_22_3 170 170 0 = true := by decide
def p_22_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 3 s))))
theorem bounds_p_22_4 : represents p_22_4 160 160 0 = true := by decide
theorem distinct_22_0_2 : (p_22_0 1 false ≠ p_22_2 1 false) ∨ (p_22_0 1 true ≠ p_22_2 1 true) := by decide
theorem unique_23 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_23_0 (s : Nat) (p : Bool) : Bool := ((!((literal 5 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_23_0 : represents p_23_0 175 85 170 = true := by decide
theorem conflict_23 : p_23_0 1 false = false ∧ p_23_0 1 true = false := by decide
theorem unique_24 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_24_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_24_0 : represents p_24_0 1 1 0 = true := by decide
theorem unique_25 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_25_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem bounds_p_25_0 : represents p_25_0 0 171 0 = true := by decide
theorem unique_26 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_26_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 0 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_26_0 : represents p_26_0 0 170 0 = true := by decide
theorem unique_27 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_27_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_27_0 : represents p_27_0 184 255 0 = true := by decide
theorem unique_28 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_28_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 3 s))))))
theorem bounds_p_28_0 : represents p_28_0 170 170 0 = true := by decide
def p_28_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 3 s)))))
theorem bounds_p_28_1 : represents p_28_1 170 170 0 = true := by decide
def p_28_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 3 s)))))
theorem bounds_p_28_2 : represents p_28_2 160 160 0 = true := by decide
def p_28_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 3 s))))
theorem bounds_p_28_3 : represents p_28_3 170 170 0 = true := by decide
def p_28_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 3 s))))
theorem bounds_p_28_4 : represents p_28_4 160 160 0 = true := by decide
theorem distinct_28_0_2 : (p_28_0 1 false ≠ p_28_2 1 false) ∨ (p_28_0 1 true ≠ p_28_2 1 true) := by decide
theorem unique_29 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_29_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_29_0 : represents p_29_0 170 85 170 = true := by decide
theorem conflict_29 : p_29_0 1 false = false ∧ p_29_0 1 true = false := by decide
theorem unique_30 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_30_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem bounds_p_30_0 : represents p_30_0 0 0 0 = true := by decide
theorem unique_31 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_31_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 2 s) && (!((literal 1 s) || (literal 0 s)))) || (literal 2 s)))
theorem bounds_p_31_0 : represents p_31_0 0 240 0 = true := by decide
theorem unique_32 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_32_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem bounds_p_32_0 : represents p_32_0 0 238 0 = true := by decide
theorem unique_33 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_33_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 2 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_33_0 : represents p_33_0 172 255 0 = true := by decide
theorem unique_34 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_34_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 0 s))))))
theorem bounds_p_34_0 : represents p_34_0 234 234 0 = true := by decide
def p_34_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 0 s)))))
theorem bounds_p_34_1 : represents p_34_1 234 234 0 = true := by decide
def p_34_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 0 s)))))
theorem bounds_p_34_2 : represents p_34_2 64 64 0 = true := by decide
def p_34_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 0 s))))
theorem bounds_p_34_3 : represents p_34_3 64 64 0 = true := by decide
def p_34_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 0 s))))
theorem bounds_p_34_4 : represents p_34_4 64 64 0 = true := by decide
theorem distinct_34_0_2 : (p_34_0 1 false ≠ p_34_2 1 false) ∨ (p_34_0 1 true ≠ p_34_2 1 true) := by decide
theorem unique_35 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_35_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_35_0 : represents p_35_0 238 51 204 = true := by decide
theorem conflict_35 : p_35_0 2 false = false ∧ p_35_0 2 true = false := by decide
theorem unique_36 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_36_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 1 s) || (!(literal 0 s)))) && (!(literal 2 s))))
theorem bounds_p_36_0 : represents p_36_0 12 12 0 = true := by decide
theorem unique_37 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_37_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 2 s) || (literal 0 s)))) || (literal 1 s)))
theorem bounds_p_37_0 : represents p_37_0 0 205 0 = true := by decide
theorem unique_38 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_38_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 4 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem bounds_p_38_0 : represents p_38_0 0 253 0 = true := by decide
theorem unique_39 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_39_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 5 s) && (!(literal 1 s)))))) || p)
theorem bounds_p_39_0 : represents p_39_0 248 255 0 = true := by decide
theorem unique_40 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_40_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 0 s))))))
theorem bounds_p_40_0 : represents p_40_0 234 234 0 = true := by decide
def p_40_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 0 s)))))
theorem bounds_p_40_1 : represents p_40_1 234 234 0 = true := by decide
def p_40_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 0 s)))))
theorem bounds_p_40_2 : represents p_40_2 64 64 0 = true := by decide
def p_40_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 0 s))))
theorem bounds_p_40_3 : represents p_40_3 64 64 0 = true := by decide
def p_40_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 0 s))))
theorem bounds_p_40_4 : represents p_40_4 64 64 0 = true := by decide
theorem distinct_40_0_2 : (p_40_0 1 false ≠ p_40_2 1 false) ∨ (p_40_0 1 true ≠ p_40_2 1 true) := by decide
theorem unique_41 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_41_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_41_0 : represents p_41_0 252 51 204 = true := by decide
theorem conflict_41 : p_41_0 2 false = false ∧ p_41_0 2 true = false := by decide
theorem unique_42 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_42_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_42_0 : represents p_42_0 17 17 0 = true := by decide
theorem unique_43 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_43_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 2 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_43_0 : represents p_43_0 0 170 0 = true := by decide
theorem unique_44 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_44_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 3 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem bounds_p_44_0 : represents p_44_0 0 221 0 = true := by decide
theorem unique_45 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_45_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 1 s)) && (!((literal 2 s) && (!(literal 2 s)))))) || p)
theorem bounds_p_45_0 : represents p_45_0 238 255 0 = true := by decide
theorem unique_46 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_46_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 2 s))))))
theorem bounds_p_46_0 : represents p_46_0 170 170 0 = true := by decide
def p_46_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 2 s)))))
theorem bounds_p_46_1 : represents p_46_1 170 170 0 = true := by decide
def p_46_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 2 s)))))
theorem bounds_p_46_2 : represents p_46_2 0 0 0 = true := by decide
def p_46_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 2 s))))
theorem bounds_p_46_3 : represents p_46_3 10 10 0 = true := by decide
def p_46_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 2 s))))
theorem bounds_p_46_4 : represents p_46_4 0 0 0 = true := by decide
theorem distinct_46_0_2 : (p_46_0 1 false ≠ p_46_2 1 false) ∨ (p_46_0 1 true ≠ p_46_2 1 true) := by decide
theorem distinct_46_0_3 : (p_46_0 5 false ≠ p_46_3 5 false) ∨ (p_46_0 5 true ≠ p_46_3 5 true) := by decide
theorem distinct_46_2_3 : (p_46_2 1 false ≠ p_46_3 1 false) ∨ (p_46_2 1 true ≠ p_46_3 1 true) := by decide
theorem unique_47 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_47_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_47_0 : represents p_47_0 250 85 170 = true := by decide
theorem conflict_47 : p_47_0 1 false = false ∧ p_47_0 1 true = false := by decide
theorem unique_48 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_48_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_48_0 : represents p_48_0 17 17 0 = true := by decide
theorem unique_49 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_49_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_49_0 : represents p_49_0 0 171 0 = true := by decide
theorem unique_50 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_50_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 5 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem bounds_p_50_0 : represents p_50_0 0 205 0 = true := by decide
theorem unique_51 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_51_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_51_0 : represents p_51_0 236 255 0 = true := by decide
theorem unique_52 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_52_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 4 s))))))
theorem bounds_p_52_0 : represents p_52_0 234 234 0 = true := by decide
def p_52_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 4 s)))))
theorem bounds_p_52_1 : represents p_52_1 234 234 0 = true := by decide
def p_52_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 4 s)))))
theorem bounds_p_52_2 : represents p_52_2 192 192 0 = true := by decide
def p_52_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 4 s))))
theorem bounds_p_52_3 : represents p_52_3 200 200 0 = true := by decide
def p_52_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 4 s))))
theorem bounds_p_52_4 : represents p_52_4 192 192 0 = true := by decide
theorem distinct_52_0_2 : (p_52_0 1 false ≠ p_52_2 1 false) ∨ (p_52_0 1 true ≠ p_52_2 1 true) := by decide
theorem distinct_52_0_3 : (p_52_0 1 false ≠ p_52_3 1 false) ∨ (p_52_0 1 true ≠ p_52_3 1 true) := by decide
theorem distinct_52_2_3 : (p_52_2 3 false ≠ p_52_3 3 false) ∨ (p_52_2 3 true ≠ p_52_3 3 true) := by decide
theorem unique_53 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_53_0 (s : Nat) (p : Bool) : Bool := ((!((literal 4 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_53_0 : represents p_53_0 255 51 204 = true := by decide
theorem conflict_53 : p_53_0 2 false = false ∧ p_53_0 2 true = false := by decide
theorem unique_54 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_54_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_54_0 : represents p_54_0 17 17 0 = true := by decide
theorem unique_55 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_55_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_55_0 : represents p_55_0 0 171 0 = true := by decide
theorem unique_56 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_56_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 5 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_56_0 : represents p_56_0 0 171 0 = true := by decide
theorem unique_57 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_57_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_57_0 : represents p_57_0 236 255 0 = true := by decide
theorem unique_58 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_58_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 2 s))))))
theorem bounds_p_58_0 : represents p_58_0 170 170 0 = true := by decide
def p_58_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 2 s)))))
theorem bounds_p_58_1 : represents p_58_1 170 170 0 = true := by decide
def p_58_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 2 s)))))
theorem bounds_p_58_2 : represents p_58_2 0 0 0 = true := by decide
def p_58_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 2 s))))
theorem bounds_p_58_3 : represents p_58_3 10 10 0 = true := by decide
def p_58_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 2 s))))
theorem bounds_p_58_4 : represents p_58_4 0 0 0 = true := by decide
theorem distinct_58_0_2 : (p_58_0 1 false ≠ p_58_2 1 false) ∨ (p_58_0 1 true ≠ p_58_2 1 true) := by decide
theorem distinct_58_0_3 : (p_58_0 5 false ≠ p_58_3 5 false) ∨ (p_58_0 5 true ≠ p_58_3 5 true) := by decide
theorem distinct_58_2_3 : (p_58_2 1 false ≠ p_58_3 1 false) ∨ (p_58_2 1 true ≠ p_58_3 1 true) := by decide
theorem unique_59 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_59_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_59_0 : represents p_59_0 238 51 204 = true := by decide
theorem conflict_59 : p_59_0 2 false = false ∧ p_59_0 2 true = false := by decide
theorem unique_60 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_60_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && ((literal 0 s) || (!(literal 2 s)))) && (!(literal 1 s))))
theorem bounds_p_60_0 : represents p_60_0 32 32 0 = true := by decide
theorem unique_61 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_61_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem bounds_p_61_0 : represents p_61_0 0 170 0 = true := by decide
theorem unique_62 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_62_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 1 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem bounds_p_62_0 : represents p_62_0 0 252 0 = true := by decide
theorem unique_63 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_63_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 2 s) && (!(literal 2 s)))))) || p)
theorem bounds_p_63_0 : represents p_63_0 238 255 0 = true := by decide
theorem unique_64 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_64_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 3 s))))))
theorem bounds_p_64_0 : represents p_64_0 170 170 0 = true := by decide
def p_64_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 3 s)))))
theorem bounds_p_64_1 : represents p_64_1 170 170 0 = true := by decide
def p_64_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 3 s)))))
theorem bounds_p_64_2 : represents p_64_2 160 160 0 = true := by decide
def p_64_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 3 s))))
theorem bounds_p_64_3 : represents p_64_3 170 170 0 = true := by decide
def p_64_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 3 s))))
theorem bounds_p_64_4 : represents p_64_4 160 160 0 = true := by decide
theorem distinct_64_0_2 : (p_64_0 1 false ≠ p_64_2 1 false) ∨ (p_64_0 1 true ≠ p_64_2 1 true) := by decide
theorem unique_65 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_65_0 (s : Nat) (p : Bool) : Bool := ((!((literal 3 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_65_0 : represents p_65_0 255 85 170 = true := by decide
theorem conflict_65 : p_65_0 1 false = false ∧ p_65_0 1 true = false := by decide
theorem unique_66 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_66_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem bounds_p_66_0 : represents p_66_0 1 1 0 = true := by decide
theorem unique_67 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_67_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_67_0 : represents p_67_0 0 171 0 = true := by decide
theorem unique_68 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_68_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 4 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem bounds_p_68_0 : represents p_68_0 0 241 0 = true := by decide
theorem unique_69 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_69_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 0 s) && (!(literal 1 s)))))) || p)
theorem bounds_p_69_0 : represents p_69_0 216 255 0 = true := by decide
theorem unique_70 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_70_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 3 s))))))
theorem bounds_p_70_0 : represents p_70_0 170 170 0 = true := by decide
def p_70_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 3 s)))))
theorem bounds_p_70_1 : represents p_70_1 170 170 0 = true := by decide
def p_70_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 3 s)))))
theorem bounds_p_70_2 : represents p_70_2 160 160 0 = true := by decide
def p_70_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 3 s))))
theorem bounds_p_70_3 : represents p_70_3 170 170 0 = true := by decide
def p_70_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 3 s))))
theorem bounds_p_70_4 : represents p_70_4 160 160 0 = true := by decide
theorem distinct_70_0_2 : (p_70_0 1 false ≠ p_70_2 1 false) ∨ (p_70_0 1 true ≠ p_70_2 1 true) := by decide
theorem unique_71 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_71_0 (s : Nat) (p : Bool) : Bool := ((!((literal 1 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_71_0 : represents p_71_0 204 51 204 = true := by decide
theorem conflict_71 : p_71_0 2 false = false ∧ p_71_0 2 true = false := by decide
theorem unique_72 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_72_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem bounds_p_72_0 : represents p_72_0 64 64 0 = true := by decide
theorem unique_73 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_73_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 2 s) || (literal 0 s)))) || (literal 1 s)))
theorem bounds_p_73_0 : represents p_73_0 0 205 0 = true := by decide
theorem unique_74 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_74_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem bounds_p_74_0 : represents p_74_0 0 251 0 = true := by decide
theorem unique_75 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_75_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 3 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_75_0 : represents p_75_0 168 255 0 = true := by decide
theorem unique_76 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_76_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 5 s))))))
theorem bounds_p_76_0 : represents p_76_0 234 234 0 = true := by decide
def p_76_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 5 s)))))
theorem bounds_p_76_1 : represents p_76_1 234 234 0 = true := by decide
def p_76_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 5 s)))))
theorem bounds_p_76_2 : represents p_76_2 224 224 0 = true := by decide
def p_76_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 5 s))))
theorem bounds_p_76_3 : represents p_76_3 224 224 0 = true := by decide
def p_76_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 5 s))))
theorem bounds_p_76_4 : represents p_76_4 224 224 0 = true := by decide
theorem distinct_76_0_2 : (p_76_0 1 false ≠ p_76_2 1 false) ∨ (p_76_0 1 true ≠ p_76_2 1 true) := by decide
theorem unique_77 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_77_0 (s : Nat) (p : Bool) : Bool := ((!((literal 5 s) || (literal 2 s))) || p) && ((!(literal 2 s)) || (!p))
theorem bounds_p_77_0 : represents p_77_0 255 15 240 = true := by decide
theorem conflict_77 : p_77_0 4 false = false ∧ p_77_0 4 true = false := by decide
theorem unique_78 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_78_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 0 s) || (!(literal 2 s)))) && (!(literal 1 s))))
theorem bounds_p_78_0 : represents p_78_0 34 34 0 = true := by decide
theorem unique_79 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_79_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem bounds_p_79_0 : represents p_79_0 0 204 0 = true := by decide
theorem unique_80 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_80_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 0 s)))))))
theorem bounds_p_80_0 : represents p_80_0 0 241 0 = true := by decide
theorem unique_81 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_81_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 1 s)) && (!((literal 3 s) && (!(literal 2 s)))))) || p)
theorem bounds_p_81_0 : represents p_81_0 234 255 0 = true := by decide
theorem unique_82 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_82_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 1 s))))))
theorem bounds_p_82_0 : represents p_82_0 170 170 0 = true := by decide
def p_82_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 1 s)))))
theorem bounds_p_82_1 : represents p_82_1 170 170 0 = true := by decide
def p_82_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 1 s)))))
theorem bounds_p_82_2 : represents p_82_2 32 32 0 = true := by decide
def p_82_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 1 s))))
theorem bounds_p_82_3 : represents p_82_3 34 34 0 = true := by decide
def p_82_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 1 s))))
theorem bounds_p_82_4 : represents p_82_4 32 32 0 = true := by decide
theorem distinct_82_0_2 : (p_82_0 1 false ≠ p_82_2 1 false) ∨ (p_82_0 1 true ≠ p_82_2 1 true) := by decide
theorem distinct_82_0_3 : (p_82_0 3 false ≠ p_82_3 3 false) ∨ (p_82_0 3 true ≠ p_82_3 3 true) := by decide
theorem distinct_82_2_3 : (p_82_2 1 false ≠ p_82_3 1 false) ∨ (p_82_2 1 true ≠ p_82_3 1 true) := by decide
theorem unique_83 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_83_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 1 s))) || p) && ((!(literal 1 s)) || (!p))
theorem bounds_p_83_0 : represents p_83_0 252 51 204 = true := by decide
theorem conflict_83 : p_83_0 2 false = false ∧ p_83_0 2 true = false := by decide
theorem unique_84 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_84_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem bounds_p_84_0 : represents p_84_0 1 1 0 = true := by decide
theorem unique_85 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_85_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem bounds_p_85_0 : represents p_85_0 0 170 0 = true := by decide
theorem unique_86 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_86_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 2 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem bounds_p_86_0 : represents p_86_0 0 240 0 = true := by decide
theorem unique_87 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_87_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 5 s) && (!(literal 2 s)))))) || p)
theorem bounds_p_87_0 : represents p_87_0 224 255 0 = true := by decide
theorem unique_88 : ((List.range 6).filter (fun j => registry j == [true,true,true,true,false,false,false,false])) = [5] := by decide
def p_88_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 5 s))))))
theorem bounds_p_88_0 : represents p_88_0 234 234 0 = true := by decide
def p_88_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 5 s)))))
theorem bounds_p_88_1 : represents p_88_1 234 234 0 = true := by decide
def p_88_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 5 s)))))
theorem bounds_p_88_2 : represents p_88_2 224 224 0 = true := by decide
def p_88_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 5 s))))
theorem bounds_p_88_3 : represents p_88_3 224 224 0 = true := by decide
def p_88_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 5 s))))
theorem bounds_p_88_4 : represents p_88_4 224 224 0 = true := by decide
theorem distinct_88_0_2 : (p_88_0 1 false ≠ p_88_2 1 false) ∨ (p_88_0 1 true ≠ p_88_2 1 true) := by decide
theorem unique_89 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_89_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_89_0 : represents p_89_0 250 85 170 = true := by decide
theorem conflict_89 : p_89_0 1 false = false ∧ p_89_0 1 true = false := by decide
theorem unique_90 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_90_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem bounds_p_90_0 : represents p_90_0 68 68 0 = true := by decide
theorem unique_91 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_91_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem bounds_p_91_0 : represents p_91_0 0 205 0 = true := by decide
theorem unique_92 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_92_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem bounds_p_92_0 : represents p_92_0 0 238 0 = true := by decide
theorem unique_93 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_93_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 1 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem bounds_p_93_0 : represents p_93_0 236 255 0 = true := by decide
theorem unique_94 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_94_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 4 s))))))
theorem bounds_p_94_0 : represents p_94_0 234 234 0 = true := by decide
def p_94_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 4 s)))))
theorem bounds_p_94_1 : represents p_94_1 234 234 0 = true := by decide
def p_94_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 4 s)))))
theorem bounds_p_94_2 : represents p_94_2 192 192 0 = true := by decide
def p_94_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 4 s))))
theorem bounds_p_94_3 : represents p_94_3 200 200 0 = true := by decide
def p_94_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 4 s))))
theorem bounds_p_94_4 : represents p_94_4 192 192 0 = true := by decide
theorem distinct_94_0_2 : (p_94_0 1 false ≠ p_94_2 1 false) ∨ (p_94_0 1 true ≠ p_94_2 1 true) := by decide
theorem distinct_94_0_3 : (p_94_0 1 false ≠ p_94_3 1 false) ∨ (p_94_0 1 true ≠ p_94_3 1 true) := by decide
theorem distinct_94_2_3 : (p_94_2 3 false ≠ p_94_3 3 false) ∨ (p_94_2 3 true ≠ p_94_3 3 true) := by decide
theorem unique_95 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_95_0 (s : Nat) (p : Bool) : Bool := ((!((literal 3 s) || (literal 2 s))) || p) && ((!(literal 2 s)) || (!p))
theorem bounds_p_95_0 : represents p_95_0 245 15 240 = true := by decide
theorem conflict_95 : p_95_0 4 false = false ∧ p_95_0 4 true = false := by decide
theorem unique_96 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_96_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem bounds_p_96_0 : represents p_96_0 1 1 0 = true := by decide
theorem unique_97 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_97_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem bounds_p_97_0 : represents p_97_0 0 171 0 = true := by decide
theorem unique_98 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_98_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 3 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem bounds_p_98_0 : represents p_98_0 0 239 0 = true := by decide
theorem unique_99 : ((List.range 6).filter (fun j => registry j == [false,false,true,true,false,false,true,true])) = [1] := by decide
def p_99_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 0 s)) && (!((literal 1 s) && (!(literal 1 s)))))) || p)
theorem bounds_p_99_0 : represents p_99_0 250 255 0 = true := by decide
theorem unique_100 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_100_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 2 s))))))
theorem bounds_p_100_0 : represents p_100_0 170 170 0 = true := by decide
def p_100_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 2 s)))))
theorem bounds_p_100_1 : represents p_100_1 170 170 0 = true := by decide
def p_100_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 2 s)))))
theorem bounds_p_100_2 : represents p_100_2 0 0 0 = true := by decide
def p_100_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 2 s))))
theorem bounds_p_100_3 : represents p_100_3 10 10 0 = true := by decide
def p_100_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 2 s))))
theorem bounds_p_100_4 : represents p_100_4 0 0 0 = true := by decide
theorem distinct_100_0_2 : (p_100_0 1 false ≠ p_100_2 1 false) ∨ (p_100_0 1 true ≠ p_100_2 1 true) := by decide
theorem distinct_100_0_3 : (p_100_0 5 false ≠ p_100_3 5 false) ∨ (p_100_0 5 true ≠ p_100_3 5 true) := by decide
theorem distinct_100_2_3 : (p_100_2 1 false ≠ p_100_3 1 false) ∨ (p_100_2 1 true ≠ p_100_3 1 true) := by decide
theorem unique_101 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_101_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) || (literal 0 s))) || p) && ((!(literal 0 s)) || (!p))
theorem bounds_p_101_0 : represents p_101_0 250 85 170 = true := by decide
theorem conflict_101 : p_101_0 1 false = false ∧ p_101_0 1 true = false := by decide
theorem unique_102 : ((List.range 6).filter (fun j => registry j == [false,false,false,false,true,true,true,true])) = [2] := by decide
def p_102_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem bounds_p_102_0 : represents p_102_0 48 48 0 = true := by decide
theorem unique_103 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_103_0 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 0 s) || (literal 1 s)))) || (literal 2 s)))
theorem bounds_p_103_0 : represents p_103_0 0 241 0 = true := by decide
theorem unique_104 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_104_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 0 s)))))))
theorem bounds_p_104_0 : represents p_104_0 0 241 0 = true := by decide
theorem unique_105 : ((List.range 6).filter (fun j => registry j == [true,false,true,false,true,false,true,false])) = [3] := by decide
def p_105_0 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 3 s) && (!(literal 2 s)))))) || p)
theorem bounds_p_105_0 : represents p_105_0 234 255 0 = true := by decide
theorem unique_106 : ((List.range 6).filter (fun j => registry j == [false,true,false,true,false,true,false,true])) = [0] := by decide
def p_106_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && ((literal 2 s) && (!(literal 0 s))))))
theorem bounds_p_106_0 : represents p_106_0 234 234 0 = true := by decide
def p_106_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (((literal 1 s) && (literal 2 s)) && (!(literal 0 s)))))
theorem bounds_p_106_1 : represents p_106_1 234 234 0 = true := by decide
def p_106_2 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && ((literal 2 s) && (!(literal 0 s)))))
theorem bounds_p_106_2 : represents p_106_2 64 64 0 = true := by decide
def p_106_3 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || ((literal 1 s) && (literal 2 s))) && (!(literal 0 s))))
theorem bounds_p_106_3 : represents p_106_3 64 64 0 = true := by decide
def p_106_4 (s : Nat) (p : Bool) : Bool := (p == ((((literal 0 s) || (literal 1 s)) && (literal 2 s)) && (!(literal 0 s))))
theorem bounds_p_106_4 : represents p_106_4 64 64 0 = true := by decide
theorem distinct_106_0_2 : (p_106_0 1 false ≠ p_106_2 1 false) ∨ (p_106_0 1 true ≠ p_106_2 1 true) := by decide
theorem unique_107 : ((List.range 6).filter (fun j => registry j == [true,true,false,false,true,true,false,false])) = [4] := by decide
def p_107_0 (s : Nat) (p : Bool) : Bool := ((!((literal 4 s) || (literal 2 s))) || p) && ((!(literal 2 s)) || (!p))
theorem bounds_p_107_0 : represents p_107_0 243 15 240 = true := by decide
theorem conflict_107 : p_107_0 4 false = false ∧ p_107_0 4 true = false := by decide
end Semantics73
