import { useState } from 'react'
import { normalDensity, normalInterval, normalSurvival, normalCdf, normalRegion, standardize } from '../normal-distribution.mjs'
import './normal-figures.css'

const fmt = (n: number, exact?: string) => exact ?? (n < .0001 ? '< 0.0001' : n > .9999 ? '> 0.9999' : '≈ ' + n.toFixed(4))
const ends = Array.from({length:32}, (_,i) => Number((22.03 + .19*i).toFixed(2)))
const zValues = Array.from({length:16}, (_,i) => i/5)
function Plot({lo, hi, ymax, fn, other, uniform, a, b, ranges, unit, xLabel}: {
  lo: number; hi: number; ymax: number; fn: (x:number)=>number; other?: (x:number)=>number; uniform?: boolean; a?: number; b?: number; ranges?: number[][]; unit: string; xLabel: string
}) {
  const X = (x:number) => 52 + 256*(x-lo)/(hi-lo)
  const Y = (y:number) => 176 - 148*y/ymax
  const path = (f:(x:number)=>number, l:number, r:number) => Array.from({length:121},(_,i) => {
    const x = l+(r-l)*i/120
    return (i ? 'L' : 'M') + X(x).toFixed(2) + ' ' + Y(f(x)).toFixed(2)
  }).join(' ')
  const fills = (ranges ?? [[a ?? lo, b ?? hi]]).map(([l,r]) => {
    const left = Math.max(lo,l), right = Math.min(hi,r)
    return right > left ? 'M'+X(left)+' 176 '+path(fn,left,right).replace(/^M/,'L')+' L'+X(right)+' 176 Z' : ''
  })
  const bound = Math.sqrt(3)
  const uniformPath = 'M'+X(lo)+' '+Y(0)+' L'+X(-bound)+' '+Y(0)+' L'+X(-bound)+' '+Y(1/(2*bound))
    +' L'+X(bound)+' '+Y(1/(2*bound))+' L'+X(bound)+' '+Y(0)+' L'+X(hi)+' '+Y(0)
  return <svg className="normal-plot" viewBox="0 0 320 220" role="img" aria-label="密度曲線と選択した区間">
    {[0,.5,1].map(t => <g key={t}><line className="normal-grid" x1="52" x2="308" y1={Y(t*ymax)} y2={Y(t*ymax)} />
      <text className="normal-y-tick" x="48" y={Y(t*ymax)+4} textAnchor="end">{Number((t*ymax).toFixed(3))}</text></g>)}
    {fills.map((fill,i) => fill && <path key={i} d={fill} className="normal-fill" />)}
    <path d={path(fn,lo,hi)} className="normal-line" />
    {other && <path d={uniform ? uniformPath : path(other,lo,hi)} className="normal-other" />}
    {Array.from({length:5},(_,i) => lo+(hi-lo)*i/4).map((x,i) => <g key={x} className={i%2 ? 'normal-optional-tick' : undefined}>
      <line className="normal-grid" x1={X(x)} x2={X(x)} y1="176" y2="181" />
      <text x={X(x)} y="194" textAnchor={i===0?'start':i===4?'end':'middle'}>{Number(x.toFixed(2))}</text></g>)}
    <text x="52" y="17">{unit}</text>
    <text x="180" y="215" textAnchor="middle">{xLabel}</text>
  </svg>
}
function Pick({label, value, values, set}: {label:string; value:number; values:number[]; set:(n:number)=>void}) {
  return <fieldset className="normal-pick"><legend>{label}</legend>{values.map(v => <button type="button" key={v} aria-pressed={value===v} onClick={() => set(v)}>{v}</button>)}</fieldset>
}
function Slider({label, value, values, set}: {label:string; value:number; values:number[]; set:(n:number)=>void}) {
  return <label className="normal-slider">{label} {values[value]}<input type="range" min="0" max={values.length-1} value={value} onChange={e => set(Number(e.target.value))} /></label>
}
export function NormalDensityFigure({description}:{description:string}) {
  const [mu,setMu] = useState(25), [sd,setSd] = useState(.5), [a,setA] = useState(13), [b,setB] = useState(18)
  const l = Math.min(ends[a],ends[b]), r = Math.max(ends[a],ends[b])
  const prob = normalInterval(standardize(l,mu,sd),standardize(r,mu,sd))
  const outside = normalCdf(standardize(22,mu,sd))+normalSurvival(standardize(28,mu,sd))
  return <figure className="normal-figure"><figcaption>{description}</figcaption>
    <Pick label="平均 μ（mm）" value={mu} values={[24,25,26]} set={setMu} />
    <Pick label="標準偏差 σ（mm）" value={sd} values={[.2,.5,1]} set={setSd} />
    <Slider label="端点 a（mm）" value={a} values={ends} set={setA} /><Slider label="端点 b（mm）" value={b} values={ends} set={setB} />
    <Plot lo={22} hi={28} ymax={2.2} fn={x=>normalDensity(x,mu,sd)} a={l} b={r} unit="密度（1/mm）" xLabel="部品の長さ X（mm）" />
    <p>曲線は密度、塗りは選択区間です。{l}〜{r} mm の確率 {fmt(prob,l===r?'0':undefined)}。表示範囲外 {fmt(outside)}。</p>
    <button type="button" onClick={() => {setMu(25);setSd(.5);setA(13);setB(18)}}>初期値に戻す</button>
  </figure>
}
export function NormalStandardFigure({description}:{description:string}) {
  const xs = [49.7,49.8,49.9,50,50.1,50.2,50.3]
  const [x,setX] = useState(50.3)
  const z = standardize(x,50,.2)
  return <figure className="normal-figure"><figcaption>{description}</figcaption>
    <fieldset className="normal-pick"><legend>X（mm）</legend>{xs.map(v=><button type="button" key={v} aria-pressed={x===v} onClick={()=>setX(v)}>{v.toFixed(2)}</button>)}</fieldset>
    <svg className="normal-plot" viewBox="0 0 320 132" role="img" aria-label="同じ位置の X と Z の対応">
      {[0,1].map(row=><g key={row}><line className="normal-grid" x1="34" x2="306" y1={row?88:38} y2={row?88:38} />
        {[0,1,2,3,4].map(i=><text key={i} className={i%2?'normal-optional-tick':undefined} x={34+68*i} y={row?107:29} textAnchor={i===0?'start':i===4?'end':'middle'}>{row?(-2.5+1.25*i).toFixed(2):(49.5+.25*i).toFixed(2)}</text>)}</g>)}
      <line className="normal-line" x1={34+272*(x-49.5)} x2={34+272*(x-49.5)} y1="38" y2="88" />
      <circle className="normal-dot" cx={34+272*(x-49.5)} cy="38" r="4" /><circle className="normal-dot" cx={34+272*(x-49.5)} cy="88" r="4" />
      <text x="4" y="51">X</text><text x="4" y="101">Z</text>
    </svg>
    <p>上段は測定値 X（mm）、下段は標準化した値 Z です。Z＝({x.toFixed(2)}−50.00)/0.20＝{Number(z.toFixed(2))}。Z に単位はありません。</p>
    <button type="button" onClick={()=>setX(50.3)}>初期値に戻す</button>
  </figure>
}
export function NormalRegionFigure({description}:{description:string}) {
  const [mode,setMode] = useState('right'), [index,setIndex] = useState(7)
  const z = zValues[index]
  const modes = [['right','右片側'],['left','左片側'],['two','両側'],['middle','区間']]
  const event = mode==='right' ? 'P(Z≥'+z+')' : mode==='left' ? 'P(Z≤−'+z+')'
    : mode==='two' ? 'P(|Z|≥'+z+')' : 'P(−'+z+'≤Z≤'+z+')'
  const eventLabel = z===0 ? (mode==='right' ? 'P(Z≥0)' : mode==='left' ? 'P(Z≤0)'
    : mode==='two' ? 'P(|Z|≥0)' : 'P(Z=0)') : event
  const tails = mode==='right' ? '選択事象に右の裾、余事象に左の裾が含まれます。'
    : mode==='left' ? '選択事象に左の裾、余事象に右の裾が含まれます。'
    : mode==='two' ? '選択事象に左右の裾が含まれます。余事象に範囲外の裾は含まれません。'
    : '選択事象に範囲外の裾は含まれません。余事象に左右の裾が含まれます。'
  const ranges = mode==='two' ? [[-4,-z],[z,4]] : mode==='middle' ? [[-z,z]] : mode==='left' ? [[-4,-z]] : [[z,4]]
  return <figure className="normal-figure"><figcaption>{description}</figcaption>
    <fieldset className="normal-pick"><legend>確率の領域</legend>{modes.map(([v,l])=><button type="button" key={v} aria-pressed={mode===v} onClick={()=>setMode(v)}>{l}</button>)}</fieldset>
    <Slider label="境界 z" value={index} values={zValues} set={setIndex} />
    <Plot lo={-4} hi={4} ymax={.42} fn={x=>normalDensity(x)} ranges={ranges} unit="密度" xLabel="Z" />
    <p>塗りは表示範囲内の選択領域です。{eventLabel} {fmt(normalRegion(z,mode),z===0?(mode==='two'?'1':mode==='middle'?'0':'0.5'):undefined)}、余事象 {fmt(1-normalRegion(z,mode),z===0?(mode==='two'?'0':mode==='middle'?'1':'0.5'):undefined)}。{tails}</p>
    <p>横軸 −4〜4 の外側の確率 P(|Z|＞4) は両裾を合わせて約 0.00006 です。</p>
    <button type="button" onClick={()=>{setMode('right');setIndex(7)}}>初期値に戻す</button>
  </figure>
}
export function NormalShapeFigure({description}:{description:string}) {
  const [kind,setKind] = useState('laplace')
  const scale=1/Math.SQRT2, bound=Math.sqrt(3)
  const other = (x:number) => kind==='laplace' ? Math.exp(-Math.abs(x)/scale)/(2*scale) : Math.abs(x)<=bound ? 1/(2*bound) : 0
  const cdf = (x:number) => kind==='laplace'
    ? x < 0 ? .5*Math.exp(x/scale) : 1-.5*Math.exp(-x/scale)
    : Math.max(0,Math.min(1,(x+bound)/(2*bound)))
  return <figure className="normal-figure"><figcaption>{description}</figcaption>
    <fieldset className="normal-pick"><legend>比較する分布</legend>{[['laplace','ラプラス'],['uniform','一様']].map(([v,l])=><button type="button" key={v} aria-pressed={kind===v} onClick={()=>setKind(v)}>{l}</button>)}</fieldset>
    <Plot lo={-4} hi={4} ymax={.75} fn={x=>normalDensity(x)} other={other} uniform={kind==='uniform'} ranges={[]} unit="密度" xLabel="X" />
    <p>実線は正規分布、破線は比較する分布です。いずれも平均0、標準偏差1です。形は異なります。正規分布の表示範囲外の確率は約0.00006です。</p>
    <p>−1〜1の確率は正規 {fmt(normalInterval(-1,1))}、比較分布 {kind==='uniform'?'1/√3 ≈ 0.5774':fmt(cdf(1)-cdf(-1))}。|X|＞2の確率は正規 {fmt(normalRegion(2,'two'))}、比較分布 {kind==='uniform'?'0':fmt(cdf(-2)+1-cdf(2))}。</p>
    <p>表示範囲外は正規 {fmt(normalRegion(4,'two'))}、比較分布 {kind==='uniform'?'0':'約 0.0035'}。</p>
    <button type="button" onClick={()=>setKind('laplace')}>初期値に戻す</button>
  </figure>
}
