import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { binomialEvent, binomialWeights, exactDecimal, figureProbability, roundedProbability } from '../src/binomial-distribution.mjs'
import { binomialCandidates, binomialInlineDefinitions, binomialTypes, generateBinomialExercise } from '../src/binomial-exercises.mjs'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { createProbabilityChartLayout } from '../src/figures/probability-chart-layout.mjs'

test('probability chart labels fit narrow layouts and retain both endpoints', () => {
  for (const width of [160, 185, 240, 319, 320, 520]) {
    for (let count = 2; count <= 13; count += 1) {
      const layout = createProbabilityChartLayout(width, count)
      assert.equal(layout.ticks[0], 0)
      assert.equal(layout.ticks.at(-1), count - 1)
      assert.equal(layout.positions.length, count)
      assert.ok(layout.positions[0] > layout.left)
      assert.ok(layout.positions.at(-1) < layout.right)
      for (let index = 1; index < layout.ticks.length; index += 1) {
        const distance = layout.positions[layout.ticks[index]] - layout.positions[layout.ticks[index - 1]]
        assert.ok(distance >= 17, `width ${width}, count ${count}: overlapping labels`)
      }
    }
  }
  assert.equal(createProbabilityChartLayout(185, 13).width, 185)
  assert.equal(createProbabilityChartLayout(520, 13).width, 320)
})

test('binomial and Poisson chart grids contrast with both themes while bars remain stronger', () => {
  const chartStyles = readFileSync(new URL('../src/figures/binomial-figures.css', import.meta.url), 'utf8')
  const themeStyles = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const gridStyle = chartStyles.match(/\.binomial-chart \.grid\s*\{([^}]*)\}/)?.[1]
  assert.ok(gridStyle)
  assert.match(gridStyle, /stroke:\s*currentColor/)
  const opacity = Number(gridStyle.match(/opacity:\s*([\d.]+)/)?.[1])
  assert.ok(opacity > 0 && opacity < 1)

  function channels(color) {
    assert.match(color, /^#[\da-f]{6}$/i)
    return color.slice(1).match(/../g).map(channel => parseInt(channel, 16))
  }

  function luminance(color) {
    const linear = color.map(channel => {
      const value = channel / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
  }

  function contrast(first, second) {
    const firstLuminance = luminance(first)
    const secondLuminance = luminance(second)
    return (Math.max(firstLuminance, secondLuminance) + 0.05)
      / (Math.min(firstLuminance, secondLuminance) + 0.05)
  }

  const themes = [
    themeStyles.match(/^:root\s*\{([^}]*)\}/)?.[1],
    themeStyles.match(/:root\[data-theme="dark"\],\s*\.app-shell\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1],
  ]
  for (const theme of themes) {
    assert.ok(theme)
    const token = name => channels(theme.match(new RegExp(`--${name}:\\s*(#[\\da-f]{6});`, 'i'))?.[1] ?? '')
    const foreground = token('text')
    for (const surface of ['page-background', 'surface', 'surface-subtle']) {
      const background = token(surface)
      const grid = foreground.map((channel, index) =>
        Math.round(channel * opacity + background[index] * (1 - opacity)))
      const gridContrast = contrast(grid, background)
      assert.ok(gridContrast >= 3, `${surface} grid contrast: ${gridContrast}`)
      assert.ok(contrast(foreground, background) > gridContrast, `${surface} bars should stand out`)
    }
  }
})

// Enumerate complete sequences independently of the combination formula.
function enumerate(n, tenths) {
  const weights = Array(n + 1).fill(0n)
  for (let sequence = 0; sequence < 2 ** n; sequence += 1) {
    let count = 0
    let weight = 1n
    for (let position = 0; position < n; position += 1) {
      const selected = (sequence >> position) & 1
      count += selected
      weight *= BigInt(selected ? tenths : 10 - tenths)
    }
    weights[count] += weight
  }
  return weights
}

test('all figure states match independent sequence enumeration', () => {
  let states = 0
  for (let n = 1; n <= 10; n += 1) {
    for (const p of [0, 1, 3, 5, 8, 10]) {
      const expected = enumerate(n, p)
      const denominator = 10n ** BigInt(n)
      assert.deepEqual(binomialWeights(n, p).numerators, expected)
      assert.equal(expected.reduce((a, b) => a + b, 0n), denominator)
      let previous = 0n
      for (let k = 0; k <= n; k += 1) {
        for (const mode of ['eq', 'le', 'ge']) {
          const result = binomialEvent(n, p, k, mode)
          const sum = expected.reduce((total, weight, index) =>
            total + ((mode === 'eq' ? index === k : mode === 'le' ? index <= k : index >= k) ? weight : 0n), 0n)
          assert.equal(result.sum, sum)
          assert.equal(result.sum + result.complement, denominator)
          if (mode === 'le') {
            assert.ok(sum >= previous)
            previous = sum
          }
          states += 1
        }
      }
    }
  }
  assert.equal(states, 1170)
  for (const args of [[0, 1], [11, 1], [1.5, 1], [1, -1], [1, 11], [1, 0.5]]) {
    assert.throws(() => binomialWeights(...args), RangeError)
  }
  for (const args of [[2, 1, -1, 'eq'], [2, 1, 3, 'eq'], [2, 1, 0.5, 'eq'], [2, 1, 1, 'bad']]) {
    assert.throws(() => binomialEvent(...args), RangeError)
  }
})

test('exact intermediate values and final half-up rounding agree with grading', () => {
  const result = binomialEvent(5, 1, 1, 'ge')
  assert.equal(exactDecimal(result.sum, result.denominator), '0.40951')
  assert.equal(roundedProbability(result.sum, result.denominator), '0.4095')
  for (const [n, p, k, expected] of [[5, 1, 1, '0.32805'], [5, 3, 4, '0.02835']]) {
    const point = binomialEvent(n, p, k, 'eq')
    assert.equal(exactDecimal(point.sum, point.denominator), expected)
  }
  for (const [value, expected] of [[49999n, '0.5'], [50000n, '0.5'], [50001n, '0.5']]) {
    assert.equal(roundedProbability(value, 100000n, 1), expected)
  }
  assert.equal(roundedProbability(12344n, 100000n), '0.1234')
  assert.equal(roundedProbability(12345n, 100000n), '0.1235')
  assert.equal(roundedProbability(12346n, 100000n), '0.1235')
  assert.equal(figureProbability(1n, 100000n), '<0.0001')
  assert.equal(figureProbability(99999n, 100000n), '>0.9999')
  assert.equal(figureProbability(0n, 100000n), '0')
  assert.equal(figureProbability(100000n, 100000n), '1')
  assert.equal(gradeDecimalAnswer('0.12345', '0.1235', 4).isCorrect, true)
  assert.equal(gradeDecimalAnswer('0.12344', '0.1235', 4).isCorrect, false)
  assert.equal(gradeDecimalAnswer('', '0.1235', 4).status, 'invalid')
})

test('each calculation candidate is reachable and independently checked', () => {
  assert.deepEqual(binomialTypes.slice(1).map(({ typeId }) => binomialCandidates(typeId).length), [153, 103, 114, 25, 25])
  for (const { typeId } of binomialTypes.slice(1)) {
    const candidates = binomialCandidates(typeId)
    assert.ok(candidates.length > 0 && candidates.length < 65535)
    const reached = new Set()
    for (let seed = 1; seed <= 65535; seed += 1) reached.add((seed - 1) % candidates.length)
    assert.equal(reached.size, candidates.length)
    assert.equal(candidates.some(({ n, tenths }) => n === 4 && tenths === 1), false)
    for (const [index, { n, tenths, mode, k }] of candidates.entries()) {
      const question = generateBinomialExercise(typeId, index + 1)
      const weights = enumerate(n, tenths)
      const denominator = 10n ** BigInt(n)
      let numerator
      let divisor = denominator
      if (mode === 'mean' || mode === 'variance') {
        const mean = weights.reduce((total, weight, i) => total + i * Number(weight) / Number(denominator), 0)
        const expected = mode === 'mean' ? mean : weights.reduce((total, weight, i) =>
          total + (i - mean) ** 2 * Number(weight) / Number(denominator), 0)
        assert.ok(Math.abs(Number(question.answers[0]) - expected) < 1e-10)
        continue
      }
      numerator = weights.reduce((total, value, i) =>
        total + ((mode === 'eq' ? i === k : mode === 'le' ? i <= k : i >= k) ? value : 0n), 0n)
      const rounded = (numerator * 20000n + divisor) / (2n * divisor)
      assert.equal(Number(question.answers[0]), Number(rounded) / 10000)
      assert.ok(question.steps.some((step) => step.includes(exactDecimal(numerator, divisor))))
    }
    assert.deepEqual(generateBinomialExercise(typeId, 1), generateBinomialExercise(typeId, 1 + candidates.length))
    assert.doesNotThrow(() => generateBinomialExercise(typeId, 65535))
    assert.throws(() => generateBinomialExercise(typeId, 0), RangeError)
    assert.throws(() => generateBinomialExercise(typeId, 65536), RangeError)
  }
})

test('adopted calculation examples agree with independent enumeration', () => {
  const cases = [
    [6, 5, 3, 'eq', '0.3125'],
    [4, 2, 1, 'le', '0.8192'],
    [5, 5, 4, 'ge', '0.1875'],
  ]
  for (const [n, p, k, mode, expected] of cases) {
    const weights = enumerate(n, p)
    const sum = weights.reduce((total, value, i) =>
      total + ((mode === 'eq' ? i === k : mode === 'le' ? i <= k : i >= k) ? value : 0n), 0n)
    assert.equal(exactDecimal(sum, 10n ** BigInt(n)), expected)
  }
  const weights = enumerate(10, 1)
  const denominator = Number(10n ** 10n)
  const mean = weights.reduce((total, weight, i) => total + i * Number(weight) / denominator, 0)
  const variance = weights.reduce((total, weight, i) => total + (i - mean) ** 2 * Number(weight) / denominator, 0)
  assert.ok(Math.abs(mean - 1) < 1e-10)
  assert.ok(Math.abs(variance - 0.9) < 1e-10)
  assert.equal(20 * 0.15 * 0.85, 2.55)
})

test('registered questions use the shared contract and review routes', () => {
  for (const { typeId, minimum, maximum } of binomialTypes) {
    for (const input of [minimum, maximum]) {
      const instance = generateLessonExercise('binomial-distribution', typeId, input)
      assert.ok(getExerciseQuestionDisplay(instance).reviewSectionRefs.length)
      assert.deepEqual(instance, generateLessonExercise('binomial-distribution', typeId, input))
    }
  }
})

test('binomial choice feedback identifies each selected misconception', () => {
  const inlineQuestions = binomialInlineDefinitions
    .map((definition) => definition.generation.question)
    .filter((question) => question.display.response.type === 'choice')
  const judgments = Array.from({ length: 4 }, (_, index) => ({
    solution: generateBinomialExercise('binomial-judgment', index),
  }))
  const feedbackTopics = [
    ['残りの構成', '各回の確率', '試行回数'],
    ['積の計算', '位置を選ぶ数'],
    ['境界', '重なる整数'],
    ['観測値', '期待値が変わる'],
    ['周辺確率', '独立性'],
    ['平均の確率', '二値'],
    ['観測値', '整数とは限りません'],
    ['境界', '余事象全体'],
  ]
  for (const [index, question] of [...inlineQuestions, ...judgments].entries()) {
    const solution = question.solution
    const feedback = solution.choiceFeedback
    assert.equal(feedback.length, feedbackTopics[index].length)
    assert.equal(new Set(feedback.map((item) => item.misconception)).size, feedback.length)
    for (const [position, item] of feedback.entries()) {
      assert.ok(item.misconception.includes(feedbackTopics[index][position]))
      assert.ok(item.reviewSectionRefs.length > 0)
    }
  }
})
