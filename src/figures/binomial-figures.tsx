import { useState } from 'react'
import { binomialEvent, binomialWeights, exactDecimal, figureProbability } from '../binomial-distribution.mjs'
import './binomial-figures.css'

const probabilities = [0, 1, 3, 5, 8, 10]
const modes = [
  { id: 'eq', label: 'ちょうど' },
  { id: 'le', label: '以下' },
  { id: 'ge', label: '以上' },
]

export function BinomialSequences({ description }: { description: string }) {
  const [k, setK] = useState(1)
  const { numerators, denominator } = binomialWeights(4, 1)
  const sequenceProbability = exactDecimal(1n ** BigInt(k) * 9n ** BigInt(4 - k), denominator)
  return <figure className="binomial-figure">
    <figcaption>{description}</figcaption>
    <label className="binomial-control">不適合回数 k
      <select value={k} onChange={(event) => setK(Number(event.target.value))}>
        {[0, 1, 2, 3, 4].map((value) => <option key={value}>{value}</option>)}
      </select>
    </label>
    <div className="binomial-sequences">
      {Array.from({ length: 16 }, (_, index) => {
        const sequence = index.toString(2).padStart(4, '0')
        const count = [...sequence].filter((value) => value === '1').length
        return <div key={sequence} className={count === k ? 'selected' : ''}>
          <span>{[...sequence].map((value) => value === '1' ? '不' : '適').join('')}</span>
          <small>k={count}</small>
        </div>
      })}
    </div>
    <p>適は適合、不は不適合です。強調枠は選んだ回数の並びです。</p>
    <p>1通りの確率 {sequenceProbability}、該当する並び {Number(numerators[k]) / Number(1n ** BigInt(k) * 9n ** BigInt(4 - k))} 通り。
      P(X={k})={exactDecimal(numerators[k], denominator)}。</p>
    <button type="button" onClick={() => setK(1)}>初期値に戻す</button>
  </figure>
}

export function BinomialProbabilities({ description }: { description: string }) {
  const [n, setN] = useState(4)
  const [p, setP] = useState(1)
  const [k, setK] = useState(1)
  const [mode, setMode] = useState('ge')
  const { numerators, denominator, selected, sum, complement } = binomialEvent(n, p, k, mode)
  const height = 180
  const baseline = 205
  const step = 260 / (n + 1)
  const total = numerators.reduce((a, b) => a + b, 0n)
  const selectedValues = selected.flatMap((value, index) => value ? [index] : [])
  const complementValues = selected.flatMap((value, index) => value ? [] : [index])
  const complementEvent = complementValues.length ? 'X＝' + complementValues.join(' または ') : '空事象'
  const format = (value: bigint) => figureProbability(value, denominator)
  return <figure className="binomial-figure">
    <figcaption>{description}</figcaption>
    <div className="binomial-controls">
      <label className="binomial-control">試行回数 n
        <select value={n} onChange={(event) => { const value = Number(event.target.value); setN(value); setK(Math.min(k, value)) }}>
          {Array.from({ length: 10 }, (_, index) => <option key={index + 1}>{index + 1}</option>)}
        </select>
      </label>
      <label className="binomial-control">確率 p
        <select value={p} onChange={(event) => setP(Number(event.target.value))}>
          {probabilities.map((value) => <option key={value} value={value}>{value / 10}</option>)}
        </select>
      </label>
      <label className="binomial-control">境界 k
        <select value={k} onChange={(event) => setK(Number(event.target.value))}>
          {Array.from({ length: n + 1 }, (_, index) => <option key={index}>{index}</option>)}
        </select>
      </label>
    </div>
    <div className="binomial-controls">
      {modes.map((item) => <button type="button" key={item.id} aria-pressed={mode === item.id}
        onClick={() => setMode(item.id)}>{item.label}</button>)}
    </div>
    <svg viewBox="0 0 320 240" className="binomial-chart" role="img" aria-label="点確率の棒グラフ">
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map((value) => <g key={value}>
        <line x1="38" x2="298" y1={baseline - value * height} y2={baseline - value * height} className="grid" />
        <text x="33" y={baseline - value * height + 4} textAnchor="end">{value.toFixed(1)}</text>
      </g>)}
      {numerators.map((value, index) => {
        const barHeight = Number(value) / Number(denominator) * height
        const x = 38 + step * (index + 0.5)
        return <g key={index}>
          <rect x={x - step * 0.32} y={baseline - barHeight} width={step * 0.64} height={barHeight}
            className={selected[index] ? 'bar selected' : 'bar'} />
          <text x={x} y="221" textAnchor="middle">{index}</text>
        </g>
      })}
      <text x="38" y="13">確率</text>
      <text x="298" y="237" textAnchor="end">不適合回数</text>
    </svg>
    {n <= 6 && <p className="binomial-values">
      棒の値　{numerators.map((value, index) => <span key={index}>X={index}：{format(value)} </span>)}
    </p>}
    <p>選択した整数 X＝{selectedValues.join('、')}。確率0の点も範囲に含みます。</p>
    <p>選択した事象の確率 {format(sum)}。余事象は {complementEvent} で、その確率は {format(complement)} です。1から余事象の確率を引くと {format(denominator - complement)} です。</p>
    <p>全点の確率の和は理論上1です。期待値 {n * p / 10}、分散 {exactDecimal(BigInt(n * p * (10 - p)), 100n)}。</p>
    <details><summary>もっと正確に</summary>
      <p>直接和 {exactDecimal(sum, denominator)}、余事象の確率 {exactDecimal(complement, denominator)}、全点の和 {exactDecimal(total, denominator)}。</p>
      <p>{numerators.map((value, index) => 'P(X=' + index + ')=' + exactDecimal(value, denominator)).join('、')}</p>
    </details>
    <button type="button" onClick={() => { setN(4); setP(1); setK(1); setMode('ge') }}>初期値に戻す</button>
  </figure>
}
