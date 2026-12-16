export const probabilityDefectiveProductIds = Object.freeze([5, 14, 17, 20])
export const probabilitySimulationSeed = 20261215

export const probabilityProducts = Object.freeze(Array.from({ length: 20 }, (_, index) => {
  const number = index + 1
  return Object.freeze({
    id: `P-${String(number).padStart(2, '0')}`,
    line: number <= 12 ? 'L1' : 'L2',
    defective: probabilityDefectiveProductIds.includes(number),
  })
}))

const eventPredicates = Object.freeze({
  A: (product) => product.line === 'L2',
  D: (product) => product.defective,
  'A-intersection-D': (product) => product.line === 'L2' && product.defective,
  'A-union-D': (product) => product.line === 'L2' || product.defective,
  'D-complement': (product) => !product.defective,
  L1: (product) => product.line === 'L1',
})

const conditionPredicates = Object.freeze({
  none: () => true,
  A: (product) => product.line === 'L2',
  D: (product) => product.defective,
  L1: (product) => product.line === 'L1',
})

export const probabilityEventDefinitions = Object.freeze([
  Object.freeze({ id: 'A', label: 'A：L2製' }),
  Object.freeze({ id: 'D', label: 'D：不適合品' }),
  Object.freeze({ id: 'A-intersection-D', label: 'A ∩ D：L2製かつ不適合品' }),
  Object.freeze({ id: 'A-union-D', label: 'A ∪ D：L2製または不適合品' }),
  Object.freeze({ id: 'D-complement', label: 'Dᶜ：適合品' }),
])

export const conditionalEventDefinitions = Object.freeze([
  Object.freeze({ id: 'D', label: 'D：不適合品' }),
  Object.freeze({ id: 'A', label: 'A：L2製' }),
  Object.freeze({ id: 'L1', label: 'L1製' }),
])

export const probabilityConditionDefinitions = Object.freeze([
  Object.freeze({ id: 'none', label: '条件なし：全体20個' }),
  Object.freeze({ id: 'A', label: '条件A：L2製' }),
  Object.freeze({ id: 'D', label: '条件D：不適合品' }),
  Object.freeze({ id: 'L1', label: '条件：L1製' }),
])

function predicateFor(predicates, id, kind) {
  const predicate = predicates[id]
  if (!predicate) throw new RangeError(`Unknown probability ${kind}: ${id}`)
  return predicate
}

export function probabilityEventCount(eventId) {
  const predicate = predicateFor(eventPredicates, eventId, 'event')
  return probabilityProducts.filter(predicate).length
}

export function probabilityEventProductIds(eventId) {
  const predicate = predicateFor(eventPredicates, eventId, 'event')
  return probabilityProducts.filter(predicate).map(({ id }) => id)
}

export function probabilityConditionProductIds(conditionId) {
  const predicate = predicateFor(conditionPredicates, conditionId, 'condition')
  return probabilityProducts.filter(predicate).map(({ id }) => id)
}

export function conditionalProbabilityCounts(eventId, conditionId) {
  const event = predicateFor(eventPredicates, eventId, 'event')
  const condition = predicateFor(conditionPredicates, conditionId, 'condition')
  const conditionCount = probabilityProducts.filter(condition).length
  const eventCount = probabilityProducts.filter((product) => condition(product) && event(product)).length
  return { conditionCount, eventCount }
}

export function probabilityOverviewRows() {
  const rows = ['L1', 'L2'].map((line) => {
    const products = probabilityProducts.filter((product) => product.line === line)
    const defective = products.filter((product) => product.defective).length
    return [line, String(defective), String(products.length - defective), String(products.length)]
  })
  const defectiveCount = probabilityProducts.filter((product) => product.defective).length
  rows.push(['合計', String(defectiveCount), String(probabilityProducts.length - defectiveCount), String(probabilityProducts.length)])
  return rows
}

export function formatProbabilityRatio(numerator, denominator) {
  if (!Number.isSafeInteger(numerator) || numerator < 0
    || !Number.isSafeInteger(denominator) || denominator <= 0 || numerator > denominator) {
    throw new RangeError('Probability ratio requires 0 <= numerator <= denominator and denominator > 0')
  }

  const divisor = greatestCommonDivisor(numerator, denominator)
  const reducedDenominator = denominator / divisor
  let factors = reducedDenominator
  while (factors % 2 === 0) factors /= 2
  while (factors % 5 === 0) factors /= 5
  const fraction = `${numerator}/${denominator}`
  const value = numerator / denominator

  return factors === 1
    ? `${fraction} ＝ ${String(value)}`
    : `${fraction} ≒ ${(Math.round(value * 1000) / 1000).toFixed(3)}（小数第4位を四捨五入）`
}

export function simulateProbabilitySample(trialCount, seed = probabilitySimulationSeed) {
  if (!Number.isSafeInteger(trialCount) || trialCount < 0) {
    throw new RangeError('Probability simulation trial count must be a non-negative safe integer')
  }
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('Probability simulation seed must be an unsigned 32-bit integer')
  }

  let state = seed | 0
  let defectiveCount = 0
  const points = []
  for (let trial = 1; trial <= trialCount; trial += 1) {
    state = (state + 0x6D2B79F5) | 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    const random = ((value ^ (value >>> 14)) >>> 0) / 4294967296
    const selected = probabilityProducts[Math.floor(random * probabilityProducts.length)]
    if (selected.defective) defectiveCount += 1
    points.push(Object.freeze({ trial, defectiveCount, observedRate: defectiveCount / trial }))
  }
  return Object.freeze(points)
}

function greatestCommonDivisor(left, right) {
  let a = left
  let b = right
  while (b !== 0) [a, b] = [b, a % b]
  return a || 1
}
