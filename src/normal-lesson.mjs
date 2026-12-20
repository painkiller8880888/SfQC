import { normalTableValue } from './normal-distribution.mjs'

const p = text => ({ kind: 'paragraph', parts: [{ kind: 'text', text }] })
const f = text => ({ kind: 'formula', parts: [{ kind: 'mathText', text }] })
const fig = figureId => ({ kind: 'figureRef', figureId })
const ex = exerciseId => ({ kind: 'exerciseSlot', exerciseId })
const ref = (label, targetRef) => ({ kind: 'lessonRef', label, targetRef })
const details = (summary, ...blocks) => ({ kind: 'details', summary, blocks })

export const normalTable = {
  kind: 'table', caption: '標準正規分布の下側累積確率 Φ(z)＝P(Z≤z)（小数第4位）',
  columns: ['z（小数第1位まで）', ...Array.from({length: 10}, (_, i) => '.' + String(i).padStart(2, '0'))],
  rows: Array.from({length: 36}, (_, i) => [
    (i / 10).toFixed(1), ...Array.from({length: 10}, (_, j) => normalTableValue((i * 10 + j) / 100).toFixed(4)),
  ]),
}

export function normalLesson(sourceRefs) {
  return {
    availability: 'included', lessonId: 'normal-distribution', title: '正規分布',
    domain: 'probability-distributions', revision: 1,
    learningObjectives: [
      '密度と面積を区別し、平均と標準偏差が分布の形に与える影響を説明する。',
      '測定値を標準化し、表を使って片側・両側・区間の確率を求める。',
      '正規モデルの条件と観測割合の違いを確認する。',
    ],
    declaredSectionIds: ['normal-model', 'standardization', 'probability-calc', 'normality-check'],
    commonPrerequisites: ['random-variables', 'math-powers-roots'],
    conditionalPrerequisites: [], optionalReviews: [],
    sourceItemIds: ['SRC-0021'], sourceRefs,
    overview: [p('外径が平均50.00 mm、標準偏差0.20 mmの正規分布に従うとみなします。規格の外に出る確率を、密度の面積から考えましょう。')],
    sections: [
      { sectionId: 'normal-model', title: '正規分布のモデル', blocks: [
        p('正規分布は連続した値をとる確率分布です。平均 μ を中心に左右対称で、中心付近が高く、遠くなるほど密度は低くなります。N(μ, σ²) と書き、σ は正の標準偏差です。'),
        p('密度の高さは確率そのものではありません。外径の区間に入る確率は、その区間の曲線の下の面積です。全体の面積は1で、平均の左右に0.5ずつあります。'),
        p('外径の真の値は連続的に変わります。測定器で小数第2位まで丸めた記録には同じ値が繰り返し現れます。連続モデルで真の値がちょうど50.00 mmになる確率は0です。丸めた記録が50.00 mmになる確率は、対応する幅のある区間から考えます。'),
        p('μ と σ の単位は mm、分散 σ² の単位は mm²です。μ は位置を、σ は広がりを決めます。密度の単位は 1/mm です。'),
        fig('normal-density'), details('もっと正確に：密度の式と単位', f('f(x)＝exp(−(x−μ)²/(2σ²))/(σ√(2π))'), p('密度は1を超える場合があります。確率は区間の面積なので0から1の範囲に収まります。')),
        ex('density-point'), ex('spread-compare'),
      ] },
      { sectionId: 'standardization', title: '標準化', blocks: [
        p('値 X から平均を引き、標準偏差で割ると、平均から標準偏差何個分離れているかを表せます。'),
        f('Z＝(X−μ)/σ　（σ＞0）'),
        p('外径50.30 mmなら Z＝(50.30−50.00)/0.20＝+1.5 です。平均より小さい値では負、平均では0です。単位は割り算で消えます。正規分布を標準化すると平均0、標準偏差1の標準正規分布になります。'),
        fig('normal-standardize'), ref('平方根と単位を復習する', 'math-powers-roots#units'),
        details('もっと正確に：逆の変換', f('X＝μ＋σZ'), p('σ＝0では割れません。すべて同じ値の場合は、この正規密度モデルの対象外です。')),
        ex('standardize-value'), ex('standardize-error'),
      ] },
      { sectionId: 'probability-calc', title: '確率計算', blocks: [
        p('標準正規分布表は下側累積確率 Φ(z)＝P(Z≤z) を示します。行で整数と小数第1位、列で小数第2位を選びます。表は小数第4位まで丸めた値です。負の値は対称性で読みます。'),
        normalTable,
        f('Φ(−z)＝1−Φ(z)　　P(Z≥z)＝1−Φ(z)'),
        p('外径50.30 mm以上は Z≥1.5 です。表から1−0.9332＝0.0668。49.70 mm以下も同じです。両側は0.1336、内側は1−0.1336＝0.8664です。'),
        f('P(a≤Z≤b)＝Φ(b)−Φ(a)　（a≤b）'),
        fig('normal-regions'),
        details('もっと正確に：表の丸めと確率', p('P(−0.75≤Z≤1.25) は表で 0.8944−(1−0.7734)＝0.6678、丸め前の値からは約0.6677です。表を使う問題では表の値で計算します。各値の丸め誤差は最大0.00005で、差では打ち消す場合もあります。Z≥4 の確率は約0.00003です。')),
        ex('upper-tail'), ex('interval-probability'), ex('rounding-comparison'),
      ] },
      { sectionId: 'normality-check', title: '正規モデルを使えるか', blocks: [
        p('連続測定値で工程が安定していることは候補の条件です。時系列で変化や混合を確認し、ヒストグラムや正規確率プロットで左右の偏り、外れ値、上下限の影響を調べます。左右対称なだけでは正規分布とは限りません。'),
        p('工程の時期ごとに平均が異なる場合、各時期が正規モデルに近くても、全期間を混ぜると違う形になることがあります。モデルの確率は観測割合と完全には一致しません。'),
        p('例えば午前は平均10 mm、午後は平均12 mmなら、両方をまとめたヒストグラムには山が二つ現れる場合があります。時期ごとの記録を分け、平均と広がりを比べましょう。'),
        fig('normal-shapes'), p('図では平均と標準偏差が同じでも形が異なります。時期別に正規モデルが適切かを調べ、全期間の形も別に確かめます。'),
        ref('密度と面積を復習する', 'random-variables#distribution'),
        ex('model-selection'), ex('model-observation'),
      ] },
    ],
    figures: [
      ['normal-density', '密度と区間の面積を操作します。'],
      ['normal-standardize', '測定値と標準化した値の対応を操作します。'],
      ['normal-regions', '標準正規分布の片側・両側・区間の面積を比較します。'],
      ['normal-shapes', '平均と標準偏差が同じ異なる分布の形を比較します。'],
    ].map(([figureId, altText]) => ({
      kind: 'cartesian', figureId, rendererRef: 'code:' + figureId, educationalPurpose: altText,
      variables: [{name:'位置',unit:'1'}, {name:'密度',unit:'1'}],
      axes: [{axis:'x',label:'位置',scale:'linear'}, {axis:'y',label:'密度',scale:'linear'}],
      legend: [{label:'曲線', meaning:'確率密度。塗りは選択した区間。'}], altText,
    })),
    references: [{title:'OpenStax, Introductory Statistics 2e, §§6.1–6.2',
      url:'https://openstax.org/books/introductory-statistics-2e/pages/6-1-the-standard-normal-distribution',
      details:'Barbara Illowsky・Susan Dean、第2版。§6.1 標準化、§6.2 確率と表の利用を照合。本文では下側累積を使用。OpenStax は CC BY-NC-SA 4.0。例・図・設問は独自作成。確認日 2026-12-18。'},
      {title:'OpenStax, Introductory Statistics 2e, §6.2 Using the Normal Distribution',
      url:'https://openstax.org/books/introductory-statistics-2e/pages/6-2-using-the-normal-distribution',
      details:'第2版。連続分布の境界と補集合を照合。確認日 2026-12-18。'}],
  }
}
