-- Phase 53. Integer ledger coefficients, exact probe identities, arbitrary faulty values.
-- Primary results: unique6 and notFive. Exploratory results: unique8 and notSeven.
set_option autoImplicit false
set_option maxHeartbeats 8000000
namespace Reports53
structure V where
 a : Int
 b : Int
 c : Int
 d : Int
 deriving DecidableEq
def zero : V := ⟨0,0,0,0⟩
def dot (p x : V) := p.a*x.a + p.b*x.b + p.c*x.c + p.d*x.d
def det (a b c d e f g h i : Int) :=
 a * (e*i-f*h) - b * (d*i-f*g) + c * (d*h-e*g)
def cross (x y z : V) : V :=
 ⟨det x.b x.c x.d y.b y.c y.d z.b z.c z.d,
  -det x.a x.c x.d y.a y.c y.d z.a z.c z.d,
  det x.a x.b x.d y.a y.b y.d z.a z.b z.d,
  -det x.a x.b x.c y.a y.b y.c z.a z.b z.c⟩

def T (x : Int) := x = -1 ∨ x = 0 ∨ x = 1
def probe (x : V) := T x.a ∧ T x.b ∧ T x.c ∧ T x.d
def small (x : V) := x.a.natAbs ≤ 4 ∧ x.b.natAbs ≤ 4 ∧ x.c.natAbs ≤ 4 ∧ x.d.natAbs ≤ 4
theorem absCross (d e f g h i : Int) (hd : T d) (he : T e) (hf : T f)
 (hg : T g) (hh : T h) (hi : T i) :
 (e*i-f*h).natAbs + (d*i-f*g).natAbs + (d*h-e*g).natAbs ≤ 4 := by
 rcases hd with rfl|rfl|rfl <;> rcases he with rfl|rfl|rfl <;> rcases hf with rfl|rfl|rfl <;>
  rcases hg with rfl|rfl|rfl <;> rcases hh with rfl|rfl|rfl <;> rcases hi with rfl|rfl|rfl <;> decide

theorem bound (a b c d e f g h i : Int)
 (ha : T a) (hb : T b) (hc : T c) (hd : T d) (he : T e) (hf : T f)
 (hg : T g) (hh : T h) (hi : T i) : (det a b c d e f g h i).natAbs ≤ 4 := by
 have m := absCross d e f g h i hd he hf hg hh hi
 unfold det
 rcases ha with rfl|rfl|rfl <;> rcases hb with rfl|rfl|rfl <;> rcases hc with rfl|rfl|rfl <;>
   simp only [Int.neg_mul, Int.one_mul, Int.zero_mul] <;> omega

theorem fits {x y z : V} (hx : probe x) (hy : probe y) (hz : probe z) : small (cross x y z) := by
 rcases hx with ⟨a,b,c,d⟩
 rcases hy with ⟨e,f,g,h⟩
 rcases hz with ⟨i,j,k,l⟩
 simp only [small,cross,Int.natAbs_neg]
 exact ⟨bound _ _ _ _ _ _ _ _ _ b c d f g h j k l, bound _ _ _ _ _ _ _ _ _ a c d e g h i k l,
  bound _ _ _ _ _ _ _ _ _ a b d e f h i j l, bound _ _ _ _ _ _ _ _ _ a b c e f g i j k⟩

theorem swapTest (a b x z : V) : dot x (cross a b z) = -dot z (cross a b x) := by
 simp only [dot,cross,det,Int.mul_add,Int.mul_sub,Int.mul_neg,Int.mul_comm,Int.mul_left_comm,Int.mul_assoc]
 omega

theorem orth (x y z : V) :
 dot x (cross x y z) = 0 ∧ dot y (cross x y z) = 0 ∧ dot z (cross x y z) = 0 := by
 simp only [dot,cross,det,Int.mul_add,Int.mul_sub,Int.mul_neg,Int.mul_comm,Int.mul_left_comm,Int.mul_assoc]
 omega

theorem permute {x y z : V} (h : cross x y z = zero) :
 cross y z x = zero ∧ cross x z y = zero := by
 simp only [cross,det,zero,V.mk.injEq,Int.mul_sub,Int.mul_comm,Int.mul_left_comm,Int.mul_assoc] at *
 omega

theorem repeatRow (x y : V) : cross x x y = zero ∧ cross x y x = zero ∧ cross x y y = zero := by
 simp only [cross,det,zero,V.mk.injEq,Int.mul_sub,Int.mul_comm,Int.mul_left_comm,Int.mul_assoc]
 omega

-- The selected test can vary with the transcript. Only the first three
-- responses have to agree before the two possible histories are spliced.
theorem commonZero (p q r : V) (hp : probe p) (hq : probe q) (hr : probe r) :
 ∃ v, small v ∧ v ≠ zero ∧ dot p v = 0 ∧ dot q v = 0 ∧ dot r v = 0 := by
 apply Classical.byContradiction
 intro denied
 have kill : ∀ v, small v → dot p v = 0 → dot q v = 0 → dot r v = 0 → v = zero := by
  intro v hv a b c
  exact Classical.byContradiction (fun ne => denied ⟨v,hv,ne,a,b,c⟩)
 have init := orth p q r
 have h := kill _ (fits hp hq hr) init.1 init.2.1 init.2.2
 have step : ∀ a b, probe a → probe b → cross a b p = zero →
   cross a b q = zero → cross a b r = zero → ∀ z, probe z → cross a b z = zero := by
  intro a b ha hb s t u z hz
  apply kill _ (fits ha hb hz)
  · rw [swapTest,s]; simp [dot,zero]
  · rw [swapTest,t]; simp [dot,zero]
  · rw [swapTest,u]; simp [dot,zero]
 have pq := step p q hp hq (repeatRow p q).2.1 (repeatRow p q).2.2 h
 have pr := step p r hp hr (repeatRow p r).2.1 (permute h).2 (repeatRow p r).2.2
 have qr := step q r hq hr (permute h).1 (repeatRow q r).2.1 (repeatRow q r).2.2
 have pAll (a : V) (ha : probe a) := step p a hp ha (repeatRow p a).2.1
    (permute (pq a ha)).2 (permute (pr a ha)).2
 have qAll (a : V) (ha : probe a) := step q a hq ha (permute (pq a ha)).1
    (repeatRow q a).2.1 (permute (qr a ha)).2
 have rAll (a : V) (ha : probe a) := step r a hr ha (permute (pr a ha)).1
    (permute (qr a ha)).1 (repeatRow r a).2.1
 have all (a b : V) (ha : probe a) (hb : probe b) := step a b ha hb
    (permute (pAll a ha b hb)).1 (permute (qAll a ha b hb)).1 (permute (rAll a ha b hb)).1
 have bad := all ⟨1,0,0,0⟩ ⟨0,1,0,0⟩ (by simp [probe,T]) (by simp [probe,T])
   ⟨0,0,1,0⟩ (by simp [probe,T])
 exact (by decide : cross ⟨1,0,0,0⟩ ⟨0,1,0,0⟩ ⟨0,0,1,0⟩ ≠ zero) bad

abbrev Query := List Int → {q : V // probe q}
def miss (x y : Int) : Nat := if x = y then 0 else 1
theorem atMost (x y : Int) : miss x y ≤ 1 := by unfold miss; split <;> decide
def faults (f : Query) (v : V) (past : List Int) : List Int → Nat
 | [] => 0
 | a::tail => miss (dot (f past).val v) a + faults f v (past ++ [a]) tail
def infallible (n k : Nat) (f : Query) (guess : List Int → V) :=
 ∀ v, small v → ∀ transcript : List Int, transcript.length = n →
  faults f v [] transcript ≤ k → guess transcript = v
theorem zeroAnswer (p : V) : dot p zero = 0 := by simp [dot,zero]
theorem sameAnswer (x : Int) : miss x x = 0 := by simp [miss]

theorem notFive (f : Query) (guess : List Int → V) : ¬ infallible 5 1 f guess := by
 intro good
 obtain ⟨v,hv,ne,a,b,c⟩ := commonZero _ _ _ (f []).property (f [0]).property (f [0,0]).property
 let last := dot (f [0,0,0,0]).val v
 let t := [0,0,0,0,last]
 have left : guess t = zero := by
  apply good zero (by simp [small,zero]) t rfl
  simp only [t,faults,List.nil_append,List.cons_append,zeroAnswer,sameAnswer,Nat.zero_add,Nat.add_zero]
  exact atMost _ _
 have right : guess t = v := by
  apply good v hv t rfl
  simp only [t,last,faults,List.nil_append,List.cons_append,a,b,c,sameAnswer,Nat.zero_add,Nat.add_zero]
  exact atMost _ _
 exact ne (right.symm.trans left)

theorem notSeven (f : Query) (guess : List Int → V) : ¬ infallible 7 2 f guess := by
 intro good
 obtain ⟨v,hv,ne,a,b,c⟩ := commonZero _ _ _ (f []).property (f [0]).property (f [0,0]).property
 let u := dot (f [0,0,0,0,0]).val v
 let w := dot (f [0,0,0,0,0,u]).val v
 let t := [0,0,0,0,0,u,w]
 have left : guess t = zero := by
  apply good zero (by simp [small,zero]) t rfl
  simp only [t,faults,List.nil_append,List.cons_append,zeroAnswer,sameAnswer,Nat.zero_add,Nat.add_zero]
  exact Nat.add_le_add (atMost _ _) (atMost _ _)
 have right : guess t = v := by
  apply good v hv t rfl
  simp only [t,w,u,faults,List.nil_append,List.cons_append,a,b,c,sameAnswer,Nat.zero_add,Nat.add_zero]
  exact Nat.add_le_add (atMost _ _) (atMost _ _)
 exact ne (right.symm.trans left)
def nz (a : Int) : Nat := if a = 0 then 0 else 1
def changes (a b c d : Int) :=
 nz (a-b+c+d) + nz (a+b-c+d) + nz (a+b+d) + nz (a+b+c-d) +
 nz (a-b-c-d) + nz (b-c-d)
theorem separated (a b c d : Int)
 (h : changes a b c d + nz (a+c-d) + nz (a-b-c) ≤ 4) :
 a = 0 ∧ b = 0 ∧ c = 0 ∧ d = 0 := by
 unfold changes nz at h
 repeat' first | omega | split at h

theorem triangle (x y z : Int) : nz (x-y) ≤ miss x z + miss y z := by
 unfold nz miss
 split <;> split <;> split <;> omega

-- Six named reports in order A through F. The last two measurements
-- G and H implement the experimental two-fault extension.
def errors6 (p : V) (a b c d e f : Int) :=
 miss (p.a-p.b+p.c+p.d) a + miss (p.a+p.b-p.c+p.d) b + miss (p.a+p.b+p.d) c +
 miss (p.a+p.b+p.c-p.d) d + miss (p.a-p.b-p.c-p.d) e + miss (p.b-p.c-p.d) f
def errors8 (p : V) (a b c d e f g h : Int) :=
 errors6 p a b c d e f + miss (p.a+p.c-p.d) g + miss (p.a-p.b-p.c) h

theorem distance6 (p q : V) (a b c d e f : Int) :
 changes (p.a-q.a) (p.b-q.b) (p.c-q.c) (p.d-q.d) ≤
 errors6 p a b c d e f + errors6 q a b c d e f := by
 have A := triangle (p.a-p.b+p.c+p.d) (q.a-q.b+q.c+q.d) a
 have B := triangle (p.a+p.b-p.c+p.d) (q.a+q.b-q.c+q.d) b
 have C := triangle (p.a+p.b+p.d) (q.a+q.b+q.d) c
 have D := triangle (p.a+p.b+p.c-p.d) (q.a+q.b+q.c-q.d) d
 have E := triangle (p.a-p.b-p.c-p.d) (q.a-q.b-q.c-q.d) e
 have F := triangle (p.b-p.c-p.d) (q.b-q.c-q.d) f
 unfold changes errors6
 rw [show p.a-q.a-(p.b-q.b)+(p.c-q.c)+(p.d-q.d) = (p.a-p.b+p.c+p.d)-(q.a-q.b+q.c+q.d) by omega,
     show p.a-q.a+(p.b-q.b)-(p.c-q.c)+(p.d-q.d) = (p.a+p.b-p.c+p.d)-(q.a+q.b-q.c+q.d) by omega,
     show p.a-q.a+(p.b-q.b)+(p.d-q.d) = (p.a+p.b+p.d)-(q.a+q.b+q.d) by omega,
     show p.a-q.a+(p.b-q.b)+(p.c-q.c)-(p.d-q.d) = (p.a+p.b+p.c-p.d)-(q.a+q.b+q.c-q.d) by omega,
     show p.a-q.a-(p.b-q.b)-(p.c-q.c)-(p.d-q.d) = (p.a-p.b-p.c-p.d)-(q.a-q.b-q.c-q.d) by omega,
     show p.b-q.b-(p.c-q.c)-(p.d-q.d) = (p.b-p.c-p.d)-(q.b-q.c-q.d) by omega]
 omega

theorem identify {p q : V}
 (h : changes (p.a-q.a) (p.b-q.b) (p.c-q.c) (p.d-q.d) +
   nz (p.a-q.a+(p.c-q.c)-(p.d-q.d)) + nz (p.a-q.a-(p.b-q.b)-(p.c-q.c)) ≤ 4) : p = q := by
 have eq := separated _ _ _ _ h
 cases p; cases q
 simp only [V.mk.injEq] at *
 omega

theorem unique6 (p q : V) (a b c d e f : Int)
 (hp : errors6 p a b c d e f ≤ 1) (hq : errors6 q a b c d e f ≤ 1) : p = q := by
 have dist := distance6 p q a b c d e f
 have m (z : Int) : nz z ≤ 1 := by unfold nz; split <;> decide
 apply identify
 exact Nat.add_le_add (Nat.add_le_add (Nat.le_trans dist (Nat.add_le_add hp hq)) (m _)) (m _)

theorem unique8 (p q : V) (a b c d e f g h : Int)
 (hp : errors8 p a b c d e f g h ≤ 2) (hq : errors8 q a b c d e f g h ≤ 2) : p = q := by
 have dist := distance6 p q a b c d e f
 have G := triangle (p.a+p.c-p.d) (q.a+q.c-q.d) g
 have H := triangle (p.a-p.b-p.c) (q.a-q.b-q.c) h
 unfold errors8 at hp hq
 apply identify
 rw [show p.a-q.a+(p.c-q.c)-(p.d-q.d) = (p.a+p.c-p.d)-(q.a+q.c-q.d) by omega,
     show p.a-q.a-(p.b-q.b)-(p.c-q.c) = (p.a-p.b-p.c)-(q.a-q.b-q.c) by omega]
 omega
end Reports53
#print axioms Reports53.absCross
#print axioms Reports53.bound
#print axioms Reports53.fits
#print axioms Reports53.swapTest
#print axioms Reports53.orth
#print axioms Reports53.permute
#print axioms Reports53.repeatRow
#print axioms Reports53.commonZero
#print axioms Reports53.atMost
#print axioms Reports53.zeroAnswer
#print axioms Reports53.sameAnswer
#print axioms Reports53.notFive
#print axioms Reports53.notSeven
#print axioms Reports53.separated
#print axioms Reports53.triangle
#print axioms Reports53.distance6
#print axioms Reports53.identify
#print axioms Reports53.unique6
#print axioms Reports53.unique8
