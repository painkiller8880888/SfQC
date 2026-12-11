import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  buildSampleMeanHistogram,
  createSampleMeanPlotLayout,
  createSamplingRandom,
  drawSamplingDesign,
  formatCentiMm,
  formatMeanMm,
  limitHistogramDots,
  placeHistogramLabels,
  roundMeanCentiMm,
  sampleMeanCentiMm,
  sampleWithoutReplacement,
  samplingDesigns,
  samplingLot,
  samplingLotMeanCentiMm,
  summarizeSampleMeans,
} from '../src/figures/sampling-figure-data.mjs'

const samplingFigureStyles = readFileSync(new URL('../src/figures/sampling-figures.css', import.meta.url), 'utf8')

function cssVariable(block, name) {
  const match = block.match(new RegExp(`--${name}:\\s*([^;]+);`))
  assert.ok(match, `expected --${name} in the sampling figure styles`)
  return match[1].trim()
}

function relativeLuminance(color) {
  const channels = color.match(/[\da-f]{2}/gi).map((channel) => parseInt(channel, 16) / 255)
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(foreground, background) {
  const foregroundLuminance = relativeLuminance(foreground)
  const backgroundLuminance = relativeLuminance(background)
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
    / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
}

const machineA = [5008, 5012, 5010, 5014, 5006, 5010, 5012, 5008, 5010, 5014, 5006, 5010]
const machineB = [4992, 4988, 4990, 4986, 4994, 4990, 4988, 4992, 4990, 4986, 4994, 4990]
const referencePins = machineA.flatMap((valueA, index) => [
  { id: index * 2 + 1, machine: 'A', tray: Math.floor(index / 2) + 1, valueCentiMm: valueA },
  { id: index * 2 + 2, machine: 'B', tray: Math.floor(index / 2) + 1, valueCentiMm: machineB[index] },
])

function combinations(values, size) {
  if (size === 0) return [[]]
  return values.flatMap((value, index) => combinations(values.slice(index + 1), size - 1).map((rest) => [value, ...rest]))
}

function orderedDraws(outcomes) {
  const inclusion = Array(referencePins.length).fill(0)
  const total = outcomes.reduce((sum, ids) => {
    for (const id of ids) inclusion[id - 1] += 1
    return sum + ids.reduce((subtotal, id) => subtotal + referencePins[id - 1].valueCentiMm, 0) / ids.length
  }, 0)
  assert.ok(inclusion.every((count) => count === inclusion[0]), 'every pin should have the same inclusion count')
  return total / outcomes.length
}

function sampleForFigureOne(population, size, offset, random) {
  const selected = sampleWithoutReplacement(population, size, random)
  const sumCentiMm = selected.reduce((sum, pin) => sum + pin.valueCentiMm, 0) + size * offset
  return { sumCentiMm, sampleSize: size, pinIds: selected.map((pin) => pin.id).sort((left, right) => left - right) }
}

test('T-05 contains the adopted 24-pin values, machine labels, tray membership, and exact mean', () => {
  assert.deepEqual(samplingLot, referencePins)
  assert.equal(samplingLot.length, 24)
  assert.equal(samplingLotMeanCentiMm, 5000)
  assert.equal(samplingLot.filter((pin) => pin.machine === 'A').reduce((sum, pin) => sum + pin.valueCentiMm, 0) / 12, 5010)
  for (let tray = 1; tray <= 6; tray += 1) {
    const pins = samplingLot.filter((pin) => pin.tray === tray)
    assert.equal(pins.length, 4)
    assert.equal(pins.filter((pin) => pin.machine === 'A').length, 2)
    assert.equal(pins.reduce((sum, pin) => sum + pin.valueCentiMm, 0) / 4, 5000)
  }
})

test('sampling figure keeps light theme tokens and high-contrast dark plot colors', () => {
  const lightBlock = samplingFigureStyles.match(/\.sampling-figure\s*\{([^}]*)\}/)?.[1] ?? ''
  const darkBlock = samplingFigureStyles.match(
    /:root\[data-theme="dark"\]\s+\.sampling-figure,\s*\.app-shell\[data-theme="dark"\]\s+\.sampling-figure\s*\{([^}]*)\}/s,
  )?.[1] ?? ''
  assert.ok(lightBlock, 'expected the base sampling figure style')
  assert.ok(darkBlock, 'expected dark theme sampling figure overrides')

  for (const [name, token] of [
    ['sampling-outline-color', 'control-border'],
    ['sampling-mean-color', 'warning'],
    ['sampling-sample-color', 'accent'],
    ['sampling-last-color', 'danger'],
    ['sampling-text-color', 'text'],
    ['sampling-label-color', 'text-muted'],
  ]) assert.equal(cssVariable(lightBlock, name), `var(--${token})`)

  const darkBackground = '#073642'
  for (const name of [
    'sampling-outline-color', 'sampling-mean-color', 'sampling-sample-color', 'sampling-last-color',
  ]) {
    assert.ok(contrastRatio(cssVariable(darkBlock, name), darkBackground) >= 3,
      `--${name} should contrast at least 3:1 with the computed dark surface`)
  }
  for (const name of ['sampling-text-color', 'sampling-label-color']) {
    assert.ok(contrastRatio(cssVariable(darkBlock, name), darkBackground) >= 4.5,
      `--${name} should contrast at least 4.5:1 with the computed dark surface`)
  }
})

test('sampling is non-replacement within one sample and uniform over the small exhaustive example', () => {
  const low = [0, 0, 0]
  const high = [0.999999, 0.999999, 0.999999]
  assert.deepEqual(sampleWithoutReplacement(['a', 'b', 'c', 'd'], 2, () => low.shift()), ['b', 'c'])
  assert.deepEqual(sampleWithoutReplacement(['a', 'b', 'c', 'd'], 2, () => high.shift()), ['a', 'b'])

  const counts = new Map()
  for (let first = 0; first < 4; first += 1) for (let second = 0; second < 3; second += 1) for (let third = 0; third < 2; third += 1) {
    const choices = [(first + 0.25) / 4, (second + 0.25) / 3, (third + 0.25) / 2]
    const pair = sampleWithoutReplacement([1, 2, 3, 4], 2, () => choices.shift()).sort().join(',')
    counts.set(pair, (counts.get(pair) ?? 0) + 1)
  }
  assert.equal(counts.size, 6)
  assert.deepEqual([...counts.values()].sort((left, right) => left - right), [4, 4, 4, 4, 4, 4])
})

test('integer-centi-mm values use one half-up rounding rule for labels and bins', () => {
  assert.equal(roundMeanCentiMm(20042, 4), 5011)
  assert.equal(formatMeanMm(20042, 4), '50.11')
  assert.equal(roundMeanCentiMm(20038, 4), 5010)
  assert.equal(formatCentiMm(5000), '50.00')
  assert.equal(sampleMeanCentiMm([referencePins[0], referencePins[2], referencePins[4], referencePins[12]]), 5010.5)
})

test('the twelve figure-one conditions keep 21 repeated non-replacement samples in range', () => {
  const expectedPossibleSums = {
    lot: { 4: [19948, 20052], 8: [39908, 40092], 12: [59880, 60120] },
    'machine-a': { 4: [20028, 20052], 8: [40068, 40092], 12: [60120, 60120] },
  }
  for (const frame of ['lot', 'machine-a']) for (const sampleSize of [4, 8, 12]) for (const offset of [0, 3]) {
    const population = frame === 'lot' ? referencePins : referencePins.filter((pin) => pin.machine === 'A')
    const random = createSamplingRandom(139)
    const oneBatch = Array.from({ length: 21 }, () => sampleForFigureOne(population, sampleSize, offset, random))
    const splitRandom = createSamplingRandom(139)
    const splitBatch = [
      ...Array.from({ length: 20 }, () => sampleForFigureOne(population, sampleSize, offset, splitRandom)),
      sampleForFigureOne(population, sampleSize, offset, splitRandom),
    ]
    const summary = summarizeSampleMeans(splitBatch)
    const sorted = population.map((pin) => pin.valueCentiMm).sort((left, right) => left - right)
    const minimumSum = sorted.slice(0, sampleSize).reduce((sum, value) => sum + value, 0)
    const maximumSum = sorted.slice(-sampleSize).reduce((sum, value) => sum + value, 0)
    const lowSum = minimumSum + sampleSize * offset
    const highSum = maximumSum + sampleSize * offset

    assert.deepEqual(splitBatch, oneBatch, `${frame}, n=${sampleSize}, offset=${offset}`)
    assert.equal(summary.count, 21)
    assert.deepEqual(summary.minimum, splitBatch.reduce((minimum, result) => result.sumCentiMm < minimum.sumCentiMm ? result : minimum))
    assert.deepEqual(summary.maximum, splitBatch.reduce((maximum, result) => result.sumCentiMm > maximum.sumCentiMm ? result : maximum))
    assert.ok(splitBatch.every((result) => result.pinIds.length === sampleSize && new Set(result.pinIds).size === sampleSize))
    assert.ok(splitBatch.every((result) => result.sumCentiMm >= lowSum && result.sumCentiMm <= highSum))
    assert.deepEqual([minimumSum, maximumSum], expectedPossibleSums[frame][sampleSize])
    if (frame === 'machine-a' && sampleSize === 12) {
      assert.ok(splitBatch.every((result) => result.sumCentiMm === 60120 + sampleSize * offset))
    }
    assert.ok(splitBatch.every((result) => result.pinIds.every((id) => population.some((pin) => pin.id === id))))

    const histogram = buildSampleMeanHistogram(splitBatch)
    assert.equal(histogram.bins.reduce((sum, bin) => sum + bin.count, 0), 21)
    assert.equal(histogram.outsideRangeCount, 0)
  }
})

test('histogram overflow preserves the total and final dot, while adjacent count labels do not overlap', () => {
  const repeated = Array.from({ length: 20 }, (_, index) => ({ index, sumCentiMm: 20042, sampleSize: 4 }))
  const histogram = buildSampleMeanHistogram(repeated)
  assert.deepEqual(histogram.bins, [{ valueCentiMm: 5011, count: 20 }])
  assert.equal(histogram.overflowCount, 4)
  const visible = limitHistogramDots(repeated)
  assert.equal(visible.length, 16)
  assert.deepEqual(visible.slice(0, 15), repeated.slice(0, 15))
  assert.equal(visible.at(-1), repeated.at(-1))

  const adjacent = buildSampleMeanHistogram([
    ...Array.from({ length: 20 }, () => ({ sumCentiMm: 20040, sampleSize: 4 })),
    ...Array.from({ length: 20 }, () => ({ sumCentiMm: 20044, sampleSize: 4 })),
  ])
  const labels = placeHistogramLabels(adjacent.bins, { width: 640 })
  assert.deepEqual(labels.map((label) => label.row), [0, 1])
  for (const label of labels) assert.ok(label.x >= 42 && label.x <= 620)

  const outside = buildSampleMeanHistogram([{ sumCentiMm: 20084, sampleSize: 4 }])
  assert.equal(outside.outsideRangeCount, 1)
  assert.equal(outside.bins.length, 0)
})

test('rendered dot geometry stays separate at narrow and desktop widths', () => {
  const random = createSamplingRandom(139)
  const seedSamples = Array.from({ length: 20 }, () => sampleForFigureOne(referencePins, 4, 0, random))

  for (const width of [260, 320, 640]) {
    const layout = createSampleMeanPlotLayout(seedSamples, width)
    const hasAdjacentBinsAtSameHeight = layout.dots.some((first, index) => layout.dots.slice(index + 1).some((second) =>
      Math.abs(first.valueCentiMm - second.valueCentiMm) === 1 && first.y === second.y,
    ))
    assert.equal(hasAdjacentBinsAtSameHeight, true, `expected the seed 139 burst to place neighboring bins at width ${width}`)
    assert.ok(layout.dots.length <= 20)
    assert.equal(layout.marker.valueCentiMm, roundMeanCentiMm(seedSamples.at(-1).sumCentiMm, 4))

    for (let firstIndex = 0; firstIndex < layout.dots.length; firstIndex += 1) {
      const first = layout.dots[firstIndex]
      const firstRadius = first.radius + (first.isLast ? layout.dotStrokeWidth / 2 : 0)
      for (let secondIndex = firstIndex + 1; secondIndex < layout.dots.length; secondIndex += 1) {
        const second = layout.dots[secondIndex]
        const secondRadius = second.radius + (second.isLast ? layout.dotStrokeWidth / 2 : 0)
        const distance = Math.hypot(first.x - second.x, first.y - second.y)
        assert.ok(distance - firstRadius - secondRadius >= layout.dotGap - 1e-9,
          `points overlap at width ${width}: ${first.valueCentiMm} and ${second.valueCentiMm}`)
      }
    }
  }
})

test('overflow count labels and the final marker have room at narrow and desktop widths', () => {
  const meansAtAdjacentBins = [
    ...Array.from({ length: 20 }, () => ({ sumCentiMm: 20040, sampleSize: 4 })),
    ...Array.from({ length: 20 }, () => ({ sumCentiMm: 20044, sampleSize: 4 })),
  ]

  for (const width of [260, 320, 640]) {
    const layout = createSampleMeanPlotLayout(meansAtAdjacentBins, width)
    assert.deepEqual(layout.labels.map((label) => label.row), [0, 1])
    assert.equal(layout.marker.valueCentiMm, 5011)
    assert.equal(layout.marker.x, 42 + (5011 - 4980) / 40 * (width - 62))
    assert.ok(layout.marker.bottom < layout.labels[0].y - 10)
    assert.ok(layout.marker.bottom < layout.labels[1].y - 10)

    for (let firstIndex = 0; firstIndex < layout.labels.length; firstIndex += 1) {
      const first = layout.labels[firstIndex]
      for (let secondIndex = firstIndex + 1; secondIndex < layout.labels.length; secondIndex += 1) {
        const second = layout.labels[secondIndex]
        if (first.row === second.row) {
          assert.ok(Math.abs(first.x - second.x) >= (first.width + second.width) / 2 + 3)
        }
      }
    }
  }
})

test('the shelf n=12 case keeps its 21-point overflow summary while separating visible points', () => {
  const shelf = referencePins.filter((pin) => pin.machine === 'A')
  const random = createSamplingRandom(139)
  const repeatedShelfSamples = Array.from({ length: 21 }, () => sampleForFigureOne(shelf, 12, 0, random))

  for (const width of [260, 320, 640]) {
    const layout = createSampleMeanPlotLayout(repeatedShelfSamples, width)
    assert.equal(layout.bins.length, 1)
    assert.deepEqual(layout.bins[0], { valueCentiMm: 5010, count: 21 })
    assert.equal(layout.overflowCount, 5)
    assert.equal(layout.dots.length, 16)
    assert.equal(layout.labels[0].label, '21点')
    assert.equal(layout.marker.valueCentiMm, 5010)

    for (let index = 1; index < layout.dots.length; index += 1) {
      const previous = layout.dots[index - 1]
      const current = layout.dots[index]
      const previousRadius = previous.radius + (previous.isLast ? layout.dotStrokeWidth / 2 : 0)
      const currentRadius = current.radius + (current.isLast ? layout.dotStrokeWidth / 2 : 0)
      assert.ok(previous.y - current.y - previousRadius - currentRadius >= 0)
    }
  }
})

test('all five design supports have equal pin inclusion and a 50.00 mm expected mean', () => {
  const ids = referencePins.map((pin) => pin.id)
  const aIds = referencePins.filter((pin) => pin.machine === 'A').map((pin) => pin.id)
  const bIds = referencePins.filter((pin) => pin.machine === 'B').map((pin) => pin.id)
  const trays = Array.from({ length: 6 }, (_, index) => index + 1)
  const twoPinSelections = combinations([1, 2, 3, 4], 2)

  const srsOutcomes = combinations(ids, 4)
  const stratifiedOutcomes = combinations(aIds, 2).flatMap((a) => combinations(bIds, 2).map((b) => [...a, ...b]))
  const systematicOutcomes = Array.from({ length: 6 }, (_, start) => [start + 1, start + 7, start + 13, start + 19])
  const clusterOutcomes = trays.map((tray) => referencePins.filter((pin) => pin.tray === tray).map((pin) => pin.id))
  const twoStageOutcomes = combinations(trays, 2).flatMap(([firstTray, secondTray]) =>
    twoPinSelections.flatMap((first) => twoPinSelections.map((second) => [
      ...first.map((pin) => (firstTray - 1) * 4 + pin),
      ...second.map((pin) => (secondTray - 1) * 4 + pin),
    ])),
  )

  const supports = [srsOutcomes, stratifiedOutcomes, systematicOutcomes, clusterOutcomes, twoStageOutcomes]
  assert.deepEqual(supports.map((outcomes) => orderedDraws(outcomes)), [5000, 5000, 5000, 5000, 5000])
  assert.equal(srsOutcomes.length, 10626)
  assert.equal(stratifiedOutcomes.length, 4356)
  assert.equal(systematicOutcomes.length, 6)
  assert.equal(clusterOutcomes.length, 6)
  assert.equal(twoStageOutcomes.length, 540)

  assert.deepEqual(systematicOutcomes.map((idsForStart) => idsForStart.reduce((sum, id) => sum + referencePins[id - 1].valueCentiMm, 0) / 4), [5012, 4988, 5008, 4992, 5010, 4990])
  assert.equal(samplingDesigns.length, 5)
})

test('design generators honor their boundary choices, selection rules, and fixed seed', () => {
  assert.deepEqual(drawSamplingDesign('systematic', () => 0), {
    selectedIds: [1, 7, 13, 19], selectedTrayNumbers: [], systematicStart: 1,
  })
  assert.deepEqual(drawSamplingDesign('systematic', () => 0.999999), {
    selectedIds: [6, 12, 18, 24], selectedTrayNumbers: [], systematicStart: 6,
  })
  assert.deepEqual(drawSamplingDesign('cluster', () => 0.999999).selectedTrayNumbers, [6])
  assert.deepEqual(drawSamplingDesign('cluster', () => 0).selectedIds, [1, 2, 3, 4])

  const firstDraw = drawSamplingDesign('srs', createSamplingRandom(2026))
  assert.deepEqual(firstDraw.selectedIds, [6, 10, 12, 18])
  assert.equal(new Set(firstDraw.selectedIds).size, 4)
  const firstFigureOneSample = sampleForFigureOne(referencePins, 4, 0, createSamplingRandom(139))
  assert.deepEqual(firstFigureOneSample.pinIds, [10, 17, 20, 24])
  assert.equal(formatMeanMm(firstFigureOneSample.sumCentiMm, firstFigureOneSample.sampleSize), '49.95')
  for (const design of samplingDesigns) {
    const draw = drawSamplingDesign(design.id, createSamplingRandom(2026))
    assert.equal(draw.selectedIds.length, 4)
    assert.equal(new Set(draw.selectedIds).size, 4)
    if (design.id === 'stratified') {
      assert.equal(draw.selectedIds.filter((id) => referencePins[id - 1].machine === 'A').length, 2)
      assert.equal(draw.selectedIds.filter((id) => referencePins[id - 1].machine === 'B').length, 2)
    }
    if (design.id === 'systematic') assert.deepEqual(draw.selectedIds.slice(1).map((id, index) => id - draw.selectedIds[index]), [6, 6, 6])
    if (design.id === 'cluster') assert.equal(new Set(draw.selectedIds.map((id) => referencePins[id - 1].tray)).size, 1)
    if (design.id === 'two-stage') {
      const counts = new Map()
      for (const id of draw.selectedIds) {
        const tray = referencePins[id - 1].tray
        counts.set(tray, (counts.get(tray) ?? 0) + 1)
      }
      assert.equal(counts.size, 2)
      assert.deepEqual([...counts.values()], [2, 2])
    }
  }

  const drawSequence = () => {
    const random = createSamplingRandom(2026)
    return ['srs', 'systematic', 'cluster', 'two-stage'].map((id) => drawSamplingDesign(id, random).selectedIds)
  }
  const firstSequence = drawSequence()
  const replayedSequence = drawSequence()
  assert.deepEqual(replayedSequence, firstSequence)
  assert.deepEqual(firstSequence, [
    [6, 10, 12, 18],
    [6, 12, 18, 24],
    [21, 22, 23, 24],
    [2, 3, 9, 10],
  ])
})
