import assert from 'node:assert/strict'
import test from 'node:test'
import { act, createElement } from 'react'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import {
  calculateProcessStatistics,
  formatUniformProbability,
  getUniformDensityIntervalResult,
  processDistributions,
  UNIFORM_DENSITY_MAX_TICK,
  uniformDensityDefaultTicks,
} from '../src/figures/random-variables-figure-data.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import {
  generateRandomVariablesExercise,
  randomVariablesGeneratorTypes,
  randomVariablesIndependentCategories,
  randomVariablesInlineExerciseDefinitions,
} from '../src/random-variables-exercises.mjs'

const LESSON = 'random-variables'
const sectionIds = ['random-variable', 'distribution', 'expectation', 'variance']
const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
const lessonDefinitions = lessonRegistry.exerciseCatalog.definitions.filter(({ lessonId }) => lessonId === LESSON)
const inlineExerciseIds = [
  'random-variable-classification',
  'distribution-total-probability',
  'distribution-point-probability',
  'expectation-weighted-sum',
  'expectation-vs-sample-mean',
  'variance-weighted-squared-deviations',
  'standard-deviation-unit',
]
const expectedInlineReviews = [
  ['random-variable#random-variable'],
  ['random-variable#distribution'],
  ['random-variable#distribution'],
  ['random-variable#expectation'],
  ['random-variable#expectation'],
  ['random-variable#variance'],
  ['random-variable#variance'],
]

function generate(exerciseId, input) {
  return generateLessonExercise(LESSON, exerciseId, input)
}

function question(exerciseId, input) {
  const instance = generate(exerciseId, input)
  return { display: getExerciseQuestionDisplay(instance), grading: getExerciseGradingData(instance) }
}

function collectKeys(value) {
  return value && typeof value === 'object'
    ? [...Object.keys(value), ...Object.values(value).flatMap(collectKeys)]
    : []
}

function allLessonText(value) {
  if (!value || typeof value !== 'object') return []
  const current = []
  if (value.kind === 'text' || value.kind === 'mathText') current.push(value.text)
  if (value.kind === 'paragraph') current.push(...value.parts.filter((part) => part.kind === 'text').map(({ text }) => text))
  if (value.kind === 'table') current.push(value.caption, ...value.columns.flat(), ...value.rows.flat())
  return [...current, ...Object.values(value).flatMap(allLessonText)]
}

function normalizeNumeric(value) {
  const normalized = String(value).replace(/[−–]/gu, '-').replaceAll(',', '').trim()
  const number = Number(normalized)
  assert.ok(Number.isFinite(number), `expected a numeric table value, received ${value}`)
  return number
}

function distributionFromQuestion(display) {
  assert.ok(display.table && !Array.isArray(display.table), 'generated calculations expose their candidate table')
  const table = display.table
  const probabilityRow = table.rows.find(({ label }) => /確率/u.test(label))
  assert.ok(probabilityRow, 'candidate table has a probability row')
  return {
    values: table.columnLabels.map(normalizeNumeric),
    probabilities: probabilityRow.values.map(normalizeNumeric),
  }
}

function distributionFromSource(source) {
  assert.ok(source.table && !Array.isArray(source.table), 'source question exposes its candidate table')
  const probabilityRow = source.table.rows.find(({ label }) => /確率/u.test(label))
  assert.ok(probabilityRow, 'candidate table has a probability row')
  return {
    values: source.table.columnLabels.map(normalizeNumeric),
    probabilities: probabilityRow.values.map(normalizeNumeric),
  }
}

function probabilityKey(values, probabilities) {
  return JSON.stringify(values.map((value, index) => [value, probabilities[index]])
    .filter(([, probability]) => probability !== 0))
}

function positiveCompositions(total, length, prefix = [], result = []) {
  if (length === 1) {
    result.push([...prefix, total])
    return result
  }
  for (let value = 1; value <= total - length + 1; value += 1) {
    positiveCompositions(total - value, length - 1, [...prefix, value], result)
  }
  return result
}

function roundToString(value, digits) {
  return (Object.is(value, -0) ? 0 : value).toFixed(digits)
}

function weightedMoments(values, probabilities) {
  const expectation = values.reduce((sum, value, index) => sum + value * probabilities[index], 0)
  const variance = values.reduce((sum, value, index) => sum + ((value - expectation) ** 2) * probabilities[index], 0)
  return { expectation, variance }
}

function expectedGeneratedCandidates(typeId) {
  if (typeId === 'expectation-calculation') {
    const excluded = new Set(['3,4,2,1', '5,1,2,2', '2,5,2,1', '1,3,4,2'])
    return positiveCompositions(10, 4).filter((coefficients) => !excluded.has(coefficients.join(',')))
      .map((coefficients) => ({
        values: [0, 1, 2, 3],
        probabilities: coefficients.map((value) => value / 10),
        answer: roundToString((coefficients[1] + 2 * coefficients[2] + 3 * coefficients[3]) / 10, 1),
        digits: 1,
        unit: '回',
      }))
  }
  if (typeId === 'known-mean-variance') {
    return [
      ...Array.from({ length: 50 }, (_, index) => {
        const k = index + 1
        return {
          values: [-1, 0, 1],
          probabilities: [k / 100, (100 - 2 * k) / 100, k / 100],
          answer: roundToString(2 * k / 100, 2),
          digits: 2,
          unit: 'mm²',
        }
      }),
      ...Array.from({ length: 33 }, (_, index) => {
        const k = index + 1
        return {
          values: [-2, 0, 1],
          probabilities: [k / 100, (100 - 3 * k) / 100, 2 * k / 100],
          answer: roundToString(6 * k / 100, 2),
          digits: 2,
          unit: 'mm²',
        }
      }),
    ]
  }
  if (typeId === 'derive-variance') {
    const candidates = positiveCompositions(10, 3)
    candidates.push([0, 10, 0])
    return candidates.map(([a, b, c]) => {
      const meanNumerator = -a + 2 * c
      const secondMomentNumerator = a + 4 * c
      const varianceNumerator = 10 * secondMomentNumerator - meanNumerator ** 2
      return {
        values: [-1, 0, 2],
        probabilities: [a / 10, b / 10, c / 10],
        answer: (varianceNumerator / 100).toFixed(2),
        digits: 2,
        unit: 'g²',
      }
    })
  }
  throw new Error(`Unrecognized generated exercise type: ${typeId}`)
}

function formatIndependentProbability(widthTicks) {
  const thousandths = 25 * widthTicks
  const digits = String(thousandths).padStart(4, '0')
  const fraction = digits.slice(-3).replace(/0+$/u, '')
  return fraction ? `${digits.slice(0, -3)}.${fraction}` : digits.slice(0, -3)
}

test('random variables is registered as an included four-section lesson with the approved curriculum links', () => {
  assert.equal(lesson?.availability, 'included')
  assert.equal(lesson?.revision, 2)
  assert.deepEqual(lesson?.declaredSectionIds, sectionIds)
  assert.deepEqual(lesson?.commonPrerequisites, ['probability-foundations', 'math-algebra-sigma'])
  assert.deepEqual(lesson?.sourceItemIds, ['SRC-0025'])
  assert.deepEqual(lesson?.sourceRefs, ['jsa-l2'])
  assert.deepEqual(lesson?.figures.map(({ figureId, rendererRef }) => [figureId, rendererRef]), [
    ['random-variables-uniform-density', 'code:random-variables-uniform-density'],
    ['random-variables-process-variance', 'code:random-variables-process-variance'],
  ])
  assert.deepEqual(lesson?.figures.map(({ kind, variables, axes }) => [kind, variables, axes]), [
    ['cartesian', [{ name: '加工時間 T', unit: '分' }, { name: '確率密度', unit: '1/分' }], [
      { axis: 'x', label: '加工時間 T（分）', scale: 'linear' },
      { axis: 'y', label: '密度（1/分）', scale: 'linear' },
    ]],
    ['cartesian', [{ name: '傷の数 X', unit: '件' }, { name: '確率 P(X＝x)', unit: '1' }], [
      { axis: 'x', label: '傷の数 X（件）', scale: 'linear' },
      { axis: 'y', label: '確率', scale: 'linear' },
    ]],
  ])

  const canonicalDistribution = lesson?.overview.find((block) => block.kind === 'table'
    && block.rows.some((row) => row[0] === '確率'))
  assert.ok(canonicalDistribution)
  assert.deepEqual(canonicalDistribution.columns, ['傷の数（件）', '0', '1', '2', '3'])
  assert.deepEqual(canonicalDistribution.rows, [['確率', '0.3', '0.4', '0.2', '0.1']])

  const text = allLessonText(lesson)
  assert.ok(text.some((part) => part.includes('有限個の値をとる離散確率変数')))
  assert.ok(text.some((part) => part.includes('二乗の期待値が有限の場合')))
  assert.ok(text.some((part) => part.includes('標本から母分散を推定するための計算')))
  for (const statement of [
    /1\.1件/u,
    /0\.89（件²）/u,
    /20個/u,
    /1\.15件/u,
    /0\.8275/u,
    /0\.8711/u,
  ]) assert.ok(text.some((value) => statement.test(value)), `lesson content includes ${statement}`)

  assert.deepEqual(lessonDefinitions.filter(({ placement }) => placement.kind === 'section')
    .map(({ exerciseId }) => exerciseId), inlineExerciseIds)
  assert.deepEqual(randomVariablesInlineExerciseDefinitions.map(({ exerciseId }) => exerciseId), inlineExerciseIds)
  assert.deepEqual(randomVariablesIndependentCategories.map(({ id }) => id), [
    'distribution-judgment', 'expectation-variance-calculation',
  ])
  assert.deepEqual(randomVariablesGeneratorTypes.map(({ typeId, mode, minimum, maximum }) =>
    [typeId, mode, minimum, maximum]), [
    ['distribution-judgment', 'index', 0, 2],
    ['expectation-calculation', 'seed', 1, 65535],
    ['known-mean-variance', 'seed', 1, 65535],
    ['derive-variance', 'seed', 1, 65535],
  ])
})

test('uniform density figure calculation and displayed area agree for all 1681 endpoint pairs', () => {
  assert.equal(UNIFORM_DENSITY_MAX_TICK, 40)
  assert.deepEqual(uniformDensityDefaultTicks, { a: 10, b: 30 })

  for (let aTick = 0; aTick <= 40; aTick += 1) {
    for (let bTick = 0; bTick <= 40; bTick += 1) {
      const interval = getUniformDensityIntervalResult(aTick, bTick)
      const widthTicks = Math.abs(aTick - bTick)
      assert.equal(interval.aTick, aTick)
      assert.equal(interval.bTick, bTick)
      assert.equal(interval.lowerTick, Math.min(aTick, bTick))
      assert.equal(interval.upperTick, Math.max(aTick, bTick))
      assert.equal(interval.widthTicks, widthTicks)
      assert.equal(interval.widthMinutes, widthTicks / 10)
      assert.equal(interval.probability, widthTicks / 40)
      assert.equal(formatUniformProbability(widthTicks), formatIndependentProbability(widthTicks))
    }
  }

  assert.equal(getUniformDensityIntervalResult(8, 8).probability, 0)
  assert.equal(getUniformDensityIntervalResult(0, 40).probability, 1)
  assert.equal(getUniformDensityIntervalResult(40, 0).probability, 1)
  assert.throws(() => getUniformDensityIntervalResult(0.5, 4), RangeError)
  assert.throws(() => getUniformDensityIntervalResult(-1, 4), RangeError)
  assert.throws(() => getUniformDensityIntervalResult(0, 41), RangeError)
  assert.throws(() => getUniformDensityIntervalResult('0', 4), TypeError)
  assert.throws(() => formatUniformProbability(1.5), RangeError)
  assert.throws(() => formatUniformProbability(41), RangeError)
})

test('uniform density sliders update consecutively without losing their event targets', async () => {
  const server = await createServer({
    configFile: 'vite.config.ts',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { pretendToBeVisual: true })
  const globalKeys = [
    'window', 'document', 'navigator', 'Element', 'HTMLElement', 'Node', 'Event', 'MouseEvent',
    'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'IS_REACT_ACT_ENVIRONMENT',
  ]
  const previousGlobals = new Map(globalKeys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    Element: dom.window.Element,
    HTMLElement: dom.window.HTMLElement,
    Node: dom.window.Node,
    Event: dom.window.Event,
    MouseEvent: dom.window.MouseEvent,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
  }

  let root
  try {
    const { RandomVariablesUniformDensity, RandomVariablesProcessVariance } = await server.ssrLoadModule('/src/figures/random-variables.tsx')
    const { createRoot } = await import('react-dom/client')
    const host = dom.window.document.getElementById('root')
    root = createRoot(host)
    await act(async () => root.render(createElement(RandomVariablesUniformDensity, { description: '一様密度の区間面積' })))

    const [sliderA, sliderB] = host.querySelectorAll('.rv-range-slider')
    assert.ok(sliderA)
    assert.ok(sliderB)
    const outputs = [...host.querySelectorAll('.rv-range-control output')]
    const result = () => host.querySelector('.rv-current-result').textContent
    assert.equal(outputs[0].textContent, '1.0 分')
    assert.equal(outputs[1].textContent, '3.0 分')
    assert.equal(sliderA.getAttribute('aria-valuetext'), '1.0 分')
    assert.equal(sliderB.getAttribute('aria-valuetext'), '3.0 分')
    assert.match(result(), /P\(1\.0 ≦ T ≦ 3\.0\).*＝ 0\.5/u)

    const changeSlider = async (slider, value) => act(async () => {
      Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(slider, String(value))
      slider.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      slider.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
    })

    await changeSlider(sliderA, 20)
    assert.equal(sliderA.value, '20')
    assert.equal(outputs[0].textContent, '2.0 分')
    assert.equal(sliderA.getAttribute('aria-valuetext'), '2.0 分')
    assert.equal(outputs[1].textContent, '3.0 分')
    assert.match(result(), /P\(2\.0 ≦ T ≦ 3\.0\).*＝ 0\.25/u)

    await changeSlider(sliderB, 35)
    assert.equal(sliderA.value, '20')
    assert.equal(sliderB.value, '35')
    assert.equal(outputs[0].textContent, '2.0 分')
    assert.equal(outputs[1].textContent, '3.5 分')
    assert.equal(sliderB.getAttribute('aria-valuetext'), '3.5 分')
    assert.match(result(), /P\(2\.0 ≦ T ≦ 3\.5\).*＝ 0\.375/u)

    await act(async () => root.render(createElement(RandomVariablesProcessVariance, { description: '工程比較' })))
    const buttons = [...host.querySelectorAll('.rv-process-button')]
    assert.deepEqual(buttons.map((button) => button.getAttribute('aria-pressed')), ['true', 'false', 'false'])
    await act(async () => buttons[1].click())
    assert.deepEqual(buttons.map((button) => button.getAttribute('aria-pressed')), ['false', 'true', 'false'])
  } finally {
    if (root) await act(async () => root.unmount())
    await server.close()
    dom.window.close()
    for (const key of globalKeys) {
      const descriptor = previousGlobals.get(key)
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  }
})

test('three process distributions share expectation 1.1 and have independently checked variances', () => {
  assert.deepEqual(processDistributions.map(({ id }) => id), ['A', 'B', 'C'])
  const expectedVariances = [0.89, 0.29, 1.49]

  for (const [index, distribution] of processDistributions.entries()) {
    assert.deepEqual(distribution.values, [0, 1, 2, 3])
    assert.ok(distribution.probabilities.every((probability) => probability >= 0))
    assert.ok(Math.abs(distribution.probabilities.reduce((sum, probability) => sum + probability, 0) - 1) < 1e-12)
    const independentlyCalculated = weightedMoments(distribution.values, distribution.probabilities)
    const actual = calculateProcessStatistics(distribution.probabilities, distribution.values)
    assert.ok(Math.abs(independentlyCalculated.expectation - 1.1) < 1e-12)
    assert.ok(Math.abs(independentlyCalculated.variance - expectedVariances[index]) < 1e-12)
    assert.ok(Math.abs(actual.expectation - 1.1) < 1e-12)
    assert.ok(Math.abs(actual.variance - expectedVariances[index]) < 1e-12)
    assert.ok(Math.abs(actual.standardDeviation - Math.sqrt(expectedVariances[index])) < 1e-12)
  }

  assert.throws(() => calculateProcessStatistics([0.4, 0.6]), TypeError)
  assert.throws(() => calculateProcessStatistics([1.1, -0.1], [0, 1]), RangeError)
  assert.throws(() => calculateProcessStatistics([0.2, 0.2], [0, 1]), RangeError)
})

test('seven inline questions have exact section placement, review destinations, answers, and isolated grading data', () => {
  assert.equal(inlineExerciseIds.length, 7)
  const sectionByExercise = new Map(lessonDefinitions.filter(({ placement }) => placement.kind === 'section')
    .map(({ exerciseId, placement }) => [exerciseId, placement.sectionId]))
  assert.deepEqual([...sectionByExercise.values()], [
    'random-variable', 'distribution', 'distribution', 'expectation', 'expectation', 'variance', 'variance',
  ])

  const expectedResponseTypes = ['choice', 'numeric', 'choice', 'numeric', 'choice', 'numeric', 'choice']
  const expectedAnswers = new Map([
    ['distribution-total-probability', { expected: '0.15', roundingDigits: 2, unit: '' }],
    ['expectation-weighted-sum', { expected: '1.2', roundingDigits: 1, unit: '個' }],
    ['variance-weighted-squared-deviations', { expected: '1.2', roundingDigits: 2, unit: '個²' }],
  ])

  for (const [index, exerciseId] of inlineExerciseIds.entries()) {
    const definition = lessonDefinitions.find((item) => item.exerciseId === exerciseId)
    assert.ok(definition)
    assert.equal(definition.revision, exerciseId === 'variance-weighted-squared-deviations' ? 3 : exerciseId === 'random-variable-classification' ? 3
      : ['variance-weighted-squared-deviations', 'standard-deviation-unit'].includes(exerciseId) ? 2 : 1)
    const input = definition.generation.kind === 'fixed' ? undefined : definition.generation.minimum
    const { display, grading } = question(exerciseId, input)
    assert.deepEqual(display.reviewSectionRefs, expectedInlineReviews[index].map((reference) => `${LESSON}#${reference.split('#')[1]}`))
    assert.equal(display.response.type, expectedResponseTypes[index])
    assert.ok(!collectKeys(display).some((key) => [
      'evaluation', 'solution', 'expected', 'correctChoiceId', 'explanation', 'steps', 'choiceFeedback',
    ].includes(key)), `${exerciseId} display does not contain answer or explanation data`)

    if (expectedAnswers.has(exerciseId)) {
      const answer = expectedAnswers.get(exerciseId)
      assert.equal(grading.evaluation.type, 'numeric')
      assert.deepEqual(grading.evaluation.answers.map(({ expected, roundingDigits }) => ({ expected, roundingDigits })), [{
        expected: answer.expected, roundingDigits: answer.roundingDigits,
      }])
      assert.equal(display.response.fields[0].unit, answer.unit)
      assert.equal(display.response.fields[0].roundingDigits, answer.roundingDigits)
      assert.ok(grading.solution.steps?.length > 0)
    } else {
      assert.equal(grading.evaluation.type, 'choice')
      assert.ok(display.response.choices.length >= 3)
      const choiceFeedback = grading.solution.choiceFeedback ?? []
      const incorrectIds = display.response.choices.filter(({ id }) => id !== grading.evaluation.correctChoiceId).map(({ id }) => id)
      assert.deepEqual(choiceFeedback.map(({ choiceId }) => choiceId).sort(), incorrectIds.sort())
      assert.ok(choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
        misconception.length > 0 && reviewSectionRefs?.length > 0))
      assert.ok(choiceFeedback.every(({ choiceId }) => choiceId !== grading.evaluation.correctChoiceId))
      if (exerciseId === 'standard-deviation-unit') {
        assert.match(display.response.choices.find(({ id }) => id === grading.evaluation.correctChoiceId).text, /0\.8回/u)
      }
    }
  }

  for (const [answer, digits] of [['0.15', 2], ['1.2', 1], ['0.8', 1]]) {
    assert.deepEqual(gradeDecimalAnswer(answer, answer, digits), { status: 'graded', isCorrect: true })
  }
})

test('classification compares recorded models and standard deviation feedback describes the mistaken operation', () => {
  const classification = question('random-variable-classification')
  const choices = classification.display.response.choices
  const correct = choices.find(({ id }) => id === classification.grading.evaluation.correctChoiceId)
  assert.match(correct.text, /丸めない.*5〜6 gの全実数.*数え上げられないので連続/u)
  assert.ok(choices.some(({ text }) => /0\.1 g単位に丸めた/u.test(text)))
  const deviation = question('standard-deviation-unit')
  const half = deviation.display.response.choices.find(({ text }) => text.includes('0.32回'))
  const feedback = deviation.grading.solution.choiceFeedback.find(({ choiceId }) => choiceId === half.id)
  assert.match(feedback.misconception, /分散を2で割った.*標準偏差の定義/u)
  assert.doesNotMatch(feedback.misconception, /0\.8/u)
})

test('fixed variance is independently calculated from the displayed distribution and graded', () => {
  const { display, grading } = question('variance-weighted-squared-deviations')
  const { values, probabilities } = distributionFromQuestion(display)
  const { expectation, variance } = weightedMoments(values, probabilities)
  const secondMoment = values.reduce((sum, value, index) => sum + value ** 2 * probabilities[index], 0)
  assert.ok(Math.abs(expectation - 2) < 1e-12)
  assert.ok(Math.abs(variance - (secondMoment - expectation ** 2)) < 1e-12)
  assert.ok(Math.abs(variance - 1.2) < 1e-12)
  const { expected, roundingDigits } = grading.evaluation.answers[0]
  assert.equal(Number(expected), Number(variance.toFixed(roundingDigits)))
  assert.deepEqual(gradeDecimalAnswer('1.2', expected, roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('0.4', expected, roundingDigits), { status: 'graded', isCorrect: false })
  assert.ok(grading.solution.steps.some((step) => step.includes('＝1.2個²')))
  assert.ok(!collectKeys(display).some((key) => ['evaluation', 'solution', 'expected', 'steps'].includes(key)))
})

test('independent categories expose the three decision cases and clear feedback without leaking answers', () => {
  const lessonCategories = lessonRegistry.exerciseCatalog.categories.filter(({ lessonId }) => lessonId === LESSON)
  assert.deepEqual(lessonCategories.map(({ categoryId, exerciseIds }) => [categoryId, exerciseIds]), [
    ['distribution-judgment', ['distribution-judgment']],
    ['expectation-variance-calculation', ['expectation-calculation', 'known-mean-variance', 'derive-variance']],
  ])

  const cases = [0, 1, 2].map((index) => question('distribution-judgment', index))
  assert.equal(new Set(cases.map(({ display }) => display.prompt)).size, 3)
  assert.deepEqual(cases.map(({ display }) => display.reviewSectionRefs), [
    [`${LESSON}#distribution`], [`${LESSON}#distribution`], [`${LESSON}#expectation`],
  ])
  assert.match(cases[0].display.prompt, /異常.*件数/u)
  assert.deepEqual(cases[0].display.table.columnLabels, ['0', '1', '2', '3'])
  assert.match(cases[0].display.table.rows.find(({ label }) => /確率/u.test(label)).values.join(' '), /0\.4.*0\.3.*0\.2.*0\.2/u)
  assert.match(cases[1].display.prompt, /12\.1|10\.0/u)
  assert.match(cases[2].display.prompt, /2.*0.*3.*1/u)

  for (const { display, grading } of cases) {
    assert.equal(display.response.type, 'choice')
    assert.ok(!collectKeys(display).some((key) => ['evaluation', 'solution', 'correctChoiceId', 'explanation'].includes(key)))
    assert.equal(grading.evaluation.type, 'choice')
    const feedback = grading.solution.choiceFeedback ?? []
    assert.equal(feedback.length, display.response.choices.length - 1)
    assert.ok(feedback.every(({ choiceId, misconception, reviewSectionRefs }) =>
      choiceId !== grading.evaluation.correctChoiceId && misconception.length > 0 && reviewSectionRefs?.length > 0))
  }

  assert.match(cases[0].display.response.choices.find(({ id }) => id === cases[0].grading.evaluation.correctChoiceId).text,
    /総和.*1\.1|1\.1.*総和/u)
  assert.match(cases[1].display.response.choices.find(({ id }) => id === cases[1].grading.evaluation.correctChoiceId).text,
    /密度.*確率|確率.*密度/u)
  assert.match(cases[2].display.response.choices.find(({ id }) => id === cases[2].grading.evaluation.correctChoiceId).text,
    /期待値.*1\.5回.*平均.*同じ/u)
})

test('all three calculation types independently verify their candidate tables, moments, answers, and 65535 seeds', { timeout: 60000 }, () => {
  const types = ['expectation-calculation', 'known-mean-variance', 'derive-variance']
  const seedTypes = lessonRegistry.exerciseCatalog.generators.find(({ generatorId }) =>
    generatorId === 'random-variables-independent').types.filter(({ mode }) => mode === 'seed')
  assert.deepEqual(seedTypes.map(({ typeId, minimum, maximum }) => [typeId, minimum, maximum]), [
    ['expectation-calculation', 1, 65535],
    ['known-mean-variance', 1, 65535],
    ['derive-variance', 1, 65535],
  ])

  const expectedCounts = new Map([
    ['expectation-calculation', 80],
    ['known-mean-variance', 83],
    ['derive-variance', 37],
  ])
  assert.equal([...expectedCounts.values()].reduce((sum, count) => sum + count, 0), 200)
  const expectedAnswerRanges = new Map([
    ['expectation-calculation', [0.6, 2.4]],
    ['known-mean-variance', [0.02, 1.98]],
    ['derive-variance', [0, 2.04]],
  ])
  const reusedDistributions = new Set([
    ...processDistributions.map(({ values, probabilities }) => probabilityKey(values, probabilities)),
    probabilityKey([0, 1, 2, 3], [0.1, 0.3, 0.4, 0.2]),
    probabilityKey([0, 1, 2, 3], [0.2, 0.5, 0.2, 0.1]),
    probabilityKey([0, 1, 2, 3], [0.25, 0.45, 0.2, 0.1]),
  ])

  for (const typeId of types) {
    const expectedCandidates = expectedGeneratedCandidates(typeId)
    const expectedCount = expectedCounts.get(typeId)
    assert.equal(expectedCandidates.length, expectedCount)
    assert.equal(new Set(expectedCandidates.map(({ values, probabilities }) => probabilityKey(values, probabilities))).size,
      expectedCount, `${typeId} candidate rows stay distinct, ignoring zero-probability rows`)
    const candidateKeys = expectedCandidates.map(({ values, probabilities }) => probabilityKey(values, probabilities))
    if (typeId === 'expectation-calculation') {
      assert.ok(candidateKeys.every((key) => !reusedDistributions.has(key)),
        'expected-value candidates do not repeat body, figure, or inline-exercise distributions')
    }
    const [minimumAnswer, maximumAnswer] = expectedAnswerRanges.get(typeId)
    const answers = expectedCandidates.map(({ answer }) => Number(answer))
    assert.deepEqual([Math.min(...answers), Math.max(...answers)], [minimumAnswer, maximumAnswer])

    const definition = lessonDefinitions.find((item) => item.exerciseId === typeId)
    assert.ok(definition)
    assert.equal(definition.revision, typeId === 'derive-variance' ? 3 : typeId === 'known-mean-variance' ? 2 : 1)
    assert.equal(definition.placement.kind, 'category')
    assert.equal(definition.generation.kind, 'seed')
    assert.equal(definition.generation.minimum, 1)
    assert.equal(definition.generation.maximum, 65535)

    const expectedCandidateKeys = new Set(expectedCandidates.map(({ values, probabilities }) => probabilityKey(values, probabilities)))
    const reachedCandidates = new Set()
    for (let seed = 1; seed <= 65535; seed += 1) {
      const source = generateRandomVariablesExercise(typeId, seed)
      const expectedCandidateIndex = (seed - 1) % expectedCount
      const expected = expectedCandidates[expectedCandidateIndex]
      const actual = distributionFromSource(source)
      const key = probabilityKey(actual.values, actual.probabilities)
      assert.ok(expectedCandidateKeys.has(key), `${typeId} seed ${seed} is a valid unique candidate`)
      assert.deepEqual(actual.values, expected.values, `${typeId} seed ${seed} support values`)
      assert.deepEqual(actual.probabilities, expected.probabilities, `${typeId} seed ${seed} probabilities`)
      assert.ok(actual.probabilities.every((probability) => probability >= 0), `${typeId} seed ${seed} nonnegative probabilities`)
      assert.ok(Math.abs(actual.probabilities.reduce((sum, probability) => sum + probability, 0) - 1) < 1e-12,
        `${typeId} seed ${seed} probabilities sum to one`)

      const moments = weightedMoments(actual.values, actual.probabilities)
      const secondMomentVariance = actual.values.reduce((sum, value, index) =>
        sum + (value ** 2) * actual.probabilities[index], 0) - moments.expectation ** 2
      assert.ok(Math.abs(secondMomentVariance - moments.variance) < 1e-12,
        `${typeId} seed ${seed} variance agrees with E[X²] − E[X]²`)
      assert.equal(source.type, 'numeric')
      assert.equal(source.answers.length, 1)
      assert.equal(source.answers[0], expected.answer, `${typeId} seed ${seed} answer`)
      assert.ok(Number(expected.answer) >= 0, `${typeId} seed ${seed} answer is in its valid range`)
      assert.deepEqual(gradeDecimalAnswer(expected.answer, expected.answer, expected.digits),
        { status: 'graded', isCorrect: true }, `${typeId} seed ${seed} answer passes shared rounding`)
      assert.equal(source.fields[0].roundingDigits, expected.digits, `${typeId} seed ${seed} rounding`)
      assert.equal(source.fields[0].unit, expected.unit, `${typeId} seed ${seed} answer unit`)
      assert.ok(source.steps?.length > 0, `${typeId} seed ${seed} has a solution trace`)
      assert.ok(source.solution.length > 0, `${typeId} seed ${seed} has an explanation`)
      assert.deepEqual(source.reviewSectionRefs, typeId === 'expectation-calculation'
        ? [`${LESSON}#expectation`]
        : typeId === 'known-mean-variance'
          ? [`${LESSON}#variance`]
          : [`${LESSON}#expectation`, `${LESSON}#variance`])

      if (seed <= expectedCount) {
        const { display, grading } = question(typeId, seed)
        assert.deepEqual(distributionFromQuestion(display), actual, `${typeId} candidate ${seed} adapter table`)
        assert.equal(grading.evaluation.type, 'numeric')
        assert.deepEqual(grading.evaluation.answers.map(({ expected: answer, roundingDigits, fieldId }) => ({
          answer, roundingDigits, fieldId,
        })), [{ answer: expected.answer, roundingDigits: expected.digits, fieldId: display.response.fields[0].id }])
        assert.equal(display.response.fields[0].roundingDigits, expected.digits)
        assert.equal(display.response.fields[0].unit, expected.unit)
        assert.ok(!collectKeys(display).some((name) => [
          'evaluation', 'solution', 'expected', 'correctChoiceId', 'explanation', 'steps',
        ].includes(name)), `${typeId} candidate ${seed} display does not leak grading data`)
        assert.deepEqual(display.reviewSectionRefs, source.reviewSectionRefs)
        if (typeId === 'derive-variance') {
          assert.match(display.prompt, /充填量の基準からの差 G（g）/u)
          assert.match(display.table.caption, /充填量の基準からの差 G（g）/u)
          assert.ok(source.steps[0].includes(' gです'))
          assert.ok(source.steps.slice(1).every((step) => step.includes(' g²')))
        }
      }
      reachedCandidates.add(key)
    }
    assert.deepEqual(reachedCandidates, expectedCandidateKeys, `${typeId} reaches each unique candidate`)
    assert.throws(() => generateRandomVariablesExercise(typeId, 0), RangeError)
    assert.throws(() => generateRandomVariablesExercise(typeId, 65536), RangeError)

    for (const seed of [1, expectedCount, 65535]) {
      assert.deepEqual(generateRandomVariablesExercise(typeId, seed),
        generateRandomVariablesExercise(typeId, seed), `${typeId} seed ${seed} is reproducible`)
      assert.deepEqual(question(typeId, seed), question(typeId, seed), `${typeId} adapter seed ${seed} is reproducible`)
    }
  }

  const negativeMean = generateRandomVariablesExercise('derive-variance', 36)
  assert.match(negativeMean.steps[0], /＝−0\.6 gです/u)
  const zeroVariance = generateRandomVariablesExercise('derive-variance', 37)
  assert.equal(zeroVariance.answers[0], '0.00')
  const baseline = question('known-mean-variance', 25)
  assert.equal(baseline.grading.evaluation.answers[0].expected, '0.50')
  const evaluate = (answer) => gradeDecimalAnswer(answer, '0.50', 2)
  assert.deepEqual(evaluate('0.500'), { status: 'graded', isCorrect: true })
  assert.deepEqual(evaluate('0.495'), { status: 'graded', isCorrect: true })
  assert.deepEqual(evaluate('0.4949'), { status: 'graded', isCorrect: false })
  assert.deepEqual(evaluate('0.505'), { status: 'graded', isCorrect: false })
  assert.deepEqual(evaluate(''), { status: 'invalid', reason: 'invalid-answer-format' })
  assert.deepEqual(evaluate('1/2'), { status: 'invalid', reason: 'invalid-answer-format' })
})
