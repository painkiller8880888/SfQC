const machineA = [5008, 5012, 5010, 5014, 5006, 5010, 5012, 5008, 5010, 5014, 5006, 5010]
const machineB = [4992, 4988, 4990, 4986, 4994, 4990, 4988, 4992, 4990, 4986, 4994, 4990]

export const samplingLot = Object.freeze(machineA.flatMap((valueA, index) => [
  Object.freeze({ id: index * 2 + 1, machine: 'A', tray: Math.floor(index / 2) + 1, valueCentiMm: valueA }),
  Object.freeze({ id: index * 2 + 2, machine: 'B', tray: Math.floor(index / 2) + 1, valueCentiMm: machineB[index] }),
]))

export const samplingLotMeanCentiMm = samplingLot.reduce((sum, pin) => sum + pin.valueCentiMm, 0) / samplingLot.length

export const samplingDesigns = Object.freeze([
  Object.freeze({
    id: 'srs',
    label: '単純無作為抽出',
    condition: '24本から、どの組合せも等しい確率になるよう4本を選びます。',
    expectation: '24本からの非復元単純無作為抽出なので、標本平均の期待値は母平均 50.00 mm です。',
  }),
  Object.freeze({
    id: 'stratified',
    label: '層別抽出',
    condition: '機械 A・B を層とし、各層の12本から2本ずつ選びます。',
    expectation: 'A・B は同じ大きさで2本ずつ選ぶため、標本平均の期待値は 50.00 mm です。',
  }),
  Object.freeze({
    id: 'systematic',
    label: '系統抽出（6本おき）',
    condition: '開始を1〜6番から等確率に選び、そこから6本おきに4本を選びます。',
    expectation: '開始1〜6を等確率で選ぶと標本平均の期待値は 50.00 mm です。間隔6が機械A・Bの周期2と重なり、1回ごとの平均は大きく離れることがあります。',
  }),
  Object.freeze({
    id: 'cluster',
    label: '集落抽出（トレイ1枚）',
    condition: '6枚のトレイを等確率で1枚選び、中の4本をすべて調べます。',
    expectation: '6枚のトレイは各4本で、どのトレイにもA・Bが2本ずつ入るため、標本平均は 50.00 mm です。',
  }),
  Object.freeze({
    id: 'two-stage',
    label: '二段抽出（トレイ2枚×2本）',
    condition: '異なる2枚のトレイを等確率で選び、各トレイから2本ずつ選びます。',
    expectation: 'トレイの選択と各トレイ内の抽出がそれぞれ一様なので、標本平均の期待値は 50.00 mm です。',
  }),
])

export function createSamplingRandom(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('seed は0から4294967295までの整数にしてください。')
  }
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function sampleWithoutReplacement(population, size, random) {
  if (!Array.isArray(population) || !Number.isInteger(size) || size < 0 || size > population.length) {
    throw new RangeError('標本の大きさは母集団の範囲内の整数にしてください。')
  }
  if (typeof random !== 'function') throw new TypeError('乱数関数が必要です。')

  const remaining = [...population]
  for (let index = remaining.length - 1; index > 0; index -= 1) {
    const value = random()
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('乱数関数は0以上1未満の数を返してください。')
    }
    const otherIndex = Math.floor(value * (index + 1))
    const selected = remaining[index]
    remaining[index] = remaining[otherIndex]
    remaining[otherIndex] = selected
  }
  return remaining.slice(0, size)
}

export function sampleMeanCentiMm(sample, offsetCentiMm = 0) {
  if (!Array.isArray(sample) || sample.length === 0 || !Number.isInteger(offsetCentiMm)) {
    throw new RangeError('標本は1本以上で、測定のずれは0.01 mm単位の整数にしてください。')
  }
  return sample.reduce((sum, pin) => sum + pin.valueCentiMm, 0) / sample.length + offsetCentiMm
}

export function roundMeanCentiMm(sumCentiMm, sampleSize) {
  if (!Number.isInteger(sumCentiMm) || !Number.isInteger(sampleSize) || sampleSize < 1) {
    throw new RangeError('標本合計は整数、標本の大きさは1以上の整数にしてください。')
  }
  return Math.floor((2 * sumCentiMm + sampleSize) / (2 * sampleSize))
}

export function formatCentiMm(valueCentiMm) {
  if (!Number.isInteger(valueCentiMm)) throw new TypeError('0.01 mm単位の整数が必要です。')
  return (valueCentiMm / 100).toFixed(2)
}

export function formatMeanMm(sumCentiMm, sampleSize) {
  return formatCentiMm(roundMeanCentiMm(sumCentiMm, sampleSize))
}

export function drawSamplingDesign(designId, random) {
  const selectedTrays = []
  let selectedPins
  let systematicStart = null

  if (designId === 'srs') {
    selectedPins = sampleWithoutReplacement(samplingLot, 4, random)
  } else if (designId === 'stratified') {
    selectedPins = ['A', 'B'].flatMap((machine) => sampleWithoutReplacement(
      samplingLot.filter((pin) => pin.machine === machine), 2, random,
    ))
  } else if (designId === 'systematic') {
    const value = random()
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('乱数関数は0以上1未満の数を返してください。')
    }
    systematicStart = Math.floor(value * 6) + 1
    selectedPins = Array.from({ length: 4 }, (_, index) => samplingLot[systematicStart - 1 + index * 6])
  } else if (designId === 'cluster') {
    const value = random()
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('乱数関数は0以上1未満の数を返してください。')
    }
    const tray = Math.floor(value * 6) + 1
    selectedTrays.push(tray)
    selectedPins = samplingLot.filter((pin) => pin.tray === tray)
  } else if (designId === 'two-stage') {
    const trays = sampleWithoutReplacement([1, 2, 3, 4, 5, 6], 2, random)
    selectedTrays.push(...trays)
    selectedPins = trays.flatMap((tray) => sampleWithoutReplacement(
      samplingLot.filter((pin) => pin.tray === tray), 2, random,
    ))
  } else {
    throw new RangeError(`未知の抽出方式です: ${designId}`)
  }

  selectedPins.sort((left, right) => left.id - right.id)
  return {
    selectedIds: selectedPins.map((pin) => pin.id),
    selectedTrayNumbers: selectedTrays.sort((left, right) => left - right),
    systematicStart,
  }
}

function compareMeans(left, right) {
  return left.sumCentiMm * right.sampleSize - right.sumCentiMm * left.sampleSize
}

export function summarizeSampleMeans(results) {
  if (!Array.isArray(results)) throw new TypeError('標本平均の配列が必要です。')
  if (results.length === 0) return { count: 0, minimum: null, maximum: null, meanSumCentiMm: 0, meanDenominator: 1 }

  const sampleSize = results[0].sampleSize
  if (!Number.isInteger(sampleSize) || sampleSize < 1 || results.some((result) => result.sampleSize !== sampleSize)) {
    throw new RangeError('集計する標本の大きさをそろえてください。')
  }

  const totalSum = results.reduce((sum, result) => sum + result.sumCentiMm, 0)
  return {
    count: results.length,
    minimum: results.reduce((minimum, result) => compareMeans(result, minimum) < 0 ? result : minimum),
    maximum: results.reduce((maximum, result) => compareMeans(result, maximum) > 0 ? result : maximum),
    meanSumCentiMm: totalSum,
    meanDenominator: sampleSize * results.length,
  }
}

export function buildSampleMeanHistogram(results, { minimum = 4980, maximum = 5020, capacity = 16 } = {}) {
  if (!Array.isArray(results) || !Number.isInteger(minimum) || !Number.isInteger(maximum) || minimum > maximum
    || !Number.isInteger(capacity) || capacity < 1) {
    throw new RangeError('ヒストグラムのデータ範囲または表示上限が不正です。')
  }

  const counts = new Map()
  for (const result of results) {
    const valueCentiMm = roundMeanCentiMm(result.sumCentiMm, result.sampleSize)
    counts.set(valueCentiMm, (counts.get(valueCentiMm) ?? 0) + 1)
  }

  const bins = [...counts]
    .filter(([valueCentiMm]) => valueCentiMm >= minimum && valueCentiMm <= maximum)
    .sort(([left], [right]) => left - right)
    .map(([valueCentiMm, count]) => ({ valueCentiMm, count }))

  return {
    bins,
    outsideRangeCount: [...counts].reduce((sum, [value, count]) => sum + (value < minimum || value > maximum ? count : 0), 0),
    overflowCount: bins.reduce((sum, bin) => sum + Math.max(0, bin.count - capacity), 0),
  }
}

export function limitHistogramDots(results, capacity = 16) {
  if (!Array.isArray(results) || !Number.isInteger(capacity) || capacity < 1) {
    throw new RangeError('点の表示上限は1以上の整数にしてください。')
  }
  if (results.length <= capacity) return [...results]
  return [...results.slice(0, capacity - 1), results[results.length - 1]]
}

export function placeHistogramLabels(bins, {
  minimum = 4980,
  maximum = 5020,
  capacity = 16,
  width = 640,
  left = 42,
  rightInset = 20,
  characterWidth = 10,
  minimumGap = 3,
} = {}) {
  if (!Array.isArray(bins) || !Number.isInteger(minimum) || !Number.isInteger(maximum) || minimum >= maximum
    || !Number.isFinite(width) || width <= left + rightInset || !Number.isFinite(characterWidth) || characterWidth <= 0
    || !Number.isFinite(minimumGap) || minimumGap < 0) {
    throw new RangeError('度数ラベルの配置条件が不正です。')
  }

  const availableWidth = width - left - rightInset
  const right = width - rightInset
  const previousRightEdges = []

  return bins.filter((bin) => bin.count > capacity).map((bin) => {
    const label = `${bin.count}点`
    const labelWidth = label.length * characterWidth + 4
    const rawX = left + (bin.valueCentiMm - minimum) / (maximum - minimum) * availableWidth
    const x = Math.min(right - labelWidth / 2, Math.max(left + labelWidth / 2, rawX))
    let row = previousRightEdges.findIndex((edge) => x - labelWidth / 2 > edge + minimumGap)
    if (row === -1) row = previousRightEdges.length
    previousRightEdges[row] = x + labelWidth / 2
    return { valueCentiMm: bin.valueCentiMm, label, x, row, width: labelWidth }
  })
}

export function createSampleMeanPlotLayout(results, width) {
  if (!Number.isFinite(width) || width < 260) throw new RangeError('図の幅は260px以上にしてください。')

  const minimum = 4980
  const maximum = 5020
  const capacity = 16
  const left = 42
  const rightInset = 20
  const dotGap = 1
  const lastDotStrokeWidth = 0.5
  const histogram = buildSampleMeanHistogram(results, { minimum, maximum, capacity })
  const labels = placeHistogramLabels(histogram.bins, {
    minimum, maximum, capacity, width, left, rightInset,
  }).map((label) => ({ ...label, y: 46 + label.row * 13 }))
  const labelRows = labels.reduce((rows, label) => Math.max(rows, label.row + 1), 0)
  const plotTop = 46 + labelRows * 13
  const baseline = plotTop + 145
  const availableWidth = width - left - rightInset
  const xFor = (valueCentiMm) => left + (valueCentiMm - minimum) / (maximum - minimum) * availableWidth
  const dotPitch = availableWidth / (maximum - minimum)
  const dotRadius = Math.min(3.5, (dotPitch - dotGap - lastDotStrokeWidth) / 2)
  const grouped = new Map()
  const finalSample = results.length ? results[results.length - 1] : null
  const finalValueCentiMm = finalSample ? roundMeanCentiMm(finalSample.sumCentiMm, finalSample.sampleSize) : null

  for (const sample of results) {
    const valueCentiMm = roundMeanCentiMm(sample.sumCentiMm, sample.sampleSize)
    const group = grouped.get(valueCentiMm) ?? []
    group.push(sample)
    grouped.set(valueCentiMm, group)
  }

  const dots = [...grouped].flatMap(([valueCentiMm, samplesAtValue]) => {
    const visible = limitHistogramDots(samplesAtValue, capacity)
    return visible.map((_, index) => ({
      valueCentiMm,
      x: xFor(valueCentiMm),
      y: baseline - dotRadius - index * 8.5,
      radius: dotRadius,
      isLast: valueCentiMm === finalValueCentiMm && index === visible.length - 1,
    }))
  })
  const tickStep = width < 420 ? 10 : 5
  const tickValues = Array.from({ length: (maximum - minimum) / tickStep + 1 }, (_, index) => minimum + index * tickStep)
  const marker = finalValueCentiMm === null ? null : {
    valueCentiMm: finalValueCentiMm,
    x: xFor(finalValueCentiMm),
    top: 24,
    bottom: 33,
  }

  return {
    bins: histogram.bins,
    outsideRangeCount: histogram.outsideRangeCount,
    overflowCount: histogram.overflowCount,
    capacity,
    dots,
    labels,
    marker,
    plotTop,
    baseline,
    chartHeight: baseline + 38,
    tickValues,
    left,
    right: width - rightInset,
    dotPitch,
    dotGap,
    dotStrokeWidth: lastDotStrokeWidth,
  }
}
