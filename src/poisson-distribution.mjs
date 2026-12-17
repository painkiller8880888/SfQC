/** @param {number} lambda @param {number} k */
export function poissonPoint(lambda, k) {
  if (!Number.isFinite(lambda) || lambda < 0 || !Number.isInteger(k) || k < 0) throw new RangeError('Invalid Poisson parameters')
  if (lambda === 0) return k === 0 ? 1 : 0
  let p = Math.exp(-lambda)
  for (let i = 1; i <= k; i++) p *= lambda / i
  return p
}

/** @param {number} lambda @param {number} k @param {string} mode */
export function poissonEvent(lambda, k, mode) {
  if (!['eq', 'le', 'ge'].includes(mode)) throw new RangeError('Invalid event')
  const point = poissonPoint(lambda, k)
  if (mode === 'eq') return point
  if (mode === 'ge' && k === 0) return 1
  let sum = 0
  for (let i = 0; i <= (mode === 'le' ? k : k - 1); i++) sum += poissonPoint(lambda, i)
  return mode === 'le' ? Math.min(1, sum) : Math.max(0, 1 - sum)
}

/** @param {number} n */
export function binomialPoissonComparison(n) {
  if (![4, 5, 10, 20, 50, 200].includes(n)) throw new RangeError('Invalid n')
  const p = 2 / n
  let bin = (1 - p) ** n
  let maxDifference = 0
  /** @type {{bin: number, poi: number}[]} */
  const points = []
  for (let k = 0; k <= Math.max(n + 1, 8); k++) {
    const poi = poissonPoint(2, k)
    maxDifference = Math.max(maxDifference, Math.abs(bin - poi))
    points.push({ bin, poi })
    bin = k < n ? bin * (n - k) / (k + 1) * p / (1 - p) : 0
  }
  const binTail = 1 - (1 - p) ** n - n * p * (1 - p) ** (n - 1)
  const poiTail = 1 - 3 * Math.exp(-2)
  return { points, maxDifference, binTail, poiTail, tailDifference: Math.abs(binTail - poiTail) }
}
