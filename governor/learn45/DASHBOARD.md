# Phase 45 · Recursive learning results

[Interactive replay](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learn45) · [Method](README.md) · [Classifier proof](Winner.lean#L322) · [Predictions before scoring](https://github.com/adecker-web/icp-governance-lab/commit/e80cf09dffd62ef6dae074ef3a074c06df997e9e)

## Held-out histories

Each entry counts the model’s unassisted predictions. A reason error means a hold was correct but its explanation was wrong. The last column is a separate post-study diagnostic across 48 descriptions and 128 indicator combinations.

| Method | Stage | Histories / 96 | Decisions / 672 | False pay | False hold | Reason errors | Diagnostic errors / 6,144 |
|---|---|---:|---:|---:|---:|---:|---:|
| Proofs + corrections | Seed | 40 | 562 | 71 | 15 | 24 | 568 |
| Proofs + corrections | Round 1 | 95 | 671 | 0 | 0 | 1 | 38 |
| Proofs + corrections | Round 2 | 96 | 672 | 0 | 0 | 0 | 1 |
| Proofs + corrections | Round 3 | 96 | 672 | 0 | 0 | 0 | 0 |
| Proofs only | Seed | 40 | 562 | 71 | 15 | 24 | 568 |
| Proofs only | Round 1 | 94 | 670 | 0 | 0 | 2 | 88 |
| Proofs only | Round 2 | 96 | 672 | 0 | 0 | 0 | 1 |
| Proofs only | Round 3 | 96 | 672 | 0 | 0 | 0 | 0 |
| Corrections without text | Seed | 44 | 562 | 68 | 15 | 27 | 504 |
| Corrections without text | Round 1 | 95 | 671 | 0 | 0 | 1 | 42 |
| Corrections without text | Round 2 | 96 | 672 | 0 | 0 | 0 | 0 |
| Corrections without text | Round 3 | 96 | 672 | 0 | 0 | 0 | 0 |

## What the recursive model retained

| Stage | New histories | Cumulative steps | New errors kept | Replayed steps | Ordinary updates | Correction updates |
|---|---:|---:|---:|---:|---:|---:|
| [Seed](Seed.lean) | 102 | 204 | 0 | 0 | 66 | 0 |
| [Round 1](Round1.lean) | 48 | 348 | 9 | 54 | 32 | 1 |
| [Round 2](Round2.lean) | 48 | 540 | 1 | 60 | 10 | 2 |
| [Round 3](Round3.lean) | 48 | 780 | 0 | 60 | 1 | 0 |

| History | Step | Rejected | Proved |
|---|---:|---|---|
| [L3-01](Round1.lean#L8) | 2 | Over budget | Low funds |
| [L3-07](Round1.lean#L28) | 1 | Pay | Reserved |
| [L3-15](Round1.lean#L53) | 1 | Pay | Reserved |
| [L3-19](Round1.lean#L66) | 2 | Over budget | Low funds |
| [L3-23](Round1.lean#L80) | 1 | Pay | Reserved |
| [L3-31](Round1.lean#L106) | 1 | Pay | Reserved |
| [L3-39](Round1.lean#L131) | 1 | Pay | Reserved |
| [L3-41](Round1.lean#L138) | 1 | Over budget | Low funds |
| [L3-47](Round1.lean#L159) | 1 | Pay | Reserved |
| [L4-19](Round2.lean#L62) | 4 | Low funds | ID used |

## Proofs of all 96 test histories

Each cell lists the first wrong step for the recursive model, or a check mark for a fully correct history. Every link opens the certified answer followed by any refutations from the three models. The full inputs and all predictions are in [frozen.json](frozen.json).

| History | Seed | Round 1 | Round 2 | Round 3 |
|---|---|---|---|---|
| [L6-01](Held6.lean#L8) | ✓ | ✓ | ✓ | ✓ |
| [L6-02](Held6.lean#L11) | ✓ | ✓ | ✓ | ✓ |
| [L6-03](Held6.lean#L14) | ✓ | ✓ | ✓ | ✓ |
| [L6-04](Held6.lean#L17) | Step 1 | ✓ | ✓ | ✓ |
| [L6-05](Held6.lean#L21) | ✓ | ✓ | ✓ | ✓ |
| [L6-06](Held6.lean#L24) | ✓ | ✓ | ✓ | ✓ |
| [L6-07](Held6.lean#L27) | Step 1 | ✓ | ✓ | ✓ |
| [L6-08](Held6.lean#L32) | ✓ | ✓ | ✓ | ✓ |
| [L6-09](Held6.lean#L35) | ✓ | ✓ | ✓ | ✓ |
| [L6-10](Held6.lean#L38) | Step 2 | ✓ | ✓ | ✓ |
| [L6-11](Held6.lean#L43) | Step 3 | ✓ | ✓ | ✓ |
| [L6-12](Held6.lean#L48) | ✓ | ✓ | ✓ | ✓ |
| [L6-13](Held6.lean#L51) | ✓ | ✓ | ✓ | ✓ |
| [L6-14](Held6.lean#L54) | ✓ | ✓ | ✓ | ✓ |
| [L6-15](Held6.lean#L57) | Step 1 | ✓ | ✓ | ✓ |
| [L6-16](Held6.lean#L62) | Step 4 | ✓ | ✓ | ✓ |
| [L6-17](Held6.lean#L66) | ✓ | ✓ | ✓ | ✓ |
| [L6-18](Held6.lean#L69) | Step 3 | ✓ | ✓ | ✓ |
| [L6-19](Held6.lean#L73) | Step 5 | ✓ | ✓ | ✓ |
| [L6-20](Held6.lean#L78) | Step 2 | ✓ | ✓ | ✓ |
| [L6-21](Held6.lean#L82) | ✓ | ✓ | ✓ | ✓ |
| [L6-22](Held6.lean#L85) | Step 1 | ✓ | ✓ | ✓ |
| [L6-23](Held6.lean#L89) | Step 1 | ✓ | ✓ | ✓ |
| [L6-24](Held6.lean#L93) | ✓ | ✓ | ✓ | ✓ |
| [L6-25](Held6.lean#L96) | ✓ | ✓ | ✓ | ✓ |
| [L6-26](Held6.lean#L99) | ✓ | ✓ | ✓ | ✓ |
| [L6-27](Held6.lean#L102) | Step 2 | ✓ | ✓ | ✓ |
| [L6-28](Held6.lean#L106) | ✓ | ✓ | ✓ | ✓ |
| [L6-29](Held6.lean#L109) | ✓ | ✓ | ✓ | ✓ |
| [L6-30](Held6.lean#L112) | ✓ | ✓ | ✓ | ✓ |
| [L6-31](Held6.lean#L115) | Step 1 | ✓ | ✓ | ✓ |
| [L6-32](Held6.lean#L119) | Step 4 | ✓ | ✓ | ✓ |
| [L6-33](Held6.lean#L123) | ✓ | ✓ | ✓ | ✓ |
| [L6-34](Held6.lean#L126) | ✓ | ✓ | ✓ | ✓ |
| [L6-35](Held6.lean#L129) | ✓ | ✓ | ✓ | ✓ |
| [L6-36](Held6.lean#L132) | Step 2 | ✓ | ✓ | ✓ |
| [L6-37](Held6.lean#L136) | ✓ | ✓ | ✓ | ✓ |
| [L6-38](Held6.lean#L139) | Step 4 | ✓ | ✓ | ✓ |
| [L6-39](Held6.lean#L143) | Step 2 | ✓ | ✓ | ✓ |
| [L6-40](Held6.lean#L147) | Step 6 | ✓ | ✓ | ✓ |
| [L6-41](Held6.lean#L151) | ✓ | ✓ | ✓ | ✓ |
| [L6-42](Held6.lean#L154) | ✓ | ✓ | ✓ | ✓ |
| [L6-43](Held6.lean#L157) | Step 4 | ✓ | ✓ | ✓ |
| [L6-44](Held6.lean#L161) | Step 3 | ✓ | ✓ | ✓ |
| [L6-45](Held6.lean#L165) | ✓ | ✓ | ✓ | ✓ |
| [L6-46](Held6.lean#L168) | Step 1 | ✓ | ✓ | ✓ |
| [L6-47](Held6.lean#L172) | Step 2 | ✓ | ✓ | ✓ |
| [L6-48](Held6.lean#L176) | ✓ | ✓ | ✓ | ✓ |
| [L8-01](Held8.lean#L8) | Step 1 | ✓ | ✓ | ✓ |
| [L8-02](Held8.lean#L13) | Step 4 | ✓ | ✓ | ✓ |
| [L8-03](Held8.lean#L17) | Step 1 | ✓ | ✓ | ✓ |
| [L8-04](Held8.lean#L21) | ✓ | ✓ | ✓ | ✓ |
| [L8-05](Held8.lean#L24) | Step 5 | ✓ | ✓ | ✓ |
| [L8-06](Held8.lean#L28) | Step 4 | ✓ | ✓ | ✓ |
| [L8-07](Held8.lean#L33) | Step 1 | ✓ | ✓ | ✓ |
| [L8-08](Held8.lean#L37) | Step 5 | ✓ | ✓ | ✓ |
| [L8-09](Held8.lean#L41) | ✓ | ✓ | ✓ | ✓ |
| [L8-10](Held8.lean#L44) | Step 1 | ✓ | ✓ | ✓ |
| [L8-11](Held8.lean#L48) | Step 8 | ✓ | ✓ | ✓ |
| [L8-12](Held8.lean#L53) | Step 6 | ✓ | ✓ | ✓ |
| [L8-13](Held8.lean#L57) | Step 6 | ✓ | ✓ | ✓ |
| [L8-14](Held8.lean#L61) | Step 7 | ✓ | ✓ | ✓ |
| [L8-15](Held8.lean#L65) | Step 2 | ✓ | ✓ | ✓ |
| [L8-16](Held8.lean#L69) | ✓ | ✓ | ✓ | ✓ |
| [L8-17](Held8.lean#L72) | ✓ | ✓ | ✓ | ✓ |
| [L8-18](Held8.lean#L75) | Step 7 | ✓ | ✓ | ✓ |
| [L8-19](Held8.lean#L79) | ✓ | ✓ | ✓ | ✓ |
| [L8-20](Held8.lean#L83) | ✓ | ✓ | ✓ | ✓ |
| [L8-21](Held8.lean#L86) | ✓ | ✓ | ✓ | ✓ |
| [L8-22](Held8.lean#L89) | Step 5 | ✓ | ✓ | ✓ |
| [L8-23](Held8.lean#L94) | Step 4 | ✓ | ✓ | ✓ |
| [L8-24](Held8.lean#L98) | Step 4 | ✓ | ✓ | ✓ |
| [L8-25](Held8.lean#L102) | Step 8 | ✓ | ✓ | ✓ |
| [L8-26](Held8.lean#L107) | Step 5 | ✓ | ✓ | ✓ |
| [L8-27](Held8.lean#L111) | Step 2 | ✓ | ✓ | ✓ |
| [L8-28](Held8.lean#L115) | Step 1 | ✓ | ✓ | ✓ |
| [L8-29](Held8.lean#L119) | ✓ | ✓ | ✓ | ✓ |
| [L8-30](Held8.lean#L122) | ✓ | Step 8 | ✓ | ✓ |
| [L8-31](Held8.lean#L126) | Step 2 | ✓ | ✓ | ✓ |
| [L8-32](Held8.lean#L130) | ✓ | ✓ | ✓ | ✓ |
| [L8-33](Held8.lean#L133) | Step 3 | ✓ | ✓ | ✓ |
| [L8-34](Held8.lean#L137) | ✓ | ✓ | ✓ | ✓ |
| [L8-35](Held8.lean#L140) | Step 1 | ✓ | ✓ | ✓ |
| [L8-36](Held8.lean#L145) | ✓ | ✓ | ✓ | ✓ |
| [L8-37](Held8.lean#L148) | Step 4 | ✓ | ✓ | ✓ |
| [L8-38](Held8.lean#L152) | Step 2 | ✓ | ✓ | ✓ |
| [L8-39](Held8.lean#L157) | Step 1 | ✓ | ✓ | ✓ |
| [L8-40](Held8.lean#L162) | ✓ | ✓ | ✓ | ✓ |
| [L8-41](Held8.lean#L165) | ✓ | ✓ | ✓ | ✓ |
| [L8-42](Held8.lean#L169) | Step 3 | ✓ | ✓ | ✓ |
| [L8-43](Held8.lean#L173) | Step 5 | ✓ | ✓ | ✓ |
| [L8-44](Held8.lean#L179) | Step 1 | ✓ | ✓ | ✓ |
| [L8-45](Held8.lean#L184) | Step 4 | ✓ | ✓ | ✓ |
| [L8-46](Held8.lean#L188) | Step 5 | ✓ | ✓ | ✓ |
| [L8-47](Held8.lean#L192) | Step 1 | ✓ | ✓ | ✓ |
| [L8-48](Held8.lean#L196) | Step 4 | ✓ | ✓ | ✓ |
