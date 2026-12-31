import Plans
open SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 5000000
set_option maxRecDepth 4096
namespace Drift

def fromIndex (n : Nat) : Profile :=
  let t := at3 (n % 91)
  ⟨n / 8918, (n / 4459) % 2, (n / 637) % 7, (n / 91) % 7, t.1, t.2.1, t.2.2⟩

def encode (p : Profile) : Nat :=
  8918*p.evidence + 4459*p.checks + 637*p.outsideProvider + 91*p.outsideOwner +
    triples.idxOf (p.families, p.approvals, p.supporting)

theorem rankOK : ∀ i : Fin 91, triples.idxOf (at3 i.val) = i.val := by decide

theorem roundTrip (n : Nat) : encode (fromIndex n) = n := by
  have ht : triples.idxOf (at3 (n % 91)) = n % 91 := rankOK ⟨n % 91, by omega⟩
  simp only [encode, fromIndex]
  have eta (t : Triple) : (t.1, t.2.1, t.2.2) = t := rfl
  rw [eta, ht]
  have d₁ := Nat.mod_add_div (n / 4459) 2
  have d₂ := Nat.mod_add_div (n / 637) 7
  have d₃ := Nat.mod_add_div (n / 91) 7
  simp only [Nat.div_div_eq_div_mul, Nat.reduceMul] at d₁ d₂ d₃
  omega

/-- Even a tree allowed to ask impossible panel profiles must spend at least 15 bits. -/
theorem lower (t : Tree Profile)
    (h : ∀ i : Fin 17836, walk (allows (fromIndex i.val)) t = fromIndex i.val) :
    15 ≤ height t := by
  have sub : List.range 17836 ⊆ (leaves t).map encode := by
    intro n hn
    have reachable := reaches (allows (fromIndex n)) t
    have ok : walk (allows (fromIndex n)) t = fromIndex n := h ⟨n, List.mem_range.mp hn⟩
    rw [ok] at reachable
    exact List.mem_map.mpr ⟨_, reachable, roundTrip n⟩
  have bound := lengthBound List.nodup_range sub
  rw [List.length_range, List.length_map] at bound
  have cap := capacity t
  by_cases small : height t ≤ 14
  · have lim := Nat.pow_le_pow_right (n := 2) (by decide) small
    have eq : 2^14 = (16384 : Nat) := by decide
    omega
  · omega

def cmp (t x : Triple) : Bool :=
  decide (t.1 ≤ x.1 ∧ t.2.1 ≤ x.2.1 ∧ t.2.2 ≤ x.2.2)

theorem bitOK : ∀ i : Fin 2, walk (fun n => decide (i.val ≤ n)) bitPlan = i.val := by decide
theorem seatOK : ∀ i : Fin 7, walk (fun n => decide (i.val ≤ n)) seatPlan = i.val := by decide
theorem familyOK : ∀ i : Fin 91, walk (cmp (at3 i.val)) familyPlan = at3 i.val := by decide
theorem fits : ∀ i : Fin 91, (at3 i.val).1 ≤ 7 ∧ (at3 i.val).2.1 ≤ 7 ∧
    (at3 i.val).2.2 ≤ 7 := by decide

def q₁ (n : Nat) : Profile := ⟨n,1,6,6,7,7,7⟩
def q₂ (n : Nat) : Profile := ⟨1,n,6,6,7,7,7⟩
def q₃ (n : Nat) : Profile := ⟨1,1,n,6,7,7,7⟩
def q₄ (n : Nat) : Profile := ⟨1,1,6,n,7,7,7⟩
def q₅ (t : Triple) : Profile := ⟨1,1,6,6,t.1,t.2.1,t.2.2⟩

def recover (a : Profile → Bool) : Profile :=
  let v := walk (a ∘ q₅) familyPlan
  ⟨walk (a ∘ q₁) bitPlan, walk (a ∘ q₂) bitPlan,
   walk (a ∘ q₃) seatPlan, walk (a ∘ q₄) seatPlan, v.1, v.2.1, v.2.2⟩

def queries (a : Profile → Bool) : Nat :=
  cost (a ∘ q₁) bitPlan + cost (a ∘ q₂) bitPlan +
  cost (a ∘ q₃) seatPlan + cost (a ∘ q₄) seatPlan + cost (a ∘ q₅) familyPlan

theorem upper (a : Profile → Bool) : queries a ≤ 15 := by
  have b : height bitPlan = 1 := by decide
  have s : height seatPlan = 3 := by decide
  have f : height familyPlan = 7 := by decide
  have h₁ := budget (a ∘ q₁) bitPlan
  have h₂ := budget (a ∘ q₂) bitPlan
  have h₃ := budget (a ∘ q₃) seatPlan
  have h₄ := budget (a ∘ q₄) seatPlan
  have h₅ := budget (a ∘ q₅) familyPlan
  unfold queries
  omega

theorem independent (a b p o : Nat) (t : Triple)
    (ha : a ≤ 1) (hb : b ≤ 1) (hp : p ≤ 6) (ho : o ≤ 6)
    (bounds : t.1 ≤ 7 ∧ t.2.1 ≤ 7 ∧ t.2.2 ≤ 7)
    (ok : walk (cmp t) familyPlan = t) :
    recover (allows ⟨a,b,p,o,t.1,t.2.1,t.2.2⟩) = ⟨a,b,p,o,t.1,t.2.1,t.2.2⟩ := by
  obtain ⟨hf,hy,hg⟩ := bounds
  let r : Profile := ⟨a,b,p,o,t.1,t.2.1,t.2.2⟩
  have e₁ : allows r ∘ q₁ = fun n => decide (a ≤ n) := by
    funext n; simp [r, q₁, allows, hb, hp, ho, hf, hy, hg]
  have e₂ : allows r ∘ q₂ = fun n => decide (b ≤ n) := by
    funext n; simp [r, q₂, allows, ha, hp, ho, hf, hy, hg]
  have e₃ : allows r ∘ q₃ = fun n => decide (p ≤ n) := by
    funext n; simp [r, q₃, allows, ha, hb, ho, hf, hy, hg]
  have e₄ : allows r ∘ q₄ = fun n => decide (o ≤ n) := by
    funext n; simp [r, q₄, allows, ha, hb, hp, hf, hy, hg]
  have e₅ : allows r ∘ q₅ = cmp t := by
    funext n; simp [r, q₅, cmp, allows, ha, hb, hp, ho]
  have a₁ : walk (fun n => decide (a ≤ n)) bitPlan = a := bitOK ⟨a, by omega⟩
  have a₂ : walk (fun n => decide (b ≤ n)) bitPlan = b := bitOK ⟨b, by omega⟩
  have a₃ : walk (fun n => decide (p ≤ n)) seatPlan = p := seatOK ⟨p, by omega⟩
  have a₄ : walk (fun n => decide (o ≤ n)) seatPlan = o := seatOK ⟨o, by omega⟩
  change recover (allows r) = r
  simp only [recover, e₁, e₂, e₃, e₄, e₅, a₁, a₂, a₃, a₄, ok]
  rfl

theorem exactRecovery (i : Fin 17836) :
    recover (allows (fromIndex i.val)) = fromIndex i.val := by
  let j : Fin 91 := ⟨i.val % 91, by omega⟩
  exact independent _ _ _ _ (at3 j.val) (by omega) (by omega) (by omega) (by omega)
    (fits j) (familyOK j)

end Drift
#print axioms Drift.rankOK
#print axioms Drift.roundTrip
#print axioms Drift.lower
#print axioms Drift.upper
#print axioms Drift.exactRecovery
