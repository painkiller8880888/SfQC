# Issue #144: probability-foundations implementation record

## Decision record

This implementation follows the adopted mock in [PR #154](https://github.com/painkiller8880888/SfQC/pull/154), the approved implementation plan in [Issue #144 comment 7723861407](https://github.com/painkiller8880888/SfQC/issues/144#issuecomment-7723861407), and its follow-up notes in [comment 7724228125](https://github.com/painkiller8880888/SfQC/issues/144#issuecomment-7724228125). PR #154 was merged into `main` before this work began. The mock is a learning-design decision; it does not replace the Issue #144 implementation acceptance conditions.

## How the production lesson differs from the mock

| Mock in PR #154 | Production implementation in this change |
|---|---|
| A standalone HTML mock that does not affect lesson routes or saved learning data | One `included` registry lesson with the existing prerequisite `math-ratios-percentages`, four fixed section anchors, and the shared lesson, review, practice, history, and storage paths |
| The 20-product L1/L2 story and its table written inside the mock | A single frozen product dataset shared by the lesson table, event grid, conditional-probability grid, simulation, and exercise generators |
| Three mock figures: sampling simulation, event grid, and changing conditional denominator | Three code-rendered React figures registered in the normal figure renderer; simulation uses seed `20261215`, supports 10/100/1000 trials, plots a 0–1 vertical scale, and resets to the same sequence |
| Eight representative embedded questions | Eight fixed catalog questions (two per section) use the common numeric/choice grading and review UI. Section calculations use rounding precision 2, 2, 2, and 3 digits for the requested results `0.24`, `0.30`, `0.25`, and `0.855`. |
| Two proposed independent-practice categories | `probability-judgment` has three indexed cases; `probability-calculation` has seeded union and independent-stage generators. Numeric response evaluation uses the shared rounding contract. |
| Example-based mock reasoning | The union generator enumerates 232 valid candidates (8 of 240 excluded because the answer is `0.5`); the stage generator enumerates all 25 ordered rate pairs. Seeds 1–65535 map deterministically across every candidate. |
| Source links shown in a mock references panel | Four section-specific OpenStax references are recorded on the lesson with the content checked and date. No JSA source item is assigned to this mathematical bridge lesson. |

The registry preserves the declared prerequisite and does not add `math-counting`. `curriculumRevision` advances from 11 to 12 and the four section anchors are added to the prerequisite-map contract. New lesson and exercise revisions start at 1.

## Decisions from the follow-up notes

- **Numeric wrong-answer guidance:** use the existing common review links to the relevant section. No new global hint contract or extra reveal of answers or full steps after a wrong numeric response was added. Choice questions keep their option-specific misconception feedback and section links.
- **Independence assumptions:** lesson text states that repeated coin tosses require an independent-trial assumption. The replacement-sampling example specifies uniform re-selection, replacement, remixing, and independent random selections; it also says replacement alone does not prove independence for an arbitrary sampling process.
- **Shared independent-practice behavior:** this change adds generator definitions and content only. The common practice state, random initial decision case, failed-regeneration preservation, history handling, and save-once behavior remain under the existing practice contract and regression suite.

## Source check

The cited OpenStax `Introductory Statistics 2e` pages were opened and checked on 2026-12-15:

- [§3.1 Terminology](https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology): sample space, events, equally likely outcomes, and empirical probability.
- [§3.2 Independent and Mutually Exclusive Events](https://openstax.org/books/introductory-statistics-2e/pages/3-2-independent-and-mutually-exclusive-events): independence versus mutual exclusivity and the multiplication rule.
- [§3.3 Two Basic Rules of Probability](https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability): complement, addition, overlap, and product rules.
- [§3.4 Contingency Tables](https://openstax.org/books/introductory-statistics-2e/pages/3-4-contingency-tables): conditional probability and the condition-specific denominator.

The dataset, examples, questions, feedback, and figures are original. The sources establish terminology and mathematical rule checks; they do not supply the lesson's example data.

## Remaining acceptance check

After the implementation and automated checks, inspect the production preview in Google Chrome at 1280px and 320px in Light and Dark themes. Check the lesson navigation, inline grading, wrong-answer feedback and section review return, both independent-practice categories, keyboard operation and visible focus, and mouse/touch operation of all three figures. Record the tested commit SHA with that manual check before accepting Issue #144.
