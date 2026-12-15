# Issue #144: probability-foundations implementation record

## Decision record

This implementation follows the adopted mock in [PR #154](https://github.com/painkiller8880888/SfQC/pull/154), the approved implementation plan in [Issue #144 comment 7723861407](https://github.com/painkiller8880888/SfQC/issues/144#issuecomment-7723861407), and its follow-up notes in [comment 7724228125](https://github.com/painkiller8880888/SfQC/issues/144#issuecomment-7724228125). PR #154 was merged into `main` before this work began. The mock is a learning-design decision; it does not replace the Issue #144 implementation acceptance conditions.

## How the production lesson differs from the mock

| Mock in PR #154 | Production implementation in this change |
|---|---|
| A standalone HTML mock that does not affect lesson routes or saved learning data | One `included` registry lesson with the existing prerequisite `math-ratios-percentages`, four fixed section anchors, and the shared lesson, review, practice, history, and storage paths |
| The 20-product L1/L2 story and its table written inside the mock | A single frozen product dataset shared by the lesson table, event grid, conditional-probability grid, and simulation; the independent-practice cases use separate data to check transfer |
| Three mock figures: sampling simulation, event grid, and changing conditional denominator | Three code-rendered React figures registered in the normal figure renderer; simulation uses seed `20261215`, supports 10/100/1000 trials, plots a 0–1 vertical scale, and resets to the same sequence |
| Eight representative embedded questions | Eight fixed catalog questions (two per section) use the common numeric/choice grading and review UI. Section calculations use rounding precision 2, 2, 2, and 3 digits for the requested results `0.24`, `0.30`, `0.25`, and `0.855`. |
| Two proposed independent-practice categories | `probability-judgment` has three indexed cases; `probability-calculation` has seeded union and independent-stage generators. Numeric response evaluation uses the shared rounding contract. |
| Example-based mock reasoning | The union generator enumerates 232 valid candidates (8 of 240 excluded because the answer is `0.5`); the stage generator enumerates all 25 ordered rate pairs. Seeds 1–65535 map deterministically across every candidate. |
| Source links shown in a mock references panel | Four section-specific OpenStax references are recorded on the lesson with the content checked and date. No JSA source item is assigned to this mathematical bridge lesson. |

The registry preserves the declared prerequisite and does not add `math-counting`. `curriculumRevision` advances from 11 to 12 and the four section anchors are added to the prerequisite-map contract. New lesson and exercise revisions start at 1.

## Decisions from the follow-up notes

- **Numeric wrong-answer guidance:** use the existing common review links to the relevant section. Following the approved follow-up note and authoring guideline §5.4, no numeric-specific hint was added: the response cannot reliably identify which misconception produced a wrong value, so guessing would risk giving misleading feedback or revealing the answer. Choice questions keep their option-specific misconception feedback and section links. The probability-foundations lesson owner can revisit this if future evidence supports numeric error categories.
- **Independence assumptions:** lesson text states that repeated coin tosses require an independent-trial assumption. The replacement-sampling example specifies uniform re-selection, replacement, remixing, and independent random selections; it also says replacement alone does not prove independence for an arbitrary sampling process.
- **Shared independent-practice behavior:** this change adds generator definitions and content only. The common practice state, random initial decision case, failed-regeneration preservation, history handling, and save-once behavior remain under the existing practice contract and regression suite.

## Source check

The cited OpenStax `Introductory Statistics 2e` pages were opened and checked on 2026-12-15:

- [§3.1 Terminology](https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology): sample space, events, equally likely outcomes, and empirical probability.
- [§3.2 Independent and Mutually Exclusive Events](https://openstax.org/books/introductory-statistics-2e/pages/3-2-independent-and-mutually-exclusive-events): independence versus mutual exclusivity and the multiplication rule.
- [§3.3 Two Basic Rules of Probability](https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability): complement, addition, overlap, and product rules.
- [§3.4 Contingency Tables](https://openstax.org/books/introductory-statistics-2e/pages/3-4-contingency-tables): conditional probability and the condition-specific denominator.

The dataset, examples, questions, feedback, and figures are original. The sources establish terminology and mathematical rule checks; they do not supply the lesson's example data.

## PR #155 review response and verification

The following changes address the six grouped review findings in [PR #155 comment 7726422864](https://github.com/painkiller8880888/SfQC/pull/155#issuecomment-7726422864):

| Finding | Response |
|---|---|
| R1: equal marginals do not make the 25 ordered spinner pairs equally likely | The lesson now states that both spins must be independent as well as uniform before all 25 ordered pairs are equally likely. |
| R2: missing general multiplication rule, assumptions, and examples | Added both orientations of the general multiplication rule with the required positive-condition probabilities, direct table and identity checks for the common lot, the Bayes formula with denominator conditions, the finite-lot versus production-process distinction, and a positive independent coin-and-die example including complements. Mutual exclusivity is defined as `A∩B=∅`, from which zero intersection probability follows. |
| R3: conditional figure lacked a usable visual model | The 4×3 grid now selects each of the 12 condition/event combinations, resets to the adopted `A` given `D` example, and labels products as outside the condition, in the condition only, or in both the condition and event. Labels, dotted/dashed/solid card borders, and distinct border widths carry the states without relying on color. |
| R4: simulation capped, replaced increments, and showed rounded equality | Each button adds 10, 100, or 1000 trials; the horizontal axis follows the cumulative count, the vertical axis remains 0–1, and rounded relative frequencies use `≈`. On the production build, 10+100+1000 reached 1110 trials and showed `209/1110 ≈ 0.188`; reset and the same sequence reproduced the exact readout. |
| R5: adopted question scenarios and calculations had drifted | Restored the approved fixed cases and answer values (`0.24`, `0.30`, `0.25`, `0.855`), including the `0.7` observed versus `0.5` model judgment, the `0.05` mutually exclusive sum, the `5/8 ≈ 0.63` condition-direction question, and the disjoint `0` versus `0.3×0.2` independence judgment. Independent practice includes the separate supplier X/Y judgment and the 10-item, 2-defective without-replacement case; distractor calculations were audited. |
| R6: duplicated table data and tests tied to generator internals | The lesson overview table uses the canonical `probabilityOverviewRows()` helper. Candidate coverage tests enumerate seeds `1..65535`, parse actual generated prompts, independently recalculate their displayed values, and derive reachability from those prompts instead of importing the private candidate array. This record now captures the review decisions, automated results, browser results, and remaining manual limits. |

The independent-practice seed checks reach all 232 union candidates (240 generated combinations minus the 8 excluded answers of `0.5`) and all 25 ordered stage-rate pairs. The common practice contract remains covered by the existing app, results, history, backup, and lesson-view tests; this lesson adds no separate storage format or save path.

## Verification results

- `node --test scripts/probability-foundations.test.mjs`: 8/8 passed.
- `npm run check`: 246/246 passed, including the existing route/history, practice results/app, backup, lesson-view, curriculum, and contract tests.
- `npm run build`: check passed; Vite production build completed; check-build passed 1/1. Vite emitted a large-chunk advisory for the 834.18 kB JavaScript bundle (228.82 kB gzip).
- `git diff --check`: passed.
- Chrome Browser Use inspected the production build from code commit `04a41899df88c2ee7770efb49d2ee68ddab1ebed`; no app source changed after this build. A temporary server bound only to `127.0.0.1` served `http://127.0.0.1:4175/SfQC/`, which returned HTTP 200. The UI was checked at 1280×900 and 320×900 in Light and Dark themes.
- At 320px, `document.documentElement.scrollWidth` and `document.body.scrollWidth` both equaled the 320px viewport. The conditional table stays in its own 190px horizontal scroll area for its 450px table, leaving the page itself without horizontal overflow.
- Browser interaction exercised all five event-grid states and verified `8/20`, `4/20`, `3/20`, `9/20`, and `16/20`; all 12 conditional-grid cells were selectable and showed the expected denominators/numerators. Reset restored `A` given `D` (`3/8 = 0.375`) and the 12/5/3 outside/condition-only/intersection counts.
- Keyboard Space selected a conditional-grid cell, Enter activated reset, and a visible focus ring was captured. Browser clicks exercised the figure controls. The 320px conditional-table states remain text-labelled and distinguishable by border pattern and width.
- Computed figure/text/border/chart contrast ratios were above 3:1 in both themes. At 320px Light, figure text 5.26:1, figure border/grid 3.64:1, model line 3.76:1, observed line/selected cell 4.53:1. At 320px Dark, figure text 4.86:1, figure border/grid 4.11:1, model line 4.05:1, observed line/selected cell 4.12:1.
- Browser grading checked the supplier X/Y conditional question with `3/20 = 0.15` and the independent-stage calculation with `0.4`; both returned “正解です” and showed their reasoning. The progress page reflected saved results (`5/7回 · 正答率 71%`, judgment `2/4`, calculation `3/3`). That localhost preview already contained earlier local practice history, so these are aggregate preview counts, not an isolated count of only these two submissions. No production-origin data was touched.

## Remaining manual limits

- Physical touch input was not tested: Browser Use exposed viewport and mouse/keyboard actions but no touch emulation, and no touch device was available. The page was checked at 320px and the controls worked by browser click and keyboard.
- Wrong-answer feedback and the section-review return were not submitted through the browser; the review did not add a numeric-specific hint, by the decision above. Correct inline grading was confirmed in two independent-practice categories. Screen-reader-specific additions and testing remain out of scope under the project decision; visible focus remains in scope and was checked.
- These verification results describe the implementation and the specific preview checks. They do not mark Issue #144 as accepted or closed.
