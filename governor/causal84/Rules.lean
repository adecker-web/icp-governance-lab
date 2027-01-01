import Std
namespace Causal84
variable {α : Type} [DecidableEq α]

-- A later recorded change, including the state it saw and a local feasibility rule.
structure Edit (α : Type) where
  before : α
  after : α
  attempt : α → Option α

def choices (e : Edit α) (s : α) : List α :=
  if s = e.before then [e.after] else s :: (e.attempt s).toList

def reach (pool : List α) (events : List (Edit α)) : List α :=
  events.foldl (fun xs e => xs.flatMap (choices e)) pool

def respond (tryLocal : Bool) (s : α) (e : Edit α) : α :=
  if s = e.before then e.after else if tryLocal then (e.attempt s).getD s else s

theorem rejoin (e : Edit α) : choices e e.before = [e.after] := by simp [choices]

theorem allowed (s : α) (e : Edit α) (p : Bool) :
    respond p s e ∈ choices e s := by
  by_cases h : s = e.before
  · simp [respond, choices, h]
  · cases p <;> cases he : e.attempt s <;> simp [respond, choices, h, he]

theorem contained (events : List (Edit α)) (pool : List α) (s : α)
    (prior : s ∈ pool) (policy : Bool) :
    events.foldl (respond policy) s ∈ reach pool events := by
  induction events generalizing pool s with
  | nil => exact prior
  | cons e es ih =>
    apply ih (pool.flatMap (choices e)) (respond policy s e)
    exact List.mem_flatMap.mpr ⟨s, prior, allowed s e policy⟩

theorem forced (events : List (Edit α)) (s observed : α)
    (h : observed ∉ reach [s] events) (policy : Bool) :
    events.foldl (respond policy) s ≠ observed := by
  intro same
  exact h (same ▸ contained events [s] s (by simp) policy)

theorem range_bound (actual : Int) (goal s : α) (pool : List α) (hs : s ∈ pool) :
    actual - (if goal ∈ pool then 1 else 0) ≤ actual - (if s = goal then 1 else 0) ∧
    actual - (if s = goal then 1 else 0) ≤ actual - (if ∀ x ∈ pool, x = goal then 1 else 0) := by
  by_cases h : s = goal
  · subst s
    simp [hs]
    split <;> omega
  · have ne : ¬ ∀ x ∈ pool, x = goal := fun f => h (f s hs)
    simp [ne,h]
    split <;> omega

theorem unknown (actual omitted : Int) (h : omitted = 0 ∨ omitted = 1) :
    actual - 1 ≤ actual - omitted ∧ actual - omitted ≤ actual := by omega

theorem duration (prior present raw : Nat) :
    min prior (min present raw) ≤ prior ∧ min prior (min present raw) ≤ present := by omega

inductive Guard where
 | hold
 | defer

def attach (guard : Guard) (scores : List Nat) := (guard,scores)
theorem forecast_preserves_guard (g : Guard) (scores : List Nat) :
    (attach g scores).1 = g := rfl
end Causal84
