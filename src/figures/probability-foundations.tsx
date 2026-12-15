import { useMemo, useState } from 'react'
import type { ConditionalEventId, ProbabilityConditionId } from '../probability-foundations-data.mjs'
import {
  conditionalEventDefinitions,
  conditionalProbabilityCounts,
  probabilityConditionProductIds,
  formatProbabilityRatio,
  probabilityConditionDefinitions,
  probabilityEventDefinitions,
  probabilityEventProductIds,
  probabilityProducts,
  probabilitySimulationSeed,
  simulateProbabilitySample,
} from '../probability-foundations-data.mjs'
import './probability-foundations.css'

const sampleSizes = [10, 100, 1000]
const chart = { left: 54, right: 620, top: 24, bottom: 205 }

export function ProbabilitySamplingSimulation() {
  const [trialCount, setTrialCount] = useState(0)
  const points = useMemo(() => simulateProbabilitySample(trialCount), [trialCount])
  const lastPoint = points.at(-1)
  const chartMax = Math.max(trialCount, 10)
  const observedRatio = lastPoint
    ? formatProbabilityRatio(lastPoint.defectiveCount, trialCount)
    : '未計算'
  const chartPath = points.map(({ trial, observedRate }) => {
    const x = chart.left + (trial / chartMax) * (chart.right - chart.left)
    const y = chart.bottom - observedRate * (chart.bottom - chart.top)
    return `${trial === 1 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
  const modelY = chart.bottom - 0.2 * (chart.bottom - chart.top)

  return <figure className="probability-figure">
    <figcaption>図1　復元抽出をくり返したときの不適合品率</figcaption>
    <p>毎回20個のロットから1個を戻して独立に選びます。モデル上の確率は4/20＝0.2です。10回、100回、1000回を追加し、観測した相対度数と比べます。</p>
    <div className="probability-controls" role="group" aria-label="シミュレーションの試行回数">
      {sampleSizes.map((amount) => <button className="ds-button" key={amount} type="button"
        onClick={() => setTrialCount((current) => current + amount)}>
        {amount}回追加
      </button>)}
      <button className="ds-button" type="button" onClick={() => setTrialCount(0)}>初期状態に戻す</button>
    </div>
    <div className="probability-chart-scroll">
      <svg className="probability-simulation-chart" viewBox="0 0 640 250" role="img"
        aria-label={`横軸が試行数0から${chartMax}、縦軸が不適合品の相対度数0から1の図。モデル上の確率は0.2。現在${trialCount}回試行し、観測相対度数は${observedRatio}。`}>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((rate) => {
          const y = chart.bottom - rate * (chart.bottom - chart.top)
          return <g key={rate}>
            <line className="probability-chart-grid" x1={chart.left} x2={chart.right} y1={y} y2={y} />
            <text className="probability-chart-label" x="44" y={y + 4} textAnchor="end">{rate.toFixed(1)}</text>
          </g>
        })}
        <line className="probability-chart-axis" x1={chart.left} x2={chart.right} y1={chart.bottom} y2={chart.bottom} />
        <line className="probability-chart-axis" x1={chart.left} x2={chart.left} y1={chart.top} y2={chart.bottom} />
        <line className="probability-chart-model" x1={chart.left} x2={chart.right} y1={modelY} y2={modelY} />
        <text className="probability-chart-label" x={chart.left} y="229">0</text>
        <text className="probability-chart-label" x={chart.right} y="229" textAnchor="end">試行数 {chartMax}</text>
        {chartPath && <path className="probability-chart-observed" d={chartPath} />}
      </svg>
    </div>
    <ul className="probability-figure-legend">
      <li><span className="probability-legend-mark is-model" />横線：モデル上の確率 0.2</li>
      <li><span className="probability-legend-mark is-observed" />折れ線：試行で得た相対度数</li>
    </ul>
    <p className="probability-readout">
      {lastPoint
        ? `試行 ${lastPoint.trial} 回、不適合品 ${lastPoint.defectiveCount} 個、観測相対度数 ${observedRatio}。`
        : 'まだ試行していません。ボタンで試行数を増やしてください。'}
    </p>
    <p className="probability-figure-note">固定seed ${probabilitySimulationSeed} から毎回同じ順に抽出します。乱数実験の有限回の相対度数とモデル上の確率は区別します。図の操作は保存されません。</p>
  </figure>
}

export function ProbabilityEventGrid() {
  const initialEventId = probabilityEventDefinitions[0].id
  const [eventId, setEventId] = useState(initialEventId)
  const event = probabilityEventDefinitions.find(({ id }) => id === eventId)!
  const members = new Set(probabilityEventProductIds(eventId))

  return <figure className="probability-figure">
    <figcaption>図2　事象を選び、全20個から該当する製品を確認する</figcaption>
    <div className="probability-controls" role="group" aria-label="確認する事象">
      {probabilityEventDefinitions.map((item) => <button className="ds-button" key={item.id} type="button"
        aria-pressed={eventId === item.id} onClick={() => setEventId(item.id)}>{item.label}</button>)}
      <button className="ds-button" type="button" onClick={() => setEventId(initialEventId)}>初期状態に戻す</button>
    </div>
    <p className="probability-readout">
      選択中：{event.label}。全20個のうち {members.size} 個が該当し、確率は {formatProbabilityRatio(members.size, probabilityProducts.length)} です。
    </p>
    <ul className="probability-product-grid" aria-label="ロットに含まれる20個の製品">
      {probabilityProducts.map((product) => <li className={members.has(product.id) ? 'is-event-member' : ''} key={product.id}>
        <strong>{product.id}</strong>
        <span>{product.line}製</span>
        <span>{product.defective ? '不適合' : '適合'}</span>
      </li>)}
    </ul>
    <p className="probability-figure-note">色だけでなく、製品番号・ライン・適合状態の文字でも該当範囲を確認できます。図の操作は保存されません。</p>
  </figure>
}

export function ProbabilityConditionalGrid() {
  const [selected, setSelected] = useState<{ conditionId: ProbabilityConditionId; eventId: ConditionalEventId }>(
    { conditionId: 'A', eventId: 'D' },
  )
  const selectedCondition = probabilityConditionDefinitions.find(({ id }) => id === selected.conditionId)!
  const selectedEvent = conditionalEventDefinitions.find(({ id }) => id === selected.eventId)!
  const selectedCounts = conditionalProbabilityCounts(selected.eventId, selected.conditionId)
  const conditionProductIds = new Set(probabilityConditionProductIds(selected.conditionId))
  const eventProductIds = new Set(probabilityEventProductIds(selected.eventId))
  const productStatus = (productId: string) => {
    if (!conditionProductIds.has(productId)) {
      return { className: 'is-condition-outside', label: '条件外', description: '条件外：分母に含まれない' }
    }
    if (eventProductIds.has(productId)) {
      return { className: 'is-condition-event', label: '条件内＋事象', description: '条件内かつ事象：分子と分母に含む' }
    }
    return { className: 'is-condition-only', label: '条件内', description: '条件内だが事象外：分母に含み、分子には含まない' }
  }
  const excludedCount = probabilityProducts.length - selectedCounts.conditionCount
  const conditionOnlyCount = selectedCounts.conditionCount - selectedCounts.eventCount

  return <figure className="probability-figure">
    <figcaption>図3　条件を選ぶと、分母にする範囲が変わる</figcaption>
    <p>行は条件事象、列は求める事象です。各セルを選び、条件に当てはまる製品数を分母にすることを確かめます。</p>
    <div className="probability-conditional-table-wrap">
      <table className="probability-conditional-table">
        <caption>条件別の分母と、その中で各事象に当てはまる個数</caption>
        <thead><tr>
          <th scope="col">条件</th>
          {conditionalEventDefinitions.map(({ id, label }) => <th scope="col" key={id}>{label}</th>)}
        </tr></thead>
        <tbody>
          {probabilityConditionDefinitions.map((condition) => <tr key={condition.id}>
            <th scope="row">{condition.label}</th>
            {conditionalEventDefinitions.map((event) => {
              const counts = conditionalProbabilityCounts(event.id, condition.id)
              const isSelected = selected.conditionId === condition.id && selected.eventId === event.id
              return <td key={event.id}>
                <button className="probability-conditional-cell" type="button" aria-pressed={isSelected}
                  aria-label={`${condition.label}の条件で${event.label}となる確率。分母${counts.conditionCount}個、分子${counts.eventCount}個`}
                  onClick={() => setSelected({ conditionId: condition.id, eventId: event.id })}>
                  <span>{formatProbabilityRatio(counts.eventCount, counts.conditionCount)}</span>
                </button>
              </td>
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
    <div className="probability-controls" role="group" aria-label="条件付き確率の操作">
      <button className="ds-button" type="button" onClick={() => setSelected({ conditionId: 'A', eventId: 'D' })}>
        初期状態に戻す
      </button>
    </div>
    <p className="probability-figure-note">製品の表示は色と文字を組み合わせ、条件外、条件内、条件内かつ事象の3状態を区別します。</p>
    <p className="probability-readout">
      {selectedCondition.label}の条件で{selectedEvent.label}：条件に当てはまる {selectedCounts.conditionCount} 個が分母、両方に当てはまる {selectedCounts.eventCount} 個が分子です。確率は {formatProbabilityRatio(selectedCounts.eventCount, selectedCounts.conditionCount)} です。
    </p>
    <ul className="probability-product-grid probability-conditional-product-grid"
      aria-label={`20個の製品。条件外${excludedCount}個、条件内で事象外${conditionOnlyCount}個、条件内かつ事象${selectedCounts.eventCount}個`}>
      {probabilityProducts.map((product) => {
        const status = productStatus(product.id)
        return <li className={status.className} key={product.id}>
          <strong>{product.id}</strong>
          <span>{product.line}製</span>
          <span>{product.defective ? '不適合' : '適合'}</span>
          <span className="probability-product-status" aria-label={status.description}>{status.label}</span>
        </li>
      })}
    </ul>
    <p className="probability-figure-note">図2と同じ20製品を使います。条件が変わると分母に入る製品の範囲が変わります。12通りの組合せから選べます。図の操作は保存されません。</p>
  </figure>
}
