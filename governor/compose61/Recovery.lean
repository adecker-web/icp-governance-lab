import Edits61
open Edits61
theorem tape_0 : checked [1, 2, 5, 8] [1, 0, 0, 1, 1, 4] 1 = true := by decide
#print axioms tape_0
theorem tape_1 : checked [1, 2, 5, 8] [0, 1, 0, 1, 1, 4] 1 = true := by decide
#print axioms tape_1
theorem tape_2 : checked [0, 1] [1, 1, 0, 0, 0] 0 = true := by decide
#print axioms tape_2
theorem tape_3 : checked [1, 2, 5, 8] [0, 0, 1, 1, 1, 4] 1 = true := by decide
#print axioms tape_3
theorem tape_4 : checked [0, 1] [0, 1, 1, 0, 0] 0 = true := by decide
#print axioms tape_4
theorem tape_5 : checked [1, 2, 5, 8] [1, 0, 1, 0, 0, 2] 8 = true := by decide
#print axioms tape_5
theorem tape_6 : checked [1, 2, 5, 8] [0, 1, 1, 0, 0, 3] 2 = true := by decide
#print axioms tape_6
theorem tape_7 : checked [1, 2, 5, 8] [0, 1, 0, 1, 1, 5] 5 = true := by decide
#print axioms tape_7
theorem tape_8 : checked [1, 2, 5, 8] [1, 1, 0, 0, 0, 3] 2 = true := by decide
#print axioms tape_8
theorem tape_9 : checked [1, 2, 5, 8] [1, 0, 0, 1, 1, 5] 5 = true := by decide
#print axioms tape_9
theorem tape_10 : checked [1, 2, 5, 8] [1, 1, 0, 0, 0, 2] 8 = true := by decide
#print axioms tape_10
theorem tape_11 : checked [1, 2, 5, 8] [0, 1, 1, 0, 0, 2] 8 = true := by decide
#print axioms tape_11
theorem tape_12 : checked [0, 1] [1, 0, 1, 0, 0] 0 = true := by decide
#print axioms tape_12
theorem tape_13 : checked [0, 1] [0, 0, 1, 1, 1] 1 = true := by decide
#print axioms tape_13
theorem tape_14 : checked [0, 1] [1, 0, 0, 1, 1] 1 = true := by decide
#print axioms tape_14
theorem tape_15 : checked [0, 1] [0, 1, 0, 1, 1] 1 = true := by decide
#print axioms tape_15
theorem tape_16 : checked [1, 2, 5, 8] [0, 0, 1, 1, 1, 5] 5 = true := by decide
#print axioms tape_16
theorem tape_17 : checked [1, 2, 5, 8] [1, 0, 1, 0, 0, 3] 2 = true := by decide
#print axioms tape_17
theorem tape_18 : checked [0, 1, 2, 5, 8] [0, 0, 1, 1, 1, 5] 5 = true := by decide
#print axioms tape_18
theorem tape_19 : checked [0, 1, 2, 5, 8] [1, 0, 0, 1, 1, 5] 5 = true := by decide
#print axioms tape_19
theorem tape_20 : checked [0, 1, 2, 5, 8] [0, 1, 0, 1, 1, 5] 5 = true := by decide
#print axioms tape_20
theorem tape_21 : checked [0, 1, 2, 5, 8] [1, 0, 1, 0, 0, 3] 2 = true := by decide
#print axioms tape_21
theorem tape_22 : checked [0, 1, 2, 5, 8] [1, 1, 0, 0, 0, 3] 2 = true := by decide
#print axioms tape_22
theorem tape_23 : checked [0, 1, 2, 5, 8] [1, 0, 1, 0, 0, 2, 6] 0 = true := by decide
#print axioms tape_23
theorem tape_24 : checked [0, 1, 2, 5, 8] [1, 1, 0, 0, 0, 2, 6] 0 = true := by decide
#print axioms tape_24
theorem tape_25 : checked [0, 1, 2, 5, 8] [0, 1, 1, 0, 0, 2, 6] 0 = true := by decide
#print axioms tape_25
theorem tape_26 : checked [0, 1, 2, 5, 8] [0, 1, 1, 0, 0, 3] 2 = true := by decide
#print axioms tape_26
theorem tape_27 : checked [0, 1, 2, 5, 8] [0, 1, 0, 1, 1, 4] 1 = true := by decide
#print axioms tape_27
theorem tape_28 : checked [0, 1, 2, 5, 8] [0, 0, 1, 1, 1, 4] 1 = true := by decide
#print axioms tape_28
theorem tape_29 : checked [0, 1, 2, 5, 8] [1, 0, 0, 1, 1, 4] 1 = true := by decide
#print axioms tape_29
theorem tape_30 : checked [0, 1, 2, 5, 8] [1, 0, 1, 0, 0, 2, 7] 8 = true := by decide
#print axioms tape_30
theorem tape_31 : checked [0, 1, 2, 5, 8] [1, 1, 0, 0, 0, 2, 7] 8 = true := by decide
#print axioms tape_31
theorem tape_32 : checked [0, 1, 2, 5, 8] [0, 1, 1, 0, 0, 2, 7] 8 = true := by decide
#print axioms tape_32
theorem transition_0 : step 6 0 1 = 0 := by decide
#print axioms transition_0
theorem transition_1 : step 6 0 2 = 0 := by decide
#print axioms transition_1
theorem transition_2 : step 6 0 5 = 0 := by decide
#print axioms transition_2
theorem transition_3 : step 6 0 8 = 0 := by decide
#print axioms transition_3
theorem transition_4 : step 6 1 1 = 1 := by decide
#print axioms transition_4
theorem transition_5 : step 6 1 2 = 1 := by decide
#print axioms transition_5
theorem transition_6 : step 6 1 5 = 1 := by decide
#print axioms transition_6
theorem transition_7 : step 6 1 8 = 1 := by decide
#print axioms transition_7
theorem transition_8 : step 6 2 1 = 2 := by decide
#print axioms transition_8
theorem transition_9 : step 6 2 2 = 2 := by decide
#print axioms transition_9
theorem transition_10 : step 6 2 5 = 2 := by decide
#print axioms transition_10
theorem transition_11 : step 6 2 8 = 2 := by decide
#print axioms transition_11
theorem transition_12 : step 6 5 1 = 5 := by decide
#print axioms transition_12
theorem transition_13 : step 6 5 2 = 5 := by decide
#print axioms transition_13
theorem transition_14 : step 6 5 5 = 5 := by decide
#print axioms transition_14
theorem transition_15 : step 6 5 8 = 5 := by decide
#print axioms transition_15
theorem transition_16 : step 6 8 1 = 8 := by decide
#print axioms transition_16
theorem transition_17 : step 6 8 2 = 8 := by decide
#print axioms transition_17
theorem transition_18 : step 6 8 5 = 8 := by decide
#print axioms transition_18
theorem transition_19 : step 6 8 8 = 8 := by decide
#print axioms transition_19
theorem transition_20 : step 7 0 1 = 0 := by decide
#print axioms transition_20
theorem transition_21 : step 7 0 2 = 0 := by decide
#print axioms transition_21
theorem transition_22 : step 7 0 5 = 0 := by decide
#print axioms transition_22
theorem transition_23 : step 7 0 8 = 0 := by decide
#print axioms transition_23
theorem transition_24 : step 7 1 1 = 0 := by decide
#print axioms transition_24
theorem transition_25 : step 7 1 2 = 0 := by decide
#print axioms transition_25
theorem transition_26 : step 7 1 5 = 0 := by decide
#print axioms transition_26
theorem transition_27 : step 7 1 8 = 0 := by decide
#print axioms transition_27
theorem transition_28 : step 7 2 1 = 0 := by decide
#print axioms transition_28
theorem transition_29 : step 7 2 2 = 0 := by decide
#print axioms transition_29
theorem transition_30 : step 7 2 5 = 0 := by decide
#print axioms transition_30
theorem transition_31 : step 7 2 8 = 0 := by decide
#print axioms transition_31
theorem transition_32 : step 7 5 1 = 0 := by decide
#print axioms transition_32
theorem transition_33 : step 7 5 2 = 0 := by decide
#print axioms transition_33
theorem transition_34 : step 7 5 5 = 0 := by decide
#print axioms transition_34
theorem transition_35 : step 7 5 8 = 0 := by decide
#print axioms transition_35
theorem transition_36 : step 7 8 1 = 0 := by decide
#print axioms transition_36
theorem transition_37 : step 7 8 2 = 0 := by decide
#print axioms transition_37
theorem transition_38 : step 7 8 5 = 0 := by decide
#print axioms transition_38
theorem transition_39 : step 7 8 8 = 0 := by decide
#print axioms transition_39
theorem transition_40 : step 8 0 1 = 0 := by decide
#print axioms transition_40
theorem transition_41 : step 8 0 2 = 0 := by decide
#print axioms transition_41
theorem transition_42 : step 8 0 5 = 0 := by decide
#print axioms transition_42
theorem transition_43 : step 8 0 8 = 0 := by decide
#print axioms transition_43
theorem transition_44 : step 8 1 1 = 2 := by decide
#print axioms transition_44
theorem transition_45 : step 8 1 2 = 2 := by decide
#print axioms transition_45
theorem transition_46 : step 8 1 5 = 2 := by decide
#print axioms transition_46
theorem transition_47 : step 8 1 8 = 2 := by decide
#print axioms transition_47
theorem transition_48 : step 8 2 1 = 1 := by decide
#print axioms transition_48
theorem transition_49 : step 8 2 2 = 1 := by decide
#print axioms transition_49
theorem transition_50 : step 8 2 5 = 1 := by decide
#print axioms transition_50
theorem transition_51 : step 8 2 8 = 1 := by decide
#print axioms transition_51
theorem transition_52 : step 8 5 1 = 8 := by decide
#print axioms transition_52
theorem transition_53 : step 8 5 2 = 8 := by decide
#print axioms transition_53
theorem transition_54 : step 8 5 5 = 8 := by decide
#print axioms transition_54
theorem transition_55 : step 8 5 8 = 8 := by decide
#print axioms transition_55
theorem transition_56 : step 8 8 1 = 5 := by decide
#print axioms transition_56
theorem transition_57 : step 8 8 2 = 5 := by decide
#print axioms transition_57
theorem transition_58 : step 8 8 5 = 5 := by decide
#print axioms transition_58
theorem transition_59 : step 8 8 8 = 5 := by decide
#print axioms transition_59
theorem transition_60 : step 9 0 1 = 1 := by decide
#print axioms transition_60
theorem transition_61 : step 9 0 2 = 2 := by decide
#print axioms transition_61
theorem transition_62 : step 9 0 5 = 5 := by decide
#print axioms transition_62
theorem transition_63 : step 9 0 8 = 8 := by decide
#print axioms transition_63
theorem transition_64 : step 9 1 1 = 1 := by decide
#print axioms transition_64
theorem transition_65 : step 9 1 2 = 2 := by decide
#print axioms transition_65
theorem transition_66 : step 9 1 5 = 5 := by decide
#print axioms transition_66
theorem transition_67 : step 9 1 8 = 8 := by decide
#print axioms transition_67
theorem transition_68 : step 9 2 1 = 1 := by decide
#print axioms transition_68
theorem transition_69 : step 9 2 2 = 2 := by decide
#print axioms transition_69
theorem transition_70 : step 9 2 5 = 5 := by decide
#print axioms transition_70
theorem transition_71 : step 9 2 8 = 8 := by decide
#print axioms transition_71
theorem transition_72 : step 9 5 1 = 1 := by decide
#print axioms transition_72
theorem transition_73 : step 9 5 2 = 2 := by decide
#print axioms transition_73
theorem transition_74 : step 9 5 5 = 5 := by decide
#print axioms transition_74
theorem transition_75 : step 9 5 8 = 8 := by decide
#print axioms transition_75
theorem transition_76 : step 9 8 1 = 1 := by decide
#print axioms transition_76
theorem transition_77 : step 9 8 2 = 2 := by decide
#print axioms transition_77
theorem transition_78 : step 9 8 5 = 5 := by decide
#print axioms transition_78
theorem transition_79 : step 9 8 8 = 8 := by decide
#print axioms transition_79
