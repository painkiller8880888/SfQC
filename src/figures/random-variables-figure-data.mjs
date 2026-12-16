const defaultValues = Object.freeze([0, 1, 2, 3])

export const UNIFORM_DENSITY_MAX_TICK = 40
export const uniformDensityDefaultTicks = Object.freeze({ a: 10, b: 30 })

const assertTick = (value, name) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`)
  }
  if (!Number.isInteger(value) || value < 0 || value > UNIFORM_DENSITY_MAX_TICK) {
    throw new RangeError(`${name} must be an integer from 0 to ${UNIFORM_DENSITY_MAX_TICK}`)
  }
}

export function getUniformDensityIntervalResult(aTick, bTick) {
  assertTick(aTick, 'aTick')
  assertTick(bTick, 'bTick')

  const lowerTick = Math.min(aTick, bTick)
  const upperTick = Math.max(aTick, bTick)
  const widthTicks = upperTick - lowerTick

  return {
    aTick,
    bTick,
    lowerTick,
    upperTick,
    widthTicks,
    widthMinutes: widthTicks / 10,
    probability: widthTicks / UNIFORM_DENSITY_MAX_TICK,
  }
}

export function formatUniformProbability(widthTicks) {
  assertTick(widthTicks, 'widthTicks')

  const thousandths = widthTicks * 25
  const whole = Math.floor(thousandths / 1000)
  const fractional = String(thousandths % 1000).padStart(3, '0').replace(/0+$/u, '')
  return fractional.length === 0 ? String(whole) : `${whole}.${fractional}`
}

export const processDistributions = Object.freeze([
  Object.freeze({
    id: 'A',
    title: '工程 A（導入の例）',
    values: defaultValues,
    probabilities: Object.freeze([0.3, 0.4, 0.2, 0.1]),
  }),
  Object.freeze({
    id: 'B',
    title: '工程 B',
    values: defaultValues,
    probabilities: Object.freeze([0.1, 0.7, 0.2, 0]),
  }),
  Object.freeze({
    id: 'C',
    title: '工程 C',
    values: defaultValues,
    probabilities: Object.freeze([0.5, 0.1, 0.2, 0.2]),
  }),
])

export function calculateProcessStatistics(probabilities, values = defaultValues) {
  if (!Array.isArray(probabilities) || !Array.isArray(values) || probabilities.length === 0 || probabilities.length !== values.length) {
    throw new TypeError('values and probabilities must be non-empty arrays of equal length')
  }

  let totalProbability = 0
  let expectation = 0
  for (let index = 0; index < probabilities.length; index += 1) {
    const probability = probabilities[index]
    const value = values[index]
    if (typeof probability !== 'number' || !Number.isFinite(probability) || typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError('values and probabilities must contain finite numbers')
    }
    if (probability < 0) throw new RangeError('probabilities must not be negative')
    totalProbability += probability
    expectation += value * probability
  }
  if (Math.abs(totalProbability - 1) > 1e-12) throw new RangeError('probabilities must sum to 1')

  const variance = probabilities.reduce((sum, probability, index) => (
    sum + probability * (values[index] - expectation) ** 2
  ), 0)

  return {
    expectation,
    variance,
    standardDeviation: Math.sqrt(variance),
  }
}
