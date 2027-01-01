namespace Phase89

def eligible (age hoursLeft : Nat) (asked : Bool) : Bool :=
 decide (48 ≤ age) && decide (168 ≤ hoursLeft) && !asked

theorem noDuplicate (a left : Nat) : eligible a left true = false := by
 simp [eligible]

theorem notEarly (a left : Nat) (b : Bool) (h : a < 48) :
 eligible a left b = false := by
 simp [eligible, Nat.not_le.mpr h]

theorem window (origin j : Nat) (early : j ≤ 14) :
 origin + j * 86400 + 7 * 86400 ≤ origin + 21 * 86400 + 25200 := by omega

theorem nested (origin j event : Nat) (early : j ≤ 14)
 (withinWeek : event ≤ origin + j * 86400 + 7 * 86400) :
 event ≤ origin + 21 * 86400 + 25200 := by
 exact Nat.le_trans withinWeek (window origin j early)

theorem noBackfill (issued first : Nat) (late : first ≤ issued) :
 ¬ issued < first := by omega

theorem ordered (short long a b : Nat) (h1 : short ≤ long) (h2 : a ≤ b) :
 short * 10000 + 4 * a ≤ long * 10000 + 4 * b := by omega

end Phase89
