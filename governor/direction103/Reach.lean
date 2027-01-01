namespace Direction103.Reach

-- Existence of a legal below-threshold deadline estimate in basis points.
theorem can_go_below (p q cap : Int) (hq : 0 ≤ q) (hp : q ≤ p) (hc : 0 ≤ cap) :
    (∃ z : Int, q ≤ z ∧ z ≤ 10000 ∧ p - cap ≤ z ∧ z ≤ p + cap ∧ z < 5000) ↔
    (q ≤ 4999 ∧ p - 4999 ≤ cap) := by
  constructor
  · rintro ⟨z, _, _, _, _, _⟩
    omega
  · intro h
    refine ⟨max q (p - cap), ?_⟩
    omega

theorem can_go_above (p q cap : Int) (hp : q ≤ p) (hu : p ≤ 10000) (hc : 0 ≤ cap) :
    (∃ z : Int, q ≤ z ∧ z ≤ 10000 ∧ p - cap ≤ z ∧ z ≤ p + cap ∧ z ≥ 5000) ↔
    5000 - p ≤ cap := by
  constructor
  · rintro ⟨z, _, _, _, _, _⟩
    omega
  · intro h
    refine ⟨max p 5000, ?_⟩
    omega
end Direction103.Reach
