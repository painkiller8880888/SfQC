/** Standard normal upper tail, evaluated without subtracting a CDF near 1. */
export function normalSurvival(z) {
  if (!Number.isFinite(z)) throw new RangeError('z must be finite')
  const x = Math.abs(z) / Math.SQRT2
  let erfc
  if (x < 2.5) {
    let sum = x, term = x
    for (let k = 1; k < 200; k++) {
      term *= -x * x / k
      sum += term / (2 * k + 1)
      if (Math.abs(term) < 1e-18) break
    }
    erfc = 1 - 2 * sum / Math.sqrt(Math.PI)
  } else {
    let fraction = 0
    for (let k = 80; k >= 1; k--) fraction = (k / 2) / (x + fraction)
    erfc = Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + fraction)
  }
  const tail = erfc / 2
  return z < 0 ? 1 - tail : tail
}

export function normalCdf(z) {
  if (!Number.isFinite(z)) throw new RangeError('z must be finite')
  return normalSurvival(-z)
}

export function standardize(x, mu, sigma) {
  if (![x, mu, sigma].every(Number.isFinite) || sigma <= 0) throw new RangeError('finite values and positive sigma required')
  const z = (x - mu) / sigma
  if (!Number.isFinite(z)) throw new RangeError('standardized value overflow')
  return z
}

export function normalDensity(x, mu = 0, sigma = 1) {
  const z = standardize(x, mu, sigma)
  return Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) / sigma
}

export function normalInterval(a, b) {
  if (![a, b].every(Number.isFinite) || a > b) throw new RangeError('ordered finite endpoints required')
  if (a === b) return 0
  const width = b - a
  // For nearby endpoints, integrate locally to avoid cancellation between CDFs.
  if (width * Math.max(1, Math.abs(a), Math.abs(b)) < 0.001) {
    const mid = a + width / 2
    return width * (normalDensity(a) + 4 * normalDensity(mid) + normalDensity(b)) / 6
  }
  return Math.max(0, a >= 0 ? normalSurvival(a) - normalSurvival(b) : normalCdf(b) - normalCdf(a))
}

export function normalRegion(z, mode) {
  if (!Number.isFinite(z) || z < 0) throw new RangeError('nonnegative finite z required')
  const tail = normalSurvival(z)
  if (mode === 'right' || mode === 'left') return tail
  if (mode === 'two') return 2 * tail
  if (mode === 'middle') return normalInterval(-z, z)
  throw new RangeError('unknown region')
}

export function normalTableValue(z) {
  return Number(normalCdf(z).toFixed(4))
}
