import { uniformStream } from './lln-data.mjs'

export const samplingSeed = 171
export const samplingRepetitions = 1000
export const samplingSizes = [1, 5, 16, 36]

// Box–Muller draws from a normal population with mean 50 and standard deviation 4.
export function sampleMeans(n) {
  if (!samplingSizes.includes(n)) throw new RangeError('invalid sample size')
  const random = uniformStream(samplingSeed)
  return Array.from({ length: samplingRepetitions }, () => {
    let sum = 0
    for (let i = 0; i < n; i++) {
      sum += 50 + 4 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
    }
    return sum / n
  })
}
