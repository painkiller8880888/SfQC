// Density and upper-tail probabilities for the integer degrees of freedom used in the figures.
function logGamma(z) {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531,
    -176.6150291621406, 12.507343278686905, -0.13857109526572012,
    0.000009984369578019572, 0.00000015056327351493116]
  z -= 1
  let sum = 0.9999999999998099
  for (let i = 0; i < coefficients.length; i++) sum += coefficients[i] / (z + i + 1)
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(sum)
}

function validate(kind, a, b) {
  if (!['t', 'chi-square', 'f'].includes(kind) || !Number.isFinite(a) || a <= 0
    || (kind === 'f' && (!Number.isFinite(b) || b <= 0))) throw new RangeError('invalid distribution')
}

export function samplingDensity(kind, x, a, b = 2) {
  validate(kind, a, b)
  if (kind === 't') {
    return Math.exp(logGamma((a + 1) / 2) - logGamma(a / 2) - 0.5 * Math.log(a * Math.PI)
      - (a + 1) / 2 * Math.log1p(x * x / a))
  }
  if (x < 0) return 0
  if (x === 0) {
    if (a < 2) return Infinity
    if (a > 2) return 0
    return kind === 'chi-square' ? 0.5 : 1
  }
  if (kind === 'chi-square') {
    return Math.exp((a / 2 - 1) * Math.log(x) - x / 2 - a / 2 * Math.log(2) - logGamma(a / 2))
  }
  return Math.exp(a / 2 * Math.log(a / b) + (a / 2 - 1) * Math.log(x)
    - (a + b) / 2 * Math.log1p(a * x / b) - logGamma(a / 2) - logGamma(b / 2) + logGamma((a + b) / 2))
}

// Midpoint integration after a change of variable includes the tail beyond the plot.
export function samplingUpperTail(kind, cut, a, b = 2) {
  validate(kind, a, b)
  if (!Number.isFinite(cut)) throw new RangeError('invalid boundary')
  if (kind !== 't' && cut <= 0) return 1
  if (kind === 't' && cut < 0) return 1 - samplingUpperTail(kind, -cut, a, b)
  const steps = 10000
  let sum = 0
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) / steps
    sum += samplingDensity(kind, cut + u / (1 - u), a, b) / (1 - u) ** 2
  }
  return Math.min(1, Math.max(0, sum / steps))
}

export { sampleMeans } from './sampling-distributions-means.mjs'
