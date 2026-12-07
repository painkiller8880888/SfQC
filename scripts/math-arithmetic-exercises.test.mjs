import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { mathArithmeticExerciseDefinitions } from '../src/math-arithmetic-exercises.mjs'

const LESSON = 'math-arithmetic'
const sectionOracles = {
  operations: [
    { typeId: 'parentheses-first', answers: ['8 − 3', '12 − 4', '15 − 7', '18 − 9'] },
    { typeId: 'negative-power', answers: ['4, −4', '16, −16', '25, −25', '36, −36'] },
    { typeId: 'multiplication-division-left-to-right', answers: ['24 ÷ 3', '32 ÷ 4', '45 ÷ 5', '18 ÷ 3'] },
    { typeId: 'addition-subtraction-left-to-right', answers: ['18 − 7', '25 − 9', '16 − 6', '31 − 12'] },
    { typeId: 'subtract-negative', answers: ['8', '3', '8', '−2'] },
    { typeId: 'decimal-addition', answers: ['2.2', '3.0', '1.5', '4.2'] },
    { typeId: 'decimal-subtraction', answers: ['0.8', '−0.3', '0.0', '2.7'] },
    { typeId: 'decimal-multiplication', answers: ['0.36', '0.20', '0.50', '0.90'] },
    { typeId: 'decimal-division', answers: ['3', '4', '5', '1.5'] },
    { typeId: 'zero-division', answers: ['0 ÷ 2 = 0', '0 ÷ −3 = 0', '0 ÷ 4 = 0', '0 ÷ −5 = 0'] },
  ],
  'units-additive': [
    { typeId: 'same-unit-addition', answers: ['= 2.2 mm', '= 3.3 mm', '= 1.7 mm', '= 4.2 mm'] },
    { typeId: 'ordered-difference', answers: ['= −0.6 mm', '= 0.5 mm', '= 0.0 mm', '= −0.8 mm'] },
    { typeId: 'centimeter-to-millimeter-sum', answers: ['= 3.5 mm', '= 1.5 mm', '= 3.9 mm', '= 4.0 mm'] },
    { typeId: 'millimeter-to-centimeter-difference', answers: ['= −0.15 cm', '= 0.04 cm', '= 0.50 cm', '= 0.63 cm'] },
    { typeId: 'mixed-units-conversion-needed', answers: ['0.14 cm = 1.4 mm', '0.09 cm = 0.9 mm', '0.25 cm = 2.5 mm', '0.32 cm = 3.2 mm'] },
    { typeId: 'different-quantity-addition', answers: ['長さと時間は異なる種類の量', '長さと時間は異なる種類の量', '長さと時間は異なる種類の量', '長さと時間は異なる種類の量'] },
  ],
  'units-multiplicative': [
    { typeId: 'count-multiple', answers: ['1.8 mm', '1.2 mm', '2.4 mm', '2.8 mm'] },
    { typeId: 'mean-report', answers: ['3.7', '1.8', '2.8', '5.5'], numeric: true },
    { typeId: 'mean-formula', answers: ['(2.2 + 2.5 + 2.9) ÷ 3', '(4.1 + 4.4 + 4.6) ÷ 3', '(1.6 + 2.1 + 2.4) ÷ 3', '(6.2 + 6.4 + 6.9) ÷ 3'] },
    { typeId: 'speed-report', answers: ['2.3', '2.7', '0.4', '1.7'], numeric: true },
    { typeId: 'speed-equation-unit', answers: ['4 mm ÷ 2 s = 2 mm/s', '6 mm ÷ 5 s = 1.2 mm/s', '7 mm ÷ 2 s = 3.5 mm/s', '9 mm ÷ 4 s = 2.25 mm/s'] },
    { typeId: 'area-product-unit', answers: ['= 56 mm²', '= 18 mm²', '= 9 mm²', '= 7.2 mm²'] },
    { typeId: 'same-unit-ratio', answers: ['= 2（単位なし）', '= 3（単位なし）', '= 1.5（単位なし）', '= 3.5（単位なし）'] },
  ],
}

function choiceText(display, grading) {
  assert.equal(display.response.type, 'choice')
  const answer = display.response.choices.find(({ id }) => id === grading.evaluation.correctChoiceId)
  assert.ok(answer)
  return answer.text
}

test('all 92 section questions are deterministic, unique, bounded, and independently checked', () => {
  const signatures = new Set()
  const generated = []
  let totalCount = 0

  for (const [sectionId, typeCases] of Object.entries(sectionOracles)) {
    const definition = mathArithmeticExerciseDefinitions[sectionId]
    assert.ok(definition)
    assert.equal(definition.typeCount, typeCases.length)
    assert.equal(definition.count, typeCases.length * 4)
    const first = generateLessonExercise(LESSON, sectionId, 0)
    const last = generateLessonExercise(LESSON, sectionId, definition.count - 1)
    assert.equal(first.input, 0)
    assert.equal(last.input, definition.count - 1)
    assert.throws(() => generateLessonExercise(LESSON, sectionId, -1), RangeError)
    assert.throws(() => generateLessonExercise(LESSON, sectionId, definition.count), RangeError)

    for (let index = 0; index < definition.count; index += 1) {
      const typeIndex = index % typeCases.length
      const variant = Math.floor(index / typeCases.length)
      assert.equal(definition.typeIds[typeIndex], typeCases[typeIndex].typeId)
      const instance = generateLessonExercise(LESSON, sectionId, index)
      const display = getExerciseQuestionDisplay(instance)
      const repeatedDisplay = getExerciseQuestionDisplay(generateLessonExercise(LESSON, sectionId, index))
      const grading = getExerciseGradingData(instance)
      assert.deepEqual(repeatedDisplay, display, `${sectionId} index ${index} display`)
      assert.deepEqual(getExerciseGradingData(generateLessonExercise(LESSON, sectionId, index)), grading,
        `${sectionId} index ${index} grading`)
      assert.deepEqual(display.reviewSectionRefs, [`${LESSON}#${sectionId}`])
      assert.ok(display.prompt.length > 0)
      const signature = `${sectionId}|${display.prompt}|${JSON.stringify(display.response)}`
      assert.ok(!signatures.has(signature), `${sectionId} repeats a displayed question at index ${index}`)
      signatures.add(signature)
      generated.push(JSON.stringify({ prompt: display.prompt, response: display.response }))

      if (typeCases[typeIndex].numeric) {
        assert.equal(display.response.type, 'numeric')
        assert.equal(grading.evaluation.type, 'numeric')
        assert.equal(display.response.fields[0].roundingDigits, 1)
        assert.ok(display.prompt.includes('小数第2位を四捨五入して小数第1位まで'))
        assert.ok(display.prompt.includes('小数第1位までの値で行います'))
        assert.equal(grading.evaluation.answers[0].expected, typeCases[typeIndex].answers[variant])
        assert.equal(grading.evaluation.answers[0].roundingDigits, 1)
        assert.ok(display.response.fields[0].unit === 'mm' || display.response.fields[0].unit === 'mm/s')
      } else {
        assert.equal(display.response.type, 'choice')
        const answer = choiceText(display, grading)
        assert.ok(answer.includes(typeCases[typeIndex].answers[variant]),
          `${sectionId} ${typeCases[typeIndex].typeId} case ${variant}: ${answer}`)
        const optionTexts = display.response.choices.map(({ text }) => text)
        assert.equal(new Set(optionTexts).size, 4, `${sectionId} index ${index}: distinct options`)
        const correctIndex = display.response.choices.findIndex(({ id }) => id === grading.evaluation.correctChoiceId)
        assert.equal(correctIndex, variant, `${sectionId} ${typeCases[typeIndex].typeId} case ${variant}: answer rotation`)
        const wrongIds = display.response.choices.map(({ id }) => id).filter((id) => id !== grading.evaluation.correctChoiceId).sort()
        assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), wrongIds)
        assert.ok(grading.solution.choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
          misconception.length > 0 && reviewSectionRefs?.length === 1
          && reviewSectionRefs[0] === `${LESSON}#${sectionId}`))
      }

      assert.ok(grading.solution.steps?.length > 0)
      assert.ok(grading.solution.explanation.length > 0)
      totalCount += 1
    }
  }

  assert.equal(totalCount, 92)
  const publicQuestions = generated.join('\n')
  for (const bodyExample of [
    '1.2 mm + 0.8 mm', '(1.2 mm + 0.8 mm) ÷ 2', '0.5 mm × 2',
    '5 mm ÷ 2 s', '12 mm × 5 mm', '6 mm ÷ 3 mm',
    '2 − 3²', '(−3)²', '−5 − (−8)',
  ]) assert.equal(publicQuestions.includes(bodyExample), false, `exercise repeats body example ${bodyExample}`)
})

test('numeric reports use the shared grader with the stated precision and reject malformed input', () => {
  const instance = generateLessonExercise(LESSON, 'units-multiplicative', 1)
  const display = getExerciseQuestionDisplay(instance)
  const grading = getExerciseGradingData(instance)
  const field = display.response.fields[0]
  const expected = grading.evaluation.answers[0]
  assert.equal(expected.expected, '3.7')
  assert.deepEqual(gradeDecimalAnswer('3.7', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.74', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.65', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.64', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('3.75', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('3.7 mm', expected.expected, field.roundingDigits), {
    status: 'invalid', reason: 'invalid-answer-format',
  })
  assert.deepEqual(gradeDecimalAnswer('3e0', expected.expected, field.roundingDigits), {
    status: 'invalid', reason: 'invalid-answer-format',
  })

  const speed = generateLessonExercise(LESSON, 'units-multiplicative', 3)
  const speedDisplay = getExerciseQuestionDisplay(speed)
  const speedExpected = getExerciseGradingData(speed).evaluation.answers[0]
  assert.equal(speedDisplay.response.fields[0].unit, 'mm/s')
  assert.equal(speedExpected.expected, '2.3')
  assert.deepEqual(gradeDecimalAnswer('2.7', speedExpected.expected, 1), { status: 'graded', isCorrect: false })
})

test('three inline slots register as section checks without independent-practice categories', () => {
  const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
  assert.deepEqual(lesson.declaredSectionIds, ['operations', 'units-additive', 'units-multiplicative'])
  assert.deepEqual(lesson.sections.map(({ sectionId }) => sectionId), lesson.declaredSectionIds)
  const definitions = lessonRegistry.exerciseCatalog.definitions.filter(({ lessonId }) => lessonId === LESSON)
  assert.equal(definitions.length, 3)
  assert.ok(definitions.every(({ placement, generation }) =>
    placement.kind === 'section' && generation.kind === 'index' && generation.minimum === 0))
  assert.equal(lessonRegistry.exerciseCatalog.categories.some(({ lessonId }) => lessonId === LESSON), false)
  assert.equal(lessonRegistry.curriculumRevision, 6)
  assert.equal(lesson.revision, 3)
})
