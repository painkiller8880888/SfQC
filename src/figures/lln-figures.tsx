import { useEffect, useMemo, useRef, useState } from 'react'
import { cumulativeMeans, histogram, histogramDensityMax, llnSeed, cltSeed, normalDensity, plotColors, repetitions, sampleSizes, standardizedMeans } from '../lln-data.mjs'
import './lln-figures.css'

// Measure the plotting area so SVG text stays at its CSS pixel size on narrow screens.
function usePlotWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width,setWidth] = useState(240)
  useEffect(()=>{
    const element=ref.current
    if (!element) return
    const measure=()=>setWidth(Math.max(160,Math.floor(element.getBoundingClientRect().width)))
    measure()
    if (typeof ResizeObserver==='undefined') {
      window.addEventListener('resize',measure)
      return ()=>window.removeEventListener('resize',measure)
    }
    const observer=new ResizeObserver(measure)
    observer.observe(element)
    return ()=>observer.disconnect()
  },[])
  return {ref,width}
}

const left=36, top=16, bottom=180
const {background,ink,curve,bar,edge}=plotColors
const xAt=(v:number,min:number,max:number,width:number)=>left+(v-min)*(width-left-16)/(max-min)
const yAt=(v:number,max:number)=>bottom-v*(bottom-top)/max

function PlotBackground({width}: {width:number}) {
  return <rect width={width} height="210" fill={background}/>
}
function Axes({width}: {width:number}) {
  return <path d={`M${left} ${top} V${bottom} H${width-16}`} fill="none" stroke={ink} strokeWidth="1.5"/>
}
function YTicks({max,values}: {max:number;values:number[]}) {
  return <>{values.map(v=><g key={v}>
    <text x={left-5} y={yAt(v,max)+4} textAnchor="end" fontSize="13" fill={ink}>{v}</text>
  </g>)}</>
}
function Curve({points}: {points:string}) {
  return <g fill="none" strokeLinejoin="round">
    <polyline points={points} stroke={background} strokeWidth="5"/>
    <polyline points={points} stroke={curve} strokeWidth="2.5"/>
  </g>
}
export function RunningMeanFigure({description}: {description:string}) {
  const [n,setN]=useState(10)
  const values=useMemo(()=>cumulativeMeans(),[])
  const {ref,width}=usePlotWidth()
  const max=Math.ceil(Math.max(2,...values))
  const x=(i:number)=>xAt(i,1,100,width)
  const y=(v:number)=>yAt(v,max)
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <div className="lln-plot" ref={ref}>
      <p className="lln-axis-label">累積平均</p>
      <svg viewBox={`0 0 ${width} 210`} role="img" aria-label="観測数と累積平均">
        <PlotBackground width={width}/><Axes width={width}/>
        <YTicks max={max} values={Array.from({length:max+1},(_,i)=>i)}/>
        <line x1={left} x2={width-16} y1={y(1)} y2={y(1)} stroke={ink} strokeWidth="1.5" strokeDasharray="5 4"/>
        <line x1={x(n)} x2={x(n)} y1={top} y2={bottom} stroke={ink} strokeWidth="1.5" strokeDasharray="3 4"/>
        <Curve points={values.map((v,i)=>x(i+1)+','+y(v)).join(' ')}/>
        <circle cx={x(n)} cy={y(values[n-1])} r="5" fill={curve} stroke={background} strokeWidth="2"/>
        {[1,50,100].map(v=><text key={v} x={x(v)} y="200" textAnchor="middle" fontSize="13" fill={ink}>{v}</text>)}
      </svg>
      <p className="lln-axis-label">観測数 n</p>
    </div>
    <label>観測数 n {n}<input type="range" min="1" max="100" value={n} onChange={e=>setN(Number(e.target.value))}/></label>
    <p>累積平均 {values[n-1].toFixed(3)}、破線は母平均1。seed {llnSeed}、指数分布（平均1）。</p>
    <button type="button" onClick={()=>setN(10)}>初期値に戻す</button>
  </figure>
}
export function CltHistogramFigure({description}: {description:string}) {
  const [n,setN]=useState(1)
  const data=useMemo(()=>histogram(standardizedMeans(n)),[n])
  const {ref,width}=usePlotWidth()
  const x=(v:number)=>xAt(v,-4,4,width)
  const y=(v:number)=>yAt(v,histogramDensityMax)
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <div className="lln-plot" ref={ref}>
      <p className="lln-axis-label">密度</p>
      <svg viewBox={`0 0 ${width} 210`} role="img" aria-label="標準化平均の密度と標準正規密度">
        <PlotBackground width={width}/>
        {data.bins.map(b=><rect key={b.left} x={x(b.left)} y={y(b.density)} width={x(b.left+.5)-x(b.left)} height={bottom-y(b.density)} fill={bar} stroke={edge} strokeWidth="1.5"/>)}
        <Axes width={width}/>
        <YTicks max={histogramDensityMax} values={[0,.4,.8]}/>
        <Curve points={Array.from({length:161},(_,i)=>{const z=-4+i*.05;return x(z)+','+y(normalDensity(z))}).join(' ')}/>
        {[-4,-2,0,2,4].map(v=><text key={v} x={x(v)} y="200" textAnchor="middle" fontSize="13" fill={ink}>{v}</text>)}
      </svg>
      <p className="lln-axis-label">標準化平均</p>
    </div>
    <label>標本数 n <select value={n} onChange={e=>setN(Number(e.target.value))}>{sampleSizes.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
    <p>棒は密度、青い曲線は標準正規密度。反復 {repetitions} 回、seed {cltSeed}。指数分布の平均1、分散1。標準化平均の理論平均0、分散1。</p>
    <p>表示範囲 [−4, 4)、幅0.5。範囲外は下側 {data.below} 件、上側 {data.above} 件。</p>
    <button type="button" onClick={()=>setN(1)}>初期値に戻す</button>
  </figure>
}
