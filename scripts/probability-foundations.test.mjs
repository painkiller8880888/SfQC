import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import {
  generateProbabilityFoundationsExercise,
  probabilityFoundationsFixedExerciseDefinitions,
} from '../src/probability-foundations-exercises.mjs'
import {
  conditionalEventDefinitions,
  conditionalProbabilityCounts,
  probabilityConditionDefinitions,
  probabilityConditionProductIds,
  probabilityEventCount,
  probabilityOverviewRows,
  probabilityProducts,
  probabilitySimulationSeed,
  formatProbabilityRatio,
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
  const conditionProductSets = probabilityConditionDefinitions.map(({ id }) => new Set(probabilityConditionProductIds(id)))
  assert.equal(counts.flat().length, 12)
  assert.deepEqual(counts.map((row) => row.map(({ eventCount, conditionCount }) => [eventCount, conditionCount])), expectedCounts)
  assert.deepEqual(conditionProductSets.map((members) => members.size), [20, 8, 4, 12])
  assert.deepEqual(probabilityConditionProductIds('A'), probabilityProducts.filter(({ line }) => line === 'L2').map(({ id }) => id))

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

test('simulation adds the requested trials, keeps a deterministic prefix, and formats exact ratios consistently', () => {
  assert.equal(probabilitySimulationSeed, 20261215)
  for (const trialCount of [0, 10, 110, 1110]) {
    const first = simulateProbabilitySample(trialCount)
    const reset = simulateProbabilitySample(trialCount, probabilitySimulationSeed)
    assert.deepEqual(first, reset)
    assert.equal(first.length, trialCount)
    assert.ok(first.every(({ observedRate }) => observedRate >= 0 && observedRate <= 1))
  }
  assert.deepEqual(simulateProbabilitySample(110).slice(0, 10), simulateProbabilitySample(10))
  assert.deepEqual(simulateProbabilitySample(1110).slice(0, 110), simulateProbabilitySample(110))
  assert.match(formatProbabilityRatio(1, 12), /^1\/12 ≒ 0\.083（小数第4位を四捨五入）$/u)
  assert.match(formatProbabilityRatio(55, 110), /^55\/110 ＝ 0\.5$/u)
  for (const invalid of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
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
    assert.equal(definition.revision, definition.exerciseId === 'conditional-denominator' ? 2 : 1)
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
  assert.match(correctChoiceText('sample-space-uniform-pick'), /表の確率は0\.5のまま.*観測割合0\.7/u)
  assert.match(correctChoiceText('complement-addition-disjoint'), /0\.05.*排反/u)
  assert.match(correctChoiceText('conditional-direction'), /5÷8≒0\.63/u)
  assert.match(correctChoiceText('independence-vs-exclusive'), /P\(J∩K\)=0.*0\.3×0\.2=0\.06/u)
  const sampleSpaceQuestion = generateLessonExercise('probability-foundations', 'sample-space-equal-outcomes')
  assert.match(getExerciseQuestionDisplay(sampleSpaceQuestion).prompt, /各回は互いに独立/u)
  const conditionalQuestion = generateLessonExercise('probability-foundations', 'conditional-direction')
  assert.deepEqual(getExerciseQuestionDisplay(conditionalQuestion).table, {
    caption: '勤務帯と判定ごとの製品の個数（個）',
    rowHeaderLabel: '勤務帯',
    columnLabels: ['不適合品', '適合品', '合計'],
    rows: [
      { label: '日勤', values: ['3', '21', '24'] },
      { label: '夜勤', values: ['5', '11', '16'] },
      { label: '合計', values: ['8', '32', '40'] },
    ],
  })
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
  assert.deepEqual(questions.map(({ answer }) => answer), [1, 2, 3])
  assert.ok(questions.every(({ choices, choiceFeedback }) => choices.length === 4 && choiceFeedback.length === 3))
  assert.match(questions[0].prompt, /仕入先Y|条件/u)
  assert.match(questions[0].prompt, /50個.*Xの30個.*Yの20個/u)
  assert.match(questions[1].prompt, /部品1.*摩耗.*部品2.*摩耗.*互いに影響せず.*独立/u)
  assert.match(questions[1].choices[2], /0\.2×0\.25=0\.05/u)
  assert.match(questions[1].steps.join(' '), /P\(U∩V\)=P\(U\)P\(V\)=0\.2×0\.25=0\.05/u)
  assert.match(questions[1].solution, /独立.*積事象.*排反ではありません/u)
  assert.deepEqual(questions[1].choiceFeedback.map(({ choiceIndex }) => choiceIndex), [0, 1, 3])
  assert.match(questions[2].prompt, /10個.*2個が不良.*戻さず/u)
  assert.match(questions[2].steps.join(' '), /2\/10.*1\/9.*2\/90/u)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-judgment', -1), RangeError)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-judgment', 3), RangeError)
})

test('all 65535 union seeds produce independently checked valid questions and reach every candidate', { timeout: 30000 }, () => {
  const expectedCandidates = new Set()
  for (const denominator of [50, 100]) {
    for (const equipmentCount of [15, 20, 25, 30]) {
      for (const defectiveCount of [3, 5, 8, 10]) {
        for (let overlap = 0; overlap <= defectiveCount; overlap += 1) {
          const numerator = equipmentCount + defectiveCount - overlap
          const cells = [overlap, equipmentCount - overlap, defectiveCount - overlap,
            denominator - equipmentCount - defectiveCount + overlap]
          assert.ok(cells.every((count) => Number.isInteger(count) && count >= 0))
          assert.equal(cells.reduce((sum, count) => sum + count, 0), denominator)
          if (numerator / denominator !== 0.5) {
            expectedCandidates.add(`${denominator}|${equipmentCount}|${defectiveCount}|${overlap}`)
          }
        }
      }
    }
  }
  assert.equal(expectedCandidates.size, 232)

  const reachableQuestions = new Set()
  for (let seed = 1; seed <= 65535; seed += 1) {
    const first = generateProbabilityFoundationsExercise('probability-union-calculation', seed)
    const second = generateProbabilityFoundationsExercise('probability-union-calculation', seed)
    const match = first.prompt.match(/全体(\d+)個.*設備Aの対象は(\d+)個、不適合品は(\d+)個で、両方に当てはまる対象は(\d+)個/u)
    assert.ok(match, `seed ${seed}: prompt should expose the generated parameters`)
    const [, denominator, equipmentCount, defectiveCount, overlap] = match.map(Number)
    const key = `${denominator}|${equipmentCount}|${defectiveCount}|${overlap}`
    assert.ok(expectedCandidates.has(key), `seed ${seed}: generated candidate must be valid`)
    reachableQuestions.add(key)
    const numerator = equipmentCount + defectiveCount - overlap
    const cells = [overlap, equipmentCount - overlap, defectiveCount - overlap,
      denominator - equipmentCount - defectiveCount + overlap]
    assert.ok(cells.every((count) => count >= 0))
    assert.equal(cells.reduce((sum, count) => sum + count, 0), denominator)
    const expectedCents = Math.round(100 * numerator / denominator)
    assert.equal(first.type, 'numeric')
    assert.equal(first.answers.length, 1)
    assert.equal(first.answers[0], (expectedCents / 100).toFixed(2))
    assert.ok(Number(first.answers[0]) >= 0 && Number(first.answers[0]) <= 1)
    assert.ok(first.steps.join(' ').includes(`${equipmentCount} + ${defectiveCount} − ${overlap}`))
    assert.deepEqual(second, first)
  }
  assert.deepEqual(reachableQuestions, expectedCandidates)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-union-calculation', 0), RangeError)
  assert.throws(() => generateProbabilityFoundationsExercise('probability-union-calculation', 65536), RangeError)
})

test('all 65535 stage seeds derive checked rates from the actual prompt and reach all ordered pairs', { timeout: 30000 }, () => {
  const rates = [5, 10, 15, 20, 25]
  const expectedPairs = new Set(rates.flatMap((first) => rates.map((second) => `${first}|${second}`)))
  assert.equal(expectedPairs.size, 25)
  assert.ok(expectedPairs.has('10|20'))
  assert.ok(expectedPairs.has('5|5'))
  assert.ok(expectedPairs.has('25|25'))

  const reachablePairs = new Set()
  for (let seed = 1; seed <= 65535; seed += 1) {
    const first = generateProbabilityFoundationsExercise('probability-stage-calculation', seed)
    const second = generateProbabilityFoundationsExercise('probability-stage-calculation', seed)
    const match = first.prompt.match(/第1段階の不適合確率は(\d+)%、第2段階は(\d+)%/u)
    assert.ok(match, `seed ${seed}: prompt should expose both generated rates`)
    const [, firstRate, secondRate] = match.map(Number)
    const key = `${firstRate}|${secondRate}`
    assert.ok(expectedPairs.has(key), `seed ${seed}: generated rate pair must be in range`)
    reachablePairs.add(key)
    const tenThousandths = 100 * firstRate + 100 * secondRate - firstRate * secondRate
    assert.ok(tenThousandths >= 0 && tenThousandths <= 10000)
    assert.equal(first.type, 'numeric')
    assert.equal(first.answers[0], (tenThousandths / 10000).toFixed(4))
    assert.deepEqual(second, first)
  }
  assert.deepEqual(reachablePairs, expectedPairs)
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
