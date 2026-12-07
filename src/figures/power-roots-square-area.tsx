import './power-roots-figures.css'

export function PowerRootsSquareArea({ description }: { description: string }) {
  return <figure className="power-roots-figure">
    <svg className="power-roots-square-area" viewBox="0 0 360 226" role="img" aria-label={description}>
      <rect className="power-roots-square" x="47" y="56" width="68" height="68" />
      <text className="power-roots-label" x="81" y="95" textAnchor="middle">1 mm²</text>
      <line className="power-roots-dimension" x1="47" y1="43" x2="115" y2="43" />
      <line className="power-roots-dimension-end" x1="47" y1="39" x2="47" y2="47" />
      <line className="power-roots-dimension-end" x1="115" y1="39" x2="115" y2="47" />
      <text className="power-roots-label" x="81" y="31" textAnchor="middle">1 mm</text>
      <line className="power-roots-dimension" x1="127" y1="56" x2="127" y2="124" />
      <line className="power-roots-dimension-end" x1="123" y1="56" x2="131" y2="56" />
      <line className="power-roots-dimension-end" x1="123" y1="124" x2="131" y2="124" />
      <text className="power-roots-label" x="139" y="93">1 mm</text>

      <rect className="power-roots-square" x="207" y="42" width="102" height="102" />
      <text className="power-roots-label" x="258" y="98" textAnchor="middle">2.25 mm²</text>
      <line className="power-roots-dimension" x1="207" y1="28" x2="309" y2="28" />
      <line className="power-roots-dimension-end" x1="207" y1="24" x2="207" y2="32" />
      <line className="power-roots-dimension-end" x1="309" y1="24" x2="309" y2="32" />
      <text className="power-roots-label" x="258" y="17" textAnchor="middle">1.5 mm</text>
      <line className="power-roots-dimension" x1="321" y1="42" x2="321" y2="144" />
      <line className="power-roots-dimension-end" x1="317" y1="42" x2="325" y2="42" />
      <line className="power-roots-dimension-end" x1="317" y1="144" x2="325" y2="144" />
      <text className="power-roots-label" x="333" y="97" textAnchor="middle" transform="rotate(-90 333 97)">1.5 mm</text>

      <text className="power-roots-formula" x="180" y="194" textAnchor="middle">1.5 mm × 1.5 mm = 2.25 mm²</text>
    </svg>
    <figcaption>辺の長さを同じ単位で掛けると、面積は平方ミリメートルで表されます。</figcaption>
  </figure>
}
