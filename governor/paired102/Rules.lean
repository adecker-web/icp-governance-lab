namespace Paired102

-- c00,c01,c10,c11 count the four observed (early child,parent by H) cells.
-- x is the sum of missing treated outcomes, y the missing controls.
def effect (c01 c11 x y : Int) := c11+x-(c01+y)

theorem consistency (c00 c01 c10 c11 x y : Int)
    (hx : 0 ≤ x) (hu : x ≤ c00+c01) (hy : 0 ≤ y) (hv : y ≤ c10+c11) :
    -(c01+c10) ≤ effect c01 c11 x y ∧ effect c01 c11 x y ≤ c00+c11 := by
  unfold effect
  omega

theorem endpoints (c00 c01 c10 c11 : Int) :
    effect c01 c11 0 (c10+c11) = -(c01+c10) ∧
    effect c01 c11 (c00+c01) 0 = c00+c11 := by
  unfold effect
  omega

theorem width (c00 c01 c10 c11 : Int) :
    (c00+c11) - (-(c01+c10)) = c00+c01+c10+c11 := by omega

def shift (p q d : Int) := min 10000 (max q (p + max (-1000) (min 1000 d)))

theorem ordered (p q d : Int) (h : 0 ≤ q) (hq : q ≤ p) (hp : p ≤ 10000) :
    q ≤ shift p q d ∧ shift p q d ≤ 10000 ∧
    p - 1000 ≤ shift p q d ∧ shift p q d ≤ p + 1000 := by
  unfold shift
  omega

theorem withhold (p q : Int) (h : q ≤ p) (hp : p ≤ 10000) : shift p q 0 = p := by
  unfold shift
  omega

theorem joint (a b c d : Nat) :
    (2*a+1)+(2*b+1)+(2*c+1)+(2*d+1) = 2*(a+b+c+d)+4 := by omega
end Paired102
