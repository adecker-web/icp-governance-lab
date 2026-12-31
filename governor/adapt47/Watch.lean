import Optimal
open SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 2000000
namespace Drift

def detects (qs : List Profile) : Prop :=
  ∀ i : Fin 17836, fromIndex i.val ≠ learned →
    ∃ x ∈ qs, allows (fromIndex i.val) x ≠ allows learned x

theorem reference : fromIndex current.val = learned := by decide

/-- The positive example gives upper bounds. Seven negative examples force equality. -/
theorem isolate (r : Profile) (h : ∀ x ∈ suite, allows r x = allows learned x) :
    r = learned := by
  have h0 := h ⟨1,1,5,5,4,5,3⟩ (by decide)
  have h1 := h ⟨0,1,5,5,4,5,3⟩ (by decide)
  have h2 := h ⟨1,0,5,5,4,5,3⟩ (by decide)
  have h3 := h ⟨1,1,4,5,4,5,3⟩ (by decide)
  have h4 := h ⟨1,1,5,4,4,5,3⟩ (by decide)
  have h5 := h ⟨1,1,5,5,3,5,3⟩ (by decide)
  have h6 := h ⟨1,1,5,5,4,4,3⟩ (by decide)
  have h7 := h ⟨1,1,5,5,4,5,2⟩ (by decide)
  rcases r with ⟨a,b,c,d,e,f,g⟩
  simp [allows, learned] at h0 h1 h2 h3 h4 h5 h6 h7
  simp only [learned, Profile.mk.injEq]
  omega

theorem sufficient : detects suite ∧ suite.length = 8 := by
  refine ⟨?_, by decide⟩
  intro i h
  apply Classical.byContradiction
  intro bad
  apply h
  apply isolate
  intro x hx
  exact Classical.byContradiction fun ne => bad ⟨x,hx,ne⟩

/-- Every question exposing one of eight specific competitors has a different tag. -/
def tag (x : Profile) : Nat :=
  if x.evidence < 1 then 0 else if x.checks < 1 then 1 else
  if x.outsideProvider < 5 then 2 else if x.outsideOwner < 5 then 3 else
  if x.families < 4 then 4 else if x.approvals < 5 then 5 else
  if x.supporting < 3 then 6 else 7

theorem unique0 (x : Profile) (d : allows ⟨0,1,5,5,4,5,3⟩ x ≠ allows learned x) :
    tag x = 0 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique1 (x : Profile) (d : allows ⟨1,0,5,5,4,5,3⟩ x ≠ allows learned x) :
    tag x = 1 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique2 (x : Profile) (d : allows ⟨1,1,4,5,4,5,3⟩ x ≠ allows learned x) :
    tag x = 2 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique3 (x : Profile) (d : allows ⟨1,1,5,4,4,5,3⟩ x ≠ allows learned x) :
    tag x = 3 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique4 (x : Profile) (d : allows ⟨1,1,5,5,3,5,3⟩ x ≠ allows learned x) :
    tag x = 4 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique5 (x : Profile) (d : allows ⟨1,1,5,5,4,4,3⟩ x ≠ allows learned x) :
    tag x = 5 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique6 (x : Profile) (d : allows ⟨1,1,5,5,4,5,2⟩ x ≠ allows learned x) :
    tag x = 6 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

theorem unique7 (x : Profile) (d : allows ⟨1,1,5,5,4,6,3⟩ x ≠ allows learned x) :
    tag x = 7 := by
  cases h : allows learned x <;> rw [h] at d <;> simp [allows, learned] at d h
  all_goals unfold tag
  all_goals (repeat' split) <;> omega

/-- Also applies to the unchanged path of an adaptive, zero-error monitor. -/
theorem minimum (qs : List Profile) (h : detects qs) : 8 ≤ qs.length := by
  have m0 : 0 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨8148, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique0 x d⟩
  have m1 : 1 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨12607, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique1 x d⟩
  have m2 : 2 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨16429, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique2 x d⟩
  have m3 : 3 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨16975, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique3 x d⟩
  have m4 : 4 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨17050, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique4 x d⟩
  have m5 : 5 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨17063, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique5 x d⟩
  have m6 : 6 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨17065, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique6 x d⟩
  have m7 : 7 ∈ qs.map tag := by
    obtain ⟨x,hx,d⟩ := h ⟨17068, by decide⟩ (by decide)
    exact List.mem_map.mpr ⟨x,hx,unique7 x d⟩
  have sub : [0,1,2,3,4,5,6,7] ⊆ qs.map tag := by
    intro v hv
    simp at hv
    rcases hv with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> assumption
  have b := lengthBound (by decide) sub
  rw [List.length_map] at b
  exact b

end Drift
#print axioms Drift.reference
#print axioms Drift.isolate
#print axioms Drift.sufficient
#print axioms Drift.minimum
