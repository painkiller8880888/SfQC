import { useEffect, useRef, useState } from 'react'
import {
  buildSampleMeanHistogram,
  createSamplingRandom,
  drawSamplingDesign,
  formatCentiMm,
  formatMeanMm,
  limitHistogramDots,
  placeHistogramLabels,
  roundMeanCentiMm,
  sampleWithoutReplacement,
  samplingDesigns,
  samplingLot,
  summarizeSampleMeans,
} from './sampling-figure-data.mjs'
import type { SamplingDesign, SamplingMean } from './sampling-figure-data.mjs'
import './sampling-figures.css'

const figureOneSeed = 139
const figureTwoSeed = 2026
const plotMinimum = 4980
const plotMaximum = 5020
const plotLeft = 42
const plotRightInset = 20
const dotCapacity = 16
const dotStep = 8.5

type SamplingFrame = 'lot' | 'machine-a'
type DesignId = SamplingDesign['id']
type FigureTwoRecord = SamplingMean & {
  selectedIds: number[]
  selectedTrayNumbers: number[]
  systematicStart: number | null
}

function pinLabel(id: number) {
  return `T-${String(id).padStart(2, '0')}`
}

function selectMeanRecord(pinIds: readonly number[], sampleSize: number, offsetCentiMm = 0): SamplingMean & { pinIds: number[] } {
  const pins = pinIds.map((id) => samplingLot[id - 1])
  const sumCentiMm = pins.reduce((sum, pin) => sum + pin.valueCentiMm, 0) + sampleSize * offsetCentiMm
  return { pinIds: [...pinIds], sumCentiMm, sampleSize }
}

function SamplingErrorPlot({ samples, histogram, width }: {
  samples: readonly SamplingMean[]
  histogram: ReturnType<typeof buildSampleMeanHistogram>
  width: number
}) {
  const labels = placeHistogramLabels(histogram.bins, { minimum: plotMinimum, maximum: plotMaximum, capacity: dotCapacity, width })
  const labelRows = labels.reduce((rows, label) => Math.max(rows, label.row + 1), 0)
  const plotTop = 40 + labelRows * 13
  const baseline = plotTop + 145
  const chartWidth = width - plotLeft - plotRightInset
  const xFor = (valueCentiMm: number) => plotLeft + (valueCentiMm - plotMinimum) / (plotMaximum - plotMinimum) * chartWidth
  const grouped = new Map<number, SamplingMean[]>()
  const finalSample = samples.length ? samples[samples.length - 1] : null
  const finalBin = finalSample ? roundMeanCentiMm(finalSample.sumCentiMm, finalSample.sampleSize) : null

  for (const sample of samples) {
    const value = roundMeanCentiMm(sample.sumCentiMm, sample.sampleSize)
    const group = grouped.get(value) ?? []
    group.push(sample)
    grouped.set(value, group)
  }

  const dots = [...grouped].flatMap(([value, results]) => {
    const visible = limitHistogramDots(results, dotCapacity)
    return visible.map((_, index) => {
      const isLast = value === finalBin && index === visible.length - 1
      return { x: xFor(value), y: baseline - 4 - index * dotStep, isLast }
    })
  })
  const tickStep = width < 420 ? 10 : 5
  const tickValues = Array.from({ length: (plotMaximum - plotMinimum) / tickStep + 1 }, (_, index) => plotMinimum + index * tickStep)
  const chartHeight = baseline + 38

  return <div className="sampling-error-plot" aria-label="標本平均の積み上げ図">
    <svg viewBox={`0 0 ${width} ${chartHeight}`} role="img" aria-label="標本平均を0.01 mmごとに積み上げた図">
      <text className="sampling-plot-label" x={plotLeft} y="19">標本平均の回数</text>
      <line className="sampling-plot-mean" x1={xFor(5000)} x2={xFor(5000)} y1={plotTop - 6} y2={baseline} />
      {dots.map((dot, index) => <circle key={`${dot.x}-${dot.y}-${index}`}
        className={dot.isLast ? 'sampling-plot-dot is-last' : 'sampling-plot-dot'}
        cx={dot.x} cy={dot.y} r="3.5" />)}
      {labels.map((label) => <text key={label.valueCentiMm} className="sampling-plot-count"
        x={label.x} y={40 + label.row * 13} textAnchor="middle">{label.label}</text>)}
      {finalBin !== null && <path className="sampling-plot-last-marker"
        d={`M ${xFor(finalBin) - 5} ${plotTop - 29} L ${xFor(finalBin) + 5} ${plotTop - 29} L ${xFor(finalBin)} ${plotTop - 20} Z`} />}
      <line className="sampling-plot-axis" x1={plotLeft} x2={width - plotRightInset} y1={baseline} y2={baseline} />
      {tickValues.map((value) => <g key={value}>
        <line className="sampling-plot-axis" x1={xFor(value)} x2={xFor(value)} y1={baseline} y2={baseline + 5} />
        <text className="sampling-plot-tick" x={xFor(value)} y={baseline + 19} textAnchor="middle">
          {formatCentiMm(value)}
        </text>
      </g>)}
      <text className="sampling-plot-label" x={width / 2} y={chartHeight - 4} textAnchor="middle">
        標本平均 (mm)、0.01 mm ごとに集計
      </text>
    </svg>
    {histogram.outsideRangeCount > 0 && <p className="sampling-figure-note">
      表示範囲の外にある標本平均 {histogram.outsideRangeCount} 件は、図の点としては表示していません。
    </p>}
  </div>
}

export function SamplingErrorFigure() {
  const [frame, setFrame] = useState<SamplingFrame>('lot')
  const [sampleSize, setSampleSize] = useState(4)
  const [offsetCentiMm, setOffsetCentiMm] = useState(0)
  const [samples, setSamples] = useState<SamplingMean[]>([])
  const randomRef = useRef(createSamplingRandom(figureOneSeed))
  const plotRef = useRef<HTMLDivElement>(null)
  const [plotWidth, setPlotWidth] = useState(640)
  const population = frame === 'lot' ? samplingLot : samplingLot.filter((pin) => pin.machine === 'A')
  const summary = summarizeSampleMeans(samples)
  const histogram = buildSampleMeanHistogram(samples, { minimum: plotMinimum, maximum: plotMaximum, capacity: dotCapacity })

  useEffect(() => {
    const wrapper = plotRef.current
    if (!wrapper) return
    const resize = () => setPlotWidth(Math.max(260, Math.floor(wrapper.clientWidth || 640)))
    resize()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(resize)
      observer.observe(wrapper)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  const resetForCondition = (next: { frame?: SamplingFrame; sampleSize?: number; offsetCentiMm?: number }) => {
    if (next.frame !== undefined) setFrame(next.frame)
    if (next.sampleSize !== undefined) setSampleSize(next.sampleSize)
    if (next.offsetCentiMm !== undefined) setOffsetCentiMm(next.offsetCentiMm)
    setSamples([])
    randomRef.current = createSamplingRandom(figureOneSeed)
  }

  const resetFigure = () => {
    setFrame('lot')
    setSampleSize(4)
    setOffsetCentiMm(0)
    setSamples([])
    randomRef.current = createSamplingRandom(figureOneSeed)
  }

  const drawSamples = (count: number) => {
    const additions = Array.from({ length: count }, () => {
      const selected = sampleWithoutReplacement(population, sampleSize, randomRef.current)
      const sumCentiMm = selected.reduce((sum, pin) => sum + pin.valueCentiMm, 0) + sampleSize * offsetCentiMm
      return { sumCentiMm, sampleSize, pinIds: selected.map((pin) => pin.id).sort((left, right) => left - right) }
    })
    setSamples((current) => [...current, ...additions])
  }

  return <figure className="sampling-figure sampling-error-figure">
    <fieldset className="sampling-control-group">
      <legend>抽出元</legend>
      <div className="sampling-control-options">
        <button className="ds-button" type="button" aria-pressed={frame === 'lot'}
          onClick={() => resetForCondition({ frame: 'lot' })}>ロット T-05 全体から選ぶ</button>
        <button className="ds-button" type="button" aria-pressed={frame === 'machine-a'}
          onClick={() => resetForCondition({ frame: 'machine-a' })}>手前の棚（機械 A）から選ぶ</button>
      </div>
    </fieldset>
    <fieldset className="sampling-control-group">
      <legend>標本の大きさ</legend>
      <div className="sampling-control-options">
        {[4, 8, 12].map((size) => <button className="ds-button" type="button" key={size}
          aria-pressed={sampleSize === size} onClick={() => resetForCondition({ sampleSize: size })}>
          n = {size}
        </button>)}
      </div>
    </fieldset>
    <fieldset className="sampling-control-group">
      <legend>測定器のずれ</legend>
      <div className="sampling-control-options">
        {[0, 3].map((offset) => <button className="ds-button" type="button" key={offset}
          aria-pressed={offsetCentiMm === offset} onClick={() => resetForCondition({ offsetCentiMm: offset })}>
          {offset === 0 ? 'ずれなし' : '表示が +0.03 mm 大きい'}
        </button>)}
      </div>
    </fieldset>
    <ul className="sampling-legend">
      <li><span className="sampling-swatch is-mean" />母平均 50.00 mm（縦線）</li>
      <li><span className="sampling-swatch is-sample" />標本平均</li>
      <li><span className="sampling-swatch is-last" />最後に取った標本平均</li>
    </ul>
    <div ref={plotRef}>
      <SamplingErrorPlot samples={samples} histogram={histogram} width={plotWidth} />
    </div>
    <p className="sampling-readout">
      {summary.count === 0
        ? 'まだ標本を取っていません。'
        : <>最後の標本 {samples[samples.length - 1].pinIds?.map(pinLabel).join('、')} の標本平均は {formatMeanMm(samples[samples.length - 1].sumCentiMm, sampleSize)} mm。これまで {summary.count} 回の標本平均は、平均 {formatMeanMm(summary.meanSumCentiMm, summary.meanDenominator)} mm、最小 {formatMeanMm(summary.minimum!.sumCentiMm, sampleSize)} mm、最大 {formatMeanMm(summary.maximum!.sumCentiMm, sampleSize)} mm です。</>}
    </p>
    <div className="sampling-actions">
      <button className="ds-button" type="button" onClick={() => drawSamples(1)}>標本を1回取る</button>
      <button className="ds-button" type="button" onClick={() => drawSamples(20)}>20回取る</button>
      <button className="ds-button" type="button" onClick={resetFigure}>初期状態に戻す</button>
    </div>
    <p className="sampling-figure-note">
      破線はロット全体の母平均 50.00 mm です。標本変動の中心を比べるには、ロット全体からの抽出と、測定器のずれがない条件を見ます。1回の標本内は戻さず、標本を引き直すときはロットに戻します。
    </p>
    <p className="sampling-figure-note">
      +0.03 mm は測定値すべてに同じだけ加わる一定のかたよりを表します。測定ごとに異なる偶然誤差は、この図には含めていません。図の状態は保存されません。
    </p>
    <p className="sampling-figure-note">
      ロット全体の平均は 50.00 mm、機械 A の12本だけの平均は 50.10 mm です。抽出する範囲をAだけにすると、標本平均の中心もAの平均へ移ります。
    </p>
    {histogram.overflowCount > 0
      && <p className="sampling-figure-note">
        同じ位置に入った標本平均は最大16点まで描き、上の数字に合計を表示します。省略した点も回数・平均・最小・最大の計算に含みます。
      </p>}
    <figcaption>抽出元を偏らせると、標本数を増やしても標本平均の中心は母平均へ移りません。測定器の一定のずれも、標本数では解消しません。</figcaption>
  </figure>
}

export function SamplingDesignFigure() {
  const [randomState] = useState(() => {
    const random = createSamplingRandom(figureTwoSeed)
    const initialDraw = drawSamplingDesign('srs', random)
    const initialRecord = {
      ...initialDraw,
      ...selectMeanRecord(initialDraw.selectedIds, 4),
    }
    return { random, initialRecord }
  })
  const randomRef = useRef(randomState.random)
  const [state, setState] = useState(() => ({
    designId: 'srs' as DesignId,
    current: randomState.initialRecord,
    history: { srs: [randomState.initialRecord] } as Partial<Record<DesignId, FigureTwoRecord[]>>,
  }))
  const selectedPins = state.current.selectedIds
  const selectedTrayNumbers = state.current.selectedTrayNumbers
  const design = samplingDesigns.find((item) => item.id === state.designId)!
  const currentPins = selectedPins.map((id) => samplingLot[id - 1])
  const machineACount = currentPins.filter((pin) => pin.machine === 'A').length
  const currentSumCentiMm = currentPins.reduce((sum, pin) => sum + pin.valueCentiMm, 0)
  const historyRows = samplingDesigns.flatMap((item) => {
    const records = state.history[item.id]
    if (!records?.length) return []
    const summary = summarizeSampleMeans(records)
    return [{ design: item, summary }]
  })

  const systematicMeans = Array.from({ length: 6 }, (_, index) => {
    const start = index + 1
    const pins = Array.from({ length: 4 }, (_, offset) => samplingLot[start - 1 + offset * 6])
    const sumCentiMm = pins.reduce((sum, pin) => sum + pin.valueCentiMm, 0)
    return { start, sumCentiMm }
  })

  const recordDraw = (designId: DesignId, random: () => number) => {
    const draw = drawSamplingDesign(designId, random)
    const record = {
      ...draw,
      ...selectMeanRecord(draw.selectedIds, draw.selectedIds.length),
    }
    setState((current) => ({
      designId,
      current: record,
      history: { ...current.history, [designId]: [...(current.history[designId] ?? []), record] },
    }))
  }

  const changeDesign = (designId: DesignId) => recordDraw(designId, randomRef.current)

  const resetFigure = () => {
    randomRef.current = createSamplingRandom(figureTwoSeed)
    const draw = drawSamplingDesign('srs', randomRef.current)
    const record = { ...draw, ...selectMeanRecord(draw.selectedIds, 4) }
    setState({ designId: 'srs', current: record, history: { srs: [record] } })
  }

  return <figure className="sampling-figure sampling-design-figure">
    <fieldset className="sampling-control-group">
      <legend>抽出方式</legend>
      <div className="sampling-control-options">
        {samplingDesigns.map((item) => <button className="ds-button" type="button" key={item.id}
          aria-pressed={state.designId === item.id} onClick={() => changeDesign(item.id)}>
          {item.label}
        </button>)}
      </div>
    </fieldset>
    <div className="sampling-tray-grid">
      {Array.from({ length: 6 }, (_, trayIndex) => {
        const tray = trayIndex + 1
        const pins = samplingLot.filter((pin) => pin.tray === tray)
        const traySelected = selectedTrayNumbers.includes(tray)
        return <section className="sampling-tray" data-selected={traySelected} key={tray} aria-label={`トレイ ${tray}`}>
          <h3>トレイ {tray}{traySelected ? '・抽出' : ''}</h3>
          <div className="sampling-tray-pins">
            {pins.map((pin) => <div className="sampling-pin" data-machine={pin.machine}
              data-selected={selectedPins.includes(pin.id)} key={pin.id}>
              <span>{pinLabel(pin.id)}</span>
              <span>機械 {pin.machine}</span>
              <strong>{formatCentiMm(pin.valueCentiMm)} mm</strong>
            </div>)}
          </div>
        </section>
      })}
    </div>
    <ul className="sampling-legend">
      <li><span className="sampling-swatch is-pin" />太枠のピンが標本</li>
      <li><span className="sampling-swatch is-machine-a" />機械 A</li>
      <li><span className="sampling-swatch is-machine-b" />機械 B</li>
    </ul>
    <p className="sampling-readout">
      {design.label}。選ばれたピン {selectedPins.map(pinLabel).join('、')}（機械 A {machineACount} 本・機械 B {4 - machineACount} 本）。標本平均は {formatCentiMm(currentSumCentiMm)} mm ÷ 4 = {formatMeanMm(currentSumCentiMm, 4)} mm です。
    </p>
    <p className="sampling-figure-note">{design.condition}</p>
    {state.designId === 'systematic' && <p className="sampling-systematic-readout">
      開始1〜6の標本平均 {systematicMeans.map(({ sumCentiMm }) => formatMeanMm(sumCentiMm, 4)).join(' / ')} mm。6通りを等確率で選んだときの平均は {formatMeanMm(systematicMeans.reduce((sum, item) => sum + item.sumCentiMm, 0), 24)} mm です。
    </p>}
    <p className="sampling-figure-note">{design.expectation}</p>
    <div className="sampling-actions">
      <button className="ds-button" type="button" onClick={() => changeDesign(state.designId)}>同じ方式で引き直す</button>
      <button className="ds-button" type="button" onClick={resetFigure}>初期状態に戻す</button>
    </div>
    <div className="sampling-history-wrap">
      <table className="sampling-history">
        <caption>方式ごとの標本平均の履歴</caption>
        <thead><tr><th scope="col">方式</th><th scope="col">回数</th><th scope="col">最小 (mm)</th><th scope="col">最大 (mm)</th></tr></thead>
        <tbody>{historyRows.map(({ design: item, summary }) => <tr key={item.id}>
          <th scope="row">{item.label}</th>
          <td className="num">{summary.count}</td>
          <td className="num">{formatMeanMm(summary.minimum!.sumCentiMm, 4)}</td>
          <td className="num">{formatMeanMm(summary.maximum!.sumCentiMm, 4)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="sampling-figure-note">単純無作為抽出・層別抽出・二段抽出では、各標本内でピンを戻さずに選びます。方式を切り替えても同じ乱数列を使います。図の状態は保存されません。</p>
    <figcaption>トレイの中身と抽出方式を照らし合わせ、1回の標本平均と、抽出手順を同じ確率でくり返したときの期待値を区別します。</figcaption>
  </figure>
}
