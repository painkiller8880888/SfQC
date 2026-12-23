import { useEffect, useMemo, useRef, useState } from 'react'
import { sampleMeans, samplingDensity, samplingUpperTail, type SamplingDistribution } from '../sampling-distributions.mjs'
import { samplingRepetitions, samplingSeed, samplingSizes } from '../sampling-distributions-means.mjs'
import './lln-figures.css'

const ink = '#243447', blue = '#005a9c', fill = '#e7b84a', edge = '#694400'
const left = 38, top = 16, bottom = 180

function usePlotWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(240)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => setWidth(Math.max(140, Math.floor(element.getBoundingClientRect().width)))
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

function Plot({ width, min, max, yMax, ticks, children }: {
  width: number; min: number; max: number; yMax: number; ticks: number[]; children: React.ReactNode
}) {
  const x = (v: number) => left + (v - min) / (max - min) * (width - left - 12)
  const y = (v: number) => bottom - v / yMax * (bottom - top)
  return <svg viewBox={`0 0 ${width} 210`} role="img" aria-label="横軸と縦軸を示す分布図">
    <rect width={width} height="210" fill="#fff" />
    {children}
    <path d={`M${left} ${top} V${bottom} H${width - 12}`} stroke={ink} strokeWidth="1.5" fill="none" />
    {[0, yMax / 2, yMax].map(v => <text key={v} x={left - 4} y={y(v) + 4} textAnchor="end" fontSize="12" fill={ink}>{Number(v.toFixed(2))}</text>)}
    {ticks.map(v => <text key={v} x={x(v)} y="199" textAnchor="middle" fontSize="12" fill={ink}>{v}</text>)}
  </svg>
}

export function SamplingMeanFigure({ description }: { description: string }) {
  const [n, setN] = useState(1)
  const values = useMemo(() => sampleMeans(n), [n])
  const { ref, width } = usePlotWidth()
  const min = 34, max = 66, yMax = 0.7
  const x = (v: number) => left + (v - min) / (max - min) * (width - left - 12)
  const y = (v: number) => bottom - v / yMax * (bottom - top)
  const counts = Array(32).fill(0) as number[]
  let outside = 0
  for (const value of values) {
    if (value < min || value >= max) outside++
    else counts[Math.floor(value - min)]++
  }
  const average = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((a, b) => a + (b - average) ** 2, 0) / values.length
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <div className="lln-plot" ref={ref}>
      <p className="lln-axis-label">密度</p>
      <Plot width={width} min={min} max={max} yMax={yMax} ticks={width < 260 ? [34, 50, 66] : [34, 42, 50, 58, 66]}>
        {counts.map((count, i) => <rect key={i} x={x(min + i)} y={y(count / values.length)} width={x(min + i + 1) - x(min + i)} height={bottom - y(count / values.length)} fill={fill} stroke={edge} strokeWidth="1" />)}
        <line x1={x(50)} x2={x(50)} y1={top} y2={bottom} stroke={blue} strokeWidth="2" strokeDasharray="5 4" />
      </Plot>
      <p className="lln-axis-label">標本平均</p>
    </div>
    <label>標本数 n <select value={n} onChange={e => setN(Number(e.target.value))}>{samplingSizes.map(v => <option key={v}>{v}</option>)}</select></label>
    <p>母平均50、母標準偏差4の正規母集団。反復 {samplingRepetitions} 回、seed {samplingSeed}。破線は母平均。階級幅1、表示範囲 [34, 66)、範囲外 {outside} 件。</p>
    <p>反復結果の平均 {average.toFixed(3)}、分散 {variance.toFixed(3)}。標本平均の理論分散 {(16 / n).toFixed(3)}、標準誤差 {(4 / Math.sqrt(n)).toFixed(3)}。</p>
    <button type="button" onClick={() => setN(1)}>初期値に戻す</button>
  </figure>
}

export function SamplingDistributionFigure({ description, kind }: { description: string; kind: SamplingDistribution }) {
  const [a, setA] = useState(2)
  const [b, setB] = useState(2)
  const [cut, setCut] = useState(2.5)
  const { ref, width } = usePlotWidth()
  const min = kind === 't' ? -4 : 0, max = kind === 't' ? 4 : 8
  const yMax = kind === 't' ? 0.5 : kind === 'chi-square' ? 0.6 : 1.1
  const x = (v: number) => left + (v - min) / (max - min) * (width - left - 12)
  const y = (v: number) => bottom - v / yMax * (bottom - top)
  const points = Array.from({ length: 161 }, (_, i) => {
    const v = min + (max - min) * i / 160
    return [x(v), y(samplingDensity(kind, v, a, b))]
  })
  const tail = [[x(cut), bottom], [x(cut), y(samplingDensity(kind, cut, a, b))],
    ...points.filter(([px]) => px > x(cut)), [x(max), bottom]]
  const reset = () => { setA(2); setB(2); setCut(2.5) }
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <div className="lln-plot" ref={ref}>
      <p className="lln-axis-label">密度</p>
      <Plot width={width} min={min} max={max} yMax={yMax} ticks={kind === 't' ? [-4, -2, 0, 2, 4] : [0, 2, 4, 6, 8]}>
        <polygon points={tail.map(point => point.join(',')).join(' ')} fill={fill} stroke={edge} strokeWidth="1.5" />
        <polyline points={points.map(point => point.join(',')).join(' ')} stroke={blue} strokeWidth="2.5" fill="none" />
        <line x1={x(cut)} x2={x(cut)} y1={top} y2={bottom} stroke={ink} strokeWidth="1.5" strokeDasharray="4 3" />
      </Plot>
      <p className="lln-axis-label">統計量 x</p>
    </div>
    <label>自由度{kind === 'f' ? '（分子）' : ''} <select value={a} onChange={e => setA(Number(e.target.value))}>{(kind === 't' ? [1, 2, 6, 12] : [2, 6, 12]).map(v => <option key={v}>{v}</option>)}</select></label>
    {kind === 'f' && <label>自由度（分母） <select value={b} onChange={e => setB(Number(e.target.value))}>{[2, 6, 12].map(v => <option key={v}>{v}</option>)}</select></label>}
    <label>境界 x {cut.toFixed(1)} <input type="range" min={kind === 't' ? -3 : 0} max={kind === 't' ? 3 : 7} step="0.1" value={cut} onChange={e => setCut(Number(e.target.value))} /></label>
    <p>青線は密度、色付きの領域は表示範囲内の上側。P(X &gt; {cut.toFixed(1)}) ≈ {samplingUpperTail(kind, cut, a, b).toFixed(4)}。確率は表示範囲外の裾も含みます。</p>
    <p>横軸 {min}〜{max}。図の操作は保存されません。</p>
    <button type="button" onClick={reset}>初期値に戻す</button>
  </figure>
}
