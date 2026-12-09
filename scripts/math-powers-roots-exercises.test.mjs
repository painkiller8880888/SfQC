import assert from 'node:assert/strict'
import test from 'node:test'
import {
  generateExerciseInstance,
  getExerciseGradingData,
  getExerciseQuestionDisplay,
} from '../src/lesson-contract.mjs'
import { lessonExerciseGenerators } from '../src/lesson-exercise-adapters.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import {
  generateMathPowersRootsExercise,
  mathPowersRootsExerciseDefinitions,
} from '../src/math-powers-roots-exercises.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'

const LESSON = 'math-powers-roots'
const reviewedChoiceCandidates = [
  { exerciseId: 'square-roots-check', index: 0, answer: '√3.61 = 1.9、x² = 3.61 の解は −1.9 と 1.9', review: '平方根記号と二乗方程式の解を区別する。' },
  { exerciseId: 'square-roots-check', index: 1, answer: '誤り。−0 と 0 は同じ値なので、y² = 0 の実数解は0だけ', review: '負の零の表記と異なる実数解の個数を区別する。' },
  { exerciseId: 'square-roots-check', index: 2, answer: '√(−4) は定義されず、z² = −4 にも実数解はない', review: '平方根の実数範囲と負の平方の符号を確かめる。' },
  { exerciseId: 'sign-parens-check', index: 0, answer: '(−5)² = 25、−5² = −25', review: '括弧が負号を二乗の範囲に含むか確かめる。' },
  { exerciseId: 'sign-parens-check', index: 1, answer: '−a = 4、(−a)² = 16', review: '負の代入値に対する符号反転と二乗を確かめる。' },
  { exerciseId: 'sign-parens-check', index: 2, answer: '0.49 mm² と 0.49 mm²', review: '正負の偏差の二乗と面積単位を確かめる。' },
  { exerciseId: 'sign-parens-check', index: 3, answer: '1.8 mm', review: '平方根の非負性と単位の復元を確かめる。' },
]
const expectedChoiceAnswers = reviewedChoiceCandidates.reduce((answers, { exerciseId, index, answer }) => {
  if (!answers[exerciseId]) answers[exerciseId] = []
  answers[exerciseId][index] = answer
  return answers
}, {})
const expectedNumericAnswers = {
  'squares-check': [['1.69'], ['4.41'], ['2.89'], ['5.76']],
  'units-review-check': [['5.29', '2.3'], ['5.29', '2.3'], ['1', '2'], ['1.41']],
}
const expectedPlacements = {
  'squares-check': 'powers-roots',
  'square-roots-check': 'square-roots',
  'sign-parens-check': 'sign-parens',
  'units-review-check': 'units',
}

function generate(exerciseId, index) {
  return generateExerciseInstance(lessonRegistry, LESSON, exerciseId, index, lessonExerciseGenerators)
}

test('all fifteen section candidates have the planned placement, ranges, and independent expected answers', () => {
  assert.equal(reviewedChoiceCandidates.length, 7)
  assert.deepEqual(Object.fromEntries(Object.entries(mathPowersRootsExerciseDefinitions)
    .map(([exerciseId, definition]) => [exerciseId, definition.count])), {
    'squares-check': 4,
    'square-roots-check': 3,
    'sign-parens-check': 4,
    'units-review-check': 4,
  })

  for (const [exerciseId, definition] of Object.entries(mathPowersRootsExerciseDefinitions)) {
    const registration = lessonRegistry.exerciseCatalog.definitions.find((item) =>
      item.lessonId === LESSON && item.exerciseId === exerciseId)
    assert.ok(registration, `${exerciseId} is registered`)
    assert.equal(registration.revision, ['square-roots-check', 'units-review-check'].includes(exerciseId) ? 2 : 1)
    assert.equal(registration.placement.kind, 'section')
    assert.equal(registration.placement.sectionId, expectedPlacements[exerciseId])
    assert.equal(registration.generation.minimum, 0)
    assert.equal(registration.generation.maximum, definition.count - 1)

    for (let index = 0; index < definition.count; index += 1) {
      const instance = generate(exerciseId, index)
      const display = getExerciseQuestionDisplay(instance)
      const grading = getExerciseGradingData(instance)
      const repeated = generate(exerciseId, index)
      assert.deepEqual(getExerciseQuestionDisplay(repeated), display)
      assert.deepEqual(getExerciseGradingData(repeated), grading)
      assert.equal(display.reviewSectionRefs.length > 0, true)
      assert.ok(!Object.hasOwn(display, 'evaluation'))
      assert.ok(!Object.hasOwn(display, 'solution'))

      if (expectedNumericAnswers[exerciseId]) {
        assert.equal(display.response.type, 'numeric')
        assert.equal(grading.evaluation.type, 'numeric')
        assert.deepEqual(grading.evaluation.answers.map(({ expected }) => expected), expectedNumericAnswers[exerciseId][index])
        assert.equal(display.response.fields.length, grading.evaluation.answers.length)
        assert.ok(display.response.fields.every(({ unit }) => unit.length > 0))
      } else {
        assert.equal(display.response.type, 'choice')
        assert.equal(grading.evaluation.type, 'choice')
        const candidateReview = reviewedChoiceCandidates.find((item) => item.exerciseId === exerciseId && item.index === index)
        assert.ok(candidateReview?.review, `${exerciseId}:${index} has an explicit content review`)
        const answer = display.response.choices.find(({ id }) => id === grading.evaluation.correctChoiceId)
        assert.equal(answer?.text, candidateReview.answer)
        const feedback = grading.solution.choiceFeedback
        const incorrectChoiceIds = display.response.choices
          .filter(({ id }) => id !== grading.evaluation.correctChoiceId)
          .map(({ id }) => id)
        assert.equal(feedback.length, display.response.choices.length - 1)
        assert.ok(feedback.every(({ reviewSectionRefs }) => reviewSectionRefs?.length > 0))
        assert.ok(feedback.every(({ choiceId }) => choiceId !== grading.evaluation.correctChoiceId))
        assert.deepEqual(feedback.map(({ choiceId }) => choiceId).sort(), incorrectChoiceIds.sort())
        assert.equal(new Set(feedback.map(({ choiceId }) => choiceId)).size, feedback.length)
        assert.ok(feedback.every(({ misconception }) => !/[0-9０-９]/u.test(misconception)),
          `${exerciseId}:${index} feedback gives a rule or check without numeric answers`)
      }
    }
  }

  const correctChoicePositions = Object.keys(expectedChoiceAnswers).flatMap((exerciseId) =>
    expectedChoiceAnswers[exerciseId].map((_, index) => Number(getExerciseGradingData(generate(exerciseId, index))
      .evaluation.correctChoiceId.slice('choice-'.length))))
  assert.ok(new Set(correctChoicePositions).size > 1)

  const zeroRootPrompt = getExerciseQuestionDisplay(generate('square-roots-check', 1)).prompt
  assert.match(zeroRootPrompt, /−0 と 0/u, 'the zero case tests whether signed zero values are distinct')

  assert.throws(() => generate('squares-check', -1), RangeError)
  assert.throws(() => generate('units-review-check', 4), RangeError)
  assert.throws(() => generateMathPowersRootsExercise('missing-check', 0), RangeError)
})

test('choice lengths and question focus stay consistent across generated candidates', () => {
  for (const exerciseId of Object.keys(expectedChoiceAnswers)) {
    for (let index = 0; index < mathPowersRootsExerciseDefinitions[exerciseId].count; index += 1) {
      const display = getExerciseQuestionDisplay(generate(exerciseId, index))
      const lengths = display.response.choices.map(({ text }) => text.length)
      assert.ok(Math.max(...lengths) - Math.min(...lengths) <= 18, `${exerciseId}:${index} choice lengths`)
      assert.match(display.prompt, /平方根|二乗|偏差|√|²/u)
      assert.ok(display.response.choices.every(({ text }) => /[√=²]|mm/u.test(text)))
    }
  }
})

test('two-field grading checks both directions, zero, blanks, units, and sign errors', () => {
  const instance = generate('units-review-check', 1)
  const display = getExerciseQuestionDisplay(instance)
  const expected = getExerciseGradingData(instance).evaluation.answers
  const [areaField, rootField] = display.response.fields

  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.29',
    [rootField.id]: '2.3',
  }), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.29',
    [rootField.id]: '2.2',
  }), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.28',
    [rootField.id]: '2.3',
  }), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.29',
    [rootField.id]: '-2.3',
  }), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.29 mm²',
    [rootField.id]: '2.3',
  }), { status: 'invalid', reason: 'invalid-answer-format' })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, expected, {
    [areaField.id]: '5.29',
    [rootField.id]: '',
  }), { status: 'invalid', reason: 'invalid-answer-format' })

  const zeroAndPositive = generate('units-review-check', 2)
  const zeroAndPositiveDisplay = getExerciseQuestionDisplay(zeroAndPositive)
  assert.match(zeroAndPositiveDisplay.prompt, /0 mm² と 9 mm²/u)
  assert.equal(getExerciseGradingData(zeroAndPositive).solution.explanation,
    '二乗結果が0なら元の偏差は0だけです。二乗結果が正なら、絶対値が等しく符号が反対の2つの偏差が候補になります。')
  const zeroAndPositiveFields = zeroAndPositiveDisplay.response.fields
  const zeroAndPositiveExpected = getExerciseGradingData(zeroAndPositive).evaluation.answers
  assert.ok(zeroAndPositiveFields.every(({ integer }) => integer === true))
  const gradeCandidateCounts = (zeroCount, positiveCount) => gradeNumericExerciseAnswers(zeroAndPositiveFields, zeroAndPositiveExpected, {
    [zeroAndPositiveFields[0].id]: zeroCount,
    [zeroAndPositiveFields[1].id]: positiveCount,
  })
  assert.deepEqual(gradeCandidateCounts('1', '2'), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeCandidateCounts('2', '1'), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeCandidateCounts('1', ''), { status: 'invalid', reason: 'invalid-answer-format' })
  assert.deepEqual(gradeCandidateCounts('1.5', '2'), { status: 'invalid', reason: 'invalid-answer-format' })
})

test('square-root approximation follows the shared two-digit grading boundary', () => {
  const instance = generate('units-review-check', 3)
  const fields = getExerciseQuestionDisplay(instance).response.fields
  const expected = getExerciseGradingData(instance).evaluation.answers
  const grade = (answer) => gradeNumericExerciseAnswers(fields, expected, { [fields[0].id]: answer })

  assert.deepEqual(grade('1.4049'), { status: 'graded', isCorrect: false })
  assert.deepEqual(grade('1.405'), { status: 'graded', isCorrect: true })
  assert.deepEqual(grade('1.4149'), { status: 'graded', isCorrect: true })
  assert.deepEqual(grade('1.415'), { status: 'graded', isCorrect: false })
})

test('mutating one returned question does not alter its next generated response', () => {
  const instance = generate('square-roots-check', 0)
  const display = getExerciseQuestionDisplay(instance)
  const grading = getExerciseGradingData(instance)
  display.response.choices[0].text = '変更後の表示'
  grading.solution.explanation = '変更後の解説'

  const next = generate('square-roots-check', 0)
  assert.notEqual(getExerciseQuestionDisplay(next).response.choices[0].text, '変更後の表示')
  assert.notEqual(getExerciseGradingData(next).solution.explanation, '変更後の解説')
})
