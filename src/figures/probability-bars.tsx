import { useEffect, useRef, useState } from 'react'
import { createProbabilityChartLayout } from './probability-chart-layout.mjs'
import './binomial-figures.css'

export function ProbabilityBars({ series, selected, axisLabel, barRatio = 0.72 }: {
  series: number[][]
  selected?: boolean[]
  axisLabel: string
  barRatio?: number
}) {
  const chartRef = useRef<SVGSVGElement>(null)
  const [containerWidth, setContainerWidth] = useState(320)
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    const measure = () => {
      const width = chart.getBoundingClientRect().width
      if (width > 0) setContainerWidth(width)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(chart)
    return () => observer.disconnect()
  }, [])

  const layout = createProbabilityChartLayout(containerWidth, series[0].length)
  const { width, left, right, step, positions, ticks } = layout
  return <svg ref={chartRef} viewBox={`0 0 ${width} 240`}
    className={width < 320 ? 'binomial-chart is-narrow' : 'binomial-chart'}
    role="img" aria-label="点確率の棒グラフ">
    {[0, 0.2, 0.4, 0.6, 0.8, 1].map(value => <g key={value}>
      <line x1={left} x2={right} y1={205 - value * 180} y2={205 - value * 180} className="grid" />
      <text x={left - 5} y={209 - value * 180} textAnchor="end">{value.toFixed(1)}</text>
    </g>)}
    {series.flatMap((values, seriesIndex) => values.map((value, index) => {
      const barWidth = step * barRatio / series.length
      const x = positions[index] - step * barRatio / 2 + barWidth * seriesIndex
      return <rect key={seriesIndex + '-' + index} x={x} y={205 - value * 180}
        width={barWidth} height={value * 180}
        className={seriesIndex === 1 || selected?.[index] ? 'bar selected' : 'bar'} />
    }))}
    {ticks.map(index => <text key={index} x={positions[index]} y="221" textAnchor="middle">{index}</text>)}
    <text x={left} y="13">確率</text>
    <text x={right} y="237" textAnchor="end">{axisLabel}</text>
  </svg>
}
