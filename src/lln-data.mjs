// A fixed 32-bit generator, with uniforms strictly between zero and one.
export function uniformStream(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return (state + .5) / 4294967296
  }
}

export const llnSeed = 170169
export const cltSeed = 169170
export const sampleSizes = [1, 2, 5, 10, 30, 100]
export const repetitions = 2000
export const histogramDensityMax = .8
export const plotColors = {background:'#ffffff', ink:'#243447', curve:'#005a9c', bar:'#e7b84a', edge:'#694400'}
export function cumulativeMeans() {
  const next = uniformStream(llnSeed)
  let sum = 0
  return Array.from({length: 100}, (_, i) => {
    sum += -Math.log(next())
    return sum / (i + 1)
  })
}
export function standardizedMeans(n) {
  if (!sampleSizes.includes(n)) throw new RangeError('invalid sample size')
  const next = uniformStream(cltSeed)
  return Array.from({length: repetitions}, () => {
    let sum = 0
    for (let i = 0; i < n; i++) sum += -Math.log(next())
    return (sum - n) / Math.sqrt(n)
  })
}
export function histogram(values) {
  const min = -4, max = 4, width = .5
  const counts = Array(16).fill(0)
  let below = 0, above = 0
  for (const x of values) {
    if (x < min) below++
    else if (x >= max) above++
    else counts[Math.floor((x-min)/width)]++
  }
  return {below, above, bins: counts.map((count, i) => ({
    left: min+i*width, count, density: count / (values.length*width),
  }))}
}
export const normalDensity = z => Math.exp(-z*z/2) / Math.sqrt(2*Math.PI)
