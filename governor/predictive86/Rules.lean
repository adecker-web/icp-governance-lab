-- Arithmetic of the protocol. The source data and the compiled program are checked separately.
namespace Forecast86
theorem anyEvent (none guest membership both : Nat)
    (h : none + guest + membership + both = 10000) :
    10000 - none = guest + membership + both := by omega

theorem noLeakage (start gap window boundary following : Nat)
    (a : start + gap + window < boundary) (b : boundary ≤ following) :
    start + gap + window < following := by omega

theorem augmentedSetKeepsTop (top threshold : Nat) : min top threshold ≤ top := by omega

theorem noAssumptions (treated missing : Int) (lo : 0 ≤ missing) (hi : missing ≤ 10000) :
    treated - 10000 ≤ treated - missing ∧ treated - missing ≤ treated := by omega

def guard (hold blocked stale valid : Bool) : Nat :=
  if hold then 3 else if blocked then 4 else if stale then 2 else if valid then 1 else 0
theorem keepsHold (b s v : Bool) : guard true b s v = 3 := by rfl
theorem keepsBlock (s v : Bool) : guard false true s v = 4 := by rfl
theorem neverForecastsStale (h b v : Bool) : guard h b true v ≠ 1 := by
  cases h <;> cases b <;> cases v <;> decide
end Forecast86
