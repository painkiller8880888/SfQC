export function createProbabilityChartLayout(containerWidth, count) {
  const width = Math.min(320, Math.max(160, Math.floor(containerWidth)))
  const left = width < 320 ? 30 : 38
  const right = width < 320 ? width - 5 : 298
  const step = (right - left) / count
  const positions = Array.from({ length: count }, (_, index) => left + step * (index + 0.5))
  const ticks = []
  for (let index = 0; index < count; index += step < 17 ? 2 : 1) {
    ticks.push(index)
  }
  const last = count - 1
  if (ticks.at(-1) !== last) {
    if (positions[last] - positions[ticks.at(-1)] < 17) ticks.pop()
    ticks.push(last)
  }
  return { width, left, right, step, positions, ticks }
}
