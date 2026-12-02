import './ratio-figures.css'

const lines = [
  { name: 'A', inspected: 200, defects: 6 },
  { name: 'B', inspected: 50, defects: 3 },
  { name: 'C', inspected: 750, defects: 15 },
]

type PanelProps = { title: string; unit: string; max: number; ticks: number[]; values: number[]; kind: 'count' | 'rate'; format: (value: number) => string }

function Panel({ title, unit, max, ticks, values, kind, format }: PanelProps) {
  const [width, height, left, right, top, bottom] = [320, 210, 44, 12, 34, 34]
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const barWidth = 52
  const gap = (plotWidth - barWidth * values.length) / (values.length + 1)
  return <svg className="ratio-bars-svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
    <text className="ratio-bars-title" x={left} y={16}>{title}</text>
    <text className="ratio-bars-tick" x={4} y={top - 8}>{unit}</text>
    {ticks.map((tick) => {
      const y = top + plotHeight - plotHeight * tick / max
      return <g key={tick}>
        <line className="ratio-bars-line" x1={left} x2={width - right} y1={y} y2={y} strokeDasharray={tick === 0 ? undefined : '3 3'} />
        <text className="ratio-bars-tick" x={left - 6} y={y + 4} textAnchor="end">{tick}</text>
      </g>
    })}
    {values.map((value, index) => {
      const x = left + gap + index * (barWidth + gap)
      const barHeight = plotHeight * value / max
      return <g key={lines[index].name}>
        <rect className={kind === 'count' ? 'ratio-bars-count' : 'ratio-bars-rate'} x={x} y={top + plotHeight - barHeight} width={barWidth} height={barHeight} rx={2} />
        <text x={x + barWidth / 2} y={top + plotHeight - barHeight - 6} textAnchor="middle">{format(value)}</text>
        <text x={x + barWidth / 2} y={top + plotHeight + 18} textAnchor="middle">ライン {lines[index].name}</text>
      </g>
    })}
  </svg>
}

export function RatioBars({ description }: { description: string }) {
  return <figure className="ratio-bars">
    <div className="ratio-bars-row" role="img" aria-label={description}>
      <Panel title="不適合品数（個）" unit="個" max={16} ticks={[0, 4, 8, 12, 16]} kind="count"
        values={lines.map((line) => line.defects)} format={(value) => `${value} 個`} />
      <Panel title="不適合品率（%）" unit="%" max={8} ticks={[0, 2, 4, 6, 8]} kind="rate"
        values={lines.map((line) => line.defects * 100 / line.inspected)} format={(value) => `${value.toFixed(1)} %`} />
    </div>
    <ul className="ratio-bars-legend">
      <li><span className="ratio-legend-swatch" data-kind="count" />不適合品数（個）</li>
      <li><span className="ratio-legend-swatch" data-kind="part" />不適合品率（%）</li>
    </ul>
  </figure>
}
