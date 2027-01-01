namespace Relative107

-- Exact scaled coefficients and input. This does not model float32 rounding.
def dot (w x : List Int) : Int :=
  match w,x with
  | a::u,b::v => a*b + dot u v
  | _,_ => 0

def relative (w r : List Int) : List Int :=
  match w,r with
  | a::u,b::v => (a-b)::relative u v
  | _,_ => []

theorem shifted (w r x : List Int) (same : w.length = r.length) :
    dot (relative w r) x = dot w x - dot r x := by
  induction w generalizing r x with
  | nil =>
    cases r <;> simp_all [relative,dot]
  | cons a w ih =>
    cases r with
    | nil => simp at same
    | cons b r =>
      simp at same
      cases x with
      | nil => simp [relative,dot]
      | cons y x =>
        simp only [relative,dot,ih r x same,Int.sub_mul]
        omega

theorem gap (w u r x : List Int) (a b : Int)
    (l : w.length = r.length) (m : u.length = r.length) :
    (dot (relative w r) x + a) - (dot (relative u r) x + b) =
    (dot w x + a) - (dot u x + b) := by
  rw [shifted w r x l,shifted u r x m]
  omega

-- An exact blend w=n/d with 0<n<=d. Clear denominators of the observed
-- difference from the scheduled loss on the second connected family.
theorem excess (n d : Nat) (hn : 0 < n) (hd : n ≤ d) :
    0 < 4179209 * n * n + 2375274 * n * d := by
  have p := Nat.mul_pos (Nat.mul_pos (show 0 < 2375274 by decide) hn)
      (Nat.lt_of_lt_of_le hn hd)
  omega

end Relative107
