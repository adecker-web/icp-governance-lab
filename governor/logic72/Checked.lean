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

namespace Logic72
set_option maxRecDepth 5000
set_option maxHeartbeats 3000000
theorem meaning_0 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_1 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_2 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_3 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_4 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_5 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem meaning_6 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_7 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_8 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_9 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_10 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_11 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem meaning_12 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_13 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_14 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_15 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_16 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_17 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem meaning_18 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_19 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_20 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_21 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_22 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_23 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem meaning_24 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_25 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_26 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_27 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_28 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_29 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem meaning_30 : ((List.range 6).filter (fun k => agrees k 1 0 0)) = [0] := by decide
theorem meaning_31 : ((List.range 6).filter (fun k => agrees k 0 1 0)) = [1] := by decide
theorem meaning_32 : ((List.range 6).filter (fun k => agrees k 0 0 1)) = [2] := by decide
theorem meaning_33 : ((List.range 6).filter (fun k => agrees k 0 1 1)) = [3] := by decide
theorem meaning_34 : ((List.range 6).filter (fun k => agrees k 1 0 1)) = [4] := by decide
theorem meaning_35 : ((List.range 6).filter (fun k => agrees k 1 1 0)) = [5] := by decide
theorem refute_0 : literal 0 2 ≠ true ∧ literal 5 2 = true := by decide
theorem refute_1 : literal 5 2 ≠ false ∧ literal 4 2 = false := by decide
theorem refute_2 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_3 : literal 4 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_4 : literal 3 4 ≠ false ∧ literal 1 4 = false := by decide
theorem refute_5 : literal 2 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_6 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_7 : literal 5 2 ≠ false ∧ literal 4 2 = false := by decide
theorem refute_8 : literal 0 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_9 : literal 3 2 ≠ false ∧ literal 2 2 = false := by decide
theorem refute_10 : literal 4 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_11 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_12 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_13 : literal 2 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_14 : literal 0 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_15 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_16 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_17 : literal 1 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_18 : literal 0 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_19 : literal 4 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_20 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_21 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_22 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_23 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_24 : literal 1 4 ≠ true ∧ literal 3 4 = true := by decide
theorem refute_25 : literal 3 2 ≠ false ∧ literal 2 2 = false := by decide
theorem refute_26 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_27 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_28 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_29 : literal 5 2 ≠ false ∧ literal 4 2 = false := by decide
theorem refute_30 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_31 : literal 3 2 ≠ false ∧ literal 2 2 = false := by decide
theorem refute_32 : literal 4 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_33 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_34 : literal 0 4 ≠ true ∧ literal 4 4 = true := by decide
theorem refute_35 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_36 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_37 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_38 : literal 1 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_39 : literal 0 2 ≠ true ∧ literal 5 2 = true := by decide
theorem refute_40 : literal 5 2 ≠ false ∧ literal 4 2 = false := by decide
theorem refute_41 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_42 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_43 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_44 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_45 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_46 : literal 3 2 ≠ false ∧ literal 2 2 = false := by decide
theorem refute_47 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_48 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_49 : literal 5 2 ≠ false ∧ literal 4 2 = false := by decide
theorem refute_50 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_51 : literal 3 4 ≠ false ∧ literal 1 4 = false := by decide
theorem refute_52 : literal 1 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_53 : literal 0 2 ≠ true ∧ literal 5 2 = true := by decide
theorem refute_54 : literal 3 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_55 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_56 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_57 : literal 5 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_58 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_59 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_60 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_61 : literal 0 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_62 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_63 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_64 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_65 : literal 4 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_66 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_67 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_68 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_69 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_70 : literal 4 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_71 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_72 : literal 3 4 ≠ false ∧ literal 1 4 = false := by decide
theorem refute_73 : literal 2 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_74 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_75 : literal 0 4 ≠ true ∧ literal 4 4 = true := by decide
theorem refute_76 : literal 4 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_77 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_78 : literal 0 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_79 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_80 : literal 4 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_81 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_82 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_83 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_84 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_85 : literal 5 1 ≠ false ∧ literal 3 1 = false := by decide
theorem refute_86 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_87 : literal 0 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_88 : literal 1 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_89 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_90 : literal 0 4 ≠ true ∧ literal 4 4 = true := by decide
theorem refute_91 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_92 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_93 : literal 4 4 ≠ false ∧ literal 0 4 = false := by decide
theorem refute_94 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_95 : literal 5 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_96 : literal 2 2 ≠ true ∧ literal 1 2 = true := by decide
theorem refute_97 : literal 2 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_98 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
theorem refute_99 : literal 4 1 ≠ false ∧ literal 2 1 = false := by decide
theorem refute_100 : literal 0 1 ≠ false ∧ literal 1 1 = false := by decide
theorem refute_101 : literal 3 1 ≠ true ∧ literal 0 1 = true := by decide
theorem refute_102 : literal 1 1 ≠ true ∧ literal 5 1 = true := by decide
theorem refute_103 : literal 1 1 ≠ true ∧ literal 4 1 = true := by decide
def r_p902469907_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 2 s)))
theorem check_p902469907_0 : represents r_p902469907_0 160 160 0 = true := by decide
def r_p63173895_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 4 s) || (literal 0 s))))
theorem check_p63173895_0 : represents r_p63173895_0 68 68 0 = true := by decide
def r_p991367547_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 1 s) && (literal 3 s))))
theorem check_p991367547_0 : represents r_p991367547_0 244 244 0 = true := by decide
def r_p448093670_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) && (literal 1 s)))
theorem check_p448093670_0 : represents r_p448093670_0 192 192 0 = true := by decide
def r_p939727489_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 1 s) (literal 2 s) (literal 0 s)))
theorem check_p939727489_0 : represents r_p939727489_0 232 232 0 = true := by decide
def r_p925886220_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || (literal 0 s)))
theorem check_p925886220_0 : represents r_p925886220_0 0 250 0 = true := by decide
def r_p626549513_0 (s : Nat) (p : Bool) : Bool := ((!((literal 1 s) && (literal 0 s))) || p)
theorem check_p626549513_0 : represents r_p626549513_0 136 255 0 = true := by decide
def r_p438458116_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 1 s) (literal 0 s) (literal 2 s)))
theorem check_p438458116_0 : represents r_p438458116_0 232 232 0 = true := by decide
def r_p590201871_0 (s : Nat) (p : Bool) : Bool := (p == (literal 2 s))
theorem check_p590201871_0 : represents r_p590201871_0 240 240 0 = true := by decide
def r_p153873802_0 (s : Nat) (p : Bool) : Bool := ((!(literal 0 s)) || p) && ((!(literal 2 s)) || (!p))
theorem check_p153873802_0 : represents r_p153873802_0 170 15 160 = true := by decide
theorem conflict_p153873802 : r_p153873802_0 5 false = false ∧ r_p153873802_0 5 true = false := by decide
def r_p746691308_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem check_p746691308_0 : represents r_p746691308_0 80 80 0 = true := by decide
def r_p189446154_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && (literal 1 s)) && (literal 2 s)))
theorem check_p189446154_0 : represents r_p189446154_0 128 128 0 = true := by decide
def r_p208942226_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 0 s))
theorem check_p208942226_0 : represents r_p208942226_0 0 170 0 = true := by decide
def r_p247074899_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || (literal 1 s)))
theorem check_p247074899_0 : represents r_p247074899_0 252 252 0 = true := by decide
def r_p589080509_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) && (literal 1 s))) || p)
theorem check_p589080509_0 : represents r_p589080509_0 136 255 0 = true := by decide
def r_p98788595_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) && (literal 2 s)))
theorem check_p98788595_0 : represents r_p98788595_0 224 224 0 = true := by decide
def r_p98788595_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && (literal 2 s))))
theorem check_p98788595_1 : represents r_p98788595_1 234 234 0 = true := by decide
theorem scope_p98788595 : (r_p98788595_0 1 true ≠ r_p98788595_1 1 true) ∨ (r_p98788595_0 1 false ≠ r_p98788595_1 1 false) := by decide
def r_p85758065_0 (s : Nat) (p : Bool) : Bool := (p == (literal 1 s))
theorem check_p85758065_0 : represents r_p85758065_0 204 204 0 = true := by decide
def r_p254392608_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 1 s)))
theorem check_p254392608_0 : represents r_p254392608_0 238 238 0 = true := by decide
def r_p443896719_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 2 s)))
theorem check_p443896719_0 : represents r_p443896719_0 250 250 0 = true := by decide
def r_p584824912_0 (s : Nat) (p : Bool) : Bool := (p == (literal 1 s))
theorem check_p584824912_0 : represents r_p584824912_0 204 204 0 = true := by decide
def r_p113976751_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) || (literal 0 s)) || (literal 1 s)))
theorem check_p113976751_0 : represents r_p113976751_0 254 254 0 = true := by decide
def r_p796356242_0 (s : Nat) (p : Bool) : Bool := (p == (literal 0 s))
theorem check_p796356242_0 : represents r_p796356242_0 170 170 0 = true := by decide
def r_p146573384_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) || (literal 0 s)))
theorem check_p146573384_0 : represents r_p146573384_0 238 238 0 = true := by decide
def r_p932893978_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || (literal 1 s)))
theorem check_p932893978_0 : represents r_p932893978_0 0 252 0 = true := by decide
def r_p539503368_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || (literal 1 s)))
theorem check_p539503368_0 : represents r_p539503368_0 252 252 0 = true := by decide
def r_p396632508_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || (literal 0 s)))
theorem check_p396632508_0 : represents r_p396632508_0 0 250 0 = true := by decide
def r_p256785684_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) || (literal 0 s)) && (literal 1 s)))
theorem check_p256785684_0 : represents r_p256785684_0 200 200 0 = true := by decide
def r_p256785684_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 0 s) && (literal 1 s))))
theorem check_p256785684_1 : represents r_p256785684_1 248 248 0 = true := by decide
theorem scope_p256785684 : (r_p256785684_0 4 true ≠ r_p256785684_1 4 true) ∨ (r_p256785684_0 4 false ≠ r_p256785684_1 4 false) := by decide
def r_p622677048_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 2 s))
theorem check_p622677048_0 : represents r_p622677048_0 0 240 0 = true := by decide
def r_p734151446_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 2 s) && (literal 4 s))))
theorem check_p734151446_0 : represents r_p734151446_0 186 186 0 = true := by decide
def r_p77142889_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 0 s) (literal 1 s) (literal 2 s)))
theorem check_p77142889_0 : represents r_p77142889_0 232 232 0 = true := by decide
def r_p839009008_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) || (literal 2 s)))
theorem check_p839009008_0 : represents r_p839009008_0 252 252 0 = true := by decide
def r_p460175123_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 1 s)) || (literal 2 s)))
theorem check_p460175123_0 : represents r_p460175123_0 254 254 0 = true := by decide
def r_p308736210_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) && (literal 0 s)))
theorem check_p308736210_0 : represents r_p308736210_0 136 136 0 = true := by decide
def r_p356925483_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && (literal 0 s)) && (literal 2 s)))
theorem check_p356925483_0 : represents r_p356925483_0 128 128 0 = true := by decide
def r_p636026674_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 1 s))))
theorem check_p636026674_0 : represents r_p636026674_0 48 48 0 = true := by decide
def r_p714404741_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) && (literal 0 s))) || p)
theorem check_p714404741_0 : represents r_p714404741_0 160 255 0 = true := by decide
def r_p879988870_0 (s : Nat) (p : Bool) : Bool := (p == (literal 1 s))
theorem check_p879988870_0 : represents r_p879988870_0 204 204 0 = true := by decide
def r_p839816370_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 5 s) || (literal 0 s))))
theorem check_p839816370_0 : represents r_p839816370_0 80 80 0 = true := by decide
def r_p968865731_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 1 s))
theorem check_p968865731_0 : represents r_p968865731_0 0 204 0 = true := by decide
def r_p486633583_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 2 s))
theorem check_p486633583_0 : represents r_p486633583_0 0 240 0 = true := by decide
def r_p748924244_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 2 s)))
theorem check_p748924244_0 : represents r_p748924244_0 250 250 0 = true := by decide
def r_p440548680_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) || (literal 0 s)) && (literal 2 s)))
theorem check_p440548680_0 : represents r_p440548680_0 224 224 0 = true := by decide
def r_p440548680_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) || ((literal 0 s) && (literal 2 s))))
theorem check_p440548680_1 : represents r_p440548680_1 236 236 0 = true := by decide
theorem scope_p440548680 : (r_p440548680_0 2 true ≠ r_p440548680_1 2 true) ∨ (r_p440548680_0 2 false ≠ r_p440548680_1 2 false) := by decide
def r_p443697300_0 (s : Nat) (p : Bool) : Bool := ((!((literal 0 s) && (literal 2 s))) || p)
theorem check_p443697300_0 : represents r_p443697300_0 160 255 0 = true := by decide
def r_p494406262_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && (literal 1 s)) && (literal 0 s)))
theorem check_p494406262_0 : represents r_p494406262_0 128 128 0 = true := by decide
def r_p87680866_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || (literal 2 s)))
theorem check_p87680866_0 : represents r_p87680866_0 0 250 0 = true := by decide
def r_p924861827_0 (s : Nat) (p : Bool) : Bool := (p == (literal 2 s))
theorem check_p924861827_0 : represents r_p924861827_0 240 240 0 = true := by decide
def r_p711499793_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || (literal 0 s)))
theorem check_p711499793_0 : represents r_p711499793_0 250 250 0 = true := by decide
def r_p680804736_0 (s : Nat) (p : Bool) : Bool := ((!(literal 0 s)) || p) && ((!(literal 1 s)) || (!p))
theorem check_p680804736_0 : represents r_p680804736_0 170 51 136 = true := by decide
theorem conflict_p680804736 : r_p680804736_0 3 false = false ∧ r_p680804736_0 3 true = false := by decide
def r_p703431630_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) || (literal 2 s)) && (literal 1 s)))
theorem check_p703431630_0 : represents r_p703431630_0 200 200 0 = true := by decide
def r_p703431630_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 2 s) && (literal 1 s))))
theorem check_p703431630_1 : represents r_p703431630_1 234 234 0 = true := by decide
theorem scope_p703431630 : (r_p703431630_0 1 true ≠ r_p703431630_1 1 true) ∨ (r_p703431630_0 1 false ≠ r_p703431630_1 1 false) := by decide
def r_p115593614_0 (s : Nat) (p : Bool) : Bool := ((!(literal 1 s)) || p) && ((!(literal 0 s)) || (!p))
theorem check_p115593614_0 : represents r_p115593614_0 204 85 136 = true := by decide
theorem conflict_p115593614 : r_p115593614_0 3 false = false ∧ r_p115593614_0 3 true = false := by decide
def r_p681069940_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || (literal 1 s)))
theorem check_p681069940_0 : represents r_p681069940_0 0 238 0 = true := by decide
def r_p620147884_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 1 s)))
theorem check_p620147884_0 : represents r_p620147884_0 238 238 0 = true := by decide
def r_p321639040_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 2 s)))
theorem check_p321639040_0 : represents r_p321639040_0 160 160 0 = true := by decide
def r_p478903029_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 3 s) || (literal 1 s))))
theorem check_p478903029_0 : represents r_p478903029_0 34 34 0 = true := by decide
def r_p652884521_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || (literal 1 s)))
theorem check_p652884521_0 : represents r_p652884521_0 252 252 0 = true := by decide
def r_p529448026_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 2 s)))
theorem check_p529448026_0 : represents r_p529448026_0 160 160 0 = true := by decide
def r_p453679091_0 (s : Nat) (p : Bool) : Bool := (p == (literal 2 s))
theorem check_p453679091_0 : represents r_p453679091_0 240 240 0 = true := by decide
def r_p570498852_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) && (literal 1 s)))
theorem check_p570498852_0 : represents r_p570498852_0 192 192 0 = true := by decide
def r_p947544536_0 (s : Nat) (p : Bool) : Bool := ((!(literal 2 s)) || p) && ((!(literal 0 s)) || (!p))
theorem check_p947544536_0 : represents r_p947544536_0 240 85 160 = true := by decide
theorem conflict_p947544536 : r_p947544536_0 5 false = false ∧ r_p947544536_0 5 true = false := by decide
def r_p207275044_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && (literal 0 s)) && (literal 1 s)))
theorem check_p207275044_0 : represents r_p207275044_0 128 128 0 = true := by decide
def r_p167517726_0 (s : Nat) (p : Bool) : Bool := (p == (literal 0 s))
theorem check_p167517726_0 : represents r_p167517726_0 170 170 0 = true := by decide
def r_p277682167_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) && (literal 1 s)))
theorem check_p277682167_0 : represents r_p277682167_0 192 192 0 = true := by decide
def r_p179644178_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) || (literal 0 s)) && (literal 1 s)))
theorem check_p179644178_0 : represents r_p179644178_0 200 200 0 = true := by decide
def r_p179644178_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 0 s) && (literal 1 s))))
theorem check_p179644178_1 : represents r_p179644178_1 248 248 0 = true := by decide
theorem scope_p179644178 : (r_p179644178_0 4 true ≠ r_p179644178_1 4 true) ∨ (r_p179644178_0 4 false ≠ r_p179644178_1 4 false) := by decide
def r_p750722793_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || ((literal 1 s) && (literal 5 s))))
theorem check_p750722793_0 : represents r_p750722793_0 174 174 0 = true := by decide
def r_p369200069_0 (s : Nat) (p : Bool) : Bool := ((!(literal 2 s)) || p) && ((!(literal 1 s)) || (!p))
theorem check_p369200069_0 : represents r_p369200069_0 240 51 192 = true := by decide
theorem conflict_p369200069 : r_p369200069_0 6 false = false ∧ r_p369200069_0 6 true = false := by decide
def r_p308152919_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) || ((literal 0 s) && (literal 5 s))))
theorem check_p308152919_0 : represents r_p308152919_0 206 206 0 = true := by decide
def r_p536033365_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 2 s)))
theorem check_p536033365_0 : represents r_p536033365_0 250 250 0 = true := by decide
def r_p466154139_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 1 s)))
theorem check_p466154139_0 : represents r_p466154139_0 136 136 0 = true := by decide
def r_p579694199_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 0 s) && (literal 4 s))))
theorem check_p579694199_0 : represents r_p579694199_0 242 242 0 = true := by decide
def r_p594237494_0 (s : Nat) (p : Bool) : Bool := (p == (majority (literal 2 s) (literal 0 s) (literal 1 s)))
theorem check_p594237494_0 : represents r_p594237494_0 232 232 0 = true := by decide
def r_p51101122_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) || (literal 2 s)) || (literal 0 s)))
theorem check_p51101122_0 : represents r_p51101122_0 254 254 0 = true := by decide
def r_p301576696_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) && (literal 1 s))) || p)
theorem check_p301576696_0 : represents r_p301576696_0 192 255 0 = true := by decide
def r_p135595642_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 1 s) && (literal 2 s)))
theorem check_p135595642_0 : represents r_p135595642_0 192 192 0 = true := by decide
def r_p733911326_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 1 s)))
theorem check_p733911326_0 : represents r_p733911326_0 136 136 0 = true := by decide
def r_p348278359_0 (s : Nat) (p : Bool) : Bool := ((!(literal 2 s)) || p) && ((!(literal 0 s)) || (!p))
theorem check_p348278359_0 : represents r_p348278359_0 240 85 160 = true := by decide
theorem conflict_p348278359 : r_p348278359_0 5 false = false ∧ r_p348278359_0 5 true = false := by decide
def r_p493852891_0 (s : Nat) (p : Bool) : Bool := (p == (!((literal 3 s) || (literal 2 s))))
theorem check_p493852891_0 : represents r_p493852891_0 10 10 0 = true := by decide
def r_p169486702_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 0 s) && (literal 4 s))))
theorem check_p169486702_0 : represents r_p169486702_0 242 242 0 = true := by decide
def r_p7133036_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 2 s)))
theorem check_p7133036_0 : represents r_p7133036_0 160 160 0 = true := by decide
def r_p542690450_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) || (literal 1 s)))
theorem check_p542690450_0 : represents r_p542690450_0 238 238 0 = true := by decide
def r_p311953643_0 (s : Nat) (p : Bool) : Bool := (p == (literal 2 s))
theorem check_p311953643_0 : represents r_p311953643_0 240 240 0 = true := by decide
def r_p511399813_0 (s : Nat) (p : Bool) : Bool := ((!((literal 2 s) && (literal 0 s))) || p)
theorem check_p511399813_0 : represents r_p511399813_0 160 255 0 = true := by decide
def r_p64828381_0 (s : Nat) (p : Bool) : Bool := (p == ((literal 0 s) && (literal 1 s)))
theorem check_p64828381_0 : represents r_p64828381_0 136 136 0 = true := by decide
def r_p911170406_0 (s : Nat) (p : Bool) : Bool := (p == (literal 1 s))
theorem check_p911170406_0 : represents r_p911170406_0 204 204 0 = true := by decide
def r_p965887657_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 2 s))
theorem check_p965887657_0 : represents r_p965887657_0 0 240 0 = true := by decide
def r_p109720307_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) || (literal 1 s)) && (literal 0 s)))
theorem check_p109720307_0 : represents r_p109720307_0 168 168 0 = true := by decide
def r_p109720307_1 (s : Nat) (p : Bool) : Bool := (p == ((literal 2 s) || ((literal 1 s) && (literal 0 s))))
theorem check_p109720307_1 : represents r_p109720307_1 248 248 0 = true := by decide
theorem scope_p109720307 : (r_p109720307_0 4 true ≠ r_p109720307_1 4 true) ∨ (r_p109720307_0 4 false ≠ r_p109720307_1 4 false) := by decide
def r_p386274537_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) || (literal 0 s)) || (literal 2 s)))
theorem check_p386274537_0 : represents r_p386274537_0 254 254 0 = true := by decide
def r_p499573200_0 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || (literal 0 s)))
theorem check_p499573200_0 : represents r_p499573200_0 0 238 0 = true := by decide
def r_p473424142_0 (s : Nat) (p : Bool) : Bool := (p == (literal 0 s))
theorem check_p473424142_0 : represents r_p473424142_0 170 170 0 = true := by decide
def r_p589971307_0 (s : Nat) (p : Bool) : Bool := (p == (literal 0 s))
theorem check_p589971307_0 : represents r_p589971307_0 170 170 0 = true := by decide
def r_p666133635_0 (s : Nat) (p : Bool) : Bool := ((!p) || (literal 0 s))
theorem check_p666133635_0 : represents r_p666133635_0 0 170 0 = true := by decide
end Logic72
