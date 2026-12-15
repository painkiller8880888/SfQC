import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import {
  generateProbabilityFoundationsExercise,
  probabilityFoundationsExerciseInternals,
  probabilityFoundationsFixedExerciseDefinitions,
} from '../src/probability-foundations-exercises.mjs'
import {
  conditionalEventDefinitions,
  conditionalProbabilityCounts,
  probabilityConditionDefinitions,
  probabilityEventCount,
  probabilityOverviewRows,
  probabilityProducts,
  probabilitySimulationSeed,
  simulateProbabilitySample,
} from '../src/probability-foundations-data.mjs'

const sectionIds = ['sample-space', 'complement-addition', 'conditional', 'independence']

test('probability lesson keeps one canonical twenty-product dataset for all figures and explanations', () => {
  assert.equal(probabilityProducts.length, 20)
  assert.equal(probabilityProducts.filter(({ line }) => line === 'L1').length, 12)
  assert.equal(probabilityProducts.filter(({ line }) => line === 'L2').length, 8)
  assert.equal(probabilityProducts.filter(({ defective }) => defective).length, 4)
  assert.equal(probabilityProducts.filter(({ line, defective }) => line === 'L1' && defective).length, 1)
  assert.equal(probabilityProducts.filter(({ line, defective }) => line === 'L2' && defective).length, 3)
  assert.deepEqual(probabilityOverviewRows(), [
    ['L1', '1', '11', '12'], ['L2', '3', '5', '8'], ['合計', '4', '16', '20'],
  ])
  assert.deepEqual([
    probabilityEventCount('A'), probabilityEventCount('D'), probabilityEventCount('A-intersection-D'),
    probabilityEventCount('A-union-D'), probabilityEventCount('D-complement'),
  ], [8, 4, 3, 9, 16])

  const expectedCounts = [
    [[4, 20], [8, 20], [12, 20]],
    [[3, 8], [8, 8], [0, 8]],
    [[4, 4], [3, 4], [1, 4]],
    [[1, 12], [0, 12], [12, 12]],
  ]
  const counts = probabilityConditionDefinitions.map(({ id: conditionId }) =>
    conditionalEventDefinitions.map(({ id: eventId }) => conditionalProbabilityCounts(eventId, conditionId)))
  assert.equal(counts.flat().length, 12)
  assert.deepEqual(counts.map((row) => row.map(({ eventCount, conditionCount }) => [eventCount, conditionCount])), expectedCounts)

  const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === 'probability-foundations')
  assert.equal(lesson.availability, 'included')
  assert.deepEqual(lesson.declaredSectionIds, sectionIds)
  assert.deepEqual(lesson.commonPrerequisites, ['math-ratios-percentages'])
  assert.deepEqual(lesson.sourceItemIds, [])
  assert.ok(!lesson.commonPrerequisites.includes('math-counting'))
  assert.equal(lesson.figures.length, 3)
  assert.ok(lesson.figures.every(({ rendererRef }) => rendererRef.startsWith('code:')))
  const table = lesson.overview.find(({ kind }) => kind === 'table')
  assert.deepEqual(table.rows, probabilityOverviewRows())
})

test('fixed sample sizes in the simulation reproduce the same sequence from its recorded seed', () => {
  assert.equal(probabilitySimulationSeed, 20261215)
  for (const trialCount of [0, 10, 100, 1000]) {
    const first = simulateProbabilitySample(trialCount)
    const reset = simulateProbabilitySample(trialCount, probabilitySimulationSeed)
    assert.deepEqual(first, reset)
    assert.equal(first.length, trialCount)
    assert.ok(first.every(({ observedRate }) => observedRate >= 0 && observedRate <= 1))
  }
  for (const invalid of [-1, 1001, 1.5, Number.NaN]) {
    assert.throws(() => simulateProbabilitySample(invalid), RangeError)
  }
})

test('the four sections contain two fixed questions each with the approved initial answers', () => {
  assert.equal(probabilityFoundationsFixedExerciseDefinitions.length, 8)
  const sectionExercises = new Map()
  for (const definition of probabilityFoundationsFixedExerciseDefinitions) {
    const ids = sectionExercises.get(definition.placement.sectionId) ?? []
    ids.push(definition.exerciseId)
    sectionExercises.set(definition.placement.sectionId, ids)
    assert.equal(definition.revision, 1)
    const instance = generateLessonExercise('probability-foundations', definition.exerciseId)
    const display = getExerciseQuestionDisplay(instance)
    const grading = getExerciseGradingData(instance)
    assert.deepEqual(display.reviewSectionRefs, [`probability-foundations#${definition.placement.sectionId}`])
    if (display.response.type === 'numeric') {
      assert.equal(grading.evaluation.type, 'numeric')
      assert.equal(grading.evaluation.answers.length, 1)
      assert.equal(grading.evaluation.answers[0].fieldId, display.response.fields[0].id)
      assert.equal(grading.evaluation.answers[0].roundingDigits, display.response.fields[0].roundingDigits)
    } else {
      assert.equal(grading.evaluation.type, 'choice')
      assert.equal(grading.solution.choiceFeedback.length, 3)
      assert.ok(grading.solution.choiceFeedback.every(({ reviewSectionRefs }) =>
        reviewSectionRefs.includes(`probability-foundations#${definition.placement.sectionId}`)))
      assert.ok(!grading.solution.choiceFeedback.some(({ choiceId }) => choiceId === grading.evaluation.correctChoiceId))
    }
  }
  assert.deepEqual(sectionIds.map((sectionId) => sectionExercises.get(sectionId)?.length), [2, 2, 2, 2])

  const expected = [
    ['sample-space-equal-outcomes', '0.24', 2],
    ['complement-addition-union', '0.30', 2],
    ['conditional-denominator', '0.25', 2],
    ['independence-product', '0.855', 3],
  ]
  for (const [exerciseId, answer, digits] of expected) {
    const question = generateLessonExercise('probability-foundations', exerciseId)
    const display = getExerciseQuestionDisplay(question)
    const grading = getExerciseGradingData(question)
    assert.equal(grading.evaluation.answers[0].expected, answer)
    assert.equal(grading.evaluation.answers[0].roundingDigits, digits)
    assert.equal(display.response.fields[0].roundingDigits, digits)
  }

  const correctChoiceText = (exerciseId) => {
    const instance = generateLessonExercise('probability-foundations', exerciseId)
    const display = getExerciseQuestionDisplay(instance)
    const { evaluation } = getExerciseGradingData(instance)
    return display.response.choices.find(({ id }) => id === evaluation.correctChoiceId).text
  }
  assert.match(correctChoiceText('sample-space-uniform-pick'), /モデル上の不適合確率は4\/20=0\.20、観測相対度数は23\/100=0\.23/u)
  assert.match(correctChoiceText('complement-addition-disjoint'), /0\.7/u)
  assert.match(correctChoiceText('conditional-zero-denominator'), /3\/4.*3\/8/u)
  assert.match(correctChoiceText('independence-vs-exclusive'), /排反だが、独立ではない/u)
})

test('fixed probability inputs follow the shared decimal rounding rules', () => {
  assert.deepEqual(gradeDecimalAnswer('0.240', '0.24', 2), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('0.235', '0.24', 2), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('0.2349', '0.24', 2), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('0.245', '0.24', 2), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('1/4', '0.25', 2), { status: 'invalid', reason: 'invalid-answer-format' })
})

test('the indexed independent-practice category exposes all three distinct decision cases', () => {
  const questions = [0, 1, 2].map((index) => generateProbabilityFoundationsExercise('probability-judgment', index))
  assert.equal(new Set(questions.map(({ prompt }) => prompt)).size, 3)
  assert.deepEqual(questions.map(({ answer }) => answer), [0, 1, 1])
  assert.ok(questions.every(({ choices, choiceFeedback }) => choices.length === 4 && choiceFeedback.length === 3))
  assert.match(questions[0].prompt, /条件付き|条件の/u)
  assert.match(questions[1].solution, /排反/u)
  assert.match(questions[2].prompt, /戻さず/u)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-judgment', -1), RangeError)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-judgment', 3), RangeError)
})

test('all 65535 union seeds are deterministic, valid, and reach all 232 unique candidates', { timeout: 30000 }, () => {
  const candidates = probabilityFoundationsExerciseInternals.unionCandidates
  assert.equal(candidates.length, 232)
  assert.equal(new Set(candidates.map(({ denominator, equipmentCount, defectiveCount, overlap }) =>
    `${denominator}|${equipmentCount}|${defectiveCount}|${overlap}`)).size, 232)
  assert.ok(candidates.every(({ numerator, denominator }) => numerator / denominator !== 0.5))
  for (const candidate of candidates) {
    const { denominator, equipmentCount, defectiveCount, overlap, numerator } = candidate
    const categories = [overlap, equipmentCount - overlap, defectiveCount - overlap,
      denominator - equipmentCount - defectiveCount + overlap]
    assert.ok(categories.every((count) => Number.isInteger(count) && count >= 0))
    assert.equal(categories.reduce((sum, count) => sum + count, 0), denominator)
    assert.equal(categories[0] + categories[1] + categories[2], numerator)
  }

  const reachable = new Set()
  for (let seed = 1; seed <= 65535; seed += 1) {
    const index = (seed - 1) % candidates.length
    reachable.add(index)
    const first = generateProbabilityFoundationsExercise('probability-union-calculation', seed)
    const second = generateProbabilityFoundationsExercise('probability-union-calculation', seed)
    const candidate = candidates[index]
    const scaled = Math.floor((2 * candidate.numerator * 100 + candidate.denominator) / (2 * candidate.denominator))
    const expectedAnswer = `${Math.floor(scaled / 100)}.${String(scaled % 100).padStart(2, '0')}`
    assert.equal(first.type, 'numeric')
    assert.equal(first.answers.length, 1)
    assert.equal(first.answers[0], expectedAnswer)
    assert.ok(Number(first.answers[0]) >= 0 && Number(first.answers[0]) <= 1)
    assert.deepEqual(second, first)
  }
  assert.equal(reachable.size, 232)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-union-calculation', 0), RangeError)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-union-calculation', 65536), RangeError)
})

test('all 65535 independent-stage seeds are deterministic and reach every ordered rate pair', { timeout: 30000 }, () => {
  const candidates = probabilityFoundationsExerciseInternals.stageCandidates
  assert.equal(candidates.length, 25)
  assert.equal(new Set(candidates.map(({ firstRate, secondRate }) => `${firstRate}|${secondRate}`)).size, 25)
  assert.ok(candidates.some(({ firstRate, secondRate, probabilityTenThousandths }) =>
    firstRate === 10 && secondRate === 20 && probabilityTenThousandths === 2800))
  assert.ok(candidates.some(({ firstRate, secondRate }) => firstRate === 5 && secondRate === 5))
  assert.ok(candidates.some(({ firstRate, secondRate }) => firstRate === 25 && secondRate === 25))
  assert.ok(candidates.every(({ probabilityTenThousandths }) => probabilityTenThousandths >= 0 && probabilityTenThousandths <= 10000))

  const reachable = new Set()
  for (let seed = 1; seed <= 65535; seed += 1) {
    const index = (seed - 1) % candidates.length
    reachable.add(index)
    const first = generateProbabilityFoundationsExercise('probability-stage-calculation', seed)
    const second = generateProbabilityFoundationsExercise('probability-stage-calculation', seed)
    assert.equal(first.type, 'numeric')
    assert.equal(Number(first.answers[0]), candidates[index].probabilityTenThousandths / 10000)
    assert.deepEqual(second, first)
  }
  assert.equal(reachable.size, 25)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-stage-calculation', -1), RangeError)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-stage-calculation', 65536), RangeError)
})

test('independent categories, generator ranges, and all generator choices are registered', () => {
  const categories = lessonRegistry.exerciseCatalog.categories.filter(({ lessonId }) => lessonId === 'probability-foundations')
  assert.deepEqual(categories.map(({ categoryId, exerciseIds }) => [categoryId, exerciseIds]), [
    ['probability-judgment', ['probability-judgment']],
    ['probability-calculation', ['probability-union-calculation', 'probability-stage-calculation']],
  ])
  const types = lessonRegistry.exerciseCatalog.generators.find(({ generatorId }) =>
    generatorId === 'probability-foundations-independent').types
  assert.deepEqual(types.map(({ typeId, mode, minimum, maximum }) => [typeId, mode, minimum, maximum]), [
    ['probability-judgment', 'index', 0, 2],
    ['probability-union-calculation', 'seed', 1, 65535],
    ['probability-stage-calculation', 'seed', 1, 65535],
  ])
  for (const [typeId, input] of [
    ['probability-judgment', 2], ['probability-union-calculation', 1], ['probability-stage-calculation', 1],
  ]) {
    const instance = generateLessonExercise('probability-foundations', typeId, input)
    assert.equal(instance.lessonId, 'probability-foundations')
    assert.equal(instance.exerciseId, typeId)
  }
})
