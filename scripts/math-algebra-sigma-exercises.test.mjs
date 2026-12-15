import assert from 'node:assert/strict'
import test from 'node:test'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'

const exercise = (exerciseId, index = 0) => generateLessonExercise('math-algebra-sigma', exerciseId, index)
const question = (exerciseId, index = 0) => {
  const instance = exercise(exerciseId, index)
  return { display: getExerciseQuestionDisplay(instance), grading: getExerciseGradingData(instance) }
}

test('sigma course registers four sections and six inline exercises at the intended placements', () => {
  const lesson = lessonRegistry.lessons.find((item) => item.lessonId === 'math-algebra-sigma')
  assert.deepEqual(lesson.declaredSectionIds, ['sigma', 'expressions', 'square-order', 'descriptive-statistics-bridge'])
  assert.deepEqual(lesson.sections.map(({ blocks }) => blocks.filter(({ kind }) => kind === 'exerciseSlot').map(({ exerciseId }) => exerciseId)), [
    ['summation-range'], ['expression-reading', 'solve-for-measurement'], ['square-order', 'first-error'], ['mean-deviation-sum'],
  ])
  assert.equal(lesson.revision, 3)
  assert.equal(lessonRegistry.curriculumRevision, 11)
  assert.equal(lesson.figures.length, 3)
})

test('all summation range candidates expand and sum the inclusive indexed terms', () => {
  const candidates = [
    { values: [4, -1, 2, 3], start: 2, end: 4, answer: 4 },
    { values: [2, -3, 1, 2], start: 2, end: 4, answer: 0 },
    { values: [6, -4, 1, -2], start: 2, end: 4, answer: -5 },
    { values: [-2, 3, 1, 4], start: 1, end: 3, answer: 2 },
  ]
  for (const [index, candidate] of candidates.entries()) {
    const { display, grading } = question('summation-range', index)
    const actual = candidate.values.slice(candidate.start - 1, candidate.end).reduce((sum, value) => sum + value, 0)
    assert.equal(actual, candidate.answer)
    assert.equal(grading.evaluation.answers[0].expected, String(candidate.answer))
    assert.equal(display.response.fields[0].integer, true)
    assert.equal(grading.evaluation.answers[0].integer, true)
    assert.deepEqual(display.table.rows.map(({ values }) => values[0]), candidate.values)
    assert.equal(display.prompt.includes(`Σ_{i=${candidate.start}}^{${candidate.end}}`), true)
    assert.equal(display.prompt.includes(`= ${candidate.answer}`), false)
    assert.deepEqual(question('summation-range', index), question('summation-range', index))
  }
  assert.throws(() => exercise('summation-range', 4), RangeError)
})

test('all square order candidates match an independent calculation and their explanations', () => {
  const candidates = [
    { values: [4, 6, 9], reference: 5, answers: [18, 16] },
    { values: [4, 5, 7], reference: 3, answers: [21, 49] },
    { values: [5, 14, 14], reference: 8, answers: [81, 81] },
    { values: [4, 9, 11], reference: 8, answers: [26, 0] },
  ]
  for (const [index, candidate] of candidates.entries()) {
    const { display, grading } = question('square-order', index)
    const differences = candidate.values.map((value) => value - candidate.reference)
    const expected = [differences.reduce((sum, value) => sum + value ** 2, 0), differences.reduce((sum, value) => sum + value, 0) ** 2]
    assert.deepEqual(expected, candidate.answers)
    assert.deepEqual(grading.evaluation.answers.map(({ expected: value }) => Number(value)), expected)
    assert.ok(display.response.fields.every((field) => field.integer === true))
    assert.ok(grading.evaluation.answers.every((answer) => answer.integer === true))
    assert.ok(grading.solution.steps[1].includes(`${expected[0]} mm²`))
    assert.ok(grading.solution.steps[2].includes(`${expected[1]} mm²`))
    assert.equal(display.prompt.includes(expected.join(' mm²')), false)
  }
  assert.throws(() => exercise('square-order', 4), RangeError)
})

test('all measurement-from-difference candidates keep their values, answers, and feedback in sync', () => {
  const candidates = [
    { reference: 10, difference: -3, choices: [-3, 13, -13, 7], answerIndex: 3 },
    { reference: 8, difference: 4, choices: [12, 4, -4, 8], answerIndex: 0 },
    { reference: 9, difference: 0, choices: [0, -9, 9, 18], answerIndex: 2 },
    { reference: 12, difference: -4, choices: [12, 8, -4, 16], answerIndex: 1 },
  ]
  const expressionSection = lessonRegistry.lessons.find((item) => item.lessonId === 'math-algebra-sigma')
    .sections.find((item) => item.sectionId === 'expressions')
  const lessonExample = expressionSection.blocks.find(({ kind, parts }) => kind === 'paragraph'
    && parts.some(({ text }) => text?.startsWith('たとえば基準値')))
  assert.match(lessonExample.parts[0].text, /基準値 20 g からの差が −6 g なら、測定値は 14 g/u)
  for (const candidate of candidates) {
    assert.notDeepEqual([candidate.reference, candidate.difference, candidate.reference + candidate.difference], [20, -6, 14])
  }
  const definition = lessonRegistry.exerciseCatalog.definitions.find((item) => item.lessonId === 'math-algebra-sigma'
    && item.exerciseId === 'solve-for-measurement')
  assert.equal(definition.generation.maximum, 3)

  for (const [index, candidate] of candidates.entries()) {
    const { display, grading } = question('solve-for-measurement', index)
    const signed = (value) => value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0'
    const answer = candidate.reference + candidate.difference
    const correctChoiceId = display.response.choices[candidate.answerIndex].id
    const wrongChoiceIds = display.response.choices.filter((_, choiceIndex) => choiceIndex !== candidate.answerIndex)
      .map(({ id }) => id).sort()

    assert.ok(display.prompt.includes(`c=${candidate.reference} g`))
    assert.ok(display.prompt.includes(`z_i−c=${signed(candidate.difference)} g`))
    assert.deepEqual(display.response.choices.map(({ text }) => text), candidate.choices.map((value) => `z_i = ${signed(value)} g`))
    assert.equal(new Set(display.response.choices.map(({ text }) => text)).size, 4)
    assert.equal(candidate.choices[candidate.answerIndex], answer)
    assert.equal(grading.evaluation.correctChoiceId, correctChoiceId)
    assert.ok(grading.solution.steps[1].includes(`${answer} g`))
    assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), wrongChoiceIds)
    assert.ok(grading.solution.choiceFeedback.every(({ reviewSectionRefs }) => reviewSectionRefs?.includes('math-algebra-sigma#expressions')))
    if (index === 0) {
      const negativeThirteenId = display.response.choices.find(({ text }) => text === 'z_i = −13 g').id
      const negativeThirteenFeedback = grading.solution.choiceFeedback.find(({ choiceId }) => choiceId === negativeThirteenId)
      assert.match(negativeThirteenFeedback.misconception, /差 −3 g から基準値 10 g を引いた/u)
    }
    assert.deepEqual(question('solve-for-measurement', index), question('solve-for-measurement', index))
  }
  assert.throws(() => exercise('solve-for-measurement', 4), RangeError)
})

test('the integer answer contract rejects fractions without affecting decimal grading', () => {
  const { display, grading } = question('summation-range')
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { 'answer-1': '4.0' }), {
    status: 'graded', isCorrect: true,
  })
  assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { 'answer-1': '3.6' }), {
    status: 'invalid', reason: 'invalid-answer-format',
  })
  const { display: decimalDisplay, grading: decimalGrading } = question('square-order')
  assert.deepEqual(gradeNumericExerciseAnswers(decimalDisplay.response.fields, decimalGrading.evaluation.answers, {
    'answer-1': '18.4', 'answer-2': '16.2',
  }), { status: 'invalid', reason: 'invalid-answer-format' })
  const negative = question('summation-range', 2)
  assert.equal(negative.display.response.fields[0].integer, true)
  for (const answer of ['-5', '−5']) {
    assert.deepEqual(gradeNumericExerciseAnswers(negative.display.response.fields, negative.grading.evaluation.answers, { 'answer-1': answer }), {
      status: 'graded', isCorrect: true,
    })
  }
})

test('choice exercises have unique options, one answer, and a review link for every distractor', () => {
  for (const id of ['expression-reading', 'solve-for-measurement', 'first-error', 'mean-deviation-sum']) {
    const { display, grading } = question(id)
    assert.equal(new Set(display.response.choices.map(({ text }) => text)).size, display.response.choices.length)
    const correctId = grading.evaluation.correctChoiceId
    assert.ok(display.response.choices.some(({ id: choiceId }) => choiceId === correctId))
    const wrongIds = display.response.choices.map(({ id: choiceId }) => choiceId).filter((choiceId) => choiceId !== correctId)
    const feedback = grading.solution.choiceFeedback
    assert.deepEqual(feedback.map(({ choiceId }) => choiceId).sort(), wrongIds.sort())
    assert.ok(feedback.every(({ reviewSectionRefs }) => reviewSectionRefs?.length > 0))
    assert.ok(feedback.every(({ reviewSectionRefs }) => reviewSectionRefs.every((ref) => ref.includes('#'))))
  }
})
