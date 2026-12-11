import { useState } from 'react'
import {
  combinationCount,
  enumerateCombinations,
  enumeratePermutations,
  enumerateRepeatedSelections,
  factorial,
  permutationCount,
} from '../math-counting.mjs'
import './math-counting-figures.css'

const lines = ['L1', 'L2']
const inspectors = ['甲', '乙', '丙']

export function CountingTreeFigure() {
  const [selected, setSelected] = useState<[number, number] | null>(null)

  return <figure className="math-counting-figure">
    <figcaption>図1　ラインを選び、続けて検査員を選ぶ樹形図</figcaption>
    <svg className="math-counting-tree" viewBox="0 0 360 200" role="img"
      aria-label="ライン2種類のそれぞれから検査員3人へ枝が伸び、全部で6通りになる樹形図">
      <text x="18" y="18" className="math-counting-stage">ライン</text>
      <text x="238" y="18" className="math-counting-stage">検査員</text>
      <circle cx="42" cy="100" r="20" className="math-counting-node" />
      <text x="42" y="105" textAnchor="middle" className="math-counting-node-label">製品</text>
      {lines.flatMap((line, lineIndex) => {
        const lineY = lineIndex === 0 ? 58 : 142
        return <g key={line}>
          <path d={`M 62 100 C 102 100, 104 ${lineY}, 144 ${lineY}`}
            className={`math-counting-edge${selected?.[0] === lineIndex ? ' is-selected' : ''}`} />
          <rect x="144" y={lineY - 15} width="52" height="30" rx="6"
            className={`math-counting-node${selected?.[0] === lineIndex ? ' is-selected' : ''}`} />
          <text x="170" y={lineY + 5} textAnchor="middle" className="math-counting-node-label">{line}</text>
          {inspectors.map((inspector, inspectorIndex) => {
            const index = lineIndex * inspectors.length + inspectorIndex
            const y = lineIndex === 0 ? 34 + inspectorIndex * 25 : 134 + inspectorIndex * 25
            const active = selected?.[0] === lineIndex && selected?.[1] === inspectorIndex
            return <g key={inspector}>
              <path d={`M 196 ${lineY} C 224 ${lineY}, 224 ${y}, 260 ${y}`}
                className={`math-counting-edge${active ? ' is-selected' : ''}`} />
              <rect x="260" y={y - 11} width="74" height="22" rx="6"
                className={`math-counting-node${active ? ' is-selected' : ''}`} />
              <text x="297" y={y + 4} textAnchor="middle" className="math-counting-node-label">{inspector}</text>
              <text x="340" y={y + 4} className="math-counting-endpoint">{index + 1}</text>
            </g>
          })}
        </g>
      })}
    </svg>
    <div className="math-counting-controls" role="group" aria-label="経路の選択">
      {lines.flatMap((line, lineIndex) => inspectors.map((inspector, inspectorIndex) => <button
        className="ds-button" type="button" key={`${line}-${inspector}`}
        aria-pressed={selected?.[0] === lineIndex && selected?.[1] === inspectorIndex}
        onClick={() => setSelected([lineIndex, inspectorIndex])}>
        {line}・{inspector}
      </button>))}
    </div>
    <p className="math-counting-readout">{selected
      ? `選んだ経路は、ライン${lines[selected[0]]}・検査員${inspectors[selected[1]]}の組です。全6通りの${selected[0] * 3 + selected[1] + 1}番目に当たります。`
      : '枝の先は全部で2 × 3 ＝ 6通りです。ボタンで経路を選ぶと、組と全体の中の順番を確認できます。'}</p>
    <button className="ds-button" type="button" onClick={() => setSelected(null)}>初期状態に戻す</button>
    <p className="math-counting-note">図の操作は保存されません。</p>
  </figure>
}

type EnumerationMode = 'permutation' | 'grouped' | 'combination' | 'repetition'

const modes: { id: EnumerationMode; title: string }[] = [
  { id: 'permutation', title: '順列' },
  { id: 'grouped', title: '組ごとにまとめる' },
  { id: 'combination', title: '組合せ' },
  { id: 'repetition', title: 'くり返しあり' },
]

const displayLimit = 125
const itemLabel = (item: number) => `P-${String(item + 1).padStart(2, '0')}`
const orderedLabel = (items: number[]) => items.length ? items.map(itemLabel).join(' → ') : '（何も選ばない）'
const setLabel = (items: number[]) => items.length ? `{${items.map(itemLabel).join('、')}}` : '{ }（何も選ばない）'

function GroupedPermutations({ items }: { items: number[] }) {
  const arrangements = enumeratePermutations(items.length, items.length)
  return <div className="math-counting-group" aria-label={`${setLabel(items)}の並び`}>
    <strong>{setLabel(items)}</strong>
    {arrangements.map((arrangement) => <span key={arrangement.join(',')}>
      {orderedLabel(arrangement.map((index) => items[index]))}
    </span>)}
  </div>
}

export function CountingEnumerationFigure() {
  const [n, setN] = useState(5)
  const [r, setR] = useState(2)
  const [mode, setMode] = useState<EnumerationMode>('permutation')
  const combinations = enumerateCombinations(n, r)
  const permutations = mode === 'permutation' ? enumeratePermutations(n, r) : []
  const repeated = mode === 'repetition' ? enumerateRepeatedSelections(n, r, displayLimit) : []
  const total = mode === 'permutation' ? permutationCount(n, r)
    : mode === 'repetition' ? n ** r : combinationCount(n, r)
  const setRValue = (value: number) => setR(value)
  const chooseN = (value: number) => {
    setN(value)
    setR((current) => Math.min(current, value))
  }
  const reset = () => {
    setN(5)
    setR(2)
    setMode('permutation')
  }

  return <figure className="math-counting-figure">
    <figcaption>図2　n・rと数え方を変えて、順列と組合せの違いを列挙する</figcaption>
    <div className="math-counting-setting">
      <p>製品の数 n</p>
      <div className="math-counting-controls" role="group" aria-label="製品の数 n">
        {[3, 4, 5].map((value) => <button className="ds-button" key={value} type="button"
          aria-pressed={n === value} onClick={() => chooseN(value)}>n = {value}</button>)}
      </div>
    </div>
    <div className="math-counting-setting">
      <p>選ぶ数 r</p>
      <div className="math-counting-controls" role="group" aria-label="選ぶ数 r">
        {Array.from({ length: n + 1 }, (_, value) => <button className="ds-button" key={value} type="button"
          aria-pressed={r === value} onClick={() => setRValue(value)}>r = {value}</button>)}
      </div>
    </div>
    <div className="math-counting-setting">
      <p>数え方</p>
      <div className="math-counting-controls" role="group" aria-label="数え方">
        {modes.map(({ id, title }) => <button className="ds-button" key={id} type="button"
          aria-pressed={mode === id} onClick={() => setMode(id)}>{title}</button>)}
      </div>
    </div>
    <p className="math-counting-readout">
      {mode === 'permutation' && <>順列：{n}P{r} ＝ {n}! ÷ {n - r}! ＝ <strong>{total}通り</strong></>}
      {mode === 'combination' && <>組合せ：{n}C{r} ＝ {n}P{r} ÷ {r}! ＝ {permutationCount(n, r)} ÷ {factorial(r)} ＝ <strong>{total}通り</strong></>}
      {mode === 'grouped' && <>{n}P{r} ＝ {permutationCount(n, r)}通りの順列は、{total}個の組に分かれます。1つの組には{r}! ＝ {factorial(r)}通りずつあり、{permutationCount(n, r)} ÷ {factorial(r)} ＝ <strong>{total}通り</strong>です。</>}
      {mode === 'repetition' && <>くり返しを許す並び：{Array.from({ length: r }, () => n).join(' × ') || '（段階なし）'} ＝ {n}<sup>{r}</sup> ＝ <strong>{total}通り</strong></>}
      {mode === 'repetition' && total > displayLimit && <span>（表示は先頭{displayLimit}通りまで）</span>}
    </p>
    <div className="math-counting-enumeration" aria-label="列挙結果">
      {mode === 'permutation' && permutations.map((items) => <span className="math-counting-item" key={items.join(',')}>
        {orderedLabel(items)}
      </span>)}
      {mode === 'combination' && combinations.map((items) => <span className="math-counting-item" key={items.join(',')}>
        {setLabel(items)}
      </span>)}
      {mode === 'grouped' && combinations.map((items) => <GroupedPermutations key={items.join(',')} items={items} />)}
      {mode === 'repetition' && repeated.map((items, index) => <span className="math-counting-item" key={index}>
        {orderedLabel(items)}
      </span>)}
    </div>
    {mode === 'repetition' && <p className="math-counting-note">表示した{repeated.length}件のほかに{Math.max(0, total - repeated.length)}件あります。</p>}
    <button className="ds-button" type="button" onClick={reset}>初期状態に戻す</button>
    <p className="math-counting-note">nを小さくすると、rがnを超えないよう補正されます。図の操作は保存されません。</p>
  </figure>
}
