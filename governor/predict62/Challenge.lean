-- The judgment is an arbitrary Boolean decision on a complete phrase map.
-- Each phrase has one stable meaning, including across repeated occurrences.
namespace Challenge62
variable {Word Meaning : Type} (decision : (Word → Meaning) → Bool)
variable (base actual : Word → Meaning)

def Nearby (other : Word → Meaning) : Prop :=
  other = base ∨ ∃ w : Word, ∀ x, x ≠ w → other x = base x

def Sensitive (w : Word) : Prop :=
  ∃ other, (∀ x, x ≠ w → other x = base x) ∧ decision other ≠ decision base

def Matches (other : Word → Meaning) : Prop :=
  ∀ w, Sensitive decision base w → other w = actual w

theorem insensitive (other : Word → Meaning) (near : Nearby base other)
    (agree : ∀ w, Sensitive decision base w → other w = base w) :
    decision other = decision base := by
  rcases near with same | ⟨w, h⟩
  · rw [same]
  · by_cases changes : decision other = decision base
    · exact changes
    · have eq : other = base := by
        funext x
        by_cases hx : x = w
        · subst x
          exact agree w ⟨other, h, changes⟩
        · exact h x hx
      rw [eq]

theorem forced (other : Word → Meaning) (near : Nearby base other)
    (w : Word) (different : other w ≠ base w) :
    ∀ x, x ≠ w → other x = base x := by
  rcases near with same | ⟨u, h⟩
  · exact (different (congrFun same w)).elim
  · by_cases eq : w = u
    · exact eq.symm ▸ h
    · exact (different (h w eq)).elim

theorem sound (other : Word → Meaning) (h : Nearby base actual)
    (k : Nearby base other) (m : Matches decision base actual other) :
    decision other = decision actual := by
  by_cases same : ∀ w, Sensitive decision base w → actual w = base w
  · rw [insensitive decision base actual h same]
    exact insensitive decision base other k (fun w s => (m w s).trans (same w s))
  · have existsDiff : ∃ w, Sensitive decision base w ∧ actual w ≠ base w := by
      apply Classical.byContradiction
      intro no
      apply same
      intro w hw
      exact Classical.byContradiction (fun d => no ⟨w, hw, d⟩)
    obtain ⟨w, s, d⟩ := existsDiff
    have eq : other = actual := by
      funext x
      by_cases e : x = w
      · subst x
        exact m w s
      · have d' : other w ≠ base w := fun f => d ((m w s).symm.trans f)
        exact (forced base other k w d' x e).trans (forced base actual h w d x e).symm
    rw [eq]

theorem necessary (w : Word) (s : Sensitive decision base w) (ask : Word → Prop)
    (omitWord : ¬ask w) :
    ∃ other, Nearby base other ∧ (∀ x, ask x → other x = base x) ∧
      decision other ≠ decision base := by
  obtain ⟨other, h, d⟩ := s
  exact ⟨other, Or.inr ⟨w, h⟩, fun x a => h x (fun e => omitWord (e ▸ a)), d⟩
end Challenge62
#print axioms Challenge62.insensitive
#print axioms Challenge62.forced
#print axioms Challenge62.sound
#print axioms Challenge62.necessary
