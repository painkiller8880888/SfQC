import assert from 'node:assert/strict'
import test from 'node:test'
import { sampleMeans, samplingDensity, samplingUpperTail } from '../src/sampling-distributions.mjs'
import { samplingSizes, samplingRepetitions, samplingSeed } from '../src/sampling-distributions-means.mjs'
import { generateSamplingDistributionExercise } from '../src/sampling-distributions-exercises.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseQuestionDisplay, getExerciseGradingData } from '../src/lesson-contract.mjs'
import { gradeDecimalAnswer, gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'

const close = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)

test('normal samples repeat the documented stream and fit the plotted range', () => {
  for (const n of samplingSizes) {
    let state = BigInt(samplingSeed)
    const next = () => {
      state = (1664525n * state + 1013904223n) % 4294967296n
      return (Number(state) + 0.5) / 4294967296
    }
    const values = sampleMeans(n)
    assert.equal(values.length, samplingRepetitions)
    for (const actual of values) {
      let total = 0
      for (let i = 0; i < n; i++) total += 50 + 4 * Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next())
      close(actual, total / n)
    }
    assert.deepEqual(values, sampleMeans(n))
    const bins = Array(32).fill(0)
    for (const value of values) if (value >= 34 && value < 66) bins[Math.floor(value - 34)]++
    assert.ok(bins.every(count => count / samplingRepetitions <= 0.7))
  }
  assert.throws(() => sampleMeans(0))
  close(8 ** 2 / 16, 4)
  close(8 / Math.sqrt(16), 2)
  const fullPopulationMeans = [[0, 2], [2, 0]].map(values => (values[0] + values[1]) / 2)
  assert.deepEqual(fullPopulationMeans, [1, 1])
})

test('density and upper tails agree with independent special cases and reciprocal F', () => {
  for (const x of [-3, -1, 0, 1, 3]) {
    close(samplingDensity('t', x, 1), 1 / (Math.PI * (1 + x * x)))
    close(samplingUpperTail('t', x, 1), 0.5 - Math.atan(x) / Math.PI)
  }
  for (const x of [0, 1, 2, 5, 10]) {
    close(samplingDensity('chi-square', x, 2), 0.5 * Math.exp(-x / 2))
    close(samplingUpperTail('chi-square', x, 2), Math.exp(-x / 2))
    close(samplingUpperTail('f', x, 2, 2), 1 / (1 + x))
  }
  for (const x of [0.25, 1, 4]) {
    close(samplingUpperTail('f', x, 6, 12) + samplingUpperTail('f', 1 / x, 12, 6), 1)
  }
  assert.equal(samplingDensity('chi-square', -1, 2), 0)
  assert.equal(samplingUpperTail('chi-square', -1, 2), 1)
  assert.equal(samplingUpperTail('f', -1, 2, 2), 1)
  for (const kind of ['t', 'chi-square', 'f']) assert.throws(() => samplingUpperTail(kind, 1, 0))
  assert.throws(() => samplingDensity('f', 1, 2, 0))
  assert.throws(() => samplingUpperTail('t', Infinity, 2))
})

test('shared decimal grading respects the probability rounding boundaries', () => {
  const chi = String(Math.exp(-5 / 2))
  for (const [answer, expected, correct] of [
    ['0.0815', chi, true], ['0.0825', chi, false], ['0.7995', '0.8', true], ['0.8005', '0.8', false],
  ]) assert.equal(gradeDecimalAnswer(answer, expected, 3).isCorrect, correct)
})

test('all generated inputs use distinct data from worked examples and correct answers', () => {
  const types = ['sampling-distribution-se', 'sampling-distribution-chi', 'sampling-distribution-f']
  const seen = types.map(() => new Set())
  for (let seed = 1; seed <= 65535; seed++) {
    for (const [index, type] of types.entries()) {
      const question = generateSamplingDistributionExercise(type, seed)
      seen[index].add(question.prompt)
      const numbers = question.prompt.match(/\d+(?:\.\d+)?/gu).map(Number)
      if (index === 0) {
        const sigma = Number(question.prompt.match(/母標準偏差は (\d+)/u)[1])
        const n = Number(question.prompt.match(/標本数は (\d+)/u)[1])
        assert.ok(sigma !== 8 || n !== 16)
        close(Number(question.answers[0]), sigma / Math.sqrt(n))
      } else {
        const x = Number(question.prompt.match(index === 1 ? /P\(Q>(\d+)\)/u : /P\(F≤(\d+)\)/u)[1])
        assert.ok(index === 1 ? ![3, 5].includes(x) : ![3, 4].includes(x))
        close(Number(question.answers[0]), index === 1 ? Math.exp(-x / 2) : x / (1 + x))
      }
      assert.ok(numbers.length > 0)
    }
  }
  assert.deepEqual(seen.map(set => set.size), [20, 5, 4])
  for (const type of types) {
    assert.deepEqual(generateSamplingDistributionExercise(type, 1), generateSamplingDistributionExercise(type, 1))
    assert.throws(() => generateSamplingDistributionExercise(type, 0))
    assert.throws(() => generateSamplingDistributionExercise(type, 65536))
  }
})

test('figure controls do not display answers to fixed or generated numeric questions', () => {
  const answers = new Set(['2', String(1 / 6), String(Math.exp(-2.5)), '0.8'])
  for (let seed = 1; seed <= 65535; seed++) {
    for (const type of ['sampling-distribution-se', 'sampling-distribution-chi', 'sampling-distribution-f']) {
      answers.add(generateSamplingDistributionExercise(type, seed).answers[0])
    }
  }
  const displayed = []
  for (const kind of ['t', 'chi-square', 'f']) {
    for (const a of [2, 6, 12]) {
      for (const b of kind === 'f' ? [2, 6, 12] : [2]) {
        for (const cut of [1, 2, 3]) {
          const upper = samplingUpperTail(kind, cut, a, b)
          displayed.push(upper.toFixed(4), (1 - upper).toFixed(4))
        }
      }
    }
  }
  for (const n of samplingSizes) {
    const values = sampleMeans(n)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length
    displayed.push(mean.toFixed(3), variance.toFixed(3), (16 / n).toFixed(3), (4 / Math.sqrt(n)).toFixed(3))
  }
  for (const answer of answers) {
    for (const value of displayed) {
      assert.equal(gradeDecimalAnswer(value, answer, 3).isCorrect, false, value + ' / ' + answer)
    }
  }
})

test('registered questions have complete explanations and review links', () => {
  const lesson = lessonRegistry.lessons.find(item => item.lessonId === 'sampling-distributions')
  assert.equal(lesson.availability, 'included')
  assert.deepEqual(lesson.declaredSectionIds, ['common', 't', 'chi-square', 'f'])
  const definitions = lessonRegistry.exerciseCatalog.definitions.filter(item => item.lessonId === lesson.lessonId)
  for (const definition of definitions) {
    const generation = definition.generation
    const inputs = generation.kind === 'fixed' ? [undefined] : generation.kind === 'index'
      ? Array.from({ length: generation.maximum + 1 }, (_, i) => i) : [1, 2, 65535]
    for (const input of inputs) {
      const instance = generateLessonExercise(lesson.lessonId, definition.exerciseId, input)
      const display = getExerciseQuestionDisplay(instance)
      const { evaluation, solution } = getExerciseGradingData(instance)
      assert.ok(display.reviewSectionRefs.length)
      assert.ok(solution.explanation)
      assert.ok(solution.steps.length)
      if (evaluation.type === 'choice') {
        assert.equal(solution.choiceFeedback.length, display.response.choices.length - 1)
        assert.ok(solution.choiceFeedback.every(item => item.reviewSectionRefs.length))
      } else {
        assert.ok(solution.numericErrorHint)
        assert.match(solution.numericErrorHint, /「確認する節」/u)
        assert.ok(solution.steps.every(step => step !== solution.explanation))
        assert.equal(display.response.fields[0].roundingDigits, evaluation.answers[0].roundingDigits)
      }
    }
  }
})

test('lesson references and sample-mean figure identify their units and sources', () => {
  const lesson = lessonRegistry.lessons.find(item => item.lessonId === 'sampling-distributions')
  const figure = lesson.figures.find(item => item.figureId === 'sample-means')
  assert.deepEqual(figure.variables.map(variable => variable.unit), ['g', '1/g'])
  assert.deepEqual(figure.axes.map(axis => axis.label), ['標本平均（g）', '密度（1/g）'])
  for (const page of ['eda3664.htm', 'eda3665.htm', 'eda3666.htm']) {
    const reference = lesson.references.find(item => item.url.endsWith(page))
    assert.ok(reference)
    assert.match(reference.details, /確認日 2026-12-23/u)
  }
  const fText = lesson.sections.find(section => section.sectionId === 'f').blocks
    .filter(block => block.kind === 'paragraph').flatMap(block => block.parts.map(part => part.text)).join(' ')
  assert.match(fText, /累積確率 P\(F≤x\) か上側確率 P\(F>x\)/u)
  assert.match(fText, /1−p/u)
})

test('the fixed standard error uses integer grading and differs from the worked example', () => {
  const instance = generateLessonExercise('sampling-distributions', 'sampling-mean-se')
  const display = getExerciseQuestionDisplay(instance)
  const { evaluation } = getExerciseGradingData(instance)
  assert.match(display.prompt, /10 g、標本数が25/u)
  assert.match(display.prompt, /整数/u)
  assert.equal(display.response.fields[0].integer, true)
  assert.equal(evaluation.answers[0].integer, true)
  const grade = answer => gradeNumericExerciseAnswers(display.response.fields, evaluation.answers, { 'answer-1': answer })
  assert.deepEqual(grade('2'), { status: 'graded', isCorrect: true })
  assert.deepEqual(grade('3'), { status: 'graded', isCorrect: false })
  for (const answer of ['1.5', '1.6', '2.4', '2.49']) {
    assert.deepEqual(grade(answer), { status: 'invalid', reason: 'invalid-answer-format' })
  }
})

test('distribution judgment links preserve the answer until grading', () => {
  const first = generateSamplingDistributionExercise('sampling-distribution-judgment', 0)
  assert.deepEqual(first.reviewSectionRefs, ['random-variables#distribution'])
  for (const index of [1, 2]) {
    const question = generateSamplingDistributionExercise('sampling-distribution-judgment', index)
    assert.deepEqual(question.reviewSectionRefs, ['sampling-distributions#common'])
    assert.ok(question.choiceFeedback.every(item =>
      item.reviewSectionRefs.some(reference => reference !== 'sampling-distributions#common')))
  }
})
