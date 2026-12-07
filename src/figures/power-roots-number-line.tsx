import './power-roots-figures.css'

export function PowerRootsNumberLine({ description }: { description: string }) {
  const ticks = [
    { value: 8, x: 50 },
    { value: 9, x: 115 },
    { value: 10, x: 180 },
    { value: 11, x: 245 },
    { value: 12, x: 310 },
  ]

  return <figure className="power-roots-figure">
    <svg className="power-roots-number-line" viewBox="0 0 360 178" role="img" aria-label={description}>
      <line className="power-roots-axis" x1="50" y1="120" x2="310" y2="120" />
      {ticks.map(({ value, x }) => <g key={value}>
        <line className="power-roots-tick" x1={x} y1="114" x2={x} y2="126" />
        <text className="power-roots-label" x={x} y="149" textAnchor="middle">{value}</text>
      </g>)}
      <line className="power-roots-deviation" x1="115" y1="78" x2="180" y2="78" />
      <line className="power-roots-deviation-end" x1="115" y1="73" x2="115" y2="83" />
      <line className="power-roots-deviation-end" x1="180" y1="73" x2="180" y2="83" />
      <text className="power-roots-label" x="147.5" y="68" textAnchor="middle">−1 mm</text>
      <line className="power-roots-deviation" x1="180" y1="78" x2="245" y2="78" />
      <line className="power-roots-deviation-end" x1="245" y1="73" x2="245" y2="83" />
      <text className="power-roots-label" x="212.5" y="68" textAnchor="middle">+1 mm</text>
      <text className="power-roots-label" x="115" y="40" textAnchor="middle">9 mm</text>
      <text className="power-roots-label power-roots-mean-label" x="180" y="24" textAnchor="middle">平均 10 mm</text>
      <text className="power-roots-label" x="245" y="40" textAnchor="middle">11 mm</text>
      <circle className="power-roots-point" cx="115" cy="120" r="6" />
      <rect className="power-roots-mean-point" x="174" y="114" width="12" height="12" />
      <circle className="power-roots-point" cx="245" cy="120" r="6" />
    </svg>
    <figcaption>
      <ul className="power-roots-legend">
        <li><span className="power-roots-legend-mark power-roots-observation-mark" />測定値：9 mm と 11 mm</li>
        <li><span className="power-roots-legend-mark power-roots-mean-mark" />平均：10 mm</li>
      </ul>
    </figcaption>
  </figure>
}
