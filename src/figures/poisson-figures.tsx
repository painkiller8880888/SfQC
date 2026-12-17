import { useState } from 'react'
import { poissonEvent, poissonPoint, binomialPoissonComparison } from '../poisson-distribution.mjs'
import './binomial-figures.css'

const format = (v: number) => v === 0 || v === 1 ? String(v) : v < 0.0001 ? '<0.0001' : v > 0.9999 ? '>0.9999' : '≈' + v.toFixed(4)
function Chart({ series, selected }: { series: number[][]; selected?: boolean[] }) {
  const count = series[0].length
  const step = 260 / count
  return <svg viewBox="0 0 320 240" className="binomial-chart" role="img" aria-label="点確率の棒グラフ">
    {[0, .2, .4, .6, .8, 1].map(v => <g key={v}>
      <line x1="38" x2="298" y1={205 - v * 180} y2={205 - v * 180} className="grid" />
      <text x="33" y={209 - v * 180} textAnchor="end">{v.toFixed(1)}</text>
    </g>)}
    {series.flatMap((values, s) => values.map((v, k) => {
      const width = step * .72 / series.length
      const x = 38 + step * k + step * .14 + width * s
      return <rect key={s + '-' + k} x={x} y={205 - v * 180} width={width} height={v * 180}
        className={s === 1 || selected?.[k] ? 'bar selected' : 'bar'} />
    }))}
    {series[0].map((_, k) => <text key={k} x={38 + step * (k + .5)} y="221" textAnchor="middle">{k}</text>)}
    <text x="38" y="13">確率</text><text x="298" y="237" textAnchor="end">件数</text>
  </svg>
}
export function PoissonExposure({ description }: { description: string }) {
  const [rate, setRate] = useState(.5)
  const [area, setArea] = useState(4)
  const [k, setK] = useState(2)
  const [mode, setMode] = useState('eq')
  const lambda = rate * area
  const values = Array.from({ length: 13 }, (_, i) => poissonPoint(lambda, i))
  const selected = values.map((_, i) => mode === 'eq' ? i === k : mode === 'le' ? i <= k : i >= k)
  return <figure className="binomial-figure"><figcaption>{description}</figcaption>
    <div className="binomial-controls">
      <label>発生率（件/m²）<select value={rate} onChange={e => setRate(Number(e.target.value))}>{[.5, 1].map(v => <option key={v}>{v}</option>)}</select></label>
      <label>面積（m²）<select value={area} onChange={e => setArea(Number(e.target.value))}>{Array.from({length: 9}, (_, v) => <option key={v}>{v}</option>)}</select></label>
      <label>境界 k<select value={k} onChange={e => setK(Number(e.target.value))}>{values.map((_, v) => <option key={v}>{v}</option>)}</select></label>
    </div>
    <div className="binomial-controls">{[['eq','ちょうど'],['le','以下'],['ge','以上']].map(([v, label]) =>
      <button type="button" key={v} aria-pressed={mode === v} onClick={() => setMode(v)}>{label}</button>)}</div>
    <p>λ＝{rate}×{area}＝{lambda}件。強調した棒は選んだ範囲です。</p>
    <Chart series={[values]} selected={selected} />
    <p>選択した確率 {format(poissonEvent(lambda, k, mode))}。棒の範囲は0〜12です。13以上の確率は {format(poissonEvent(lambda, 13, 'ge'))} です。</p>
    <button type="button" onClick={() => { setRate(.5); setArea(4); setK(2); setMode('eq') }}>初期値に戻す</button>
  </figure>
}
export function PoissonApproximation({ description }: { description: string }) {
  const [n, setN] = useState(10)
  const result = binomialPoissonComparison(n)
  return <figure className="binomial-figure"><figcaption>{description}</figcaption>
    <label>試行回数 n<select value={n} onChange={e => setN(Number(e.target.value))}>{[4,5,10,20,50,200].map(v => <option key={v}>{v}</option>)}</select></label>
    <p>二項 B({n}, {2/n}) と Po(2)。淡色は二項、強調色はポアソンです。</p>
    <Chart series={[result.points.slice(0,9).map(p => p.bin), result.points.slice(0,9).map(p => p.poi)]} />
    <p>全域の最大点確率差 {result.maxDifference.toFixed(4)}。P(X≥2) は二項 {result.binTail.toFixed(4)}、ポアソン {result.poiTail.toFixed(4)}、絶対差 {result.tailDifference.toFixed(4)} です。</p>
    <button type="button" onClick={() => setN(10)}>初期値に戻す</button>
  </figure>
}
