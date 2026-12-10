export const shaftDiameters = Object.freeze([
  10.03, 9.98, 10.01, 9.97, 10.02, 10.00, 9.99, 10.04, 9.96, 10.01,
  10.00, 9.98, 10.02, 10.03, 9.99, 10.00, 9.97, 10.01, 10.02, 9.97,
])

export const shaftSamples = Object.freeze([
  [1, 8, 16, 18],
  [11, 15, 16, 20],
  [2, 3, 13, 15],
  [4, 6, 7, 9],
  [6, 14, 15, 19],
].map((sample) => Object.freeze(sample)))

export function shaftSampleMean(sample) {
  return sample.reduce((sum, id) => sum + shaftDiameters[id - 1], 0) / sample.length
}
