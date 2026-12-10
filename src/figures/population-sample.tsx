import { useState } from 'react'
import { shaftDiameters, shaftSamples, shaftSampleMean } from '../population-sample-data.mjs'
import './population-sample.css'

const firstSampleIds = new Set(shaftSamples[0])

type PopulationMode = 'lot' | 'process'

function ShaftGrid({ selectedIds, showAllValues = false }: { selectedIds: ReadonlySet<number>; showAllValues?: boolean }) {
  return <div className="population-sample-shaft-grid">
    {shaftDiameters.map((diameter, index) => {
      const shaftId = index + 1
      return <span className="population-sample-shaft" data-selected={selectedIds.has(shaftId)} key={shaftId}>
        <span>S-{String(shaftId).padStart(2, '0')}</span>
        {(showAllValues || selectedIds.has(shaftId)) && <strong>{diameter.toFixed(2)} mm</strong>}
      </span>
    })}
  </div>
}

function LotFrame({ target, label }: { target: boolean; label: string }) {
  return <div className={`population-sample-lot-frame${target ? ' is-target' : ''}`}>
    <p className="population-sample-frame-label">{label}</p>
    <ShaftGrid selectedIds={firstSampleIds} />
  </div>
}

export function PopulationFrameFigure() {
  const [mode, setMode] = useState<PopulationMode>('lot')
  const isLot = mode === 'lot'

  return <figure className="population-sample-figure">
    <div className="population-sample-controls" role="group" aria-label="知りたいこと">
      <button className="ds-button" type="button" aria-pressed={isLot} onClick={() => setMode('lot')}>
        ロット L-07 の平均直径
      </button>
      <button className="ds-button" type="button" aria-pressed={!isLot} onClick={() => setMode('process')}>
        この工程が同じ条件で作るシャフトの平均直径
      </button>
    </div>
    <ul className="population-sample-legend">
      <li><span className="population-sample-swatch is-population" />母集団の範囲</li>
      <li><span className="population-sample-swatch is-sample" />測った4本の標本</li>
    </ul>
    {isLot
      ? <LotFrame target label="母集団：ロット L-07（20本）" />
      : <div className="population-sample-process-frame">
        <p className="population-sample-frame-label">母集団：同じ条件で工程が生み出すシャフト全体（作った分・これから作る分を含む概念上の集まり）</p>
        <LotFrame target={false} label="観測元のロット L-07（母集団の一部）" />
        <div className="population-sample-future-frame">
          <span>これから作る分（まだ測れない）</span>
          <span>次のロット…</span>
          <span>その次のロット…</span>
        </div>
      </div>}
    <p className="population-sample-readout">
      {isLot
        ? '標本：S-01、S-08、S-16、S-18 の4本。ロット L-07 の平均直径を知りたい場合、母集団はこの20本です。'
        : '観測元：ロット L-07。標本：S-01、S-08、S-16、S-18 の4本。ロットが工程の製品全体を代表するかは別に確かめます。'}
    </p>
    <button className="ds-button" type="button" onClick={() => setMode('lot')}>初期状態に戻す</button>
    <p>図の操作は保存されません。</p>
    <figcaption>知りたいことを切り替えると母集団の範囲が変わります。工程を母集団とする場合、ロット L-07 はその一部です。</figcaption>
  </figure>
}

export function SampleMeanFigure() {
  const [sampleIndex, setSampleIndex] = useState(0)
  const [seenSamples, setSeenSamples] = useState([0])
  const sample = shaftSamples[sampleIndex]
  const sampleValues = sample.map((shaftId) => shaftDiameters[shaftId - 1])
  const sampleMean = shaftSampleMean(sample)

  const selectSample = (index: number) => {
    setSampleIndex(index)
    setSeenSamples((current) => [...new Set([...current, index])].sort((left, right) => left - right))
  }

  return <figure className="population-sample-figure">
    <div className="population-sample-controls" role="group" aria-label="標本の選択">
      {shaftSamples.map((_, index) => <button className="ds-button" type="button" key={index}
        aria-pressed={index === sampleIndex} onClick={() => selectSample(index)}>
        標本 {index + 1}
      </button>)}
    </div>
    <p>母集団：ロット L-07（20本、直径 mm）</p>
    <div className="population-sample-shaft-grid">
      {shaftDiameters.map((diameter, index) => {
        const shaftId = index + 1
        return <span className="population-sample-shaft" data-selected={sample.includes(shaftId)} key={shaftId}>
          <span>S-{String(shaftId).padStart(2, '0')}</span>
          <strong>{diameter.toFixed(2)} mm</strong>
        </span>
      })}
    </div>
    <p className="population-sample-readout">
      標本 {sampleIndex + 1}：x̄ = ({sampleValues.map((value) => value.toFixed(2)).join(' + ')}) mm ÷ 4 = {sampleMean.toFixed(2)} mm
    </p>
    <p>母平均 μ = 10.00 mm（標本を選び直しても変わりません）</p>
    <div className="population-sample-table-wrap" tabIndex={0}>
      <table>
        <caption>これまでに選んだ標本の標本平均</caption>
        <thead><tr><th scope="col">標本</th><th scope="col">選んだシャフト</th><th scope="col">標本平均 (mm)</th></tr></thead>
        <tbody>{seenSamples.map((index) => <tr key={index}>
          <th scope="row">標本 {index + 1}</th>
          <td>{shaftSamples[index].map((shaftId) => `S-${String(shaftId).padStart(2, '0')}`).join('、')}</td>
          <td className="num">{shaftSampleMean(shaftSamples[index]).toFixed(2)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <button className="ds-button" type="button" onClick={() => { setSampleIndex(0); setSeenSamples([0]) }}>
      初期状態に戻す
    </button>
    <p>標本を選び直すと標本平均は変わることがあります。図の操作は保存されません。</p>
    <figcaption>太い枠の番号が標本に入ったシャフトです。標本平均は標本によって変わり、母平均はロット全体から決まります。</figcaption>
  </figure>
}
