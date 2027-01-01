import Std
/- A reply describes a different hypothetical state, never a ballot. -/
namespace Cycle71
abbrev Rule := Nat
abbrev Probe := Nat
def rules : List Rule := List.range 12
def probes : List Probe := List.range 6
def allows (h q : Nat) : Bool :=
  let a := [0,2,4].contains q
  let b := [1,2,5].contains q
  let c := [3,4,5].contains q
  match h with
  | 0 => a
  | 1 => b
  | 2 => c
  | 3 => a && b
  | 4 => a && c
  | 5 => b && c
  | 6 => a && b && c
  | 7 => a || b
  | 8 => a || c
  | 9 => b || c
  | 10 => a || b || c
  | _ => (a && b) || (a && c) || (b && c)

def survivors (xs : List Rule) : List (Probe × Bool) → List Rule
  | [] => xs
  | (q,b)::rest => survivors (xs.filter (fun h => allows h q == b)) rest

theorem keepTrue (h : Rule) (qs : List (Probe × Bool)) (xs : List Rule) (member : h ∈ xs)
    (honest : ∀ p ∈ qs, allows h p.1 = p.2) : h ∈ survivors xs qs := by
  induction qs generalizing xs with
  | nil => exact member
  | cons p rest ih =>
    rcases p with ⟨q,b⟩
    apply ih
    · exact List.mem_filter.mpr ⟨member, by simp [show allows h q = b from honest (q,b) (by simp)]⟩
    · exact fun p hp => honest p (by simp [hp])

theorem unanimous (h t : Nat) (qs : List (Probe × Bool)) (member : h ∈ rules)
    (honest : ∀ p ∈ qs, allows h p.1 = p.2) (outcome : Bool)
    (accept : ∀ r ∈ survivors rules qs, allows r t = outcome) :
    allows h t = outcome :=
  accept h (keepTrue h qs rules member honest)

def hidden (t i j : Nat) : Bool :=
  (allows i t && !allows j t) && probes.all (fun q => q == t || allows i q == allows j q)
def pairs (t : Nat) : List (Nat × Nat) :=
  (rules.flatMap (fun i => rules.map (fun j => (i,j)))).filter (fun z => hidden t z.1 z.2)
def canDetermine (t i : Nat) : Bool :=
  rules.all (fun j => !(hidden t i j || hidden t j i))

-- Even adaptively chosen probes cannot distinguish a matching transcript.
theorem noSeparation (i j t : Nat)
    (same : ∀ q, q ≠ t → allows i q = allows j q)
    (diff : allows i t ≠ allows j t) (xs : List Probe)
    (valid : ∀ q ∈ xs, q ≠ t) (solver : List Bool → Bool) :
    solver (xs.map (allows i)) ≠ allows i t ∨ solver (xs.map (allows j)) ≠ allows j t := by
  have eq : xs.map (allows i) = xs.map (allows j) :=
    List.map_congr_left (fun q h => same q (valid q h))
  by_cases p : solver (xs.map (allows i)) = allows i t
  · right
    rw [←eq, p]
    exact diff
  · exact Or.inl p

set_option maxRecDepth 4096
set_option maxHeartbeats 8000000
theorem witnesses0 : pairs 0 = [(10,9)] := by decide
theorem determined0 : (rules.filter (canDetermine 0)).length = 10 := by decide
theorem witnesses1 : pairs 1 = [(10,8)] := by decide
theorem determined1 : (rules.filter (canDetermine 1)).length = 10 := by decide
theorem witnesses2 : pairs 2 = [(3,6)] := by decide
theorem determined2 : (rules.filter (canDetermine 2)).length = 10 := by decide
theorem witnesses3 : pairs 3 = [(10,7)] := by decide
theorem determined3 : (rules.filter (canDetermine 3)).length = 10 := by decide
theorem witnesses4 : pairs 4 = [(4,6)] := by decide
theorem determined4 : (rules.filter (canDetermine 4)).length = 10 := by decide
theorem witnesses5 : pairs 5 = [(5,6)] := by decide
theorem determined5 : (rules.filter (canDetermine 5)).length = 10 := by decide
theorem refute12 : ¬ ((rules.filter (canDetermine 0)).length ≥ 12) := by decide
theorem refute11 : ¬ ((rules.filter (canDetermine 0)).length ≥ 11) := by decide
end Cycle71
