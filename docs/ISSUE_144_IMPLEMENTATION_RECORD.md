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
| R5: adopted question scenarios and calculations had drifted | Restored the approved fixed cases and answer values (`0.24`, `0.30`, `0.25`, `0.855`), including the `0.7` observed versus `0.5` model judgment, the `0.05` mutually exclusive sum, the `5/8 ≈ 0.63` condition-direction question, and the disjoint `0` versus `0.3×0.2` independence judgment. Independent practice includes the separate supplier X/Y judgment, the mock's independent-part-wear judgment (`0.2×0.25=0.05`), and the 10-item, 2-defective without-replacement case; distractor calculations were audited. |
| R6: duplicated table data and tests tied to generator internals | The lesson overview table uses the canonical `probabilityOverviewRows()` helper. Candidate coverage tests enumerate seeds `1..65535`, parse actual generated prompts, independently recalculate their displayed values, and derive reachability from those prompts instead of importing the private candidate array. This record now captures the review decisions, automated results, browser results, and remaining manual limits. |

The independent-practice seed checks reach all 232 union candidates (240 generated combinations minus the 8 excluded answers of `0.5`) and all 25 ordered stage-rate pairs. The common practice contract remains covered by the existing app, results, history, backup, and lesson-view tests; this lesson adds no separate storage format or save path.

## Verification results

- The probability-foundations test module's 8 cases passed as part of `npm run check` (246/246 total).
- `npm run check`: 246/246 passed, including the existing route/history, practice results/app, backup, lesson-view, curriculum, and contract tests.
- `npm run build` after the N1 source update: check passed; Vite production build completed; check-build passed 1/1. The JavaScript bundle was 834.53 kB (228.89 kB gzip), with Vite's existing large-chunk advisory.
- `git diff --check`: passed.

### Earlier Chrome verification (application source commit `04a41899df88c2ee7770efb49d2ee68ddab1ebed`)

- Chrome Browser Use inspected the production build from that source commit. A temporary server bound only to `127.0.0.1` served `http://127.0.0.1:4175/SfQC/`, which returned HTTP 200. The UI was checked at 1280×900 and 320×900 in Light and Dark themes.
- At 320px, `document.documentElement.scrollWidth` and `document.body.scrollWidth` both equaled the 320px viewport. The conditional table stays in its own 190px horizontal scroll area for its 450px table, leaving the page itself without horizontal overflow.
- Browser interaction exercised all five event-grid states and verified `8/20`, `4/20`, `3/20`, `9/20`, and `16/20`; all 12 conditional-grid cells were selectable and showed the expected denominators/numerators. Reset restored `A` given `D` (`3/8 = 0.375`) and the 12/5/3 outside/condition-only/intersection counts.
- Keyboard Space selected a conditional-grid cell, Enter activated reset, and a visible focus ring was captured. Browser clicks exercised the figure controls. The 320px conditional-table states remain text-labelled and distinguishable by border pattern and width.
- Computed figure/text/border/chart contrast ratios were above 3:1 in both themes. At 320px Light, figure text 5.26:1, figure border/grid 3.64:1, model line 3.76:1, observed line/selected cell 4.53:1. At 320px Dark, figure text 4.86:1, figure border/grid 4.11:1, model line 4.05:1, observed line/selected cell 4.12:1.
- Browser grading checked the supplier X/Y conditional question with `3/20 = 0.15` and the independent-stage calculation with `0.4`; both returned “正解です” and showed their reasoning. The progress page reflected saved results (`5/7回 · 正答率 71%`, judgment `2/4`, calculation `3/3`). That localhost preview already contained earlier local practice history, so these are aggregate preview counts, not an isolated count of only these two submissions. No production-origin data was touched.

### Latest Chrome verification for N1/N2 (application source commit `81d1d056503183e3d15f6e363c1431dce1e95a5b`)

- The current production build was opened in Chrome from a temporary server bound only to `127.0.0.1` at `http://127.0.0.1:4177/SfQC/`. The check used a fresh local origin, separate from the production site.
- The production build used the same application-source contents as commit `81d1d056503183e3d15f6e363c1431dce1e95a5b`; subsequent changes were documentation only.
- The current `conditional-direction` question displayed its 40-product table: day shift 3/21/24, night shift 5/11/16, and totals 8/32/40. Choosing `5/16` showed the wrong-answer message, the condition-direction misconception, and a review link. Following that link exposed `演習に戻る`; returning retained the selected answer and its feedback. Choosing `5/8` then showed `正解です` and the explanation `5÷8=0.625`, rounded to `0.63`.
- The isolated progress page showed `記録なし（0回）` before independent practice. Regenerating both questions changed the initial supplier X/Y case to the adopted two-part wear case, and the new case showed `0.2×0.25=0.05`. Grading its correct choice showed the explanation and increased the lesson and judgment-category results to `1/1回 · 正答率 100%`. Clicking the same grading button again and reloading the progress page left both counts at `1/1回`.
- The earlier PR description's report that all eight fixed questions were checked came from application source `a7c7f77fa2d6523a33343528070936d4b4320044`; it is historical and is not counted as latest-code verification. This recheck covers the current `conditional-direction` question. The other seven fixed questions were not repeated in this run.

## Remaining manual limits

- Physical touch input was not tested: Browser Use exposed viewport and mouse/keyboard actions but no touch emulation, and no touch device was available. The earlier 320px browser check included click and keyboard interaction. The remaining physical-touch decision is assigned to the Issue #144 acceptance owner and PR author, `painkiller8880888`, who should decide at acceptance whether a separate device check is required.
- The latest run confirmed incorrect and correct `conditional-direction` grading, the section-review return, regenerated independent practice, and the save-once count. The other seven fixed questions were not repeated in this latest Chrome run; the earlier eight-question browser result remains tied to the older `a7c7f77fa2d6523a33343528070936d4b4320044` source. Screen-reader-specific additions and testing remain out of scope under the project decision.
- These verification results describe the implementation and the specific preview checks. They do not mark Issue #144 as accepted or closed.
