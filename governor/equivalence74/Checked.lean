import semantics73.Checked
namespace Equivalence74
open Logic72 Semantics73
set_option maxRecDepth 5000
set_option maxHeartbeats 5000000
def matchesDigit (d : Nat) (b : Bool) : Bool := d == 0 || (b == (d == 1))
def cube (n s : Nat) : Bool :=
  matchesDigit (n % 3) (s.testBit 0) && matchesDigit (n / 3 % 3) (s.testBit 1) &&
  matchesDigit (n / 9 % 3) (s.testBit 2)
def readProof (lo hi : List Nat) (s : Nat) (p : Bool) : Bool :=
  if p then hi.any (fun c => cube c s) else !(lo.any (fun c => cube c s))
def same (a b : Nat → Bool → Bool) : Bool :=
  (List.range 8).all (fun s => (a s true == b s true) && (a s false == b s false))
def mayRelease (required complete proved : Bool) (interpretation : Nat) (others : List Nat) : Prop :=
  required = true ∧ complete = true ∧ proved = true ∧ interpretation = 2 ∧ ∀ v ∈ others, v = 0
theorem preserve {r c p : Bool} {i v : Nat} {xs : List Nat} (mem : v ∈ xs) (stop : v ≠ 0) :
    ¬ mayRelease r c p i xs := fun h => stop (h.2.2.2.2 v mem)
theorem neverOverrideHold {r c p : Bool} {xs : List Nat} : ¬ mayRelease r c p 1 xs := by
  intro h
  exact (by decide : (1 : Nat) ≠ 2) h.2.2.2.1

def alt_0 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_0 : same p_0_0 alt_0 = true := by decide
theorem normal_0 : same p_0_0 (readProof [8] [8]) = true := by decide
theorem full_0 : same p_0_0 (readProof [26,17] [26,17]) = true := by decide
theorem different_0_0_0 : p_0_0 0 false ≠ (readProof [17] [8]) 0 false := by decide
theorem different_0_0_1 : p_0_0 1 false ≠ (readProof [8,24] [8]) 1 false := by decide
theorem different_0_0_2 : p_0_0 2 false ≠ (readProof [8,20] [8]) 2 false := by decide
theorem different_0_0_3 : p_0_0 3 false ≠ (readProof [8,22] [8]) 3 false := by decide
theorem different_0_0_4 : p_0_0 4 false ≠ (readProof [26] [8]) 4 false := by decide
theorem different_0_0_5 : p_0_0 5 false ≠ (readProof [8,15] [8]) 5 false := by decide
theorem different_0_0_6 : p_0_0 6 false ≠ (readProof [8,11] [8]) 6 false := by decide
theorem different_0_0_7 : p_0_0 7 false ≠ (readProof [8,13] [8]) 7 false := by decide
theorem different_0_1_0 : p_0_0 0 true ≠ (readProof [8] [17]) 0 true := by decide
theorem different_0_1_1 : p_0_0 1 true ≠ (readProof [8] [8,24]) 1 true := by decide
theorem different_0_1_2 : p_0_0 2 true ≠ (readProof [8] [8,20]) 2 true := by decide
theorem different_0_1_3 : p_0_0 3 true ≠ (readProof [8] [8,22]) 3 true := by decide
theorem different_0_1_4 : p_0_0 4 true ≠ (readProof [8] [26]) 4 true := by decide
theorem different_0_1_5 : p_0_0 5 true ≠ (readProof [8] [8,15]) 5 true := by decide
theorem different_0_1_6 : p_0_0 6 true ≠ (readProof [8] [8,11]) 6 true := by decide
theorem different_0_1_7 : p_0_0 7 true ≠ (readProof [8] [8,13]) 7 true := by decide
def alt_1 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 1 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_1 : same p_1_0 alt_1 = true := by decide
theorem normal_1 : same p_1_0 (readProof [] [1]) = true := by decide
theorem full_1 : same p_1_0 (readProof [] [25,22,16,13]) = true := by decide
theorem different_1_0_0 : p_1_0 0 false ≠ (readProof [26] [1]) 0 false := by decide
theorem different_1_0_1 : p_1_0 1 false ≠ (readProof [25] [1]) 1 false := by decide
theorem different_1_0_2 : p_1_0 2 false ≠ (readProof [23] [1]) 2 false := by decide
theorem different_1_0_3 : p_1_0 3 false ≠ (readProof [22] [1]) 3 false := by decide
theorem different_1_0_4 : p_1_0 4 false ≠ (readProof [17] [1]) 4 false := by decide
theorem different_1_0_5 : p_1_0 5 false ≠ (readProof [16] [1]) 5 false := by decide
theorem different_1_0_6 : p_1_0 6 false ≠ (readProof [14] [1]) 6 false := by decide
theorem different_1_0_7 : p_1_0 7 false ≠ (readProof [13] [1]) 7 false := by decide
theorem different_1_1_0 : p_1_0 0 true ≠ (readProof [] [1,24]) 0 true := by decide
theorem different_1_1_1 : p_1_0 1 true ≠ (readProof [] [4,10]) 1 true := by decide
theorem different_1_1_2 : p_1_0 2 true ≠ (readProof [] [1,21]) 2 true := by decide
theorem different_1_1_3 : p_1_0 3 true ≠ (readProof [] [7,10]) 3 true := by decide
theorem different_1_1_4 : p_1_0 4 true ≠ (readProof [] [1,15]) 4 true := by decide
theorem different_1_1_5 : p_1_0 5 true ≠ (readProof [] [4,19]) 5 true := by decide
theorem different_1_1_6 : p_1_0 6 true ≠ (readProof [] [1,12]) 6 true := by decide
theorem different_1_1_7 : p_1_0 7 true ≠ (readProof [] [7,19]) 7 true := by decide
def alt_2 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 2 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_2 : same p_2_0 alt_2 = true := by decide
theorem normal_2 : same p_2_0 (readProof [] [1,9]) = true := by decide
theorem full_2 : same p_2_0 (readProof [] [25,22,17,16,14,13]) = true := by decide
theorem different_2_0_0 : p_2_0 0 false ≠ (readProof [26] [1,9]) 0 false := by decide
theorem different_2_0_1 : p_2_0 1 false ≠ (readProof [25] [1,9]) 1 false := by decide
theorem different_2_0_2 : p_2_0 2 false ≠ (readProof [23] [1,9]) 2 false := by decide
theorem different_2_0_3 : p_2_0 3 false ≠ (readProof [22] [1,9]) 3 false := by decide
theorem different_2_0_4 : p_2_0 4 false ≠ (readProof [17] [1,9]) 4 false := by decide
theorem different_2_0_5 : p_2_0 5 false ≠ (readProof [16] [1,9]) 5 false := by decide
theorem different_2_0_6 : p_2_0 6 false ≠ (readProof [14] [1,9]) 6 false := by decide
theorem different_2_0_7 : p_2_0 7 false ≠ (readProof [13] [1,9]) 7 false := by decide
theorem different_2_1_0 : p_2_0 0 true ≠ (readProof [] [1,6,9]) 0 true := by decide
theorem different_2_1_1 : p_2_0 1 true ≠ (readProof [] [4,9]) 1 true := by decide
theorem different_2_1_2 : p_2_0 2 true ≠ (readProof [] [1,3,9]) 2 true := by decide
theorem different_2_1_3 : p_2_0 3 true ≠ (readProof [] [7,9]) 3 true := by decide
theorem different_2_1_4 : p_2_0 4 true ≠ (readProof [] [1,12]) 4 true := by decide
theorem different_2_1_5 : p_2_0 5 true ≠ (readProof [] [4,11,19]) 5 true := by decide
theorem different_2_1_6 : p_2_0 6 true ≠ (readProof [] [1,15]) 6 true := by decide
theorem different_2_1_7 : p_2_0 7 true ≠ (readProof [] [7,11,19]) 7 true := by decide
def alt_3 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 0 s) && (!(literal 1 s)))))) || p)
theorem rewrite_3 : same p_3_0 alt_3 = true := by decide
theorem normal_3 : same p_3_0 (readProof [4,11] [0]) = true := by decide
theorem full_3 : same p_3_0 (readProof [22,17,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_3_0_0 : p_3_0 0 false ≠ (readProof [4,8,11] [0]) 0 false := by decide
theorem different_3_0_1 : p_3_0 1 false ≠ (readProof [4,11,19] [0]) 1 false := by decide
theorem different_3_0_2 : p_3_0 2 false ≠ (readProof [3,11] [0]) 2 false := by decide
theorem different_3_0_3 : p_3_0 3 false ≠ (readProof [11,12] [0]) 3 false := by decide
theorem different_3_0_4 : p_3_0 4 false ≠ (readProof [4,12] [0]) 4 false := by decide
theorem different_3_0_5 : p_3_0 5 false ≠ (readProof [4,9] [0]) 5 false := by decide
theorem different_3_0_6 : p_3_0 6 false ≠ (readProof [4,17] [0]) 6 false := by decide
theorem different_3_0_7 : p_3_0 7 false ≠ (readProof [11,22] [0]) 7 false := by decide
theorem different_3_1_0 : p_3_0 0 true ≠ (readProof [4,11] [1,3,9]) 0 true := by decide
theorem different_3_1_1 : p_3_0 1 true ≠ (readProof [4,11] [2,3,9]) 1 true := by decide
theorem different_3_1_2 : p_3_0 2 true ≠ (readProof [4,11] [1,6,9]) 2 true := by decide
theorem different_3_1_3 : p_3_0 3 true ≠ (readProof [4,11] [2,6,9]) 3 true := by decide
theorem different_3_1_4 : p_3_0 4 true ≠ (readProof [4,11] [1,3,18]) 4 true := by decide
theorem different_3_1_5 : p_3_0 5 true ≠ (readProof [4,11] [2,3,18]) 5 true := by decide
theorem different_3_1_6 : p_3_0 6 true ≠ (readProof [4,11] [1,6,18]) 6 true := by decide
theorem different_3_1_7 : p_3_0 7 true ≠ (readProof [4,11] [2,6,18]) 7 true := by decide
def alt_6 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 0 s) || (!(literal 1 s)))) && (!(literal 2 s))))
theorem rewrite_6 : same p_6_0 alt_6 = true := by decide
theorem normal_6 : same p_6_0 (readProof [19,24] [19,24]) = true := by decide
theorem full_6 : same p_6_0 (readProof [26,25,22] [26,25,22]) = true := by decide
theorem different_6_0_0 : p_6_0 0 false ≠ (readProof [19] [19,24]) 0 false := by decide
theorem different_6_0_1 : p_6_0 1 false ≠ (readProof [22,26] [19,24]) 1 false := by decide
theorem different_6_0_2 : p_6_0 2 false ≠ (readProof [18] [19,24]) 2 false := by decide
theorem different_6_0_3 : p_6_0 3 false ≠ (readProof [24] [19,24]) 3 false := by decide
theorem different_6_0_4 : p_6_0 4 false ≠ (readProof [8,19] [19,24]) 4 false := by decide
theorem different_6_0_5 : p_6_0 5 false ≠ (readProof [7,19,24] [19,24]) 5 false := by decide
theorem different_6_0_6 : p_6_0 6 false ≠ (readProof [14,19,24] [19,24]) 6 false := by decide
theorem different_6_0_7 : p_6_0 7 false ≠ (readProof [4,24] [19,24]) 7 false := by decide
theorem different_6_1_0 : p_6_0 0 true ≠ (readProof [19,24] [19]) 0 true := by decide
theorem different_6_1_1 : p_6_0 1 true ≠ (readProof [19,24] [22,26]) 1 true := by decide
theorem different_6_1_2 : p_6_0 2 true ≠ (readProof [19,24] [18]) 2 true := by decide
theorem different_6_1_3 : p_6_0 3 true ≠ (readProof [19,24] [24]) 3 true := by decide
theorem different_6_1_4 : p_6_0 4 true ≠ (readProof [19,24] [8,19]) 4 true := by decide
theorem different_6_1_5 : p_6_0 5 true ≠ (readProof [19,24] [7,19,24]) 5 true := by decide
theorem different_6_1_6 : p_6_0 6 true ≠ (readProof [19,24] [14,19,24]) 6 true := by decide
theorem different_6_1_7 : p_6_0 7 true ≠ (readProof [19,24] [4,24]) 7 true := by decide
def alt_7 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem rewrite_7 : same p_7_0 alt_7 = true := by decide
theorem normal_7 : same p_7_0 (readProof [] [3,20]) = true := by decide
theorem full_7 : same p_7_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_7_0_0 : p_7_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_7_0_1 : p_7_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_7_0_2 : p_7_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_7_0_3 : p_7_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_7_0_4 : p_7_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_7_0_5 : p_7_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_7_0_6 : p_7_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_7_0_7 : p_7_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_7_1_0 : p_7_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_7_1_1 : p_7_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_7_1_2 : p_7_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_7_1_3 : p_7_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_7_1_4 : p_7_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_7_1_5 : p_7_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_7_1_6 : p_7_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_7_1_7 : p_7_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_8 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 5 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem rewrite_8 : same p_8_0 alt_8 = true := by decide
theorem normal_8 : same p_8_0 (readProof [] [3,20]) = true := by decide
theorem full_8 : same p_8_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_8_0_0 : p_8_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_8_0_1 : p_8_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_8_0_2 : p_8_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_8_0_3 : p_8_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_8_0_4 : p_8_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_8_0_5 : p_8_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_8_0_6 : p_8_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_8_0_7 : p_8_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_8_1_0 : p_8_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_8_1_1 : p_8_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_8_1_2 : p_8_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_8_1_3 : p_8_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_8_1_4 : p_8_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_8_1_5 : p_8_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_8_1_6 : p_8_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_8_1_7 : p_8_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_9 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 0 s)) && (!((literal 1 s) && (!(literal 1 s)))))) || p)
theorem rewrite_9 : same p_9_0 alt_9 = true := by decide
theorem normal_9 : same p_9_0 (readProof [1,9] [0]) = true := by decide
theorem full_9 : same p_9_0 (readProof [25,22,17,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_9_0_0 : p_9_0 0 false ≠ (readProof [1,6,9] [0]) 0 false := by decide
theorem different_9_0_1 : p_9_0 1 false ≠ (readProof [4,9] [0]) 1 false := by decide
theorem different_9_0_2 : p_9_0 2 false ≠ (readProof [1,3,9] [0]) 2 false := by decide
theorem different_9_0_3 : p_9_0 3 false ≠ (readProof [7,9] [0]) 3 false := by decide
theorem different_9_0_4 : p_9_0 4 false ≠ (readProof [1,12] [0]) 4 false := by decide
theorem different_9_0_5 : p_9_0 5 false ≠ (readProof [4,11,19] [0]) 5 false := by decide
theorem different_9_0_6 : p_9_0 6 false ≠ (readProof [1,15] [0]) 6 false := by decide
theorem different_9_0_7 : p_9_0 7 false ≠ (readProof [7,11,19] [0]) 7 false := by decide
theorem different_9_1_0 : p_9_0 0 true ≠ (readProof [1,9] [1,3,9]) 0 true := by decide
theorem different_9_1_1 : p_9_0 1 true ≠ (readProof [1,9] [2,3,9]) 1 true := by decide
theorem different_9_1_2 : p_9_0 2 true ≠ (readProof [1,9] [1,6,9]) 2 true := by decide
theorem different_9_1_3 : p_9_0 3 true ≠ (readProof [1,9] [2,6,9]) 3 true := by decide
theorem different_9_1_4 : p_9_0 4 true ≠ (readProof [1,9] [1,3,18]) 4 true := by decide
theorem different_9_1_5 : p_9_0 5 true ≠ (readProof [1,9] [2,3,18]) 5 true := by decide
theorem different_9_1_6 : p_9_0 6 true ≠ (readProof [1,9] [1,6,18]) 6 true := by decide
theorem different_9_1_7 : p_9_0 7 true ≠ (readProof [1,9] [2,6,18]) 7 true := by decide
def alt_12 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem rewrite_12 : same p_12_0 alt_12 = true := by decide
theorem normal_12 : same p_12_0 (readProof [] []) = true := by decide
theorem full_12 : same p_12_0 (readProof [] []) = true := by decide
theorem different_12_0_0 : p_12_0 0 false ≠ (readProof [26] []) 0 false := by decide
theorem different_12_0_1 : p_12_0 1 false ≠ (readProof [25] []) 1 false := by decide
theorem different_12_0_2 : p_12_0 2 false ≠ (readProof [23] []) 2 false := by decide
theorem different_12_0_3 : p_12_0 3 false ≠ (readProof [22] []) 3 false := by decide
theorem different_12_0_4 : p_12_0 4 false ≠ (readProof [17] []) 4 false := by decide
theorem different_12_0_5 : p_12_0 5 false ≠ (readProof [16] []) 5 false := by decide
theorem different_12_0_6 : p_12_0 6 false ≠ (readProof [14] []) 6 false := by decide
theorem different_12_0_7 : p_12_0 7 false ≠ (readProof [13] []) 7 false := by decide
theorem different_12_1_0 : p_12_0 0 true ≠ (readProof [] [26]) 0 true := by decide
theorem different_12_1_1 : p_12_0 1 true ≠ (readProof [] [25]) 1 true := by decide
theorem different_12_1_2 : p_12_0 2 true ≠ (readProof [] [23]) 2 true := by decide
theorem different_12_1_3 : p_12_0 3 true ≠ (readProof [] [22]) 3 true := by decide
theorem different_12_1_4 : p_12_0 4 true ≠ (readProof [] [17]) 4 true := by decide
theorem different_12_1_5 : p_12_0 5 true ≠ (readProof [] [16]) 5 true := by decide
theorem different_12_1_6 : p_12_0 6 true ≠ (readProof [] [14]) 6 true := by decide
theorem different_12_1_7 : p_12_0 7 true ≠ (readProof [] [13]) 7 true := by decide
def alt_13 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 1 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem rewrite_13 : same p_13_0 alt_13 = true := by decide
theorem normal_13 : same p_13_0 (readProof [] [3]) = true := by decide
theorem full_13 : same p_13_0 (readProof [] [23,22,14,13]) = true := by decide
theorem different_13_0_0 : p_13_0 0 false ≠ (readProof [26] [3]) 0 false := by decide
theorem different_13_0_1 : p_13_0 1 false ≠ (readProof [25] [3]) 1 false := by decide
theorem different_13_0_2 : p_13_0 2 false ≠ (readProof [23] [3]) 2 false := by decide
theorem different_13_0_3 : p_13_0 3 false ≠ (readProof [22] [3]) 3 false := by decide
theorem different_13_0_4 : p_13_0 4 false ≠ (readProof [17] [3]) 4 false := by decide
theorem different_13_0_5 : p_13_0 5 false ≠ (readProof [16] [3]) 5 false := by decide
theorem different_13_0_6 : p_13_0 6 false ≠ (readProof [14] [3]) 6 false := by decide
theorem different_13_0_7 : p_13_0 7 false ≠ (readProof [13] [3]) 7 false := by decide
theorem different_13_1_0 : p_13_0 0 true ≠ (readProof [] [3,20]) 0 true := by decide
theorem different_13_1_1 : p_13_0 1 true ≠ (readProof [] [3,19]) 1 true := by decide
theorem different_13_1_2 : p_13_0 2 true ≠ (readProof [] [4,12]) 2 true := by decide
theorem different_13_1_3 : p_13_0 3 true ≠ (readProof [] [5,12]) 3 true := by decide
theorem different_13_1_4 : p_13_0 4 true ≠ (readProof [] [3,11]) 4 true := by decide
theorem different_13_1_5 : p_13_0 5 true ≠ (readProof [] [3,10]) 5 true := by decide
theorem different_13_1_6 : p_13_0 6 true ≠ (readProof [] [4,21]) 6 true := by decide
theorem different_13_1_7 : p_13_0 7 true ≠ (readProof [] [5,21]) 7 true := by decide
def alt_14 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 4 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_14 : same p_14_0 alt_14 = true := by decide
theorem normal_14 : same p_14_0 (readProof [] [1,6]) = true := by decide
theorem full_14 : same p_14_0 (readProof [] [26,25,22,17,16,13]) = true := by decide
theorem different_14_0_0 : p_14_0 0 false ≠ (readProof [26] [1,6]) 0 false := by decide
theorem different_14_0_1 : p_14_0 1 false ≠ (readProof [25] [1,6]) 1 false := by decide
theorem different_14_0_2 : p_14_0 2 false ≠ (readProof [23] [1,6]) 2 false := by decide
theorem different_14_0_3 : p_14_0 3 false ≠ (readProof [22] [1,6]) 3 false := by decide
theorem different_14_0_4 : p_14_0 4 false ≠ (readProof [17] [1,6]) 4 false := by decide
theorem different_14_0_5 : p_14_0 5 false ≠ (readProof [16] [1,6]) 5 false := by decide
theorem different_14_0_6 : p_14_0 6 false ≠ (readProof [14] [1,6]) 6 false := by decide
theorem different_14_0_7 : p_14_0 7 false ≠ (readProof [13] [1,6]) 7 false := by decide
theorem different_14_1_0 : p_14_0 0 true ≠ (readProof [] [1,15]) 0 true := by decide
theorem different_14_1_1 : p_14_0 1 true ≠ (readProof [] [4,8,15]) 1 true := by decide
theorem different_14_1_2 : p_14_0 2 true ≠ (readProof [] [1,6,18]) 2 true := by decide
theorem different_14_1_3 : p_14_0 3 true ≠ (readProof [] [6,10]) 3 true := by decide
theorem different_14_1_4 : p_14_0 4 true ≠ (readProof [] [1,24]) 4 true := by decide
theorem different_14_1_5 : p_14_0 5 true ≠ (readProof [] [4,8,24]) 5 true := by decide
theorem different_14_1_6 : p_14_0 6 true ≠ (readProof [] [1,6,9]) 6 true := by decide
theorem different_14_1_7 : p_14_0 7 true ≠ (readProof [] [6,19]) 7 true := by decide
def alt_15 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem rewrite_15 : same p_15_0 alt_15 = true := by decide
theorem normal_15 : same p_15_0 (readProof [4,15] [0]) = true := by decide
theorem full_15 : same p_15_0 (readProof [22,17,16,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_15_0_0 : p_15_0 0 false ≠ (readProof [4,8,15] [0]) 0 false := by decide
theorem different_15_0_1 : p_15_0 1 false ≠ (readProof [1,15] [0]) 1 false := by decide
theorem different_15_0_2 : p_15_0 2 false ≠ (readProof [4,15,21] [0]) 2 false := by decide
theorem different_15_0_3 : p_15_0 3 false ≠ (readProof [10,15] [0]) 3 false := by decide
theorem different_15_0_4 : p_15_0 4 false ≠ (readProof [4,10] [0]) 4 false := by decide
theorem different_15_0_5 : p_15_0 5 false ≠ (readProof [4,17] [0]) 5 false := by decide
theorem different_15_0_6 : p_15_0 6 false ≠ (readProof [4,9] [0]) 6 false := by decide
theorem different_15_0_7 : p_15_0 7 false ≠ (readProof [15,22] [0]) 7 false := by decide
theorem different_15_1_0 : p_15_0 0 true ≠ (readProof [4,15] [1,3,9]) 0 true := by decide
theorem different_15_1_1 : p_15_0 1 true ≠ (readProof [4,15] [2,3,9]) 1 true := by decide
theorem different_15_1_2 : p_15_0 2 true ≠ (readProof [4,15] [1,6,9]) 2 true := by decide
theorem different_15_1_3 : p_15_0 3 true ≠ (readProof [4,15] [2,6,9]) 3 true := by decide
theorem different_15_1_4 : p_15_0 4 true ≠ (readProof [4,15] [1,3,18]) 4 true := by decide
theorem different_15_1_5 : p_15_0 5 true ≠ (readProof [4,15] [2,3,18]) 5 true := by decide
theorem different_15_1_6 : p_15_0 6 true ≠ (readProof [4,15] [1,6,18]) 6 true := by decide
theorem different_15_1_7 : p_15_0 7 true ≠ (readProof [4,15] [2,6,18]) 7 true := by decide
def alt_18 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_18 : same p_18_0 alt_18 = true := by decide
theorem normal_18 : same p_18_0 (readProof [] []) = true := by decide
theorem full_18 : same p_18_0 (readProof [] []) = true := by decide
theorem different_18_0_0 : p_18_0 0 false ≠ (readProof [26] []) 0 false := by decide
theorem different_18_0_1 : p_18_0 1 false ≠ (readProof [25] []) 1 false := by decide
theorem different_18_0_2 : p_18_0 2 false ≠ (readProof [23] []) 2 false := by decide
theorem different_18_0_3 : p_18_0 3 false ≠ (readProof [22] []) 3 false := by decide
theorem different_18_0_4 : p_18_0 4 false ≠ (readProof [17] []) 4 false := by decide
theorem different_18_0_5 : p_18_0 5 false ≠ (readProof [16] []) 5 false := by decide
theorem different_18_0_6 : p_18_0 6 false ≠ (readProof [14] []) 6 false := by decide
theorem different_18_0_7 : p_18_0 7 false ≠ (readProof [13] []) 7 false := by decide
theorem different_18_1_0 : p_18_0 0 true ≠ (readProof [] [26]) 0 true := by decide
theorem different_18_1_1 : p_18_0 1 true ≠ (readProof [] [25]) 1 true := by decide
theorem different_18_1_2 : p_18_0 2 true ≠ (readProof [] [23]) 2 true := by decide
theorem different_18_1_3 : p_18_0 3 true ≠ (readProof [] [22]) 3 true := by decide
theorem different_18_1_4 : p_18_0 4 true ≠ (readProof [] [17]) 4 true := by decide
theorem different_18_1_5 : p_18_0 5 true ≠ (readProof [] [16]) 5 true := by decide
theorem different_18_1_6 : p_18_0 6 true ≠ (readProof [] [14]) 6 true := by decide
theorem different_18_1_7 : p_18_0 7 true ≠ (readProof [] [13]) 7 true := by decide
def alt_19 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem rewrite_19 : same p_19_0 alt_19 = true := by decide
theorem normal_19 : same p_19_0 (readProof [] [3]) = true := by decide
theorem full_19 : same p_19_0 (readProof [] [23,22,14,13]) = true := by decide
theorem different_19_0_0 : p_19_0 0 false ≠ (readProof [26] [3]) 0 false := by decide
theorem different_19_0_1 : p_19_0 1 false ≠ (readProof [25] [3]) 1 false := by decide
theorem different_19_0_2 : p_19_0 2 false ≠ (readProof [23] [3]) 2 false := by decide
theorem different_19_0_3 : p_19_0 3 false ≠ (readProof [22] [3]) 3 false := by decide
theorem different_19_0_4 : p_19_0 4 false ≠ (readProof [17] [3]) 4 false := by decide
theorem different_19_0_5 : p_19_0 5 false ≠ (readProof [16] [3]) 5 false := by decide
theorem different_19_0_6 : p_19_0 6 false ≠ (readProof [14] [3]) 6 false := by decide
theorem different_19_0_7 : p_19_0 7 false ≠ (readProof [13] [3]) 7 false := by decide
theorem different_19_1_0 : p_19_0 0 true ≠ (readProof [] [3,20]) 0 true := by decide
theorem different_19_1_1 : p_19_0 1 true ≠ (readProof [] [3,19]) 1 true := by decide
theorem different_19_1_2 : p_19_0 2 true ≠ (readProof [] [4,12]) 2 true := by decide
theorem different_19_1_3 : p_19_0 3 true ≠ (readProof [] [5,12]) 3 true := by decide
theorem different_19_1_4 : p_19_0 4 true ≠ (readProof [] [3,11]) 4 true := by decide
theorem different_19_1_5 : p_19_0 5 true ≠ (readProof [] [3,10]) 5 true := by decide
theorem different_19_1_6 : p_19_0 6 true ≠ (readProof [] [4,21]) 6 true := by decide
theorem different_19_1_7 : p_19_0 7 true ≠ (readProof [] [5,21]) 7 true := by decide
def alt_20 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_20 : same p_20_0 alt_20 = true := by decide
theorem normal_20 : same p_20_0 (readProof [] [1,12]) = true := by decide
theorem full_20 : same p_20_0 (readProof [] [25,22,16,14,13]) = true := by decide
theorem different_20_0_0 : p_20_0 0 false ≠ (readProof [26] [1,12]) 0 false := by decide
theorem different_20_0_1 : p_20_0 1 false ≠ (readProof [25] [1,12]) 1 false := by decide
theorem different_20_0_2 : p_20_0 2 false ≠ (readProof [23] [1,12]) 2 false := by decide
theorem different_20_0_3 : p_20_0 3 false ≠ (readProof [22] [1,12]) 3 false := by decide
theorem different_20_0_4 : p_20_0 4 false ≠ (readProof [17] [1,12]) 4 false := by decide
theorem different_20_0_5 : p_20_0 5 false ≠ (readProof [16] [1,12]) 5 false := by decide
theorem different_20_0_6 : p_20_0 6 false ≠ (readProof [14] [1,12]) 6 false := by decide
theorem different_20_0_7 : p_20_0 7 false ≠ (readProof [13] [1,12]) 7 false := by decide
theorem different_20_1_0 : p_20_0 0 true ≠ (readProof [] [1,12,24]) 0 true := by decide
theorem different_20_1_1 : p_20_0 1 true ≠ (readProof [] [4,10,12]) 1 true := by decide
theorem different_20_1_2 : p_20_0 2 true ≠ (readProof [] [1,3]) 2 true := by decide
theorem different_20_1_3 : p_20_0 3 true ≠ (readProof [] [7,12]) 3 true := by decide
theorem different_20_1_4 : p_20_0 4 true ≠ (readProof [] [1,9]) 4 true := by decide
theorem different_20_1_5 : p_20_0 5 true ≠ (readProof [] [12,19]) 5 true := by decide
theorem different_20_1_6 : p_20_0 6 true ≠ (readProof [] [1]) 6 true := by decide
theorem different_20_1_7 : p_20_0 7 true ≠ (readProof [] [7,14,19]) 7 true := by decide
def alt_21 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem rewrite_21 : same p_21_0 alt_21 = true := by decide
theorem normal_21 : same p_21_0 (readProof [4,15] [0]) = true := by decide
theorem full_21 : same p_21_0 (readProof [22,17,16,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_21_0_0 : p_21_0 0 false ≠ (readProof [4,8,15] [0]) 0 false := by decide
theorem different_21_0_1 : p_21_0 1 false ≠ (readProof [1,15] [0]) 1 false := by decide
theorem different_21_0_2 : p_21_0 2 false ≠ (readProof [4,15,21] [0]) 2 false := by decide
theorem different_21_0_3 : p_21_0 3 false ≠ (readProof [10,15] [0]) 3 false := by decide
theorem different_21_0_4 : p_21_0 4 false ≠ (readProof [4,10] [0]) 4 false := by decide
theorem different_21_0_5 : p_21_0 5 false ≠ (readProof [4,17] [0]) 5 false := by decide
theorem different_21_0_6 : p_21_0 6 false ≠ (readProof [4,9] [0]) 6 false := by decide
theorem different_21_0_7 : p_21_0 7 false ≠ (readProof [15,22] [0]) 7 false := by decide
theorem different_21_1_0 : p_21_0 0 true ≠ (readProof [4,15] [1,3,9]) 0 true := by decide
theorem different_21_1_1 : p_21_0 1 true ≠ (readProof [4,15] [2,3,9]) 1 true := by decide
theorem different_21_1_2 : p_21_0 2 true ≠ (readProof [4,15] [1,6,9]) 2 true := by decide
theorem different_21_1_3 : p_21_0 3 true ≠ (readProof [4,15] [2,6,9]) 3 true := by decide
theorem different_21_1_4 : p_21_0 4 true ≠ (readProof [4,15] [1,3,18]) 4 true := by decide
theorem different_21_1_5 : p_21_0 5 true ≠ (readProof [4,15] [2,3,18]) 5 true := by decide
theorem different_21_1_6 : p_21_0 6 true ≠ (readProof [4,15] [1,6,18]) 6 true := by decide
theorem different_21_1_7 : p_21_0 7 true ≠ (readProof [4,15] [2,6,18]) 7 true := by decide
def alt_24 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_24 : same p_24_0 alt_24 = true := by decide
theorem normal_24 : same p_24_0 (readProof [26] [26]) = true := by decide
theorem full_24 : same p_24_0 (readProof [26] [26]) = true := by decide
theorem different_24_0_0 : p_24_0 0 false ≠ (readProof [] [26]) 0 false := by decide
theorem different_24_0_1 : p_24_0 1 false ≠ (readProof [24] [26]) 1 false := by decide
theorem different_24_0_2 : p_24_0 2 false ≠ (readProof [20] [26]) 2 false := by decide
theorem different_24_0_3 : p_24_0 3 false ≠ (readProof [22,26] [26]) 3 false := by decide
theorem different_24_0_4 : p_24_0 4 false ≠ (readProof [8] [26]) 4 false := by decide
theorem different_24_0_5 : p_24_0 5 false ≠ (readProof [16,26] [26]) 5 false := by decide
theorem different_24_0_6 : p_24_0 6 false ≠ (readProof [14,26] [26]) 6 false := by decide
theorem different_24_0_7 : p_24_0 7 false ≠ (readProof [13,26] [26]) 7 false := by decide
theorem different_24_1_0 : p_24_0 0 true ≠ (readProof [26] []) 0 true := by decide
theorem different_24_1_1 : p_24_0 1 true ≠ (readProof [26] [24]) 1 true := by decide
theorem different_24_1_2 : p_24_0 2 true ≠ (readProof [26] [20]) 2 true := by decide
theorem different_24_1_3 : p_24_0 3 true ≠ (readProof [26] [22,26]) 3 true := by decide
theorem different_24_1_4 : p_24_0 4 true ≠ (readProof [26] [8]) 4 true := by decide
theorem different_24_1_5 : p_24_0 5 true ≠ (readProof [26] [16,26]) 5 true := by decide
theorem different_24_1_6 : p_24_0 6 true ≠ (readProof [26] [14,26]) 6 true := by decide
theorem different_24_1_7 : p_24_0 7 true ≠ (readProof [26] [13,26]) 7 true := by decide
def alt_25 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem rewrite_25 : same p_25_0 alt_25 = true := by decide
theorem normal_25 : same p_25_0 (readProof [] [1,24]) = true := by decide
theorem full_25 : same p_25_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_25_0_0 : p_25_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_25_0_1 : p_25_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_25_0_2 : p_25_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_25_0_3 : p_25_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_25_0_4 : p_25_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_25_0_5 : p_25_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_25_0_6 : p_25_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_25_0_7 : p_25_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_25_1_0 : p_25_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_25_1_1 : p_25_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_25_1_2 : p_25_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_25_1_3 : p_25_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_25_1_4 : p_25_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_25_1_5 : p_25_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_25_1_6 : p_25_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_25_1_7 : p_25_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_26 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 0 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_26 : same p_26_0 alt_26 = true := by decide
theorem normal_26 : same p_26_0 (readProof [] [1]) = true := by decide
theorem full_26 : same p_26_0 (readProof [] [25,22,16,13]) = true := by decide
theorem different_26_0_0 : p_26_0 0 false ≠ (readProof [26] [1]) 0 false := by decide
theorem different_26_0_1 : p_26_0 1 false ≠ (readProof [25] [1]) 1 false := by decide
theorem different_26_0_2 : p_26_0 2 false ≠ (readProof [23] [1]) 2 false := by decide
theorem different_26_0_3 : p_26_0 3 false ≠ (readProof [22] [1]) 3 false := by decide
theorem different_26_0_4 : p_26_0 4 false ≠ (readProof [17] [1]) 4 false := by decide
theorem different_26_0_5 : p_26_0 5 false ≠ (readProof [16] [1]) 5 false := by decide
theorem different_26_0_6 : p_26_0 6 false ≠ (readProof [14] [1]) 6 false := by decide
theorem different_26_0_7 : p_26_0 7 false ≠ (readProof [13] [1]) 7 false := by decide
theorem different_26_1_0 : p_26_0 0 true ≠ (readProof [] [1,24]) 0 true := by decide
theorem different_26_1_1 : p_26_0 1 true ≠ (readProof [] [4,10]) 1 true := by decide
theorem different_26_1_2 : p_26_0 2 true ≠ (readProof [] [1,21]) 2 true := by decide
theorem different_26_1_3 : p_26_0 3 true ≠ (readProof [] [7,10]) 3 true := by decide
theorem different_26_1_4 : p_26_0 4 true ≠ (readProof [] [1,15]) 4 true := by decide
theorem different_26_1_5 : p_26_0 5 true ≠ (readProof [] [4,19]) 5 true := by decide
theorem different_26_1_6 : p_26_0 6 true ≠ (readProof [] [1,12]) 6 true := by decide
theorem different_26_1_7 : p_26_0 7 true ≠ (readProof [] [7,19]) 7 true := by decide
def alt_27 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 1 s) && (!(literal 0 s)))))) || p)
theorem rewrite_27 : same p_27_0 alt_27 = true := by decide
theorem normal_27 : same p_27_0 (readProof [4,15] [0]) = true := by decide
theorem full_27 : same p_27_0 (readProof [22,17,16,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_27_0_0 : p_27_0 0 false ≠ (readProof [4,8,15] [0]) 0 false := by decide
theorem different_27_0_1 : p_27_0 1 false ≠ (readProof [1,15] [0]) 1 false := by decide
theorem different_27_0_2 : p_27_0 2 false ≠ (readProof [4,15,21] [0]) 2 false := by decide
theorem different_27_0_3 : p_27_0 3 false ≠ (readProof [10,15] [0]) 3 false := by decide
theorem different_27_0_4 : p_27_0 4 false ≠ (readProof [4,10] [0]) 4 false := by decide
theorem different_27_0_5 : p_27_0 5 false ≠ (readProof [4,17] [0]) 5 false := by decide
theorem different_27_0_6 : p_27_0 6 false ≠ (readProof [4,9] [0]) 6 false := by decide
theorem different_27_0_7 : p_27_0 7 false ≠ (readProof [15,22] [0]) 7 false := by decide
theorem different_27_1_0 : p_27_0 0 true ≠ (readProof [4,15] [1,3,9]) 0 true := by decide
theorem different_27_1_1 : p_27_0 1 true ≠ (readProof [4,15] [2,3,9]) 1 true := by decide
theorem different_27_1_2 : p_27_0 2 true ≠ (readProof [4,15] [1,6,9]) 2 true := by decide
theorem different_27_1_3 : p_27_0 3 true ≠ (readProof [4,15] [2,6,9]) 3 true := by decide
theorem different_27_1_4 : p_27_0 4 true ≠ (readProof [4,15] [1,3,18]) 4 true := by decide
theorem different_27_1_5 : p_27_0 5 true ≠ (readProof [4,15] [2,3,18]) 5 true := by decide
theorem different_27_1_6 : p_27_0 6 true ≠ (readProof [4,15] [1,6,18]) 6 true := by decide
theorem different_27_1_7 : p_27_0 7 true ≠ (readProof [4,15] [2,6,18]) 7 true := by decide
def alt_30 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem rewrite_30 : same p_30_0 alt_30 = true := by decide
theorem normal_30 : same p_30_0 (readProof [] []) = true := by decide
theorem full_30 : same p_30_0 (readProof [] []) = true := by decide
theorem different_30_0_0 : p_30_0 0 false ≠ (readProof [26] []) 0 false := by decide
theorem different_30_0_1 : p_30_0 1 false ≠ (readProof [25] []) 1 false := by decide
theorem different_30_0_2 : p_30_0 2 false ≠ (readProof [23] []) 2 false := by decide
theorem different_30_0_3 : p_30_0 3 false ≠ (readProof [22] []) 3 false := by decide
theorem different_30_0_4 : p_30_0 4 false ≠ (readProof [17] []) 4 false := by decide
theorem different_30_0_5 : p_30_0 5 false ≠ (readProof [16] []) 5 false := by decide
theorem different_30_0_6 : p_30_0 6 false ≠ (readProof [14] []) 6 false := by decide
theorem different_30_0_7 : p_30_0 7 false ≠ (readProof [13] []) 7 false := by decide
theorem different_30_1_0 : p_30_0 0 true ≠ (readProof [] [26]) 0 true := by decide
theorem different_30_1_1 : p_30_0 1 true ≠ (readProof [] [25]) 1 true := by decide
theorem different_30_1_2 : p_30_0 2 true ≠ (readProof [] [23]) 2 true := by decide
theorem different_30_1_3 : p_30_0 3 true ≠ (readProof [] [22]) 3 true := by decide
theorem different_30_1_4 : p_30_0 4 true ≠ (readProof [] [17]) 4 true := by decide
theorem different_30_1_5 : p_30_0 5 true ≠ (readProof [] [16]) 5 true := by decide
theorem different_30_1_6 : p_30_0 6 true ≠ (readProof [] [14]) 6 true := by decide
theorem different_30_1_7 : p_30_0 7 true ≠ (readProof [] [13]) 7 true := by decide
def alt_31 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 2 s) && (!((literal 1 s) || (literal 0 s)))) || (literal 2 s)))
theorem rewrite_31 : same p_31_0 alt_31 = true := by decide
theorem normal_31 : same p_31_0 (readProof [] [9]) = true := by decide
theorem full_31 : same p_31_0 (readProof [] [17,16,14,13]) = true := by decide
theorem different_31_0_0 : p_31_0 0 false ≠ (readProof [26] [9]) 0 false := by decide
theorem different_31_0_1 : p_31_0 1 false ≠ (readProof [25] [9]) 1 false := by decide
theorem different_31_0_2 : p_31_0 2 false ≠ (readProof [23] [9]) 2 false := by decide
theorem different_31_0_3 : p_31_0 3 false ≠ (readProof [22] [9]) 3 false := by decide
theorem different_31_0_4 : p_31_0 4 false ≠ (readProof [17] [9]) 4 false := by decide
theorem different_31_0_5 : p_31_0 5 false ≠ (readProof [16] [9]) 5 false := by decide
theorem different_31_0_6 : p_31_0 6 false ≠ (readProof [14] [9]) 6 false := by decide
theorem different_31_0_7 : p_31_0 7 false ≠ (readProof [13] [9]) 7 false := by decide
theorem different_31_1_0 : p_31_0 0 true ≠ (readProof [] [8,9]) 0 true := by decide
theorem different_31_1_1 : p_31_0 1 true ≠ (readProof [] [7,9]) 1 true := by decide
theorem different_31_1_2 : p_31_0 2 true ≠ (readProof [] [5,9]) 2 true := by decide
theorem different_31_1_3 : p_31_0 3 true ≠ (readProof [] [4,9]) 3 true := by decide
theorem different_31_1_4 : p_31_0 4 true ≠ (readProof [] [10,12]) 4 true := by decide
theorem different_31_1_5 : p_31_0 5 true ≠ (readProof [] [11,12]) 5 true := by decide
theorem different_31_1_6 : p_31_0 6 true ≠ (readProof [] [10,15]) 6 true := by decide
theorem different_31_1_7 : p_31_0 7 true ≠ (readProof [] [11,15]) 7 true := by decide
def alt_32 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem rewrite_32 : same p_32_0 alt_32 = true := by decide
theorem normal_32 : same p_32_0 (readProof [] [1,3]) = true := by decide
theorem full_32 : same p_32_0 (readProof [] [25,23,22,16,14,13]) = true := by decide
theorem different_32_0_0 : p_32_0 0 false ≠ (readProof [26] [1,3]) 0 false := by decide
theorem different_32_0_1 : p_32_0 1 false ≠ (readProof [25] [1,3]) 1 false := by decide
theorem different_32_0_2 : p_32_0 2 false ≠ (readProof [23] [1,3]) 2 false := by decide
theorem different_32_0_3 : p_32_0 3 false ≠ (readProof [22] [1,3]) 3 false := by decide
theorem different_32_0_4 : p_32_0 4 false ≠ (readProof [17] [1,3]) 4 false := by decide
theorem different_32_0_5 : p_32_0 5 false ≠ (readProof [16] [1,3]) 5 false := by decide
theorem different_32_0_6 : p_32_0 6 false ≠ (readProof [14] [1,3]) 6 false := by decide
theorem different_32_0_7 : p_32_0 7 false ≠ (readProof [13] [1,3]) 7 false := by decide
theorem different_32_1_0 : p_32_0 0 true ≠ (readProof [] [1,3,18]) 0 true := by decide
theorem different_32_1_1 : p_32_0 1 true ≠ (readProof [] [3,10]) 1 true := by decide
theorem different_32_1_2 : p_32_0 2 true ≠ (readProof [] [1,12]) 2 true := by decide
theorem different_32_1_3 : p_32_0 3 true ≠ (readProof [] [5,7,10]) 3 true := by decide
theorem different_32_1_4 : p_32_0 4 true ≠ (readProof [] [1,3,9]) 4 true := by decide
theorem different_32_1_5 : p_32_0 5 true ≠ (readProof [] [3,19]) 5 true := by decide
theorem different_32_1_6 : p_32_0 6 true ≠ (readProof [] [1,21]) 6 true := by decide
theorem different_32_1_7 : p_32_0 7 true ≠ (readProof [] [5,7,19]) 7 true := by decide
def alt_33 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 2 s) && (!(literal 0 s)))))) || p)
theorem rewrite_33 : same p_33_0 alt_33 = true := by decide
theorem normal_33 : same p_33_0 (readProof [10,21] [0]) = true := by decide
theorem full_33 : same p_33_0 (readProof [23,22,16,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_33_0_0 : p_33_0 0 false ≠ (readProof [10,20,21] [0]) 0 false := by decide
theorem different_33_0_1 : p_33_0 1 false ≠ (readProof [1,21] [0]) 1 false := by decide
theorem different_33_0_2 : p_33_0 2 false ≠ (readProof [4,10] [0]) 2 false := by decide
theorem different_33_0_3 : p_33_0 3 false ≠ (readProof [10,23] [0]) 3 false := by decide
theorem different_33_0_4 : p_33_0 4 false ≠ (readProof [4,15,21] [0]) 4 false := by decide
theorem different_33_0_5 : p_33_0 5 false ≠ (readProof [4,21] [0]) 5 false := by decide
theorem different_33_0_6 : p_33_0 6 false ≠ (readProof [3,10] [0]) 6 false := by decide
theorem different_33_0_7 : p_33_0 7 false ≠ (readProof [16,21] [0]) 7 false := by decide
theorem different_33_1_0 : p_33_0 0 true ≠ (readProof [10,21] [1,3,9]) 0 true := by decide
theorem different_33_1_1 : p_33_0 1 true ≠ (readProof [10,21] [2,3,9]) 1 true := by decide
theorem different_33_1_2 : p_33_0 2 true ≠ (readProof [10,21] [1,6,9]) 2 true := by decide
theorem different_33_1_3 : p_33_0 3 true ≠ (readProof [10,21] [2,6,9]) 3 true := by decide
theorem different_33_1_4 : p_33_0 4 true ≠ (readProof [10,21] [1,3,18]) 4 true := by decide
theorem different_33_1_5 : p_33_0 5 true ≠ (readProof [10,21] [2,3,18]) 5 true := by decide
theorem different_33_1_6 : p_33_0 6 true ≠ (readProof [10,21] [1,6,18]) 6 true := by decide
theorem different_33_1_7 : p_33_0 7 true ≠ (readProof [10,21] [2,6,18]) 7 true := by decide
def alt_36 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 1 s) || (!(literal 0 s)))) && (!(literal 2 s))))
theorem rewrite_36 : same p_36_0 alt_36 = true := by decide
theorem normal_36 : same p_36_0 (readProof [21] [21]) = true := by decide
theorem full_36 : same p_36_0 (readProof [23,22] [23,22]) = true := by decide
theorem different_36_0_0 : p_36_0 0 false ≠ (readProof [20,21] [21]) 0 false := by decide
theorem different_36_0_1 : p_36_0 1 false ≠ (readProof [19,21] [21]) 1 false := by decide
theorem different_36_0_2 : p_36_0 2 false ≠ (readProof [22] [21]) 2 false := by decide
theorem different_36_0_3 : p_36_0 3 false ≠ (readProof [23] [21]) 3 false := by decide
theorem different_36_0_4 : p_36_0 4 false ≠ (readProof [17,21] [21]) 4 false := by decide
theorem different_36_0_5 : p_36_0 5 false ≠ (readProof [16,21] [21]) 5 false := by decide
theorem different_36_0_6 : p_36_0 6 false ≠ (readProof [5,21] [21]) 6 false := by decide
theorem different_36_0_7 : p_36_0 7 false ≠ (readProof [4,21] [21]) 7 false := by decide
theorem different_36_1_0 : p_36_0 0 true ≠ (readProof [21] [20,21]) 0 true := by decide
theorem different_36_1_1 : p_36_0 1 true ≠ (readProof [21] [19,21]) 1 true := by decide
theorem different_36_1_2 : p_36_0 2 true ≠ (readProof [21] [22]) 2 true := by decide
theorem different_36_1_3 : p_36_0 3 true ≠ (readProof [21] [23]) 3 true := by decide
theorem different_36_1_4 : p_36_0 4 true ≠ (readProof [21] [17,21]) 4 true := by decide
theorem different_36_1_5 : p_36_0 5 true ≠ (readProof [21] [16,21]) 5 true := by decide
theorem different_36_1_6 : p_36_0 6 true ≠ (readProof [21] [5,21]) 6 true := by decide
theorem different_36_1_7 : p_36_0 7 true ≠ (readProof [21] [4,21]) 7 true := by decide
def alt_37 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 2 s) || (literal 0 s)))) || (literal 1 s)))
theorem rewrite_37 : same p_37_0 alt_37 = true := by decide
theorem normal_37 : same p_37_0 (readProof [] [3,20]) = true := by decide
theorem full_37 : same p_37_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_37_0_0 : p_37_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_37_0_1 : p_37_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_37_0_2 : p_37_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_37_0_3 : p_37_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_37_0_4 : p_37_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_37_0_5 : p_37_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_37_0_6 : p_37_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_37_0_7 : p_37_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_37_1_0 : p_37_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_37_1_1 : p_37_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_37_1_2 : p_37_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_37_1_3 : p_37_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_37_1_4 : p_37_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_37_1_5 : p_37_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_37_1_6 : p_37_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_37_1_7 : p_37_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_38 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 4 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem rewrite_38 : same p_38_0 alt_38 = true := by decide
theorem normal_38 : same p_38_0 (readProof [] [2,3,9]) = true := by decide
theorem full_38 : same p_38_0 (readProof [] [26,23,22,17,16,14,13]) = true := by decide
theorem different_38_0_0 : p_38_0 0 false ≠ (readProof [26] [2,3,9]) 0 false := by decide
theorem different_38_0_1 : p_38_0 1 false ≠ (readProof [25] [2,3,9]) 1 false := by decide
theorem different_38_0_2 : p_38_0 2 false ≠ (readProof [23] [2,3,9]) 2 false := by decide
theorem different_38_0_3 : p_38_0 3 false ≠ (readProof [22] [2,3,9]) 3 false := by decide
theorem different_38_0_4 : p_38_0 4 false ≠ (readProof [17] [2,3,9]) 4 false := by decide
theorem different_38_0_5 : p_38_0 5 false ≠ (readProof [16] [2,3,9]) 5 false := by decide
theorem different_38_0_6 : p_38_0 6 false ≠ (readProof [14] [2,3,9]) 6 false := by decide
theorem different_38_0_7 : p_38_0 7 false ≠ (readProof [13] [2,3,9]) 7 false := by decide
theorem different_38_1_0 : p_38_0 0 true ≠ (readProof [] [3,9]) 0 true := by decide
theorem different_38_1_1 : p_38_0 1 true ≠ (readProof [] [0]) 1 true := by decide
theorem different_38_1_2 : p_38_0 2 true ≠ (readProof [] [4,8,9]) 2 true := by decide
theorem different_38_1_3 : p_38_0 3 true ≠ (readProof [] [2,9]) 3 true := by decide
theorem different_38_1_4 : p_38_0 4 true ≠ (readProof [] [3,10,20]) 4 true := by decide
theorem different_38_1_5 : p_38_0 5 true ≠ (readProof [] [2,3]) 5 true := by decide
theorem different_38_1_6 : p_38_0 6 true ≠ (readProof [] [8,10,21]) 6 true := by decide
theorem different_38_1_7 : p_38_0 7 true ≠ (readProof [] [2,15,21]) 7 true := by decide
def alt_39 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 5 s) && (!(literal 1 s)))))) || p)
theorem rewrite_39 : same p_39_0 alt_39 = true := by decide
theorem normal_39 : same p_39_0 (readProof [4,9] [0]) = true := by decide
theorem full_39 : same p_39_0 (readProof [22,17,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_39_0_0 : p_39_0 0 false ≠ (readProof [4,8,9] [0]) 0 false := by decide
theorem different_39_0_1 : p_39_0 1 false ≠ (readProof [1,9] [0]) 1 false := by decide
theorem different_39_0_2 : p_39_0 2 false ≠ (readProof [3,9] [0]) 2 false := by decide
theorem different_39_0_3 : p_39_0 3 false ≠ (readProof [9] [0]) 3 false := by decide
theorem different_39_0_4 : p_39_0 4 false ≠ (readProof [4,10,12] [0]) 4 false := by decide
theorem different_39_0_5 : p_39_0 5 false ≠ (readProof [4,11] [0]) 5 false := by decide
theorem different_39_0_6 : p_39_0 6 false ≠ (readProof [4,15] [0]) 6 false := by decide
theorem different_39_0_7 : p_39_0 7 false ≠ (readProof [11,15,22] [0]) 7 false := by decide
theorem different_39_1_0 : p_39_0 0 true ≠ (readProof [4,9] [1,3,9]) 0 true := by decide
theorem different_39_1_1 : p_39_0 1 true ≠ (readProof [4,9] [2,3,9]) 1 true := by decide
theorem different_39_1_2 : p_39_0 2 true ≠ (readProof [4,9] [1,6,9]) 2 true := by decide
theorem different_39_1_3 : p_39_0 3 true ≠ (readProof [4,9] [2,6,9]) 3 true := by decide
theorem different_39_1_4 : p_39_0 4 true ≠ (readProof [4,9] [1,3,18]) 4 true := by decide
theorem different_39_1_5 : p_39_0 5 true ≠ (readProof [4,9] [2,3,18]) 5 true := by decide
theorem different_39_1_6 : p_39_0 6 true ≠ (readProof [4,9] [1,6,18]) 6 true := by decide
theorem different_39_1_7 : p_39_0 7 true ≠ (readProof [4,9] [2,6,18]) 7 true := by decide
def alt_42 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_42 : same p_42_0 alt_42 = true := by decide
theorem normal_42 : same p_42_0 (readProof [8] [8]) = true := by decide
theorem full_42 : same p_42_0 (readProof [26,17] [26,17]) = true := by decide
theorem different_42_0_0 : p_42_0 0 false ≠ (readProof [17] [8]) 0 false := by decide
theorem different_42_0_1 : p_42_0 1 false ≠ (readProof [8,24] [8]) 1 false := by decide
theorem different_42_0_2 : p_42_0 2 false ≠ (readProof [8,20] [8]) 2 false := by decide
theorem different_42_0_3 : p_42_0 3 false ≠ (readProof [8,22] [8]) 3 false := by decide
theorem different_42_0_4 : p_42_0 4 false ≠ (readProof [26] [8]) 4 false := by decide
theorem different_42_0_5 : p_42_0 5 false ≠ (readProof [8,15] [8]) 5 false := by decide
theorem different_42_0_6 : p_42_0 6 false ≠ (readProof [8,11] [8]) 6 false := by decide
theorem different_42_0_7 : p_42_0 7 false ≠ (readProof [8,13] [8]) 7 false := by decide
theorem different_42_1_0 : p_42_0 0 true ≠ (readProof [8] [17]) 0 true := by decide
theorem different_42_1_1 : p_42_0 1 true ≠ (readProof [8] [8,24]) 1 true := by decide
theorem different_42_1_2 : p_42_0 2 true ≠ (readProof [8] [8,20]) 2 true := by decide
theorem different_42_1_3 : p_42_0 3 true ≠ (readProof [8] [8,22]) 3 true := by decide
theorem different_42_1_4 : p_42_0 4 true ≠ (readProof [8] [26]) 4 true := by decide
theorem different_42_1_5 : p_42_0 5 true ≠ (readProof [8] [8,15]) 5 true := by decide
theorem different_42_1_6 : p_42_0 6 true ≠ (readProof [8] [8,11]) 6 true := by decide
theorem different_42_1_7 : p_42_0 7 true ≠ (readProof [8] [8,13]) 7 true := by decide
def alt_43 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 2 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_43 : same p_43_0 alt_43 = true := by decide
theorem normal_43 : same p_43_0 (readProof [] [1]) = true := by decide
theorem full_43 : same p_43_0 (readProof [] [25,22,16,13]) = true := by decide
theorem different_43_0_0 : p_43_0 0 false ≠ (readProof [26] [1]) 0 false := by decide
theorem different_43_0_1 : p_43_0 1 false ≠ (readProof [25] [1]) 1 false := by decide
theorem different_43_0_2 : p_43_0 2 false ≠ (readProof [23] [1]) 2 false := by decide
theorem different_43_0_3 : p_43_0 3 false ≠ (readProof [22] [1]) 3 false := by decide
theorem different_43_0_4 : p_43_0 4 false ≠ (readProof [17] [1]) 4 false := by decide
theorem different_43_0_5 : p_43_0 5 false ≠ (readProof [16] [1]) 5 false := by decide
theorem different_43_0_6 : p_43_0 6 false ≠ (readProof [14] [1]) 6 false := by decide
theorem different_43_0_7 : p_43_0 7 false ≠ (readProof [13] [1]) 7 false := by decide
theorem different_43_1_0 : p_43_0 0 true ≠ (readProof [] [1,24]) 0 true := by decide
theorem different_43_1_1 : p_43_0 1 true ≠ (readProof [] [4,10]) 1 true := by decide
theorem different_43_1_2 : p_43_0 2 true ≠ (readProof [] [1,21]) 2 true := by decide
theorem different_43_1_3 : p_43_0 3 true ≠ (readProof [] [7,10]) 3 true := by decide
theorem different_43_1_4 : p_43_0 4 true ≠ (readProof [] [1,15]) 4 true := by decide
theorem different_43_1_5 : p_43_0 5 true ≠ (readProof [] [4,19]) 5 true := by decide
theorem different_43_1_6 : p_43_0 6 true ≠ (readProof [] [1,12]) 6 true := by decide
theorem different_43_1_7 : p_43_0 7 true ≠ (readProof [] [7,19]) 7 true := by decide
def alt_44 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 3 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem rewrite_44 : same p_44_0 alt_44 = true := by decide
theorem normal_44 : same p_44_0 (readProof [] [2,3]) = true := by decide
theorem full_44 : same p_44_0 (readProof [] [26,23,22,17,14,13]) = true := by decide
theorem different_44_0_0 : p_44_0 0 false ≠ (readProof [26] [2,3]) 0 false := by decide
theorem different_44_0_1 : p_44_0 1 false ≠ (readProof [25] [2,3]) 1 false := by decide
theorem different_44_0_2 : p_44_0 2 false ≠ (readProof [23] [2,3]) 2 false := by decide
theorem different_44_0_3 : p_44_0 3 false ≠ (readProof [22] [2,3]) 3 false := by decide
theorem different_44_0_4 : p_44_0 4 false ≠ (readProof [17] [2,3]) 4 false := by decide
theorem different_44_0_5 : p_44_0 5 false ≠ (readProof [16] [2,3]) 5 false := by decide
theorem different_44_0_6 : p_44_0 6 false ≠ (readProof [14] [2,3]) 6 false := by decide
theorem different_44_0_7 : p_44_0 7 false ≠ (readProof [13] [2,3]) 7 false := by decide
theorem different_44_1_0 : p_44_0 0 true ≠ (readProof [] [3,11]) 0 true := by decide
theorem different_44_1_1 : p_44_0 1 true ≠ (readProof [] [2,3,18]) 1 true := by decide
theorem different_44_1_2 : p_44_0 2 true ≠ (readProof [] [4,8,11]) 2 true := by decide
theorem different_44_1_3 : p_44_0 3 true ≠ (readProof [] [2,12]) 3 true := by decide
theorem different_44_1_4 : p_44_0 4 true ≠ (readProof [] [3,20]) 4 true := by decide
theorem different_44_1_5 : p_44_0 5 true ≠ (readProof [] [2,3,9]) 5 true := by decide
theorem different_44_1_6 : p_44_0 6 true ≠ (readProof [] [4,8,20]) 6 true := by decide
theorem different_44_1_7 : p_44_0 7 true ≠ (readProof [] [2,21]) 7 true := by decide
def alt_45 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 1 s)) && (!((literal 2 s) && (!(literal 2 s)))))) || p)
theorem rewrite_45 : same p_45_0 alt_45 = true := by decide
theorem normal_45 : same p_45_0 (readProof [1,3] [0]) = true := by decide
theorem full_45 : same p_45_0 (readProof [25,23,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_45_0_0 : p_45_0 0 false ≠ (readProof [1,3,18] [0]) 0 false := by decide
theorem different_45_0_1 : p_45_0 1 false ≠ (readProof [3,10] [0]) 1 false := by decide
theorem different_45_0_2 : p_45_0 2 false ≠ (readProof [1,12] [0]) 2 false := by decide
theorem different_45_0_3 : p_45_0 3 false ≠ (readProof [5,7,10] [0]) 3 false := by decide
theorem different_45_0_4 : p_45_0 4 false ≠ (readProof [1,3,9] [0]) 4 false := by decide
theorem different_45_0_5 : p_45_0 5 false ≠ (readProof [3,19] [0]) 5 false := by decide
theorem different_45_0_6 : p_45_0 6 false ≠ (readProof [1,21] [0]) 6 false := by decide
theorem different_45_0_7 : p_45_0 7 false ≠ (readProof [5,7,19] [0]) 7 false := by decide
theorem different_45_1_0 : p_45_0 0 true ≠ (readProof [1,3] [1,3,9]) 0 true := by decide
theorem different_45_1_1 : p_45_0 1 true ≠ (readProof [1,3] [2,3,9]) 1 true := by decide
theorem different_45_1_2 : p_45_0 2 true ≠ (readProof [1,3] [1,6,9]) 2 true := by decide
theorem different_45_1_3 : p_45_0 3 true ≠ (readProof [1,3] [2,6,9]) 3 true := by decide
theorem different_45_1_4 : p_45_0 4 true ≠ (readProof [1,3] [1,3,18]) 4 true := by decide
theorem different_45_1_5 : p_45_0 5 true ≠ (readProof [1,3] [2,3,18]) 5 true := by decide
theorem different_45_1_6 : p_45_0 6 true ≠ (readProof [1,3] [1,6,18]) 6 true := by decide
theorem different_45_1_7 : p_45_0 7 true ≠ (readProof [1,3] [2,6,18]) 7 true := by decide
def alt_48 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_48 : same p_48_0 alt_48 = true := by decide
theorem normal_48 : same p_48_0 (readProof [8] [8]) = true := by decide
theorem full_48 : same p_48_0 (readProof [26,17] [26,17]) = true := by decide
theorem different_48_0_0 : p_48_0 0 false ≠ (readProof [17] [8]) 0 false := by decide
theorem different_48_0_1 : p_48_0 1 false ≠ (readProof [8,24] [8]) 1 false := by decide
theorem different_48_0_2 : p_48_0 2 false ≠ (readProof [8,20] [8]) 2 false := by decide
theorem different_48_0_3 : p_48_0 3 false ≠ (readProof [8,22] [8]) 3 false := by decide
theorem different_48_0_4 : p_48_0 4 false ≠ (readProof [26] [8]) 4 false := by decide
theorem different_48_0_5 : p_48_0 5 false ≠ (readProof [8,15] [8]) 5 false := by decide
theorem different_48_0_6 : p_48_0 6 false ≠ (readProof [8,11] [8]) 6 false := by decide
theorem different_48_0_7 : p_48_0 7 false ≠ (readProof [8,13] [8]) 7 false := by decide
theorem different_48_1_0 : p_48_0 0 true ≠ (readProof [8] [17]) 0 true := by decide
theorem different_48_1_1 : p_48_0 1 true ≠ (readProof [8] [8,24]) 1 true := by decide
theorem different_48_1_2 : p_48_0 2 true ≠ (readProof [8] [8,20]) 2 true := by decide
theorem different_48_1_3 : p_48_0 3 true ≠ (readProof [8] [8,22]) 3 true := by decide
theorem different_48_1_4 : p_48_0 4 true ≠ (readProof [8] [26]) 4 true := by decide
theorem different_48_1_5 : p_48_0 5 true ≠ (readProof [8] [8,15]) 5 true := by decide
theorem different_48_1_6 : p_48_0 6 true ≠ (readProof [8] [8,11]) 6 true := by decide
theorem different_48_1_7 : p_48_0 7 true ≠ (readProof [8] [8,13]) 7 true := by decide
def alt_49 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_49 : same p_49_0 alt_49 = true := by decide
theorem normal_49 : same p_49_0 (readProof [] [1,24]) = true := by decide
theorem full_49 : same p_49_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_49_0_0 : p_49_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_49_0_1 : p_49_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_49_0_2 : p_49_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_49_0_3 : p_49_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_49_0_4 : p_49_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_49_0_5 : p_49_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_49_0_6 : p_49_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_49_0_7 : p_49_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_49_1_0 : p_49_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_49_1_1 : p_49_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_49_1_2 : p_49_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_49_1_3 : p_49_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_49_1_4 : p_49_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_49_1_5 : p_49_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_49_1_6 : p_49_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_49_1_7 : p_49_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_50 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 1 s) || ((literal 5 s) && (!((literal 0 s) && (!(literal 2 s)))))))
theorem rewrite_50 : same p_50_0 alt_50 = true := by decide
theorem normal_50 : same p_50_0 (readProof [] [3,20]) = true := by decide
theorem full_50 : same p_50_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_50_0_0 : p_50_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_50_0_1 : p_50_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_50_0_2 : p_50_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_50_0_3 : p_50_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_50_0_4 : p_50_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_50_0_5 : p_50_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_50_0_6 : p_50_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_50_0_7 : p_50_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_50_1_0 : p_50_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_50_1_1 : p_50_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_50_1_2 : p_50_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_50_1_3 : p_50_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_50_1_4 : p_50_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_50_1_5 : p_50_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_50_1_6 : p_50_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_50_1_7 : p_50_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_51 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem rewrite_51 : same p_51_0 alt_51 = true := by decide
theorem normal_51 : same p_51_0 (readProof [3,10] [0]) = true := by decide
theorem full_51 : same p_51_0 (readProof [23,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_51_0_0 : p_51_0 0 false ≠ (readProof [3,10,20] [0]) 0 false := by decide
theorem different_51_0_1 : p_51_0 1 false ≠ (readProof [1,3] [0]) 1 false := by decide
theorem different_51_0_2 : p_51_0 2 false ≠ (readProof [4,10,12] [0]) 2 false := by decide
theorem different_51_0_3 : p_51_0 3 false ≠ (readProof [5,10] [0]) 3 false := by decide
theorem different_51_0_4 : p_51_0 4 false ≠ (readProof [3,9] [0]) 4 false := by decide
theorem different_51_0_5 : p_51_0 5 false ≠ (readProof [3] [0]) 5 false := by decide
theorem different_51_0_6 : p_51_0 6 false ≠ (readProof [10,21] [0]) 6 false := by decide
theorem different_51_0_7 : p_51_0 7 false ≠ (readProof [5,16,21] [0]) 7 false := by decide
theorem different_51_1_0 : p_51_0 0 true ≠ (readProof [3,10] [1,3,9]) 0 true := by decide
theorem different_51_1_1 : p_51_0 1 true ≠ (readProof [3,10] [2,3,9]) 1 true := by decide
theorem different_51_1_2 : p_51_0 2 true ≠ (readProof [3,10] [1,6,9]) 2 true := by decide
theorem different_51_1_3 : p_51_0 3 true ≠ (readProof [3,10] [2,6,9]) 3 true := by decide
theorem different_51_1_4 : p_51_0 4 true ≠ (readProof [3,10] [1,3,18]) 4 true := by decide
theorem different_51_1_5 : p_51_0 5 true ≠ (readProof [3,10] [2,3,18]) 5 true := by decide
theorem different_51_1_6 : p_51_0 6 true ≠ (readProof [3,10] [1,6,18]) 6 true := by decide
theorem different_51_1_7 : p_51_0 7 true ≠ (readProof [3,10] [2,6,18]) 7 true := by decide
def alt_54 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_54 : same p_54_0 alt_54 = true := by decide
theorem normal_54 : same p_54_0 (readProof [8] [8]) = true := by decide
theorem full_54 : same p_54_0 (readProof [26,17] [26,17]) = true := by decide
theorem different_54_0_0 : p_54_0 0 false ≠ (readProof [17] [8]) 0 false := by decide
theorem different_54_0_1 : p_54_0 1 false ≠ (readProof [8,24] [8]) 1 false := by decide
theorem different_54_0_2 : p_54_0 2 false ≠ (readProof [8,20] [8]) 2 false := by decide
theorem different_54_0_3 : p_54_0 3 false ≠ (readProof [8,22] [8]) 3 false := by decide
theorem different_54_0_4 : p_54_0 4 false ≠ (readProof [26] [8]) 4 false := by decide
theorem different_54_0_5 : p_54_0 5 false ≠ (readProof [8,15] [8]) 5 false := by decide
theorem different_54_0_6 : p_54_0 6 false ≠ (readProof [8,11] [8]) 6 false := by decide
theorem different_54_0_7 : p_54_0 7 false ≠ (readProof [8,13] [8]) 7 false := by decide
theorem different_54_1_0 : p_54_0 0 true ≠ (readProof [8] [17]) 0 true := by decide
theorem different_54_1_1 : p_54_0 1 true ≠ (readProof [8] [8,24]) 1 true := by decide
theorem different_54_1_2 : p_54_0 2 true ≠ (readProof [8] [8,20]) 2 true := by decide
theorem different_54_1_3 : p_54_0 3 true ≠ (readProof [8] [8,22]) 3 true := by decide
theorem different_54_1_4 : p_54_0 4 true ≠ (readProof [8] [26]) 4 true := by decide
theorem different_54_1_5 : p_54_0 5 true ≠ (readProof [8] [8,15]) 5 true := by decide
theorem different_54_1_6 : p_54_0 6 true ≠ (readProof [8] [8,11]) 6 true := by decide
theorem different_54_1_7 : p_54_0 7 true ≠ (readProof [8] [8,13]) 7 true := by decide
def alt_55 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_55 : same p_55_0 alt_55 = true := by decide
theorem normal_55 : same p_55_0 (readProof [] [1,24]) = true := by decide
theorem full_55 : same p_55_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_55_0_0 : p_55_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_55_0_1 : p_55_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_55_0_2 : p_55_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_55_0_3 : p_55_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_55_0_4 : p_55_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_55_0_5 : p_55_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_55_0_6 : p_55_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_55_0_7 : p_55_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_55_1_0 : p_55_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_55_1_1 : p_55_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_55_1_2 : p_55_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_55_1_3 : p_55_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_55_1_4 : p_55_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_55_1_5 : p_55_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_55_1_6 : p_55_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_55_1_7 : p_55_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_56 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 5 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_56 : same p_56_0 alt_56 = true := by decide
theorem normal_56 : same p_56_0 (readProof [] [1,24]) = true := by decide
theorem full_56 : same p_56_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_56_0_0 : p_56_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_56_0_1 : p_56_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_56_0_2 : p_56_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_56_0_3 : p_56_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_56_0_4 : p_56_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_56_0_5 : p_56_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_56_0_6 : p_56_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_56_0_7 : p_56_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_56_1_0 : p_56_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_56_1_1 : p_56_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_56_1_2 : p_56_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_56_1_3 : p_56_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_56_1_4 : p_56_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_56_1_5 : p_56_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_56_1_6 : p_56_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_56_1_7 : p_56_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_57 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem rewrite_57 : same p_57_0 alt_57 = true := by decide
theorem normal_57 : same p_57_0 (readProof [3,10] [0]) = true := by decide
theorem full_57 : same p_57_0 (readProof [23,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_57_0_0 : p_57_0 0 false ≠ (readProof [3,10,20] [0]) 0 false := by decide
theorem different_57_0_1 : p_57_0 1 false ≠ (readProof [1,3] [0]) 1 false := by decide
theorem different_57_0_2 : p_57_0 2 false ≠ (readProof [4,10,12] [0]) 2 false := by decide
theorem different_57_0_3 : p_57_0 3 false ≠ (readProof [5,10] [0]) 3 false := by decide
theorem different_57_0_4 : p_57_0 4 false ≠ (readProof [3,9] [0]) 4 false := by decide
theorem different_57_0_5 : p_57_0 5 false ≠ (readProof [3] [0]) 5 false := by decide
theorem different_57_0_6 : p_57_0 6 false ≠ (readProof [10,21] [0]) 6 false := by decide
theorem different_57_0_7 : p_57_0 7 false ≠ (readProof [5,16,21] [0]) 7 false := by decide
theorem different_57_1_0 : p_57_0 0 true ≠ (readProof [3,10] [1,3,9]) 0 true := by decide
theorem different_57_1_1 : p_57_0 1 true ≠ (readProof [3,10] [2,3,9]) 1 true := by decide
theorem different_57_1_2 : p_57_0 2 true ≠ (readProof [3,10] [1,6,9]) 2 true := by decide
theorem different_57_1_3 : p_57_0 3 true ≠ (readProof [3,10] [2,6,9]) 3 true := by decide
theorem different_57_1_4 : p_57_0 4 true ≠ (readProof [3,10] [1,3,18]) 4 true := by decide
theorem different_57_1_5 : p_57_0 5 true ≠ (readProof [3,10] [2,3,18]) 5 true := by decide
theorem different_57_1_6 : p_57_0 6 true ≠ (readProof [3,10] [1,6,18]) 6 true := by decide
theorem different_57_1_7 : p_57_0 7 true ≠ (readProof [3,10] [2,6,18]) 7 true := by decide
def alt_60 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && ((literal 0 s) || (!(literal 2 s)))) && (!(literal 1 s))))
theorem rewrite_60 : same p_60_0 alt_60 = true := by decide
theorem normal_60 : same p_60_0 (readProof [16] [16]) = true := by decide
theorem full_60 : same p_60_0 (readProof [16] [16]) = true := by decide
theorem different_60_0_0 : p_60_0 0 false ≠ (readProof [16,26] [16]) 0 false := by decide
theorem different_60_0_1 : p_60_0 1 false ≠ (readProof [7] [16]) 1 false := by decide
theorem different_60_0_2 : p_60_0 2 false ≠ (readProof [16,23] [16]) 2 false := by decide
theorem different_60_0_3 : p_60_0 3 false ≠ (readProof [16,22] [16]) 3 false := by decide
theorem different_60_0_4 : p_60_0 4 false ≠ (readProof [15] [16]) 4 false := by decide
theorem different_60_0_5 : p_60_0 5 false ≠ (readProof [] [16]) 5 false := by decide
theorem different_60_0_6 : p_60_0 6 false ≠ (readProof [14,16] [16]) 6 false := by decide
theorem different_60_0_7 : p_60_0 7 false ≠ (readProof [10] [16]) 7 false := by decide
theorem different_60_1_0 : p_60_0 0 true ≠ (readProof [16] [16,26]) 0 true := by decide
theorem different_60_1_1 : p_60_0 1 true ≠ (readProof [16] [7]) 1 true := by decide
theorem different_60_1_2 : p_60_0 2 true ≠ (readProof [16] [16,23]) 2 true := by decide
theorem different_60_1_3 : p_60_0 3 true ≠ (readProof [16] [16,22]) 3 true := by decide
theorem different_60_1_4 : p_60_0 4 true ≠ (readProof [16] [15]) 4 true := by decide
theorem different_60_1_5 : p_60_0 5 true ≠ (readProof [16] []) 5 true := by decide
theorem different_60_1_6 : p_60_0 6 true ≠ (readProof [16] [14,16]) 6 true := by decide
theorem different_60_1_7 : p_60_0 7 true ≠ (readProof [16] [10]) 7 true := by decide
def alt_61 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem rewrite_61 : same p_61_0 alt_61 = true := by decide
theorem normal_61 : same p_61_0 (readProof [] [1]) = true := by decide
theorem full_61 : same p_61_0 (readProof [] [25,22,16,13]) = true := by decide
theorem different_61_0_0 : p_61_0 0 false ≠ (readProof [26] [1]) 0 false := by decide
theorem different_61_0_1 : p_61_0 1 false ≠ (readProof [25] [1]) 1 false := by decide
theorem different_61_0_2 : p_61_0 2 false ≠ (readProof [23] [1]) 2 false := by decide
theorem different_61_0_3 : p_61_0 3 false ≠ (readProof [22] [1]) 3 false := by decide
theorem different_61_0_4 : p_61_0 4 false ≠ (readProof [17] [1]) 4 false := by decide
theorem different_61_0_5 : p_61_0 5 false ≠ (readProof [16] [1]) 5 false := by decide
theorem different_61_0_6 : p_61_0 6 false ≠ (readProof [14] [1]) 6 false := by decide
theorem different_61_0_7 : p_61_0 7 false ≠ (readProof [13] [1]) 7 false := by decide
theorem different_61_1_0 : p_61_0 0 true ≠ (readProof [] [1,24]) 0 true := by decide
theorem different_61_1_1 : p_61_0 1 true ≠ (readProof [] [4,10]) 1 true := by decide
theorem different_61_1_2 : p_61_0 2 true ≠ (readProof [] [1,21]) 2 true := by decide
theorem different_61_1_3 : p_61_0 3 true ≠ (readProof [] [7,10]) 3 true := by decide
theorem different_61_1_4 : p_61_0 4 true ≠ (readProof [] [1,15]) 4 true := by decide
theorem different_61_1_5 : p_61_0 5 true ≠ (readProof [] [4,19]) 5 true := by decide
theorem different_61_1_6 : p_61_0 6 true ≠ (readProof [] [1,12]) 6 true := by decide
theorem different_61_1_7 : p_61_0 7 true ≠ (readProof [] [7,19]) 7 true := by decide
def alt_62 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 1 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem rewrite_62 : same p_62_0 alt_62 = true := by decide
theorem normal_62 : same p_62_0 (readProof [] [3,9]) = true := by decide
theorem full_62 : same p_62_0 (readProof [] [23,22,17,16,14,13]) = true := by decide
theorem different_62_0_0 : p_62_0 0 false ≠ (readProof [26] [3,9]) 0 false := by decide
theorem different_62_0_1 : p_62_0 1 false ≠ (readProof [25] [3,9]) 1 false := by decide
theorem different_62_0_2 : p_62_0 2 false ≠ (readProof [23] [3,9]) 2 false := by decide
theorem different_62_0_3 : p_62_0 3 false ≠ (readProof [22] [3,9]) 3 false := by decide
theorem different_62_0_4 : p_62_0 4 false ≠ (readProof [17] [3,9]) 4 false := by decide
theorem different_62_0_5 : p_62_0 5 false ≠ (readProof [16] [3,9]) 5 false := by decide
theorem different_62_0_6 : p_62_0 6 false ≠ (readProof [14] [3,9]) 6 false := by decide
theorem different_62_0_7 : p_62_0 7 false ≠ (readProof [13] [3,9]) 7 false := by decide
theorem different_62_1_0 : p_62_0 0 true ≠ (readProof [] [2,3,9]) 0 true := by decide
theorem different_62_1_1 : p_62_0 1 true ≠ (readProof [] [1,3,9]) 1 true := by decide
theorem different_62_1_2 : p_62_0 2 true ≠ (readProof [] [4,9]) 2 true := by decide
theorem different_62_1_3 : p_62_0 3 true ≠ (readProof [] [5,9]) 3 true := by decide
theorem different_62_1_4 : p_62_0 4 true ≠ (readProof [] [3,10]) 4 true := by decide
theorem different_62_1_5 : p_62_0 5 true ≠ (readProof [] [3,11]) 5 true := by decide
theorem different_62_1_6 : p_62_0 6 true ≠ (readProof [] [4,15,21]) 6 true := by decide
theorem different_62_1_7 : p_62_0 7 true ≠ (readProof [] [5,15,21]) 7 true := by decide
def alt_63 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 2 s) && (!(literal 2 s)))))) || p)
theorem rewrite_63 : same p_63_0 alt_63 = true := by decide
theorem normal_63 : same p_63_0 (readProof [1,3] [0]) = true := by decide
theorem full_63 : same p_63_0 (readProof [25,23,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_63_0_0 : p_63_0 0 false ≠ (readProof [1,3,18] [0]) 0 false := by decide
theorem different_63_0_1 : p_63_0 1 false ≠ (readProof [3,10] [0]) 1 false := by decide
theorem different_63_0_2 : p_63_0 2 false ≠ (readProof [1,12] [0]) 2 false := by decide
theorem different_63_0_3 : p_63_0 3 false ≠ (readProof [5,7,10] [0]) 3 false := by decide
theorem different_63_0_4 : p_63_0 4 false ≠ (readProof [1,3,9] [0]) 4 false := by decide
theorem different_63_0_5 : p_63_0 5 false ≠ (readProof [3,19] [0]) 5 false := by decide
theorem different_63_0_6 : p_63_0 6 false ≠ (readProof [1,21] [0]) 6 false := by decide
theorem different_63_0_7 : p_63_0 7 false ≠ (readProof [5,7,19] [0]) 7 false := by decide
theorem different_63_1_0 : p_63_0 0 true ≠ (readProof [1,3] [1,3,9]) 0 true := by decide
theorem different_63_1_1 : p_63_0 1 true ≠ (readProof [1,3] [2,3,9]) 1 true := by decide
theorem different_63_1_2 : p_63_0 2 true ≠ (readProof [1,3] [1,6,9]) 2 true := by decide
theorem different_63_1_3 : p_63_0 3 true ≠ (readProof [1,3] [2,6,9]) 3 true := by decide
theorem different_63_1_4 : p_63_0 4 true ≠ (readProof [1,3] [1,3,18]) 4 true := by decide
theorem different_63_1_5 : p_63_0 5 true ≠ (readProof [1,3] [2,3,18]) 5 true := by decide
theorem different_63_1_6 : p_63_0 6 true ≠ (readProof [1,3] [1,6,18]) 6 true := by decide
theorem different_63_1_7 : p_63_0 7 true ≠ (readProof [1,3] [2,6,18]) 7 true := by decide
def alt_66 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem rewrite_66 : same p_66_0 alt_66 = true := by decide
theorem normal_66 : same p_66_0 (readProof [26] [26]) = true := by decide
theorem full_66 : same p_66_0 (readProof [26] [26]) = true := by decide
theorem different_66_0_0 : p_66_0 0 false ≠ (readProof [] [26]) 0 false := by decide
theorem different_66_0_1 : p_66_0 1 false ≠ (readProof [24] [26]) 1 false := by decide
theorem different_66_0_2 : p_66_0 2 false ≠ (readProof [20] [26]) 2 false := by decide
theorem different_66_0_3 : p_66_0 3 false ≠ (readProof [22,26] [26]) 3 false := by decide
theorem different_66_0_4 : p_66_0 4 false ≠ (readProof [8] [26]) 4 false := by decide
theorem different_66_0_5 : p_66_0 5 false ≠ (readProof [16,26] [26]) 5 false := by decide
theorem different_66_0_6 : p_66_0 6 false ≠ (readProof [14,26] [26]) 6 false := by decide
theorem different_66_0_7 : p_66_0 7 false ≠ (readProof [13,26] [26]) 7 false := by decide
theorem different_66_1_0 : p_66_0 0 true ≠ (readProof [26] []) 0 true := by decide
theorem different_66_1_1 : p_66_0 1 true ≠ (readProof [26] [24]) 1 true := by decide
theorem different_66_1_2 : p_66_0 2 true ≠ (readProof [26] [20]) 2 true := by decide
theorem different_66_1_3 : p_66_0 3 true ≠ (readProof [26] [22,26]) 3 true := by decide
theorem different_66_1_4 : p_66_0 4 true ≠ (readProof [26] [8]) 4 true := by decide
theorem different_66_1_5 : p_66_0 5 true ≠ (readProof [26] [16,26]) 5 true := by decide
theorem different_66_1_6 : p_66_0 6 true ≠ (readProof [26] [14,26]) 6 true := by decide
theorem different_66_1_7 : p_66_0 7 true ≠ (readProof [26] [13,26]) 7 true := by decide
def alt_67 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_67 : same p_67_0 alt_67 = true := by decide
theorem normal_67 : same p_67_0 (readProof [] [1,24]) = true := by decide
theorem full_67 : same p_67_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_67_0_0 : p_67_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_67_0_1 : p_67_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_67_0_2 : p_67_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_67_0_3 : p_67_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_67_0_4 : p_67_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_67_0_5 : p_67_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_67_0_6 : p_67_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_67_0_7 : p_67_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_67_1_0 : p_67_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_67_1_1 : p_67_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_67_1_2 : p_67_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_67_1_3 : p_67_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_67_1_4 : p_67_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_67_1_5 : p_67_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_67_1_6 : p_67_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_67_1_7 : p_67_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_68 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 4 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem rewrite_68 : same p_68_0 alt_68 = true := by decide
theorem normal_68 : same p_68_0 (readProof [] [8,9]) = true := by decide
theorem full_68 : same p_68_0 (readProof [] [26,17,16,14,13]) = true := by decide
theorem different_68_0_0 : p_68_0 0 false ≠ (readProof [26] [8,9]) 0 false := by decide
theorem different_68_0_1 : p_68_0 1 false ≠ (readProof [25] [8,9]) 1 false := by decide
theorem different_68_0_2 : p_68_0 2 false ≠ (readProof [23] [8,9]) 2 false := by decide
theorem different_68_0_3 : p_68_0 3 false ≠ (readProof [22] [8,9]) 3 false := by decide
theorem different_68_0_4 : p_68_0 4 false ≠ (readProof [17] [8,9]) 4 false := by decide
theorem different_68_0_5 : p_68_0 5 false ≠ (readProof [16] [8,9]) 5 false := by decide
theorem different_68_0_6 : p_68_0 6 false ≠ (readProof [14] [8,9]) 6 false := by decide
theorem different_68_0_7 : p_68_0 7 false ≠ (readProof [13] [8,9]) 7 false := by decide
theorem different_68_1_0 : p_68_0 0 true ≠ (readProof [] [9]) 0 true := by decide
theorem different_68_1_1 : p_68_0 1 true ≠ (readProof [] [6,9]) 1 true := by decide
theorem different_68_1_2 : p_68_0 2 true ≠ (readProof [] [2,9]) 2 true := by decide
theorem different_68_1_3 : p_68_0 3 true ≠ (readProof [] [4,8,9]) 3 true := by decide
theorem different_68_1_4 : p_68_0 4 true ≠ (readProof [] [10,12,26]) 4 true := by decide
theorem different_68_1_5 : p_68_0 5 true ≠ (readProof [] [8,12]) 5 true := by decide
theorem different_68_1_6 : p_68_0 6 true ≠ (readProof [] [8,10]) 6 true := by decide
theorem different_68_1_7 : p_68_0 7 true ≠ (readProof [] [8,11,15]) 7 true := by decide
def alt_69 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 2 s)) && (!((literal 0 s) && (!(literal 1 s)))))) || p)
theorem rewrite_69 : same p_69_0 alt_69 = true := by decide
theorem normal_69 : same p_69_0 (readProof [4,11] [0]) = true := by decide
theorem full_69 : same p_69_0 (readProof [22,17,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_69_0_0 : p_69_0 0 false ≠ (readProof [4,8,11] [0]) 0 false := by decide
theorem different_69_0_1 : p_69_0 1 false ≠ (readProof [4,11,19] [0]) 1 false := by decide
theorem different_69_0_2 : p_69_0 2 false ≠ (readProof [3,11] [0]) 2 false := by decide
theorem different_69_0_3 : p_69_0 3 false ≠ (readProof [11,12] [0]) 3 false := by decide
theorem different_69_0_4 : p_69_0 4 false ≠ (readProof [4,12] [0]) 4 false := by decide
theorem different_69_0_5 : p_69_0 5 false ≠ (readProof [4,9] [0]) 5 false := by decide
theorem different_69_0_6 : p_69_0 6 false ≠ (readProof [4,17] [0]) 6 false := by decide
theorem different_69_0_7 : p_69_0 7 false ≠ (readProof [11,22] [0]) 7 false := by decide
theorem different_69_1_0 : p_69_0 0 true ≠ (readProof [4,11] [1,3,9]) 0 true := by decide
theorem different_69_1_1 : p_69_0 1 true ≠ (readProof [4,11] [2,3,9]) 1 true := by decide
theorem different_69_1_2 : p_69_0 2 true ≠ (readProof [4,11] [1,6,9]) 2 true := by decide
theorem different_69_1_3 : p_69_0 3 true ≠ (readProof [4,11] [2,6,9]) 3 true := by decide
theorem different_69_1_4 : p_69_0 4 true ≠ (readProof [4,11] [1,3,18]) 4 true := by decide
theorem different_69_1_5 : p_69_0 5 true ≠ (readProof [4,11] [2,3,18]) 5 true := by decide
theorem different_69_1_6 : p_69_0 6 true ≠ (readProof [4,11] [1,6,18]) 6 true := by decide
theorem different_69_1_7 : p_69_0 7 true ≠ (readProof [4,11] [2,6,18]) 7 true := by decide
def alt_72 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 2 s) || (!(literal 1 s)))) && (!(literal 0 s))))
theorem rewrite_72 : same p_72_0 alt_72 = true := by decide
theorem normal_72 : same p_72_0 (readProof [14] [14]) = true := by decide
theorem full_72 : same p_72_0 (readProof [14] [14]) = true := by decide
theorem different_72_0_0 : p_72_0 0 false ≠ (readProof [14,26] [14]) 0 false := by decide
theorem different_72_0_1 : p_72_0 1 false ≠ (readProof [14,25] [14]) 1 false := by decide
theorem different_72_0_2 : p_72_0 2 false ≠ (readProof [5] [14]) 2 false := by decide
theorem different_72_0_3 : p_72_0 3 false ≠ (readProof [14,22] [14]) 3 false := by decide
theorem different_72_0_4 : p_72_0 4 false ≠ (readProof [11] [14]) 4 false := by decide
theorem different_72_0_5 : p_72_0 5 false ≠ (readProof [14,16] [14]) 5 false := by decide
theorem different_72_0_6 : p_72_0 6 false ≠ (readProof [] [14]) 6 false := by decide
theorem different_72_0_7 : p_72_0 7 false ≠ (readProof [12] [14]) 7 false := by decide
theorem different_72_1_0 : p_72_0 0 true ≠ (readProof [14] [14,26]) 0 true := by decide
theorem different_72_1_1 : p_72_0 1 true ≠ (readProof [14] [14,25]) 1 true := by decide
theorem different_72_1_2 : p_72_0 2 true ≠ (readProof [14] [5]) 2 true := by decide
theorem different_72_1_3 : p_72_0 3 true ≠ (readProof [14] [14,22]) 3 true := by decide
theorem different_72_1_4 : p_72_0 4 true ≠ (readProof [14] [11]) 4 true := by decide
theorem different_72_1_5 : p_72_0 5 true ≠ (readProof [14] [14,16]) 5 true := by decide
theorem different_72_1_6 : p_72_0 6 true ≠ (readProof [14] []) 6 true := by decide
theorem different_72_1_7 : p_72_0 7 true ≠ (readProof [14] [12]) 7 true := by decide
def alt_73 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 5 s) && (!((literal 2 s) || (literal 0 s)))) || (literal 1 s)))
theorem rewrite_73 : same p_73_0 alt_73 = true := by decide
theorem normal_73 : same p_73_0 (readProof [] [3,20]) = true := by decide
theorem full_73 : same p_73_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_73_0_0 : p_73_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_73_0_1 : p_73_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_73_0_2 : p_73_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_73_0_3 : p_73_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_73_0_4 : p_73_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_73_0_5 : p_73_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_73_0_6 : p_73_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_73_0_7 : p_73_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_73_1_0 : p_73_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_73_1_1 : p_73_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_73_1_2 : p_73_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_73_1_3 : p_73_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_73_1_4 : p_73_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_73_1_5 : p_73_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_73_1_6 : p_73_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_73_1_7 : p_73_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_74 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 2 s)))))))
theorem rewrite_74 : same p_74_0 alt_74 = true := by decide
theorem normal_74 : same p_74_0 (readProof [] [1,6,9]) = true := by decide
theorem full_74 : same p_74_0 (readProof [] [26,25,22,17,16,14,13]) = true := by decide
theorem different_74_0_0 : p_74_0 0 false ≠ (readProof [26] [1,6,9]) 0 false := by decide
theorem different_74_0_1 : p_74_0 1 false ≠ (readProof [25] [1,6,9]) 1 false := by decide
theorem different_74_0_2 : p_74_0 2 false ≠ (readProof [23] [1,6,9]) 2 false := by decide
theorem different_74_0_3 : p_74_0 3 false ≠ (readProof [22] [1,6,9]) 3 false := by decide
theorem different_74_0_4 : p_74_0 4 false ≠ (readProof [17] [1,6,9]) 4 false := by decide
theorem different_74_0_5 : p_74_0 5 false ≠ (readProof [16] [1,6,9]) 5 false := by decide
theorem different_74_0_6 : p_74_0 6 false ≠ (readProof [14] [1,6,9]) 6 false := by decide
theorem different_74_0_7 : p_74_0 7 false ≠ (readProof [13] [1,6,9]) 7 false := by decide
theorem different_74_1_0 : p_74_0 0 true ≠ (readProof [] [1,9]) 0 true := by decide
theorem different_74_1_1 : p_74_0 1 true ≠ (readProof [] [4,8,9]) 1 true := by decide
theorem different_74_1_2 : p_74_0 2 true ≠ (readProof [] [0]) 2 true := by decide
theorem different_74_1_3 : p_74_0 3 true ≠ (readProof [] [6,9]) 3 true := by decide
theorem different_74_1_4 : p_74_0 4 true ≠ (readProof [] [1,12,24]) 4 true := by decide
theorem different_74_1_5 : p_74_0 5 true ≠ (readProof [] [8,12,19]) 5 true := by decide
theorem different_74_1_6 : p_74_0 6 true ≠ (readProof [] [1,6]) 6 true := by decide
theorem different_74_1_7 : p_74_0 7 true ≠ (readProof [] [6,11,19]) 7 true := by decide
def alt_75 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 2 s)) && (!((literal 3 s) && (!(literal 0 s)))))) || p)
theorem rewrite_75 : same p_75_0 alt_75 = true := by decide
theorem normal_75 : same p_75_0 (readProof [4,10] [0]) = true := by decide
theorem full_75 : same p_75_0 (readProof [22,16,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_75_0_0 : p_75_0 0 false ≠ (readProof [4,10,26] [0]) 0 false := by decide
theorem different_75_0_1 : p_75_0 1 false ≠ (readProof [1] [0]) 1 false := by decide
theorem different_75_0_2 : p_75_0 2 false ≠ (readProof [10,21] [0]) 2 false := by decide
theorem different_75_0_3 : p_75_0 3 false ≠ (readProof [10] [0]) 3 false := by decide
theorem different_75_0_4 : p_75_0 4 false ≠ (readProof [4,15] [0]) 4 false := by decide
theorem different_75_0_5 : p_75_0 5 false ≠ (readProof [4] [0]) 5 false := by decide
theorem different_75_0_6 : p_75_0 6 false ≠ (readProof [4,10,12] [0]) 6 false := by decide
theorem different_75_0_7 : p_75_0 7 false ≠ (readProof [16,22] [0]) 7 false := by decide
theorem different_75_1_0 : p_75_0 0 true ≠ (readProof [4,10] [1,3,9]) 0 true := by decide
theorem different_75_1_1 : p_75_0 1 true ≠ (readProof [4,10] [2,3,9]) 1 true := by decide
theorem different_75_1_2 : p_75_0 2 true ≠ (readProof [4,10] [1,6,9]) 2 true := by decide
theorem different_75_1_3 : p_75_0 3 true ≠ (readProof [4,10] [2,6,9]) 3 true := by decide
theorem different_75_1_4 : p_75_0 4 true ≠ (readProof [4,10] [1,3,18]) 4 true := by decide
theorem different_75_1_5 : p_75_0 5 true ≠ (readProof [4,10] [2,3,18]) 5 true := by decide
theorem different_75_1_6 : p_75_0 6 true ≠ (readProof [4,10] [1,6,18]) 6 true := by decide
theorem different_75_1_7 : p_75_0 7 true ≠ (readProof [4,10] [2,6,18]) 7 true := by decide
def alt_78 (s : Nat) (p : Bool) : Bool := (p == (((literal 0 s) && ((literal 0 s) || (!(literal 2 s)))) && (!(literal 1 s))))
theorem rewrite_78 : same p_78_0 alt_78 = true := by decide
theorem normal_78 : same p_78_0 (readProof [7] [7]) = true := by decide
theorem full_78 : same p_78_0 (readProof [25,16] [25,16]) = true := by decide
theorem different_78_0_0 : p_78_0 0 false ≠ (readProof [7,24] [7]) 0 false := by decide
theorem different_78_0_1 : p_78_0 1 false ≠ (readProof [16] [7]) 1 false := by decide
theorem different_78_0_2 : p_78_0 2 false ≠ (readProof [7,23] [7]) 2 false := by decide
theorem different_78_0_3 : p_78_0 3 false ≠ (readProof [7,19] [7]) 3 false := by decide
theorem different_78_0_4 : p_78_0 4 false ≠ (readProof [7,15] [7]) 4 false := by decide
theorem different_78_0_5 : p_78_0 5 false ≠ (readProof [25] [7]) 5 false := by decide
theorem different_78_0_6 : p_78_0 6 false ≠ (readProof [7,14] [7]) 6 false := by decide
theorem different_78_0_7 : p_78_0 7 false ≠ (readProof [7,10] [7]) 7 false := by decide
theorem different_78_1_0 : p_78_0 0 true ≠ (readProof [7] [7,24]) 0 true := by decide
theorem different_78_1_1 : p_78_0 1 true ≠ (readProof [7] [16]) 1 true := by decide
theorem different_78_1_2 : p_78_0 2 true ≠ (readProof [7] [7,23]) 2 true := by decide
theorem different_78_1_3 : p_78_0 3 true ≠ (readProof [7] [7,19]) 3 true := by decide
theorem different_78_1_4 : p_78_0 4 true ≠ (readProof [7] [7,15]) 4 true := by decide
theorem different_78_1_5 : p_78_0 5 true ≠ (readProof [7] [25]) 5 true := by decide
theorem different_78_1_6 : p_78_0 6 true ≠ (readProof [7] [7,14]) 6 true := by decide
theorem different_78_1_7 : p_78_0 7 true ≠ (readProof [7] [7,10]) 7 true := by decide
def alt_79 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem rewrite_79 : same p_79_0 alt_79 = true := by decide
theorem normal_79 : same p_79_0 (readProof [] [3]) = true := by decide
theorem full_79 : same p_79_0 (readProof [] [23,22,14,13]) = true := by decide
theorem different_79_0_0 : p_79_0 0 false ≠ (readProof [26] [3]) 0 false := by decide
theorem different_79_0_1 : p_79_0 1 false ≠ (readProof [25] [3]) 1 false := by decide
theorem different_79_0_2 : p_79_0 2 false ≠ (readProof [23] [3]) 2 false := by decide
theorem different_79_0_3 : p_79_0 3 false ≠ (readProof [22] [3]) 3 false := by decide
theorem different_79_0_4 : p_79_0 4 false ≠ (readProof [17] [3]) 4 false := by decide
theorem different_79_0_5 : p_79_0 5 false ≠ (readProof [16] [3]) 5 false := by decide
theorem different_79_0_6 : p_79_0 6 false ≠ (readProof [14] [3]) 6 false := by decide
theorem different_79_0_7 : p_79_0 7 false ≠ (readProof [13] [3]) 7 false := by decide
theorem different_79_1_0 : p_79_0 0 true ≠ (readProof [] [3,20]) 0 true := by decide
theorem different_79_1_1 : p_79_0 1 true ≠ (readProof [] [3,19]) 1 true := by decide
theorem different_79_1_2 : p_79_0 2 true ≠ (readProof [] [4,12]) 2 true := by decide
theorem different_79_1_3 : p_79_0 3 true ≠ (readProof [] [5,12]) 3 true := by decide
theorem different_79_1_4 : p_79_0 4 true ≠ (readProof [] [3,11]) 4 true := by decide
theorem different_79_1_5 : p_79_0 5 true ≠ (readProof [] [3,10]) 5 true := by decide
theorem different_79_1_6 : p_79_0 6 true ≠ (readProof [] [4,21]) 6 true := by decide
theorem different_79_1_7 : p_79_0 7 true ≠ (readProof [] [5,21]) 7 true := by decide
def alt_80 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 0 s)))))))
theorem rewrite_80 : same p_80_0 alt_80 = true := by decide
theorem normal_80 : same p_80_0 (readProof [] [8,9]) = true := by decide
theorem full_80 : same p_80_0 (readProof [] [26,17,16,14,13]) = true := by decide
theorem different_80_0_0 : p_80_0 0 false ≠ (readProof [26] [8,9]) 0 false := by decide
theorem different_80_0_1 : p_80_0 1 false ≠ (readProof [25] [8,9]) 1 false := by decide
theorem different_80_0_2 : p_80_0 2 false ≠ (readProof [23] [8,9]) 2 false := by decide
theorem different_80_0_3 : p_80_0 3 false ≠ (readProof [22] [8,9]) 3 false := by decide
theorem different_80_0_4 : p_80_0 4 false ≠ (readProof [17] [8,9]) 4 false := by decide
theorem different_80_0_5 : p_80_0 5 false ≠ (readProof [16] [8,9]) 5 false := by decide
theorem different_80_0_6 : p_80_0 6 false ≠ (readProof [14] [8,9]) 6 false := by decide
theorem different_80_0_7 : p_80_0 7 false ≠ (readProof [13] [8,9]) 7 false := by decide
theorem different_80_1_0 : p_80_0 0 true ≠ (readProof [] [9]) 0 true := by decide
theorem different_80_1_1 : p_80_0 1 true ≠ (readProof [] [6,9]) 1 true := by decide
theorem different_80_1_2 : p_80_0 2 true ≠ (readProof [] [2,9]) 2 true := by decide
theorem different_80_1_3 : p_80_0 3 true ≠ (readProof [] [4,8,9]) 3 true := by decide
theorem different_80_1_4 : p_80_0 4 true ≠ (readProof [] [10,12,26]) 4 true := by decide
theorem different_80_1_5 : p_80_0 5 true ≠ (readProof [] [8,12]) 5 true := by decide
theorem different_80_1_6 : p_80_0 6 true ≠ (readProof [] [8,10]) 6 true := by decide
theorem different_80_1_7 : p_80_0 7 true ≠ (readProof [] [8,11,15]) 7 true := by decide
def alt_81 (s : Nat) (p : Bool) : Bool := ((!(((literal 0 s) || (literal 1 s)) && (!((literal 3 s) && (!(literal 2 s)))))) || p)
theorem rewrite_81 : same p_81_0 alt_81 = true := by decide
theorem normal_81 : same p_81_0 (readProof [1,12] [0]) = true := by decide
theorem full_81 : same p_81_0 (readProof [25,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_81_0_0 : p_81_0 0 false ≠ (readProof [1,12,24] [0]) 0 false := by decide
theorem different_81_0_1 : p_81_0 1 false ≠ (readProof [4,10,12] [0]) 1 false := by decide
theorem different_81_0_2 : p_81_0 2 false ≠ (readProof [1,3] [0]) 2 false := by decide
theorem different_81_0_3 : p_81_0 3 false ≠ (readProof [7,12] [0]) 3 false := by decide
theorem different_81_0_4 : p_81_0 4 false ≠ (readProof [1,9] [0]) 4 false := by decide
theorem different_81_0_5 : p_81_0 5 false ≠ (readProof [12,19] [0]) 5 false := by decide
theorem different_81_0_6 : p_81_0 6 false ≠ (readProof [1] [0]) 6 false := by decide
theorem different_81_0_7 : p_81_0 7 false ≠ (readProof [7,14,19] [0]) 7 false := by decide
theorem different_81_1_0 : p_81_0 0 true ≠ (readProof [1,12] [1,3,9]) 0 true := by decide
theorem different_81_1_1 : p_81_0 1 true ≠ (readProof [1,12] [2,3,9]) 1 true := by decide
theorem different_81_1_2 : p_81_0 2 true ≠ (readProof [1,12] [1,6,9]) 2 true := by decide
theorem different_81_1_3 : p_81_0 3 true ≠ (readProof [1,12] [2,6,9]) 3 true := by decide
theorem different_81_1_4 : p_81_0 4 true ≠ (readProof [1,12] [1,3,18]) 4 true := by decide
theorem different_81_1_5 : p_81_0 5 true ≠ (readProof [1,12] [2,3,18]) 5 true := by decide
theorem different_81_1_6 : p_81_0 6 true ≠ (readProof [1,12] [1,6,18]) 6 true := by decide
theorem different_81_1_7 : p_81_0 7 true ≠ (readProof [1,12] [2,6,18]) 7 true := by decide
def alt_84 (s : Nat) (p : Bool) : Bool := (p == (((literal 5 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem rewrite_84 : same p_84_0 alt_84 = true := by decide
theorem normal_84 : same p_84_0 (readProof [26] [26]) = true := by decide
theorem full_84 : same p_84_0 (readProof [26] [26]) = true := by decide
theorem different_84_0_0 : p_84_0 0 false ≠ (readProof [] [26]) 0 false := by decide
theorem different_84_0_1 : p_84_0 1 false ≠ (readProof [24] [26]) 1 false := by decide
theorem different_84_0_2 : p_84_0 2 false ≠ (readProof [20] [26]) 2 false := by decide
theorem different_84_0_3 : p_84_0 3 false ≠ (readProof [22,26] [26]) 3 false := by decide
theorem different_84_0_4 : p_84_0 4 false ≠ (readProof [8] [26]) 4 false := by decide
theorem different_84_0_5 : p_84_0 5 false ≠ (readProof [16,26] [26]) 5 false := by decide
theorem different_84_0_6 : p_84_0 6 false ≠ (readProof [14,26] [26]) 6 false := by decide
theorem different_84_0_7 : p_84_0 7 false ≠ (readProof [13,26] [26]) 7 false := by decide
theorem different_84_1_0 : p_84_0 0 true ≠ (readProof [26] []) 0 true := by decide
theorem different_84_1_1 : p_84_0 1 true ≠ (readProof [26] [24]) 1 true := by decide
theorem different_84_1_2 : p_84_0 2 true ≠ (readProof [26] [20]) 2 true := by decide
theorem different_84_1_3 : p_84_0 3 true ≠ (readProof [26] [22,26]) 3 true := by decide
theorem different_84_1_4 : p_84_0 4 true ≠ (readProof [26] [8]) 4 true := by decide
theorem different_84_1_5 : p_84_0 5 true ≠ (readProof [26] [16,26]) 5 true := by decide
theorem different_84_1_6 : p_84_0 6 true ≠ (readProof [26] [14,26]) 6 true := by decide
theorem different_84_1_7 : p_84_0 7 true ≠ (readProof [26] [13,26]) 7 true := by decide
def alt_85 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 0 s) && (!((literal 1 s) || (literal 2 s)))) || (literal 0 s)))
theorem rewrite_85 : same p_85_0 alt_85 = true := by decide
theorem normal_85 : same p_85_0 (readProof [] [1]) = true := by decide
theorem full_85 : same p_85_0 (readProof [] [25,22,16,13]) = true := by decide
theorem different_85_0_0 : p_85_0 0 false ≠ (readProof [26] [1]) 0 false := by decide
theorem different_85_0_1 : p_85_0 1 false ≠ (readProof [25] [1]) 1 false := by decide
theorem different_85_0_2 : p_85_0 2 false ≠ (readProof [23] [1]) 2 false := by decide
theorem different_85_0_3 : p_85_0 3 false ≠ (readProof [22] [1]) 3 false := by decide
theorem different_85_0_4 : p_85_0 4 false ≠ (readProof [17] [1]) 4 false := by decide
theorem different_85_0_5 : p_85_0 5 false ≠ (readProof [16] [1]) 5 false := by decide
theorem different_85_0_6 : p_85_0 6 false ≠ (readProof [14] [1]) 6 false := by decide
theorem different_85_0_7 : p_85_0 7 false ≠ (readProof [13] [1]) 7 false := by decide
theorem different_85_1_0 : p_85_0 0 true ≠ (readProof [] [1,24]) 0 true := by decide
theorem different_85_1_1 : p_85_0 1 true ≠ (readProof [] [4,10]) 1 true := by decide
theorem different_85_1_2 : p_85_0 2 true ≠ (readProof [] [1,21]) 2 true := by decide
theorem different_85_1_3 : p_85_0 3 true ≠ (readProof [] [7,10]) 3 true := by decide
theorem different_85_1_4 : p_85_0 4 true ≠ (readProof [] [1,15]) 4 true := by decide
theorem different_85_1_5 : p_85_0 5 true ≠ (readProof [] [4,19]) 5 true := by decide
theorem different_85_1_6 : p_85_0 6 true ≠ (readProof [] [1,12]) 6 true := by decide
theorem different_85_1_7 : p_85_0 7 true ≠ (readProof [] [7,19]) 7 true := by decide
def alt_86 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 2 s) && (!((literal 0 s) && (!(literal 1 s)))))))
theorem rewrite_86 : same p_86_0 alt_86 = true := by decide
theorem normal_86 : same p_86_0 (readProof [] [9]) = true := by decide
theorem full_86 : same p_86_0 (readProof [] [17,16,14,13]) = true := by decide
theorem different_86_0_0 : p_86_0 0 false ≠ (readProof [26] [9]) 0 false := by decide
theorem different_86_0_1 : p_86_0 1 false ≠ (readProof [25] [9]) 1 false := by decide
theorem different_86_0_2 : p_86_0 2 false ≠ (readProof [23] [9]) 2 false := by decide
theorem different_86_0_3 : p_86_0 3 false ≠ (readProof [22] [9]) 3 false := by decide
theorem different_86_0_4 : p_86_0 4 false ≠ (readProof [17] [9]) 4 false := by decide
theorem different_86_0_5 : p_86_0 5 false ≠ (readProof [16] [9]) 5 false := by decide
theorem different_86_0_6 : p_86_0 6 false ≠ (readProof [14] [9]) 6 false := by decide
theorem different_86_0_7 : p_86_0 7 false ≠ (readProof [13] [9]) 7 false := by decide
theorem different_86_1_0 : p_86_0 0 true ≠ (readProof [] [8,9]) 0 true := by decide
theorem different_86_1_1 : p_86_0 1 true ≠ (readProof [] [7,9]) 1 true := by decide
theorem different_86_1_2 : p_86_0 2 true ≠ (readProof [] [5,9]) 2 true := by decide
theorem different_86_1_3 : p_86_0 3 true ≠ (readProof [] [4,9]) 3 true := by decide
theorem different_86_1_4 : p_86_0 4 true ≠ (readProof [] [10,12]) 4 true := by decide
theorem different_86_1_5 : p_86_0 5 true ≠ (readProof [] [11,12]) 5 true := by decide
theorem different_86_1_6 : p_86_0 6 true ≠ (readProof [] [10,15]) 6 true := by decide
theorem different_86_1_7 : p_86_0 7 true ≠ (readProof [] [11,15]) 7 true := by decide
def alt_87 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 5 s) && (!(literal 2 s)))))) || p)
theorem rewrite_87 : same p_87_0 alt_87 = true := by decide
theorem normal_87 : same p_87_0 (readProof [10,12] [0]) = true := by decide
theorem full_87 : same p_87_0 (readProof [16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_87_0_0 : p_87_0 0 false ≠ (readProof [10,12,26] [0]) 0 false := by decide
theorem different_87_0_1 : p_87_0 1 false ≠ (readProof [7,12] [0]) 1 false := by decide
theorem different_87_0_2 : p_87_0 2 false ≠ (readProof [5,10] [0]) 2 false := by decide
theorem different_87_0_3 : p_87_0 3 false ≠ (readProof [4,10,12] [0]) 3 false := by decide
theorem different_87_0_4 : p_87_0 4 false ≠ (readProof [9] [0]) 4 false := by decide
theorem different_87_0_5 : p_87_0 5 false ≠ (readProof [12] [0]) 5 false := by decide
theorem different_87_0_6 : p_87_0 6 false ≠ (readProof [10] [0]) 6 false := by decide
theorem different_87_0_7 : p_87_0 7 false ≠ (readProof [14,16] [0]) 7 false := by decide
theorem different_87_1_0 : p_87_0 0 true ≠ (readProof [10,12] [1,3,9]) 0 true := by decide
theorem different_87_1_1 : p_87_0 1 true ≠ (readProof [10,12] [2,3,9]) 1 true := by decide
theorem different_87_1_2 : p_87_0 2 true ≠ (readProof [10,12] [1,6,9]) 2 true := by decide
theorem different_87_1_3 : p_87_0 3 true ≠ (readProof [10,12] [2,6,9]) 3 true := by decide
theorem different_87_1_4 : p_87_0 4 true ≠ (readProof [10,12] [1,3,18]) 4 true := by decide
theorem different_87_1_5 : p_87_0 5 true ≠ (readProof [10,12] [2,3,18]) 5 true := by decide
theorem different_87_1_6 : p_87_0 6 true ≠ (readProof [10,12] [1,6,18]) 6 true := by decide
theorem different_87_1_7 : p_87_0 7 true ≠ (readProof [10,12] [2,6,18]) 7 true := by decide
def alt_90 (s : Nat) (p : Bool) : Bool := (p == (((literal 1 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem rewrite_90 : same p_90_0 alt_90 = true := by decide
theorem normal_90 : same p_90_0 (readProof [5] [5]) = true := by decide
theorem full_90 : same p_90_0 (readProof [23,14] [23,14]) = true := by decide
theorem different_90_0_0 : p_90_0 0 false ≠ (readProof [5,20] [5]) 0 false := by decide
theorem different_90_0_1 : p_90_0 1 false ≠ (readProof [5,25] [5]) 1 false := by decide
theorem different_90_0_2 : p_90_0 2 false ≠ (readProof [14] [5]) 2 false := by decide
theorem different_90_0_3 : p_90_0 3 false ≠ (readProof [5,21] [5]) 3 false := by decide
theorem different_90_0_4 : p_90_0 4 false ≠ (readProof [5,11] [5]) 4 false := by decide
theorem different_90_0_5 : p_90_0 5 false ≠ (readProof [5,16] [5]) 5 false := by decide
theorem different_90_0_6 : p_90_0 6 false ≠ (readProof [23] [5]) 6 false := by decide
theorem different_90_0_7 : p_90_0 7 false ≠ (readProof [5,12] [5]) 7 false := by decide
theorem different_90_1_0 : p_90_0 0 true ≠ (readProof [5] [5,20]) 0 true := by decide
theorem different_90_1_1 : p_90_0 1 true ≠ (readProof [5] [5,25]) 1 true := by decide
theorem different_90_1_2 : p_90_0 2 true ≠ (readProof [5] [14]) 2 true := by decide
theorem different_90_1_3 : p_90_0 3 true ≠ (readProof [5] [5,21]) 3 true := by decide
theorem different_90_1_4 : p_90_0 4 true ≠ (readProof [5] [5,11]) 4 true := by decide
theorem different_90_1_5 : p_90_0 5 true ≠ (readProof [5] [5,16]) 5 true := by decide
theorem different_90_1_6 : p_90_0 6 true ≠ (readProof [5] [23]) 6 true := by decide
theorem different_90_1_7 : p_90_0 7 true ≠ (readProof [5] [5,12]) 7 true := by decide
def alt_91 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 4 s) && (!((literal 0 s) || (literal 2 s)))) || (literal 1 s)))
theorem rewrite_91 : same p_91_0 alt_91 = true := by decide
theorem normal_91 : same p_91_0 (readProof [] [3,20]) = true := by decide
theorem full_91 : same p_91_0 (readProof [] [26,23,22,14,13]) = true := by decide
theorem different_91_0_0 : p_91_0 0 false ≠ (readProof [26] [3,20]) 0 false := by decide
theorem different_91_0_1 : p_91_0 1 false ≠ (readProof [25] [3,20]) 1 false := by decide
theorem different_91_0_2 : p_91_0 2 false ≠ (readProof [23] [3,20]) 2 false := by decide
theorem different_91_0_3 : p_91_0 3 false ≠ (readProof [22] [3,20]) 3 false := by decide
theorem different_91_0_4 : p_91_0 4 false ≠ (readProof [17] [3,20]) 4 false := by decide
theorem different_91_0_5 : p_91_0 5 false ≠ (readProof [16] [3,20]) 5 false := by decide
theorem different_91_0_6 : p_91_0 6 false ≠ (readProof [14] [3,20]) 6 false := by decide
theorem different_91_0_7 : p_91_0 7 false ≠ (readProof [13] [3,20]) 7 false := by decide
theorem different_91_1_0 : p_91_0 0 true ≠ (readProof [] [3]) 0 true := by decide
theorem different_91_1_1 : p_91_0 1 true ≠ (readProof [] [3,18]) 1 true := by decide
theorem different_91_1_2 : p_91_0 2 true ≠ (readProof [] [4,12,26]) 2 true := by decide
theorem different_91_1_3 : p_91_0 3 true ≠ (readProof [] [12,20]) 3 true := by decide
theorem different_91_1_4 : p_91_0 4 true ≠ (readProof [] [2,3]) 4 true := by decide
theorem different_91_1_5 : p_91_0 5 true ≠ (readProof [] [3,10,20]) 5 true := by decide
theorem different_91_1_6 : p_91_0 6 true ≠ (readProof [] [4,20]) 6 true := by decide
theorem different_91_1_7 : p_91_0 7 true ≠ (readProof [] [5,20,21]) 7 true := by decide
def alt_92 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 1 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem rewrite_92 : same p_92_0 alt_92 = true := by decide
theorem normal_92 : same p_92_0 (readProof [] [1,3]) = true := by decide
theorem full_92 : same p_92_0 (readProof [] [25,23,22,16,14,13]) = true := by decide
theorem different_92_0_0 : p_92_0 0 false ≠ (readProof [26] [1,3]) 0 false := by decide
theorem different_92_0_1 : p_92_0 1 false ≠ (readProof [25] [1,3]) 1 false := by decide
theorem different_92_0_2 : p_92_0 2 false ≠ (readProof [23] [1,3]) 2 false := by decide
theorem different_92_0_3 : p_92_0 3 false ≠ (readProof [22] [1,3]) 3 false := by decide
theorem different_92_0_4 : p_92_0 4 false ≠ (readProof [17] [1,3]) 4 false := by decide
theorem different_92_0_5 : p_92_0 5 false ≠ (readProof [16] [1,3]) 5 false := by decide
theorem different_92_0_6 : p_92_0 6 false ≠ (readProof [14] [1,3]) 6 false := by decide
theorem different_92_0_7 : p_92_0 7 false ≠ (readProof [13] [1,3]) 7 false := by decide
theorem different_92_1_0 : p_92_0 0 true ≠ (readProof [] [1,3,18]) 0 true := by decide
theorem different_92_1_1 : p_92_0 1 true ≠ (readProof [] [3,10]) 1 true := by decide
theorem different_92_1_2 : p_92_0 2 true ≠ (readProof [] [1,12]) 2 true := by decide
theorem different_92_1_3 : p_92_0 3 true ≠ (readProof [] [5,7,10]) 3 true := by decide
theorem different_92_1_4 : p_92_0 4 true ≠ (readProof [] [1,3,9]) 4 true := by decide
theorem different_92_1_5 : p_92_0 5 true ≠ (readProof [] [3,19]) 5 true := by decide
theorem different_92_1_6 : p_92_0 6 true ≠ (readProof [] [1,21]) 6 true := by decide
theorem different_92_1_7 : p_92_0 7 true ≠ (readProof [] [5,7,19]) 7 true := by decide
def alt_93 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 1 s)) && (!((literal 4 s) && (!(literal 0 s)))))) || p)
theorem rewrite_93 : same p_93_0 alt_93 = true := by decide
theorem normal_93 : same p_93_0 (readProof [3,10] [0]) = true := by decide
theorem full_93 : same p_93_0 (readProof [23,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_93_0_0 : p_93_0 0 false ≠ (readProof [3,10,20] [0]) 0 false := by decide
theorem different_93_0_1 : p_93_0 1 false ≠ (readProof [1,3] [0]) 1 false := by decide
theorem different_93_0_2 : p_93_0 2 false ≠ (readProof [4,10,12] [0]) 2 false := by decide
theorem different_93_0_3 : p_93_0 3 false ≠ (readProof [5,10] [0]) 3 false := by decide
theorem different_93_0_4 : p_93_0 4 false ≠ (readProof [3,9] [0]) 4 false := by decide
theorem different_93_0_5 : p_93_0 5 false ≠ (readProof [3] [0]) 5 false := by decide
theorem different_93_0_6 : p_93_0 6 false ≠ (readProof [10,21] [0]) 6 false := by decide
theorem different_93_0_7 : p_93_0 7 false ≠ (readProof [5,16,21] [0]) 7 false := by decide
theorem different_93_1_0 : p_93_0 0 true ≠ (readProof [3,10] [1,3,9]) 0 true := by decide
theorem different_93_1_1 : p_93_0 1 true ≠ (readProof [3,10] [2,3,9]) 1 true := by decide
theorem different_93_1_2 : p_93_0 2 true ≠ (readProof [3,10] [1,6,9]) 2 true := by decide
theorem different_93_1_3 : p_93_0 3 true ≠ (readProof [3,10] [2,6,9]) 3 true := by decide
theorem different_93_1_4 : p_93_0 4 true ≠ (readProof [3,10] [1,3,18]) 4 true := by decide
theorem different_93_1_5 : p_93_0 5 true ≠ (readProof [3,10] [2,3,18]) 5 true := by decide
theorem different_93_1_6 : p_93_0 6 true ≠ (readProof [3,10] [1,6,18]) 6 true := by decide
theorem different_93_1_7 : p_93_0 7 true ≠ (readProof [3,10] [2,6,18]) 7 true := by decide
def alt_96 (s : Nat) (p : Bool) : Bool := (p == (((literal 4 s) && ((literal 1 s) || (!(literal 2 s)))) && (!(literal 0 s))))
theorem rewrite_96 : same p_96_0 alt_96 = true := by decide
theorem normal_96 : same p_96_0 (readProof [26] [26]) = true := by decide
theorem full_96 : same p_96_0 (readProof [26] [26]) = true := by decide
theorem different_96_0_0 : p_96_0 0 false ≠ (readProof [] [26]) 0 false := by decide
theorem different_96_0_1 : p_96_0 1 false ≠ (readProof [24] [26]) 1 false := by decide
theorem different_96_0_2 : p_96_0 2 false ≠ (readProof [20] [26]) 2 false := by decide
theorem different_96_0_3 : p_96_0 3 false ≠ (readProof [22,26] [26]) 3 false := by decide
theorem different_96_0_4 : p_96_0 4 false ≠ (readProof [8] [26]) 4 false := by decide
theorem different_96_0_5 : p_96_0 5 false ≠ (readProof [16,26] [26]) 5 false := by decide
theorem different_96_0_6 : p_96_0 6 false ≠ (readProof [14,26] [26]) 6 false := by decide
theorem different_96_0_7 : p_96_0 7 false ≠ (readProof [13,26] [26]) 7 false := by decide
theorem different_96_1_0 : p_96_0 0 true ≠ (readProof [26] []) 0 true := by decide
theorem different_96_1_1 : p_96_0 1 true ≠ (readProof [26] [24]) 1 true := by decide
theorem different_96_1_2 : p_96_0 2 true ≠ (readProof [26] [20]) 2 true := by decide
theorem different_96_1_3 : p_96_0 3 true ≠ (readProof [26] [22,26]) 3 true := by decide
theorem different_96_1_4 : p_96_0 4 true ≠ (readProof [26] [8]) 4 true := by decide
theorem different_96_1_5 : p_96_0 5 true ≠ (readProof [26] [16,26]) 5 true := by decide
theorem different_96_1_6 : p_96_0 6 true ≠ (readProof [26] [14,26]) 6 true := by decide
theorem different_96_1_7 : p_96_0 7 true ≠ (readProof [26] [13,26]) 7 true := by decide
def alt_97 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 2 s) || (literal 1 s)))) || (literal 0 s)))
theorem rewrite_97 : same p_97_0 alt_97 = true := by decide
theorem normal_97 : same p_97_0 (readProof [] [1,24]) = true := by decide
theorem full_97 : same p_97_0 (readProof [] [26,25,22,16,13]) = true := by decide
theorem different_97_0_0 : p_97_0 0 false ≠ (readProof [26] [1,24]) 0 false := by decide
theorem different_97_0_1 : p_97_0 1 false ≠ (readProof [25] [1,24]) 1 false := by decide
theorem different_97_0_2 : p_97_0 2 false ≠ (readProof [23] [1,24]) 2 false := by decide
theorem different_97_0_3 : p_97_0 3 false ≠ (readProof [22] [1,24]) 3 false := by decide
theorem different_97_0_4 : p_97_0 4 false ≠ (readProof [17] [1,24]) 4 false := by decide
theorem different_97_0_5 : p_97_0 5 false ≠ (readProof [16] [1,24]) 5 false := by decide
theorem different_97_0_6 : p_97_0 6 false ≠ (readProof [14] [1,24]) 6 false := by decide
theorem different_97_0_7 : p_97_0 7 false ≠ (readProof [13] [1,24]) 7 false := by decide
theorem different_97_1_0 : p_97_0 0 true ≠ (readProof [] [1]) 0 true := by decide
theorem different_97_1_1 : p_97_0 1 true ≠ (readProof [] [4,10,26]) 1 true := by decide
theorem different_97_1_2 : p_97_0 2 true ≠ (readProof [] [1,18]) 2 true := by decide
theorem different_97_1_3 : p_97_0 3 true ≠ (readProof [] [10,24]) 3 true := by decide
theorem different_97_1_4 : p_97_0 4 true ≠ (readProof [] [1,6]) 4 true := by decide
theorem different_97_1_5 : p_97_0 5 true ≠ (readProof [] [4,24]) 5 true := by decide
theorem different_97_1_6 : p_97_0 6 true ≠ (readProof [] [1,12,24]) 6 true := by decide
theorem different_97_1_7 : p_97_0 7 true ≠ (readProof [] [7,19,24]) 7 true := by decide
def alt_98 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 0 s) || ((literal 3 s) && (!((literal 2 s) && (!(literal 1 s)))))))
theorem rewrite_98 : same p_98_0 alt_98 = true := by decide
theorem normal_98 : same p_98_0 (readProof [] [1,3,18]) = true := by decide
theorem full_98 : same p_98_0 (readProof [] [26,25,23,22,16,14,13]) = true := by decide
theorem different_98_0_0 : p_98_0 0 false ≠ (readProof [26] [1,3,18]) 0 false := by decide
theorem different_98_0_1 : p_98_0 1 false ≠ (readProof [25] [1,3,18]) 1 false := by decide
theorem different_98_0_2 : p_98_0 2 false ≠ (readProof [23] [1,3,18]) 2 false := by decide
theorem different_98_0_3 : p_98_0 3 false ≠ (readProof [22] [1,3,18]) 3 false := by decide
theorem different_98_0_4 : p_98_0 4 false ≠ (readProof [17] [1,3,18]) 4 false := by decide
theorem different_98_0_5 : p_98_0 5 false ≠ (readProof [16] [1,3,18]) 5 false := by decide
theorem different_98_0_6 : p_98_0 6 false ≠ (readProof [14] [1,3,18]) 6 false := by decide
theorem different_98_0_7 : p_98_0 7 false ≠ (readProof [13] [1,3,18]) 7 false := by decide
theorem different_98_1_0 : p_98_0 0 true ≠ (readProof [] [1,3]) 0 true := by decide
theorem different_98_1_1 : p_98_0 1 true ≠ (readProof [] [3,10,20]) 1 true := by decide
theorem different_98_1_2 : p_98_0 2 true ≠ (readProof [] [1,12,24]) 2 true := by decide
theorem different_98_1_3 : p_98_0 3 true ≠ (readProof [] [7,12,20]) 3 true := by decide
theorem different_98_1_4 : p_98_0 4 true ≠ (readProof [] [0]) 4 true := by decide
theorem different_98_1_5 : p_98_0 5 true ≠ (readProof [] [3,18]) 5 true := by decide
theorem different_98_1_6 : p_98_0 6 true ≠ (readProof [] [1,18]) 6 true := by decide
theorem different_98_1_7 : p_98_0 7 true ≠ (readProof [] [5,7,18]) 7 true := by decide
def alt_99 (s : Nat) (p : Bool) : Bool := ((!(((literal 2 s) || (literal 0 s)) && (!((literal 1 s) && (!(literal 1 s)))))) || p)
theorem rewrite_99 : same p_99_0 alt_99 = true := by decide
theorem normal_99 : same p_99_0 (readProof [1,9] [0]) = true := by decide
theorem full_99 : same p_99_0 (readProof [25,22,17,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_99_0_0 : p_99_0 0 false ≠ (readProof [1,6,9] [0]) 0 false := by decide
theorem different_99_0_1 : p_99_0 1 false ≠ (readProof [4,9] [0]) 1 false := by decide
theorem different_99_0_2 : p_99_0 2 false ≠ (readProof [1,3,9] [0]) 2 false := by decide
theorem different_99_0_3 : p_99_0 3 false ≠ (readProof [7,9] [0]) 3 false := by decide
theorem different_99_0_4 : p_99_0 4 false ≠ (readProof [1,12] [0]) 4 false := by decide
theorem different_99_0_5 : p_99_0 5 false ≠ (readProof [4,11,19] [0]) 5 false := by decide
theorem different_99_0_6 : p_99_0 6 false ≠ (readProof [1,15] [0]) 6 false := by decide
theorem different_99_0_7 : p_99_0 7 false ≠ (readProof [7,11,19] [0]) 7 false := by decide
theorem different_99_1_0 : p_99_0 0 true ≠ (readProof [1,9] [1,3,9]) 0 true := by decide
theorem different_99_1_1 : p_99_0 1 true ≠ (readProof [1,9] [2,3,9]) 1 true := by decide
theorem different_99_1_2 : p_99_0 2 true ≠ (readProof [1,9] [1,6,9]) 2 true := by decide
theorem different_99_1_3 : p_99_0 3 true ≠ (readProof [1,9] [2,6,9]) 3 true := by decide
theorem different_99_1_4 : p_99_0 4 true ≠ (readProof [1,9] [1,3,18]) 4 true := by decide
theorem different_99_1_5 : p_99_0 5 true ≠ (readProof [1,9] [2,3,18]) 5 true := by decide
theorem different_99_1_6 : p_99_0 6 true ≠ (readProof [1,9] [1,6,18]) 6 true := by decide
theorem different_99_1_7 : p_99_0 7 true ≠ (readProof [1,9] [2,6,18]) 7 true := by decide
def alt_102 (s : Nat) (p : Bool) : Bool := (p == (((literal 2 s) && ((literal 2 s) || (!(literal 0 s)))) && (!(literal 1 s))))
theorem rewrite_102 : same p_102_0 alt_102 = true := by decide
theorem normal_102 : same p_102_0 (readProof [15] [15]) = true := by decide
theorem full_102 : same p_102_0 (readProof [17,16] [17,16]) = true := by decide
theorem different_102_0_0 : p_102_0 0 false ≠ (readProof [8,15] [15]) 0 false := by decide
theorem different_102_0_1 : p_102_0 1 false ≠ (readProof [7,15] [15]) 1 false := by decide
theorem different_102_0_2 : p_102_0 2 false ≠ (readProof [15,23] [15]) 2 false := by decide
theorem different_102_0_3 : p_102_0 3 false ≠ (readProof [15,22] [15]) 3 false := by decide
theorem different_102_0_4 : p_102_0 4 false ≠ (readProof [16] [15]) 4 false := by decide
theorem different_102_0_5 : p_102_0 5 false ≠ (readProof [17] [15]) 5 false := by decide
theorem different_102_0_6 : p_102_0 6 false ≠ (readProof [11,15] [15]) 6 false := by decide
theorem different_102_0_7 : p_102_0 7 false ≠ (readProof [10,15] [15]) 7 false := by decide
theorem different_102_1_0 : p_102_0 0 true ≠ (readProof [15] [8,15]) 0 true := by decide
theorem different_102_1_1 : p_102_0 1 true ≠ (readProof [15] [7,15]) 1 true := by decide
theorem different_102_1_2 : p_102_0 2 true ≠ (readProof [15] [15,23]) 2 true := by decide
theorem different_102_1_3 : p_102_0 3 true ≠ (readProof [15] [15,22]) 3 true := by decide
theorem different_102_1_4 : p_102_0 4 true ≠ (readProof [15] [16]) 4 true := by decide
theorem different_102_1_5 : p_102_0 5 true ≠ (readProof [15] [17]) 5 true := by decide
theorem different_102_1_6 : p_102_0 6 true ≠ (readProof [15] [11,15]) 6 true := by decide
theorem different_102_1_7 : p_102_0 7 true ≠ (readProof [15] [10,15]) 7 true := by decide
def alt_103 (s : Nat) (p : Bool) : Bool := ((!p) || (((literal 3 s) && (!((literal 0 s) || (literal 1 s)))) || (literal 2 s)))
theorem rewrite_103 : same p_103_0 alt_103 = true := by decide
theorem normal_103 : same p_103_0 (readProof [] [8,9]) = true := by decide
theorem full_103 : same p_103_0 (readProof [] [26,17,16,14,13]) = true := by decide
theorem different_103_0_0 : p_103_0 0 false ≠ (readProof [26] [8,9]) 0 false := by decide
theorem different_103_0_1 : p_103_0 1 false ≠ (readProof [25] [8,9]) 1 false := by decide
theorem different_103_0_2 : p_103_0 2 false ≠ (readProof [23] [8,9]) 2 false := by decide
theorem different_103_0_3 : p_103_0 3 false ≠ (readProof [22] [8,9]) 3 false := by decide
theorem different_103_0_4 : p_103_0 4 false ≠ (readProof [17] [8,9]) 4 false := by decide
theorem different_103_0_5 : p_103_0 5 false ≠ (readProof [16] [8,9]) 5 false := by decide
theorem different_103_0_6 : p_103_0 6 false ≠ (readProof [14] [8,9]) 6 false := by decide
theorem different_103_0_7 : p_103_0 7 false ≠ (readProof [13] [8,9]) 7 false := by decide
theorem different_103_1_0 : p_103_0 0 true ≠ (readProof [] [9]) 0 true := by decide
theorem different_103_1_1 : p_103_0 1 true ≠ (readProof [] [6,9]) 1 true := by decide
theorem different_103_1_2 : p_103_0 2 true ≠ (readProof [] [2,9]) 2 true := by decide
theorem different_103_1_3 : p_103_0 3 true ≠ (readProof [] [4,8,9]) 3 true := by decide
theorem different_103_1_4 : p_103_0 4 true ≠ (readProof [] [10,12,26]) 4 true := by decide
theorem different_103_1_5 : p_103_0 5 true ≠ (readProof [] [8,12]) 5 true := by decide
theorem different_103_1_6 : p_103_0 6 true ≠ (readProof [] [8,10]) 6 true := by decide
theorem different_103_1_7 : p_103_0 7 true ≠ (readProof [] [8,11,15]) 7 true := by decide
def alt_104 (s : Nat) (p : Bool) : Bool := ((!p) || ((literal 2 s) || ((literal 3 s) && (!((literal 1 s) && (!(literal 0 s)))))))
theorem rewrite_104 : same p_104_0 alt_104 = true := by decide
theorem normal_104 : same p_104_0 (readProof [] [8,9]) = true := by decide
theorem full_104 : same p_104_0 (readProof [] [26,17,16,14,13]) = true := by decide
theorem different_104_0_0 : p_104_0 0 false ≠ (readProof [26] [8,9]) 0 false := by decide
theorem different_104_0_1 : p_104_0 1 false ≠ (readProof [25] [8,9]) 1 false := by decide
theorem different_104_0_2 : p_104_0 2 false ≠ (readProof [23] [8,9]) 2 false := by decide
theorem different_104_0_3 : p_104_0 3 false ≠ (readProof [22] [8,9]) 3 false := by decide
theorem different_104_0_4 : p_104_0 4 false ≠ (readProof [17] [8,9]) 4 false := by decide
theorem different_104_0_5 : p_104_0 5 false ≠ (readProof [16] [8,9]) 5 false := by decide
theorem different_104_0_6 : p_104_0 6 false ≠ (readProof [14] [8,9]) 6 false := by decide
theorem different_104_0_7 : p_104_0 7 false ≠ (readProof [13] [8,9]) 7 false := by decide
theorem different_104_1_0 : p_104_0 0 true ≠ (readProof [] [9]) 0 true := by decide
theorem different_104_1_1 : p_104_0 1 true ≠ (readProof [] [6,9]) 1 true := by decide
theorem different_104_1_2 : p_104_0 2 true ≠ (readProof [] [2,9]) 2 true := by decide
theorem different_104_1_3 : p_104_0 3 true ≠ (readProof [] [4,8,9]) 3 true := by decide
theorem different_104_1_4 : p_104_0 4 true ≠ (readProof [] [10,12,26]) 4 true := by decide
theorem different_104_1_5 : p_104_0 5 true ≠ (readProof [] [8,12]) 5 true := by decide
theorem different_104_1_6 : p_104_0 6 true ≠ (readProof [] [8,10]) 6 true := by decide
theorem different_104_1_7 : p_104_0 7 true ≠ (readProof [] [8,11,15]) 7 true := by decide
def alt_105 (s : Nat) (p : Bool) : Bool := ((!(((literal 1 s) || (literal 0 s)) && (!((literal 3 s) && (!(literal 2 s)))))) || p)
theorem rewrite_105 : same p_105_0 alt_105 = true := by decide
theorem normal_105 : same p_105_0 (readProof [1,12] [0]) = true := by decide
theorem full_105 : same p_105_0 (readProof [25,22,16,14,13] [26,25,23,22,17,16,14,13]) = true := by decide
theorem different_105_0_0 : p_105_0 0 false ≠ (readProof [1,12,24] [0]) 0 false := by decide
theorem different_105_0_1 : p_105_0 1 false ≠ (readProof [4,10,12] [0]) 1 false := by decide
theorem different_105_0_2 : p_105_0 2 false ≠ (readProof [1,3] [0]) 2 false := by decide
theorem different_105_0_3 : p_105_0 3 false ≠ (readProof [7,12] [0]) 3 false := by decide
theorem different_105_0_4 : p_105_0 4 false ≠ (readProof [1,9] [0]) 4 false := by decide
theorem different_105_0_5 : p_105_0 5 false ≠ (readProof [12,19] [0]) 5 false := by decide
theorem different_105_0_6 : p_105_0 6 false ≠ (readProof [1] [0]) 6 false := by decide
theorem different_105_0_7 : p_105_0 7 false ≠ (readProof [7,14,19] [0]) 7 false := by decide
theorem different_105_1_0 : p_105_0 0 true ≠ (readProof [1,12] [1,3,9]) 0 true := by decide
theorem different_105_1_1 : p_105_0 1 true ≠ (readProof [1,12] [2,3,9]) 1 true := by decide
theorem different_105_1_2 : p_105_0 2 true ≠ (readProof [1,12] [1,6,9]) 2 true := by decide
theorem different_105_1_3 : p_105_0 3 true ≠ (readProof [1,12] [2,6,9]) 3 true := by decide
theorem different_105_1_4 : p_105_0 4 true ≠ (readProof [1,12] [1,3,18]) 4 true := by decide
theorem different_105_1_5 : p_105_0 5 true ≠ (readProof [1,12] [2,3,18]) 5 true := by decide
theorem different_105_1_6 : p_105_0 6 true ≠ (readProof [1,12] [1,6,18]) 6 true := by decide
theorem different_105_1_7 : p_105_0 7 true ≠ (readProof [1,12] [2,6,18]) 7 true := by decide
end Equivalence74
