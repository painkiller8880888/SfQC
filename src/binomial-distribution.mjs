/** Binomial probabilities use integer tenths for the supported figure and exercise parameters. */
export function binomialWeights(n, tenths) {
  if (!Number.isInteger(n) || n < 1 || n > 10 || !Number.isInteger(tenths) || tenths < 0 || tenths > 10) {
    throw new RangeError('n must be 1–10 and p must be an integer number of tenths from 0 to 10')
  }
  const denominator = 10n ** BigInt(n)
  let combinations = 1n
  const numerators = []
  for (let k = 0; k <= n; k += 1) {
    numerators.push(combinations * BigInt(tenths) ** BigInt(k) * BigInt(10 - tenths) ** BigInt(n - k))
    combinations = combinations * BigInt(n - k) / BigInt(k + 1)
  }
  return { numerators, denominator }
}

export function binomialEvent(n, tenths, k, mode) {
  if (!Number.isInteger(k) || k < 0 || k > n || !['eq', 'le', 'ge'].includes(mode)) {
    throw new RangeError('Invalid binomial event')
  }
  const { numerators, denominator } = binomialWeights(n, tenths)
  const selected = numerators.map((_, index) => mode === 'eq' ? index === k : mode === 'le' ? index <= k : index >= k)
  const sum = numerators.reduce((total, value, index) => total + (selected[index] ? value : 0n), 0n)
  const complement = numerators.reduce((total, value, index) => total + (selected[index] ? 0n : value), 0n)
  return { numerators, denominator, selected, sum, complement }
}

export function exactDecimal(numerator, denominator) {
  const digits = String(denominator).length - 1
  const padded = String(numerator).padStart(digits + 1, '0')
  if (!digits) return padded
  return `${padded.slice(0, -digits)}.${padded.slice(-digits)}`.replace(/\.?0+$/u, '') || '0'
}

export function roundedProbability(numerator, denominator, digits = 4) {
  const scale = 10n ** BigInt(digits)
  const rounded = (numerator * scale * 2n + denominator) / (2n * denominator)
  return exactDecimal(rounded, scale)
}

export function figureProbability(numerator, denominator) {
  if (numerator === 0n) return '0'
  if (numerator === denominator) return '1'
  if (numerator * 10000n < denominator) return '<0.0001'
  if (numerator * 10000n > 9999n * denominator) return '>0.9999'
  const rounded = roundedProbability(numerator, denominator)
  return roundedDecimalIsExact(numerator, denominator, rounded) ? rounded : `≈${rounded}`
}

function roundedDecimalIsExact(numerator, denominator, decimal) {
  const [whole, fraction = ''] = decimal.split('.')
  return BigInt(whole + fraction) * denominator === numerator * 10n ** BigInt(fraction.length)
}
