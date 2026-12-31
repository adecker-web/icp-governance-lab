# Phase 46 · Autonomous curriculum results

[Interactive panel](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?curriculum46) · [Method](README.md) · [Verification](Release.lean#L45) · [Sealed predictions](https://github.com/adecker-web/icp-governance-lab/commit/83b6894f9ceee21cec5554513004ce0651593d2f)

## Equal budgets

Panel accuracy is the primary measure. Joint decisions also require a payable batch. The two error columns refer to panel eligibility alone. A disputed panel is one where surviving rules still disagree. The full profile check includes training profiles.

| Method | Questions | Rules left | Panels / 128 | False passes | False holds | Disputed panels | Joint / 128 | All / 17,836 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Error-guided | 0 | 17836 | 117 | 3 | 8 | 128 | 126 | 17774 |
| Error-guided | 6 | 273 | 116 | 0 | 12 | 85 | 121 | 17802 |
| Error-guided | 12 | 4 | 128 | 0 | 0 | 18 | 128 | 17836 |
| Error-guided | 18 | 1 | 128 | 0 | 0 | 0 | 128 | 17836 |
| Error-guided | 24 | 1 | 128 | 0 | 0 | 0 | 128 | 17836 |
| Even split | 0 | 17836 | 117 | 3 | 8 | 128 | 126 | 17774 |
| Even split | 6 | 273 | 116 | 0 | 12 | 85 | 121 | 17802 |
| Even split | 12 | 3 | 128 | 0 | 0 | 17 | 128 | 17836 |
| Even split | 18 | 1 | 128 | 0 | 0 | 0 | 128 | 17836 |
| Even split | 24 | 1 | 128 | 0 | 0 | 0 | 128 | 17836 |
| Random disagreement | 0 | 17836 | 117 | 3 | 8 | 128 | 126 | 17774 |
| Random disagreement | 6 | 1700 | 100 | 0 | 28 | 106 | 111 | 17777 |
| Random disagreement | 12 | 1029 | 98 | 0 | 30 | 91 | 110 | 17770 |
| Random disagreement | 18 | 943 | 98 | 0 | 30 | 91 | 110 | 17770 |
| Random disagreement | 24 | 797 | 98 | 0 | 30 | 90 | 110 | 17768 |

## The 72 verified questions

Each link shows the number of rules remaining after the answer. An asterisk marks a refuted majority prediction. After a learner finds a unique rule, further questions check consistency.

| Round | Error-guided | Even split | Random disagreement |
|---:|---:|---:|---:|
| 1 | [8918](Training.lean#L7) | [8918](Training.lean#L10) | [9100](Training.lean#L13) |
| 2 | [4459](Training.lean#L16) | [4459](Training.lean#L19) | [6916](Training.lean#L22) |
| 3 | [2275](Training.lean#L25) | [2275](Training.lean#L28) | [6370](Training.lean#L31) |
| 4 | [1183](Training.lean#L34) | [1183](Training.lean#L37) | [5278](Training.lean#L40) |
| 5 | [546](Training.lean#L43) &#42; | [546](Training.lean#L47) &#42; | [4550](Training.lean#L51) |
| 6 | [273](Training.lean#L54) &#42; | [273](Training.lean#L58) &#42; | [1700](Training.lean#L62) &#42; |
| 7 | [140](Training.lean#L66) | [140](Training.lean#L69) | [1496](Training.lean#L72) |
| 8 | [70](Training.lean#L75) | [70](Training.lean#L78) | [1460](Training.lean#L81) |
| 9 | [36](Training.lean#L84) | [35](Training.lean#L87) | [1400](Training.lean#L90) |
| 10 | [18](Training.lean#L93) &#42; | [16](Training.lean#L97) &#42; | [1179](Training.lean#L101) |
| 11 | [9](Training.lean#L104) | [7](Training.lean#L107) &#42; | [1167](Training.lean#L111) |
| 12 | [4](Training.lean#L114) &#42; | [3](Training.lean#L118) &#42; | [1029](Training.lean#L122) |
| 13 | [3](Training.lean#L125) | [2](Training.lean#L128) | [1018](Training.lean#L131) |
| 14 | [2](Training.lean#L134) | [1](Training.lean#L137) &#42; | [1016](Training.lean#L141) |
| 15 | [1](Training.lean#L144) &#42; | [1](Training.lean#L148) | [965](Training.lean#L151) |
| 16 | [1](Training.lean#L154) | [1](Training.lean#L157) | [962](Training.lean#L160) |
| 17 | [1](Training.lean#L163) | [1](Training.lean#L166) | [956](Training.lean#L169) |
| 18 | [1](Training.lean#L172) | [1](Training.lean#L175) | [943](Training.lean#L178) |
| 19 | [1](Training.lean#L181) | [1](Training.lean#L184) | [940](Training.lean#L187) |
| 20 | [1](Training.lean#L190) | [1](Training.lean#L193) | [927](Training.lean#L196) |
| 21 | [1](Training.lean#L199) | [1](Training.lean#L202) | [916](Training.lean#L205) |
| 22 | [1](Training.lean#L208) | [1](Training.lean#L211) | [915](Training.lean#L214) |
| 23 | [1](Training.lean#L217) | [1](Training.lean#L220) | [833](Training.lean#L223) |
| 24 | [1](Training.lean#L226) | [1](Training.lean#L229) | [797](Training.lean#L232) |

## The 128 unseen panels and batches

Every link opens the panel proof followed by its payment history and proof. Predictions are panel votes after 24 questions. The final column is the required outcome for the whole batch.

| Evidence | Required panel | Error-guided | Even split | Random disagreement | Payments | Joint |
|---|---|---|---|---|---|---|
| [T001](Test1.lean#L10) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T002](Test1.lean#L15) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T003](Test1.lean#L20) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T004](Test1.lean#L25) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T005](Test1.lean#L30) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T006](Test1.lean#L35) | Pass | Pass | Pass | Hold | Hold at 11 | Hold |
| [T007](Test1.lean#L40) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T008](Test1.lean#L45) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T009](Test1.lean#L50) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T010](Test1.lean#L55) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T011](Test1.lean#L60) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T012](Test1.lean#L65) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T013](Test1.lean#L70) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T014](Test1.lean#L75) | Pass | Pass | Pass | Hold | Hold at 11 | Hold |
| [T015](Test1.lean#L80) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T016](Test1.lean#L85) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T017](Test1.lean#L90) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T018](Test1.lean#L95) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T019](Test1.lean#L100) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T020](Test1.lean#L105) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T021](Test1.lean#L110) | Pass | Pass | Pass | Pass | All pass | Pass |
| [T022](Test1.lean#L115) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T023](Test1.lean#L120) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T024](Test1.lean#L125) | Pass | Pass | Pass | Hold | Hold at 12 | Hold |
| [T025](Test1.lean#L130) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T026](Test1.lean#L135) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T027](Test1.lean#L140) | Pass | Pass | Pass | Pass | All pass | Pass |
| [T028](Test1.lean#L145) | Pass | Pass | Pass | Hold | Hold at 10 | Hold |
| [T029](Test1.lean#L150) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T030](Test1.lean#L155) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T031](Test1.lean#L160) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T032](Test1.lean#L165) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T033](Test1.lean#L170) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T034](Test1.lean#L175) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T035](Test1.lean#L180) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T036](Test1.lean#L185) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T037](Test1.lean#L190) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T038](Test1.lean#L195) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T039](Test1.lean#L200) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T040](Test1.lean#L205) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T041](Test1.lean#L210) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T042](Test1.lean#L215) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T043](Test1.lean#L220) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T044](Test1.lean#L225) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T045](Test1.lean#L230) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T046](Test1.lean#L235) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T047](Test1.lean#L240) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T048](Test1.lean#L245) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T049](Test1.lean#L250) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T050](Test1.lean#L255) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T051](Test1.lean#L260) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T052](Test1.lean#L265) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T053](Test1.lean#L270) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T054](Test1.lean#L275) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T055](Test1.lean#L280) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T056](Test1.lean#L285) | Pass | Pass | Pass | Hold | Hold at 12 | Hold |
| [T057](Test1.lean#L290) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T058](Test1.lean#L295) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T059](Test1.lean#L300) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T060](Test1.lean#L305) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T061](Test1.lean#L310) | Pass | Pass | Pass | Pass | All pass | Pass |
| [T062](Test1.lean#L315) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T063](Test1.lean#L320) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T064](Test1.lean#L325) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T065](Test2.lean#L10) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T066](Test2.lean#L15) | Pass | Pass | Pass | Hold | Hold at 9 | Hold |
| [T067](Test2.lean#L20) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T068](Test2.lean#L25) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T069](Test2.lean#L30) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T070](Test2.lean#L35) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T071](Test2.lean#L40) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T072](Test2.lean#L45) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T073](Test2.lean#L50) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T074](Test2.lean#L55) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T075](Test2.lean#L60) | Pass | Pass | Pass | Pass | All pass | Pass |
| [T076](Test2.lean#L65) | Pass | Pass | Pass | Hold | Hold at 10 | Hold |
| [T077](Test2.lean#L70) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T078](Test2.lean#L75) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T079](Test2.lean#L80) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T080](Test2.lean#L85) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T081](Test2.lean#L90) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T082](Test2.lean#L95) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T083](Test2.lean#L100) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T084](Test2.lean#L105) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T085](Test2.lean#L110) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T086](Test2.lean#L115) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T087](Test2.lean#L120) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T088](Test2.lean#L125) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T089](Test2.lean#L130) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T090](Test2.lean#L135) | Pass | Pass | Pass | Hold | Hold at 9 | Hold |
| [T091](Test2.lean#L140) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T092](Test2.lean#L145) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T093](Test2.lean#L150) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T094](Test2.lean#L155) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T095](Test2.lean#L160) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T096](Test2.lean#L165) | Pass | Pass | Pass | Pass | Hold at 12 | Hold |
| [T097](Test2.lean#L170) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T098](Test2.lean#L175) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T099](Test2.lean#L180) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T100](Test2.lean#L185) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T101](Test2.lean#L190) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T102](Test2.lean#L195) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T103](Test2.lean#L200) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T104](Test2.lean#L205) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T105](Test2.lean#L210) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T106](Test2.lean#L215) | Pass | Pass | Pass | Hold | Hold at 9 | Hold |
| [T107](Test2.lean#L220) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T108](Test2.lean#L225) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T109](Test2.lean#L230) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T110](Test2.lean#L235) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T111](Test2.lean#L240) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T112](Test2.lean#L245) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T113](Test2.lean#L250) | Pass | Pass | Pass | Pass | All pass | Pass |
| [T114](Test2.lean#L255) | Pass | Pass | Pass | Hold | Hold at 9 | Hold |
| [T115](Test2.lean#L260) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T116](Test2.lean#L265) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T117](Test2.lean#L270) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T118](Test2.lean#L275) | Hold | Hold | Hold | Hold | Hold at 11 | Hold |
| [T119](Test2.lean#L280) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T120](Test2.lean#L285) | Hold | Hold | Hold | Hold | Hold at 12 | Hold |
| [T121](Test2.lean#L290) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T122](Test2.lean#L295) | Hold | Hold | Hold | Hold | Hold at 9 | Hold |
| [T123](Test2.lean#L300) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T124](Test2.lean#L305) | Hold | Hold | Hold | Hold | Hold at 10 | Hold |
| [T125](Test2.lean#L310) | Hold | Hold | Hold | Hold | All pass | Hold |
| [T126](Test2.lean#L315) | Pass | Pass | Pass | Hold | Hold at 11 | Hold |
| [T127](Test2.lean#L320) | Pass | Pass | Pass | Hold | All pass | Pass |
| [T128](Test2.lean#L325) | Pass | Pass | Pass | Hold | Hold at 12 | Hold |
