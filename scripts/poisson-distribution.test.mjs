import assert from 'node:assert/strict'
import test from 'node:test'
import { poissonPoint, poissonEvent, binomialPoissonComparison } from '../src/poisson-distribution.mjs'
import { poissonCandidates, generatePoissonExercise, poissonInlineDefinitions } from '../src/poisson-exercises.mjs'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'

function independentPoint(lambda, k) {
  let factorial = 1
  for (let i = 2; i <= k; i++) factorial *= i
  return Math.exp(-lambda) * lambda ** k / factorial
}
function independentEvent(lambda, k, mode) {
  if (mode === 'eq') return independentPoint(lambda, k)
  let sum = 0
  for (let i = 0; i <= (mode === 'le' ? k : k - 1); i++) sum += independentPoint(lambda, i)
  return mode === 'le' ? sum : 1 - sum
}
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, a + ' vs ' + b)

test('Poisson point, cumulative, boundary and complement contracts', () => {
  for (const args of [[-1,0],[1,-1],[1,.5],[NaN,0],[Infinity,0]]) assert.throws(() => poissonPoint(...args), RangeError)
  assert.throws(() => poissonEvent(1, 1, 'bad'), RangeError)
  assert.equal(poissonPoint(0,0), 1)
  assert.equal(poissonPoint(0,1), 0)
  for (const lambda of [0,.5,1,2,3.5,4,8]) {
    let previous = 0
    for (let k = 0; k <= 12; k++) {
      close(poissonPoint(lambda,k), independentPoint(lambda,k))
      const le = poissonEvent(lambda,k,'le')
      assert.ok(le >= previous)
      previous = le
      close(le, independentEvent(lambda,k,'le'))
      close(poissonEvent(lambda,k,'ge'), independentEvent(lambda,k,'ge'))
      close(le + poissonEvent(lambda,k+1,'ge'), 1)
    }
    close(poissonEvent(lambda,12,'le') + poissonEvent(lambda,13,'ge'), 1)
  }
  close(poissonEvent(2,3,'eq'), Math.exp(-2)*8/6)
  close(poissonEvent(2,2,'le'), 5*Math.exp(-2))
  close(poissonEvent(2,3,'ge'), 1-5*Math.exp(-2))
  assert.ok(poissonEvent(2,8,'ge') > 0)
})

test('binomial approximation compares full point support and the same tail', () => {
  const expected = [[4,'0.1043','0.0935'],[5,'0.0749','0.0690'],[10,'0.0313','0.0302'],
    [20,'0.0145','0.0143'],[50,'0.0056','0.0055'],[200,'0.0014','0.0014']]
  for (const [n, max, tail] of expected) {
    const result = binomialPoissonComparison(n)
    assert.ok(result.points.length >= 9)
    for (let k = 0; k <= 8; k++) {
      close(result.points[k].poi, independentPoint(2, k))
      if (k > n) assert.equal(result.points[k].bin, 0)
    }
    const p = 2/n
    let largest = 0
    let choose = 1
    for (let k = 0; k <= n+1; k++) {
      const bin = k <= n ? choose * p**k * (1-p)**(n-k) : 0
      const poi = independentPoint(2,k)
      close(result.points[k].bin, bin)
      close(result.points[k].poi, poi)
      largest = Math.max(largest, Math.abs(bin-poi))
      choose = choose * (n-k)/(k+1)
    }
    close(result.maxDifference, largest)
    close(result.tailDifference, Math.abs((1-p)**n + n*p*(1-p)**(n-1) - 3*Math.exp(-2)))
    assert.equal(result.maxDifference.toFixed(4), max)
    assert.equal(result.tailDifference.toFixed(4), tail)
  }
  assert.throws(() => binomialPoissonComparison(3), RangeError)
})

test('all candidates are reachable, repeatable, rounded consistently and graded', () => {
  assert.equal(poissonInlineDefinitions.length, 9)
  assert.ok(!poissonCandidates('poisson-below').some(c => c.lambda === 3.5 && c.k === 7))
  for (const type of ['poisson-point','poisson-below','poisson-above','poisson-mean']) {
    const candidates = poissonCandidates(type)
    assert.ok(candidates.length > 0 && candidates.length < 65535)
    for (const [i, {lambda,k,mode}] of candidates.entries()) {
      const question = generatePoissonExercise(type,i+1)
      assert.deepEqual(question, generatePoissonExercise(type,i+1))
      const value = mode === 'mean' ? lambda : independentEvent(lambda,k,mode)
      const expected = Number(value.toFixed(4))
      assert.equal(Number(question.answers[0]), expected)
      assert.equal(gradeDecimalAnswer(String(expected), question.answers[0], 4).isCorrect, true)
      if (mode !== 'mean') {
        assert.ok(value >= .0001 && value <= .9999)
        const presented = Number(Math.exp(-lambda).toFixed(6))
        assert.equal(gradeDecimalAnswer(String(presented), question.answers[0], 4).isCorrect, false)
        let factor = 0
        const indices = mode === 'eq' ? [k] : Array.from({length: mode === 'le' ? k + 1 : k}, (_, j) => j)
        for (const j of indices) {
          let factorial = 1
          for (let d = 2; d <= j; d++) factorial *= d
          factor += lambda ** j / factorial
        }
        const fromPresented = mode === 'ge' ? 1 - presented * factor : presented * factor
        assert.equal(gradeDecimalAnswer(fromPresented.toFixed(4), question.answers[0], 4).isCorrect, true)
      } else {
        assert.ok(lambda * 2 > 1)
        assert.match(question.prompt, /発生率が0.5件\/m²、検査面積が/u)
      }
    }
    assert.deepEqual(generatePoissonExercise(type,65535), generatePoissonExercise(type,(65534 % candidates.length)+1))
    assert.throws(() => generatePoissonExercise(type,0), RangeError)
  }
  for (let i=0;i<4;i++) assert.deepEqual(generatePoissonExercise('poisson-judgment',i), generatePoissonExercise('poisson-judgment',i))
})
