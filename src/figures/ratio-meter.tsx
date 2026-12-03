import { useId, useState } from 'react'
import './ratio-figures.css'

const initial = { whole: 50, part: 3 }

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function simplifiedRatio(a: number, b: number) {
  const divisor = gcd(a, b) || 1
  return `${a / divisor} : ${b / divisor}`
}

/** num/den を小数第 digits 位まで、割り切れなければ「…」を付けて書く。 */
function decimalText(num: number, den: number, digits: number) {
  let rest = num % den
  let text = String(Math.floor(num / den))
  if (rest === 0) return text
  let fraction = ''
  for (let i = 0; i < digits && rest !== 0; i += 1) {
    rest *= 10
    fraction += String(Math.floor(rest / den))
    rest %= den
  }
  fraction = fraction.replace(/0+$/u, '')
  text += `.${fraction}`
  return rest !== 0 ? `${text}…` : text
}

function percentText(part: number, whole: number) {
  const tenths = Math.floor((2 * part * 1000 + whole) / (2 * whole))
  return `${Math.floor(tenths / 10)}.${tenths % 10}`
}

export function RatioMeter({ description }: { description: string }) {
  const id = useId()
  const [whole, setWhole] = useState(initial.whole)
  const [rawPart, setPart] = useState(initial.part)
  const part = Math.min(rawPart, whole)
  const cells = Math.min(whole, 100)
  const shownPart = whole === 0 ? 0 : Math.max(part > 0 ? 1 : 0, Math.round(part * cells / whole))
  const ratio = simplifiedRatio(part, whole)
  const productRatio = simplifiedRatio(part, whole - part)

  return <figure className="ratio-meter" aria-label={description}>
    
    <div className="ratio-meter-controls">
      <label htmlFor={`${id}-whole`}>検査数：{whole} 個
        <input id={`${id}-whole`} type="range" min={0} max={100} step={1} value={whole}
          onChange={(event) => {
            const nextWhole = Number(event.target.value)
            setWhole(nextWhole)
            setPart((currentPart) => Math.min(currentPart, nextWhole))
          }} />
      </label>
      <label htmlFor={`${id}-part`}>不適合品数：{part} 個
        <input id={`${id}-part`} type="range" min={0} max={whole} step={1} value={part}
          onChange={(event) => setPart(Number(event.target.value))} />
      </label>
      <button type="button" onClick={() => { setWhole(initial.whole); setPart(initial.part) }}>初期状態に戻す</button>
    </div>
    {whole === 0
      ? <p className="ratio-meter-empty">検査数が 0 個です。分母が 0 なので、割合・百分率は定義できません。0 % とは別の扱いです。</p>
      : <div className="ratio-meter-grid" aria-hidden="true">
        {Array.from({ length: cells }, (_, index) => <span key={index} className="ratio-meter-cell" data-part={index < shownPart} />)}
      </div>}
    <ul className="ratio-meter-legend">
      <li><span className="ratio-legend-swatch" data-kind="whole" />検査した 1 個（全体）</li>
      <li><span className="ratio-legend-swatch" data-kind="part" />そのうち不適合品（部分）</li>
    </ul>
    <dl className="ratio-meter-readout">
      {whole === 0 ? <>
        <dt>割合</dt><dd>定義できない（分母が 0）</dd>
        <dt>百分率</dt><dd>定義できない（分母が 0）</dd>
        <dt>比（不適合品数 : 検査数）</dt><dd>0 : 0（量の対。商 0 ÷ 0 は定義できない）</dd>
        <dt>比（不適合品数 : 適合品数）</dt><dd>0 : 0（量の対。商 0 ÷ 0 は定義できない）</dd>
      </> : <>
        <dt>割合（不適合品数 ÷ 検査数）</dt><dd>{decimalText(part, whole, 6)}</dd>
        <dt>百分率</dt><dd>{percentText(part, whole)} %（小数第 2 位を四捨五入）</dd>
        <dt>比（不適合品数 : 検査数）</dt><dd>{ratio}</dd>
        <dt>比（不適合品数 : 適合品数）</dt><dd>{productRatio}{whole - part === 0 ? '（商は定義できない）' : ''}</dd>
      </>}
    </dl>
    <p>この図の操作は保存されません。ページを開き直すと、最初の値に戻ります。</p>
  </figure>
}
