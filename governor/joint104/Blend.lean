namespace Joint104

-- For a fixed rational weight n / m, e is a signed Phase 103 class
-- error and d is the signed change for the class. Clear denominators.
theorem expand (e d m n : Int) :
    (m*e+n*d)*(m*e+n*d) = m*m*(e*e)+n*m*((e+e)*d)+n*n*(d*d) := by
  simp only [Int.add_mul, Int.mul_add, Int.mul_assoc, Int.mul_comm, Int.mul_left_comm,
             Int.add_assoc, Int.add_comm, Int.add_left_comm]

def change (linear square n m : Int) := n*m*linear+n*n*square

theorem worse (linear square n m : Int) (hl : 0 < linear) (hs : 0 ≤ square)
    (hn : 0 < n) (hm : 0 < m) : 0 < change linear square n m :=
  Int.add_pos_of_pos_of_nonneg (Int.mul_pos (Int.mul_pos hn hm) hl)
      (Int.mul_nonneg (Int.mul_nonneg (by omega) (by omega)) hs)

-- The saved coefficients are independently checked in replay.py. Positive
-- weight on timing (alone or with rollout) strictly worsens both subsets.
theorem subsets (n m : Int) (hn : 0 < n) (hm : n ≤ m) :
    0 < change 85463520 49395000 n m ∧
    0 < change 746230950 132163840 n m :=
  ⟨worse _ _ n m (by decide) (by decide) hn (by omega),
   worse _ _ n m (by decide) (by decide) hn (by omega)⟩

theorem zero (linear square m : Int) : change linear square 0 m = 0 := by
  simp [change]

end Joint104
