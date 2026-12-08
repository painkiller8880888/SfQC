import { useState } from 'react'
import './math-algebra-sigma-figures.css'

const measurements = [1, 2, 3]

export function SigmaStructure({ description }: { description: string }) {
  return <figure className="sigma-figure">
    <svg className="sigma-structure" viewBox="0 0 320 145" role="img" aria-label={description}>
      <text x="120" y="88" textAnchor="middle" className="sigma-large">Σ</text>
      <text x="120" y="35" textAnchor="middle" className="sigma-label">i = 3</text>
      <text x="120" y="137" textAnchor="middle" className="sigma-label">i = 1</text>
      <text x="226" y="83" textAnchor="middle" className="sigma-term">xᵢ</text>
    </svg>
    <dl className="sigma-structure-key">
      <div><dt>上の i = 3</dt><dd>終了位置（最後も含む）</dd></div>
      <div><dt>下の i = 1</dt><dd>開始位置（最初も含む）</dd></div>
      <div><dt>右の xᵢ</dt><dd>各位置で足す項</dd></div>
    </dl>
    <figcaption>Σ は開始位置から終了位置まで、両端を含めて足します。上下の添字と右側の式を対応させます。</figcaption>
  </figure>
}

export function SigmaExpansionStepper({ description }: { description: string }) {
  const [termCount, setTermCount] = useState(0)
  const terms = measurements.slice(0, termCount)
  const expression = terms.map((_, index) => `x${['₁', '₂', '₃'][index]}`).join(' + ')
  const total = terms.reduce((sum, value) => sum + value, 0)

  return <figure className="sigma-figure">
    <figcaption>{description}</figcaption>
    <ol className="sigma-term-list">
      {measurements.map((value, index) => <li key={index} className={index < termCount ? 'is-added' : ''}>
        <strong>x{['₁', '₂', '₃'][index]} = {value} mm</strong>
        <span>{index < termCount ? '加算済み' : '未加算'}</span>
      </li>)}
    </ol>
    <p className="sigma-step-result"><strong>現在の展開</strong><br />
      {termCount === 0 ? 'まだ項を加えていません（0項）。' : <>{expression} = {terms.join(' + ')} = {total} mm</>}
    </p>
    <div className="sigma-figure-controls">
      <button type="button" disabled={termCount === 0} onClick={() => setTermCount((count) => Math.max(0, count - 1))}>1項戻す</button>
      <button type="button" disabled={termCount === measurements.length} onClick={() => setTermCount((count) => Math.min(measurements.length, count + 1))}>次の項</button>
      <button type="button" disabled={termCount === 0} onClick={() => setTermCount(0)}>最初に戻す</button>
    </div>
    <p className="sigma-figure-note">値は保存されず、開き直すと0項から始まります。</p>
  </figure>
}

export function SigmaSquareOrder({ description }: { description: string }) {
  const [reference, setReference] = useState(2)
  const differences = measurements.map((value) => value - reference)
  const squares = differences.map((value) => value ** 2)
  const sumOfSquares = squares.reduce((sum, value) => sum + value, 0)
  const squaredSum = differences.reduce((sum, value) => sum + value, 0) ** 2
  const displayDifference = (value: number) => value > 0 ? `+${value}` : String(value).replace('-', '−')
  const expanded = differences.map((value) => value < 0 ? `(${displayDifference(value)})` : String(value)).join(' + ')

  return <figure className="sigma-figure">
    <figcaption>{description}</figcaption>
    <div className="sigma-figure-controls" role="group" aria-label="基準値 c を選ぶ">
      {[0, 1, 2, 3, 4].map((value) => <button key={value} type="button" aria-pressed={reference === value}
        onClick={() => setReference(value)}>
        c = {value} mm{value === 2 ? '（平均値・初期値に戻す）' : ''}
      </button>)}
    </div>
    <div className="sigma-table-wrap">
      <table className="sigma-value-table">
        <caption>測定値 x₁ = 1 mm、x₂ = 2 mm、x₃ = 3 mm</caption>
        <thead><tr><th scope="col">計算対象</th>{measurements.map((_, index) => <th scope="col" key={index}>x{['₁', '₂', '₃'][index]}</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">xᵢ − c（mm）</th>{differences.map((value, index) => <td key={index}>{displayDifference(value)}</td>)}</tr>
          <tr><th scope="row">(xᵢ − c)²（mm²）</th>{squares.map((value, index) => <td key={index}>{value}</td>)}</tr>
        </tbody>
      </table>
    </div>
    <p className="sigma-square-result"><strong>二乗してから合計</strong><br />Σ(xᵢ − c)² = {squares.join(' + ')} = {sumOfSquares} mm²</p>
    <p className="sigma-square-result"><strong>合計してから二乗</strong><br />(Σ(xᵢ − c))² = ({expanded})² = {squaredSum} mm²</p>
    <p className="sigma-figure-note">c = 2 mm を選ぶと初期値に戻ります。操作値は保存されず、開き直すと c = 2 mm（平均値）に戻ります。</p>
  </figure>
}
