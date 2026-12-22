import { useMemo, useState } from 'react'
import { cumulativeMeans, histogram, llnSeed, cltSeed, normalDensity, repetitions, sampleSizes, standardizedMeans } from '../lln-data.mjs'
import './lln-figures.css'

export function RunningMeanFigure({description}: {description:string}) {
  const [n,setN]=useState(10)
  const values=useMemo(()=>cumulativeMeans(),[])
  const max=Math.max(2,...values)
  const x=(i:number)=>42+(i-1)*440/99
  const y=(v:number)=>210-v*180/max
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <svg viewBox="0 0 510 250" role="img" aria-label="観測数と累積平均">
      <path d="M42 25 V210 H482" fill="none" stroke="currentColor"/>
      <line x1="42" x2="482" y1={y(1)} y2={y(1)} stroke="currentColor" strokeDasharray="5 4"/>
      <polyline points={values.map((v,i)=>x(i+1)+','+y(v)).join(' ')} fill="none" stroke="var(--color-primary, #7955d9)" strokeWidth="2"/>
      <circle cx={x(n)} cy={y(values[n-1])} r="5" fill="var(--color-primary, #7955d9)"/>
      <text x="5" y={y(1)+4} fontSize="13" fill="currentColor">1</text>
      <text x="38" y="228" fontSize="13" fill="currentColor">1</text>
      <text x="459" y="228" fontSize="13" fill="currentColor">100</text>
      <text x="200" y="245" fontSize="13" fill="currentColor">観測数 n</text>
    </svg>
    <label>観測数 n {n}<input type="range" min="1" max="100" value={n} onChange={e=>setN(Number(e.target.value))}/></label>
    <p>累積平均 {values[n-1].toFixed(3)}、破線は母平均1。seed {llnSeed}、指数分布（平均1）。</p>
    <button type="button" onClick={()=>setN(10)}>初期値に戻す</button>
  </figure>
}
export function CltHistogramFigure({description}: {description:string}) {
  const [n,setN]=useState(1)
  const data=useMemo(()=>histogram(standardizedMeans(n)),[n])
  const x=(v:number)=>42+(v+4)*55
  const y=(v:number)=>210-v*260
  return <figure className="lln-figure">
    <figcaption>{description}</figcaption>
    <svg viewBox="0 0 510 250" role="img" aria-label="標準化平均の密度と標準正規密度">
      <path d="M42 20 V210 H482" fill="none" stroke="currentColor"/>
      {data.bins.map(b=><rect key={b.left} x={x(b.left)} y={y(b.density)} width="27.5" height={210-y(b.density)} fill="#8294c9" stroke="currentColor" strokeWidth=".5"/>)}
      <polyline points={Array.from({length:161},(_,i)=>{const z=-4+i*.05;return x(z)+','+y(normalDensity(z))}).join(' ')} fill="none" stroke="var(--color-primary, #7955d9)" strokeWidth="2"/>
      {[-4,-2,0,2,4].map(v=><text key={v} x={x(v)} y="228" textAnchor="middle" fontSize="13" fill="currentColor">{v}</text>)}
      <text x="4" y={y(.4)+4} fontSize="12" fill="currentColor">.4</text>
      <text x="200" y="245" fontSize="13" fill="currentColor">標準化平均</text>
    </svg>
    <label>標本数 n <select value={n} onChange={e=>setN(Number(e.target.value))}>{sampleSizes.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
    <p>棒は密度、曲線は標準正規密度。反復 {repetitions} 回、seed {cltSeed}。指数分布の平均1、分散1。標準化平均の理論平均0、分散1。</p>
    <p>表示範囲 [−4, 4)、幅0.5。範囲外は下側 {data.below} 件、上側 {data.above} 件。</p>
    <button type="button" onClick={()=>setN(1)}>初期値に戻す</button>
  </figure>
}
