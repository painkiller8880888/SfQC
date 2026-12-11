import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import {
  combinationCount,
  enumerateCombinations,
  enumeratePermutations,
  enumerateRepeatedSelections,
  factorial,
  permutationCount,
} from '../src/math-counting.mjs'
import {
  getExerciseGradingData,
  getExerciseQuestionDisplay,
} from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'

const exercise = (exerciseId, input = 0) => generateLessonExercise('math-counting', exerciseId, input)
const question = (exerciseId, input = 0) => {
  const instance = exercise(exerciseId, input)
  return { display: getExerciseQuestionDisplay(instance), grading: getExerciseGradingData(instance) }
}
const key = (items) => items.join(',')

function independentFactorial(value) {
  let result = 1
  for (let factor = 2; factor <= value; factor += 1) result *= factor
  return result
}

function independentPermutationCount(n, r) {
  if (r > n) return 0
  let result = 1
  for (let factor = n - r + 1; factor <= n; factor += 1) result *= factor
  return result
}

function independentCombinationCount(n, r) {
  return independentPermutationCount(n, r) / independentFactorial(r)
}

test('math-counting is included with the adopted sections and two independent categories', () => {
  const lesson = lessonRegistry.lessons.find((item) => item.lessonId === 'math-counting')
  assert.equal(lesson.availability, 'included')
  assert.equal(lesson.revision, 1)
  assert.deepEqual(lesson.declaredSectionIds, ['product-rule', 'permutation', 'combination', 'choosing-method'])
  assert.deepEqual(lesson.commonPrerequisites, ['math-ratios-percentages'])
  assert.deepEqual(lesson.sourceItemIds, [])
  assert.deepEqual(lesson.sourceRefs, [])
  assert.deepEqual(lesson.figures.map(({ figureId }) => figureId), ['FIG-COUNTING-TREE', 'FIG-COUNTING-ENUMERATION'])
  assert.deepEqual(lessonRegistry.exerciseCatalog.categories.filter(({ lessonId }) => lessonId === 'math-counting')
    .map(({ categoryId, exerciseIds }) => [categoryId, exerciseIds]), [
      ['counting-judgment', ['counting-decision']],
      ['counting-calculation', ['counting-calculation']],
    ])
})

test('the registered inline exercises keep answers, explanations, feedback, and review routes aligned', () => {
  const lesson = lessonRegistry.lessons.find((item) => item.lessonId === 'math-counting')
  const permutationText = lesson.sections.find(({ sectionId }) => sectionId === 'permutation').blocks
    .flatMap(({ parts }) => parts ?? []).map(({ text }) => text ?? '').join('\n')
  assert.match(permutationText, /5P2 ＝ 5 × 4 ＝ 20通り/u)
  assert.doesNotMatch(permutationText, /機械\s*7台|7P3|210通り/u)

  const placements = [
    ['product-rule', 'product-rule', 81],
    ['permutation-calculation', 'permutation', 210],
    ['combination-calculation', 'combination', 84],
  ]
  for (const [exerciseId, sectionId, answer] of placements) {
    const { display, grading } = question(exerciseId)
    assert.equal(display.response.type, 'numeric')
    assert.equal(display.response.fields[0].integer, true)
    assert.equal(grading.evaluation.answers[0].integer, true)
    assert.equal(grading.evaluation.answers[0].expected, String(answer))
    assert.ok(display.reviewSectionRefs.includes(`math-counting#${sectionId}`))
    assert.ok(!display.prompt.includes(`＝ ${answer}通り`))
  }

  for (const [exerciseId, answerIndex] of [
    ['permutation-zero', 2],
    ['choosing-method-repetition', 1],
    ['choosing-method-too-many', 3],
  ]) {
    const { display, grading } = question(exerciseId)
    assert.equal(display.response.type, 'choice')
    assert.equal(new Set(display.response.choices.map(({ text }) => text)).size, 4)
    assert.equal(grading.evaluation.correctChoiceId, `choice-${answerIndex}`)
    assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(),
      display.response.choices.filter((_, index) => index !== answerIndex).map(({ id }) => id).sort())
    assert.ok(grading.solution.choiceFeedback.every(({ reviewSectionRefs }) => reviewSectionRefs?.length))
    assert.ok(!display.response.choices.some((choice) => 'correct' in choice || 'misconception' in choice))
  }

  const feedback = (exerciseId, choiceId) => question(exerciseId).grading.solution.choiceFeedback
    .find((item) => item.choiceId === choiceId).misconception
  assert.match(feedback('permutation-zero', 'choice-0'), /選ぶ段階がない場合/u)
  assert.doesNotMatch(feedback('permutation-zero', 'choice-0'), /1通り|一通り/u)
  assert.match(feedback('choosing-method-repetition', 'choice-3'), /使われない測定器がない/u)
  assert.match(feedback('choosing-method-repetition', 'choice-3'), /1人が複数台/u)
  assert.match(feedback('choosing-method-repetition', 'choice-3'), /同じ台を複数人/u)
  assert.doesNotMatch(feedback('choosing-method-repetition', 'choice-3'), /729|3⁶|216|6³/u)
  assert.match(feedback('choosing-method-too-many', 'choice-0'), /nCr ＝ nC\(n−r\)/u)
  assert.match(feedback('choosing-method-too-many', 'choice-0'), /n と r を入れ替える公式ではありません/u)
  assert.doesNotMatch(feedback('choosing-method-too-many', 'choice-0'), /0通り/u)
})

test('the independent calculation seed space covers exactly the reviewed 32 candidates', () => {
  const pairs = [
    [6, 2], [6, 4], [6, 5], [6, 6],
    [7, 2], [7, 4], [7, 5], [7, 6], [7, 7],
    [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [8, 8],
  ]
  assert.equal(pairs.length * 2, 32)
  const observed = []
  for (const [n, r] of pairs) {
    for (const mode of ['permutation', 'combination']) {
      const seed = observed.length
      const { display, grading } = question('counting-calculation', seed)
      const answer = mode === 'permutation'
        ? independentPermutationCount(n, r)
        : independentCombinationCount(n, r)
      observed.push([n, r, mode])
      assert.match(display.prompt, new RegExp(`異なる${n}個の`))
      assert.match(display.prompt, new RegExp(`${r}個を`))
      assert.match(display.prompt, mode === 'permutation' ? /治具/u : /試料/u)
      assert.equal(display.response.fields[0].integer, true)
      assert.equal(grading.evaluation.answers[0].expected, String(answer))
      assert.ok(answer <= 40320)
      assert.ok(grading.solution.steps.some((step) => step.includes(`${answer}通り`)))
      assert.deepEqual(question('counting-calculation', seed), question('counting-calculation', seed))
    }
  }
  assert.equal(new Set(observed.map(([n, r, mode]) => `${n}:${r}:${mode}`)).size, 32)
  assert.ok(observed.some(([n, r, mode]) => n === r && mode === 'permutation'))
  assert.ok(observed.some(([n, r, mode]) => n === r && mode === 'combination'))
  assert.throws(() => exercise('counting-calculation', -1), RangeError)
  assert.throws(() => exercise('counting-calculation', 1.5), RangeError)
  assert.throws(() => exercise('counting-calculation', 0x100000000), RangeError)
})

test('the maximum valid calculation seed generates the expected in-range candidate', () => {
  const { display, grading } = question('counting-calculation', 0xffffffff)
  const expected = independentCombinationCount(8, 8)
  assert.equal(expected, 1)
  assert.match(display.prompt, /異なる8個の試料から8個/u)
  assert.equal(grading.evaluation.answers[0].expected, String(expected))
  assert.ok(grading.solution.steps.some((step) => step.includes(`${expected}通り`)))
  assert.deepEqual(question('counting-calculation', 0xffffffff), question('counting-calculation', 0xffffffff))
})

test('the four judgment cases are deterministic and provide review links for every wrong answer', () => {
  const expectedAnswers = [
    independentPermutationCount(8, 3),
    independentCombinationCount(8, 3),
    8 ** 3,
    4 * 3,
  ]
  assert.deepEqual(expectedAnswers, [336, 56, 512, 12])
  const expectedCases = [
    { answerIndex: 3, optionValues: [3 ** 8, independentCombinationCount(8, 3), 8 ** 3, independentPermutationCount(8, 3)], finalStep: '8P3 ＝ 8 × 7 × 6 ＝ 336通りです。' },
    { answerIndex: 1, optionValues: [3 ** 8, independentCombinationCount(8, 3), 8 ** 3, independentPermutationCount(8, 3)], finalStep: '8C3 ＝ 8P3 ÷ 3! ＝ 336 ÷ 6 ＝ 56通りです。' },
    { answerIndex: 2, optionValues: [3 ** 8, independentCombinationCount(8, 3), 8 ** 3, independentPermutationCount(8, 3)], finalStep: '積の法則で8 × 8 × 8 ＝ 8³ ＝ 512通りです。' },
    { answerIndex: 1, optionValues: [independentCombinationCount(7, 2), 4 * 3, independentPermutationCount(7, 2), 7 ** 2], finalStep: '積の法則で4 × 3 ＝ 12通りです。' },
  ]

  for (const [index, expected] of expectedCases.entries()) {
    const first = question('counting-decision', index)
    const repeated = question('counting-decision', index)
    assert.deepEqual(first, repeated)
    assert.equal(first.display.response.choices.length, 4)
    assert.equal(first.grading.evaluation.correctChoiceId, `choice-${expected.answerIndex}`)
    for (const [choiceIndex, count] of expected.optionValues.entries()) {
      assert.match(first.display.response.choices[choiceIndex].text, new RegExp(`${count}通り`, 'u'))
    }
    assert.ok(first.grading.solution.steps.includes(expected.finalStep))
    const wrongIds = first.display.response.choices
      .filter(({ id }) => id !== first.grading.evaluation.correctChoiceId).map(({ id }) => id).sort()
    assert.deepEqual(first.grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), wrongIds)
    assert.ok(first.grading.solution.choiceFeedback.every(({ reviewSectionRefs }) =>
      reviewSectionRefs.every((reference) => reference.startsWith('math-counting#'))))
  }
  assert.throws(() => exercise('counting-decision', 4), RangeError)
})

test('factorials, permutations, and combinations handle boundaries and invalid values', () => {
  assert.equal(factorial(0), 1)
  assert.equal(factorial(5), 120)
  assert.equal(permutationCount(5, 0), 1)
  assert.equal(permutationCount(5, 5), 120)
  assert.equal(permutationCount(4, 6), 0)
  assert.equal(combinationCount(5, 0), 1)
  assert.equal(combinationCount(5, 5), 1)
  assert.equal(combinationCount(5, 2), 10)
  assert.equal(combinationCount(4, 6), 0)
  for (const invalid of [-1, 1.5, Number.NaN]) {
    assert.throws(() => factorial(invalid), RangeError)
    assert.throws(() => permutationCount(5, invalid), RangeError)
    assert.throws(() => combinationCount(5, invalid), RangeError)
  }
})

test('all 60 diagram states enumerate unique selections and complete permutation groups', () => {
  let stateCount = 0
  for (const n of [3, 4, 5]) {
    for (let r = 0; r <= n; r += 1) {
      stateCount += 4
      const permutations = enumeratePermutations(n, r)
      const combinations = enumerateCombinations(n, r)
      const repeated = enumerateRepeatedSelections(n, r)
      assert.equal(permutations.length, independentPermutationCount(n, r))
      assert.equal(combinations.length, independentCombinationCount(n, r))
      assert.equal(repeated.length, n ** r)
      assert.equal(new Set(permutations.map(key)).size, permutations.length)
      assert.equal(new Set(combinations.map(key)).size, combinations.length)
      assert.equal(new Set(repeated.map(key)).size, repeated.length)
      assert.equal(enumerateRepeatedSelections(n, r, 125).length, Math.min(n ** r, 125))

      const grouped = combinations.map((combination) => enumeratePermutations(r, r)
        .map((order) => order.map((index) => combination[index])))
      assert.ok(grouped.every((group) => group.length === independentFactorial(r)))
      const flattenedGroups = grouped.flat().map(key).sort()
      assert.deepEqual(flattenedGroups, permutations.map(key).sort())
    }
  }
  assert.equal(stateCount, 60)
  assert.equal(enumeratePermutations(3, 4).length, 0)
  assert.equal(enumerateCombinations(3, 4).length, 0)
  assert.equal(enumerateRepeatedSelections(0, 0).length, 1)
  assert.equal(enumerateRepeatedSelections(0, 1).length, 0)
  assert.throws(() => enumerateRepeatedSelections(3, 2, -1), RangeError)
})
