import assert from 'node:assert/strict'
import test from 'node:test'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import {
  ratiosPercentagesExerciseDefinitions as definitions,
  ratiosPercentagesExerciseInternals as internals,
} from '../src/math-ratios-percentages-exercises.mjs'

const LESSON = 'math-ratios-percentages'
const sections = Object.keys(definitions)

test('every index of every section generates a valid, reproducible exercise', () => {
  for (const sectionId of sections) {
    for (let index = 0; index < definitions[sectionId].count; index += 1) {
      const a = generateLessonExercise(LESSON, sectionId, index)
      const b = generateLessonExercise(LESSON, sectionId, index)
      assert.deepEqual(getExerciseQuestionDisplay(a), getExerciseQuestionDisplay(b))
      const display = getExerciseQuestionDisplay(a)
      assert.ok(display.reviewSectionRefs.every((ref) => ref.startsWith(`${LESSON}#`)))
      assert.equal('evaluation' in display, false)
    }
  }
})

test('numeric answers grade by rounding to the stated digits; the last digit matters', () => {
  for (const sectionId of sections) {
    const { choiceCount, count } = definitions[sectionId]
    for (let index = choiceCount; index < count; index += 1) {
      const grading = getExerciseGradingData(generateLessonExercise(LESSON, sectionId, index))
      const [{ fieldId, expected, roundingDigits }] = grading.evaluation.answers
      const fields = [{ id: fieldId }]
      assert.equal(gradeNumericExerciseAnswers(fields, grading.evaluation.answers, { [fieldId]: expected }).isCorrect, true)
      const scaled = BigInt(expected.replace('.', ''))
      const wrong = String(scaled + 1n).padStart(roundingDigits + 1, '0')
      const wrongText = roundingDigits === 0 ? wrong : `${wrong.slice(0, -roundingDigits)}.${wrong.slice(-roundingDigits)}`
      assert.equal(gradeNumericExerciseAnswers(fields, grading.evaluation.answers, { [fieldId]: wrongText }).isCorrect, false)
    }
  }
})

test('generated numeric questions avoid the data shown in the lesson body', () => {
  for (const sectionId of ['reverse', 'rounding-zero']) {
    const { choiceCount, count } = definitions[sectionId]
    for (let index = choiceCount; index < count; index += 1) {
      const { prompt } = getExerciseQuestionDisplay(generateLessonExercise(LESSON, sectionId, index))
      if (sectionId === 'reverse' && /検査数は何個/u.test(prompt)) {
        assert.ok(!internals.BODY_WHOLES.some((n) => prompt.includes(`検査数は${n} `)))
      }
    }
  }
})

test('choice exercises: one feedback per wrong option, no uniquely longest correct option', () => {
  const positions = []
  for (const sectionId of sections) {
    for (let index = 0; index < definitions[sectionId].choiceCount; index += 1) {
      const instance = generateLessonExercise(LESSON, sectionId, index)
      const { response } = getExerciseQuestionDisplay(instance)
      const grading = getExerciseGradingData(instance)
      const ids = response.choices.map((c) => c.id)
      const correct = grading.evaluation.correctChoiceId
      assert.ok(ids.includes(correct))
      assert.deepEqual(grading.solution.choiceFeedback.map((f) => f.choiceId).sort(), ids.filter((id) => id !== correct).sort())
      assert.ok(grading.solution.choiceFeedback.every((f) => f.reviewSectionRefs?.length >= 1))
      const lengths = new Map(response.choices.map((c) => [c.id, c.text.length]))
      assert.ok(![...lengths].filter(([id]) => id !== correct).every(([, l]) => lengths.get(correct) > l + 2), `${sectionId}#${index}`)
      positions.push(ids.indexOf(correct))
    }
  }
  assert.ok(new Set(positions).size >= 3)
})

test('rounding helper rounds half up', () => {
  assert.equal(internals.roundScaled(100, 16, 1), 63)
  assert.equal(internals.exactDecimal(7, 300, 6), '0.023333…')
})
