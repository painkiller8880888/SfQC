import { useState } from 'react'
import './math-algebra-sigma-figures.css'

const measurements = [1, 2, 3]

export function SigmaStructure({ description }: { description: string }) {
  return <figure className="sigma-figure">
    <svg className="sigma-structure" viewBox="0 0 480 190" role="img" aria-label={description}>
      <text x="230" y="82" textAnchor="middle" className="sigma-large">Σ</text>
      <text x="230" y="35" textAnchor="middle" className="sigma-label">i = 3</text>
      <text x="230" y="124" textAnchor="middle" className="sigma-label">i = 1</text>
      <text x="298" y="81" textAnchor="middle" className="sigma-term">xᵢ</text>
      <text x="26" y="35" className="sigma-caption">終了位置（最後も含む）</text>
      <line x1="181" y1="31" x2="120" y2="31" />
      <text x="26" y="124" className="sigma-caption">開始位置（最初も含む）</text>
      <line x1="181" y1="119" x2="120" y2="119" />
      <text x="353" y="81" className="sigma-caption">各位置で足す項</text>
      <line x1="325" y1="77" x2="350" y2="77" />
      <text x="240" y="172" textAnchor="middle" className="sigma-note">Σ は開始位置から終了位置までの項を足します。</text>
    </svg>
    <figcaption>上下の添字と右側の式を対応させます。</figcaption>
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
  const expanded = differences.map(displayDifference).join(' + ')

  return <figure className="sigma-figure">
    <figcaption>{description}</figcaption>
    <div className="sigma-figure-controls" role="group" aria-label="基準値 c を選ぶ">
      {[0, 1, 2, 3, 4].map((value) => <button key={value} type="button" aria-pressed={reference === value}
        onClick={() => setReference(value)}>
        c = {value} mm{value === 2 ? '（平均値）' : ''}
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
    <p className="sigma-figure-note">操作値は保存されず、開き直すと c = 2 mm（平均値）に戻ります。</p>
  </figure>
}
