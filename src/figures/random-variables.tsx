import { useEffect, useId, useRef, useState } from 'react'
import {
  UNIFORM_DENSITY_MAX_TICK,
  calculateProcessStatistics,
  formatUniformProbability,
  getUniformDensityIntervalResult,
  processDistributions,
  uniformDensityDefaultTicks,
} from './random-variables-figure-data.mjs'
import type { ProcessId } from './random-variables-figure-data.mjs'
import './random-variables.css'

function useResponsiveChartWidth(initialWidth = 480) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initialWidth)

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const measure = () => {
      const nextWidth = Math.max(260, Math.floor(wrapper.clientWidth || initialWidth))
      setWidth((current) => current === nextWidth ? current : nextWidth)
    }
    measure()

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(wrapper)
      return () => observer.disconnect()
    }

    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [initialWidth])

  return { wrapperRef, width }
}

function formatTick(tick: number) {
  return `${Math.floor(tick / 10)}.${tick % 10}`
}

export function RandomVariablesUniformDensity({ description }: { description: string }) {
  const id = useId()
  const { wrapperRef, width } = useResponsiveChartWidth()
  const [ticks, setTicks] = useState(uniformDensityDefaultTicks)
  const result = getUniformDensityIntervalResult(ticks.a, ticks.b)
  const left = width < 380 ? 42 : 56
  const right = width - (width < 380 ? 12 : 18)
  const top = 24
  const bottom = 188
  const height = 236
  const xForTick = (tick: number) => left + ((right - left) * tick) / UNIFORM_DENSITY_MAX_TICK
  const yForDensity = (density: number) => top + ((0.4 - density) / 0.4) * (bottom - top)
  const densityY = yForDensity(0.25)
  const selectedWidth = xForTick(result.upperTick) - xForTick(result.lowerTick)
  const aId = `rv-uniform-a-${id}`
  const bId = `rv-uniform-b-${id}`
  const probabilityLabel = formatUniformProbability(result.widthTicks)

  return <figure className="rv-figure rv-uniform-figure">
    <figcaption className="rv-figure-caption">{description}</figcaption>
    <div className="rv-chart-wrap" ref={wrapperRef}>
      <svg className="rv-chart rv-uniform-chart" viewBox={`0 0 ${width} ${height}`}>
        {[0, 0.1, 0.2, 0.3, 0.4].map((value) => {
          const y = yForDensity(value)
          return <g key={value}>
            <line className="rv-grid-line" x1={left} y1={y} x2={right} y2={y} />
            <text className="rv-axis-label" x={left - 7} y={y + 4} textAnchor="end">{value.toFixed(1)}</text>
          </g>
        })}
        {[0, 10, 20, 30, 40].map((tick) => {
          const x = xForTick(tick)
          return <g key={tick}>
            <line className="rv-grid-line rv-x-grid-line" x1={x} y1={top} x2={x} y2={bottom} />
            <text className="rv-axis-label" x={x} y={bottom + 18} textAnchor="middle">{tick / 10}</text>
          </g>
        })}
        {selectedWidth > 0 && <rect
          className="rv-selected-area"
          x={xForTick(result.lowerTick)}
          y={densityY}
          width={selectedWidth}
          height={bottom - densityY}
        />}
        <path
          className="rv-density-line-back"
          d={`M ${left} ${bottom} L ${left} ${densityY} L ${right} ${densityY} L ${right} ${bottom}`}
        />
        <path
          className="rv-density-line-front"
          d={`M ${left} ${bottom} L ${left} ${densityY} L ${right} ${densityY} L ${right} ${bottom}`}
        />
        <path
          className="rv-uniform-axis-back"
          d={`M ${left} ${top} L ${left} ${bottom} L ${right} ${bottom}`}
        />
        <line className="rv-axis-line" x1={left} y1={bottom} x2={right} y2={bottom} />
        <line className="rv-axis-line" x1={left} y1={top} x2={left} y2={bottom} />
        <text className="rv-axis-title" x="5" y="12">密度（1/分）</text>
        <text className="rv-axis-title" x={right} y={height - 5} textAnchor="end">加工時間 T（分）</text>
        {selectedWidth >= 54 && <text
          className="rv-area-label"
          x={(xForTick(result.lowerTick) + xForTick(result.upperTick)) / 2}
          y={(densityY + bottom) / 2 + 4}
          textAnchor="middle"
        >面積</text>}
      </svg>
    </div>
    <div className="rv-range-controls">
      <div className="rv-range-control">
        <label htmlFor={aId}><span>端点 a</span><output>{formatTick(ticks.a)} 分</output></label>
        <input
          id={aId}
          className="rv-range-slider rv-range-a"
          type="range"
          min="0"
          max={UNIFORM_DENSITY_MAX_TICK}
          step="1"
          value={ticks.a}
          aria-valuetext={`${formatTick(ticks.a)} 分`}
          onChange={(event) => {
            const value = Number(event.currentTarget.value)
            setTicks((current) => ({ ...current, a: value }))
          }}
        />
      </div>
      <div className="rv-range-control">
        <label htmlFor={bId}><span>端点 b</span><output>{formatTick(ticks.b)} 分</output></label>
        <input
          id={bId}
          className="rv-range-slider rv-range-b"
          type="range"
          min="0"
          max={UNIFORM_DENSITY_MAX_TICK}
          step="1"
          value={ticks.b}
          aria-valuetext={`${formatTick(ticks.b)} 分`}
          onChange={(event) => {
            const value = Number(event.currentTarget.value)
            setTicks((current) => ({ ...current, b: value }))
          }}
        />
      </div>
    </div>
    <p className="rv-current-result">
      {result.widthTicks === 0
        ? <>a ＝ b ＝ {formatTick(result.lowerTick)} 分：幅 0 分 × 高さ 0.25（1/分）＝ <strong>0</strong>（P(T ＝ {formatTick(result.lowerTick)}) ＝ 0）</>
        : <>P({formatTick(result.lowerTick)} ≦ T ≦ {formatTick(result.upperTick)}) ＝ 幅 {formatTick(result.widthTicks)} 分 × 高さ 0.25（1/分）＝ <strong>{probabilityLabel}</strong></>}
    </p>
    <div className="rv-figure-actions">
      <button className="rv-reset-button" type="button" onClick={() => setTicks(uniformDensityDefaultTicks)}>初期値（a＝1.0、b＝3.0分）に戻す</button>
    </div>
    <p className="rv-figure-note">端点の順序にかかわらず、2つの値を小さい順に並べて幅を求めます。操作値は保存されず、図を開き直すと初期値に戻ります。</p>
  </figure>
}

export function RandomVariablesProcessVariance({ description }: { description: string }) {
  const { wrapperRef, width } = useResponsiveChartWidth(600)
  const [selectedId, setSelectedId] = useState<ProcessId>('A')
  const distribution = processDistributions.find((item) => item.id === selectedId) ?? processDistributions[0]
  const statistics = calculateProcessStatistics(distribution.probabilities, distribution.values)
  const left = width < 380 ? 42 : 52
  const right = width - (width < 380 ? 12 : 18)
  const top = 30
  const bottom = 202
  const height = 252
  const xForValue = (value: number) => left + ((right - left) * (value + 0.5)) / 4
  const yForProbability = (probability: number) => top + ((0.8 - probability) / 0.8) * (bottom - top)
  const barWidth = Math.min(42, ((right - left) / distribution.values.length) * 0.52)
  const meanX = xForValue(statistics.expectation)

  return <figure className="rv-figure rv-process-figure">
    <figcaption className="rv-figure-caption">{description}</figcaption>
    <div className="rv-plot-legend">
      <span><i className="rv-legend-bar" />棒：確率</span>
      <span><i className="rv-legend-mean" />破線：期待値</span>
    </div>
    <div className="rv-chart-wrap" ref={wrapperRef}>
      <svg className="rv-chart rv-process-chart" viewBox={`0 0 ${width} ${height}`}>
        {[0, 0.2, 0.4, 0.6, 0.8].map((value) => {
          const y = yForProbability(value)
          return <g key={value}>
            <line className="rv-grid-line" x1={left} y1={y} x2={right} y2={y} />
            <text className="rv-axis-label" x={left - 7} y={y + 4} textAnchor="end">{value.toFixed(1)}</text>
          </g>
        })}
        {distribution.values.map((value, index) => {
          const probability = distribution.probabilities[index]
          const x = xForValue(value)
          const y = yForProbability(probability)
          return <g key={value}>
            <rect className="rv-probability-bar" x={x - barWidth / 2} y={y} width={barWidth} height={bottom - y} />
            <text className="rv-bar-label" x={x} y={Math.max(top + 14, y - 6)} textAnchor="middle">{probability.toFixed(1)}</text>
            <text className="rv-axis-label" x={x} y={bottom + 18} textAnchor="middle">{value}</text>
          </g>
        })}
        <line className="rv-expected-value-line-back" x1={meanX} y1={top} x2={meanX} y2={bottom} />
        <line className="rv-expected-value-line-front" x1={meanX} y1={top} x2={meanX} y2={bottom} />
        <text className="rv-expected-value-label" x={meanX + 5} y={top - 8}>期待値 {statistics.expectation.toFixed(1)} 件</text>
        <line className="rv-axis-line" x1={left} y1={bottom} x2={right} y2={bottom} />
        <line className="rv-axis-line" x1={left} y1={top} x2={left} y2={bottom} />
        <text className="rv-axis-title" x={right} y={height - 4} textAnchor="end">傷の数 X（件）</text>
        <text className="rv-axis-title" x="5" y="12">確率</text>
      </svg>
    </div>
    <div className="rv-process-controls">
      {processDistributions.map((item) => <button
        key={item.id}
        className="rv-process-button"
        data-selected={selectedId === item.id}
        aria-pressed={selectedId === item.id}
        type="button"
        onClick={() => setSelectedId(item.id)}
      >{item.title}</button>)}
    </div>
    <div className="rv-process-table-wrap">
      <table className="rv-process-table">
        <caption>{distribution.title}の確率分布（いまの図の値）</caption>
        <thead><tr><th scope="col">傷の数 X（件）</th>{distribution.values.map((value) => <th scope="col" key={value}>{value}</th>)}</tr></thead>
        <tbody><tr><th scope="row">確率</th>{distribution.probabilities.map((probability, index) => <td key={distribution.values[index]}>{probability.toFixed(1)}</td>)}</tr></tbody>
      </table>
    </div>
    <p className="rv-current-result">
      期待値 E[X] ＝ <strong>{statistics.expectation.toFixed(1)} 件</strong>　
      分散 V[X] ＝ <strong>{statistics.variance.toFixed(2)} 件²</strong>　
      標準偏差 σ ＝ <strong>{statistics.standardDeviation.toFixed(2)} 件</strong>
    </p>
    <p className="rv-figure-note">工程を切り替えると表と図の値が更新されます。期待値は3工程とも1.1件です。操作状態は保存されず、図を開き直すと工程Aに戻ります。</p>
  </figure>
}
