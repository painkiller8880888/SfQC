import { normalTableValue } from './normal-distribution.mjs'

const p = text => ({ kind: 'paragraph', parts: [{ kind: 'text', text }] })
const f = text => ({ kind: 'formula', parts: [{ kind: 'mathText', text }] })
const fig = figureId => ({ kind: 'figureRef', figureId })
const ex = exerciseId => ({ kind: 'exerciseSlot', exerciseId })
const ref = (label, targetRef) => ({ kind: 'lessonRef', label, targetRef })
const details = (summary, ...blocks) => ({ kind: 'details', summary, blocks })
const table = (caption, columns, rows) => ({kind:'table',caption,columns,rows})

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
    overview: [
      p('ある工場ではピストンリングの外径を測っています。これまでの記録から、工程が安定しているときの真の外径は、平均50.00 mm、標準偏差0.20 mmの正規分布に従うとみなせます。この教材では平均と標準偏差を既知の値として扱います。'),
      p('外径 X が49.70 mm以下なら細すぎ、50.30 mm以上なら太すぎとして取り除きます。除かない範囲は49.70 mm＜X＜50.30 mmです。'),
      p('班長は、平均が50.00 mmなら外径はほぼ50.00 mmで、ちょうど50.30 mmのリングを数えれば太すぎる割合が分かると考えました。真の外径がちょうど50.30 mmになる場合と、50.30 mm以上になる場合では、どのように確率を考えればよいでしょうか。'),
      p('密度と面積、標準化、表による確率計算の順に進み、最後に正規モデルを使う条件を確認します。図の操作は保存されません。'),
    ],
    sections: [
      { sectionId: 'normal-model', title: '正規分布のモデル', blocks: [
        p('外径がちょうど50.30 mmになる確率と、50.30 mm以上になる確率は、図の高さと面積のどちらで考えればよいでしょうか。平均と標準偏差は曲線をどう変えるでしょうか。'),
        p('正規分布は連続した値をとる確率分布です。平均 μ を中心に左右対称で、中心付近が高く、遠くなるほど密度は低くなります。N(μ, σ²) と書き、σ は正の標準偏差です。'),
        f('X ～ N(50.00, 0.20²)　（μ＝50.00 mm、σ＝0.20 mm、σ²＝0.04 mm²）'),
        p('この教材では N(μ, σ²) の第2引数を分散とします。OpenStax の第6.1節では N(μ, σ) と書き、第2引数を標準偏差としています。資料を読むときは定義を確認しましょう。'),
        p('密度の高さは確率そのものではありません。外径の区間に入る確率は、その区間の曲線の下の面積です。全体の面積は1で、平均の左右に0.5ずつあります。'),
        p('導入の例の中心の密度は約1.99（1/mm）です。同じ σ で μ を変えると曲線は左右に動き、同じ μ で σ を小さくすると曲線は高く狭くなります。全体の面積はどの場合も1です。'),
        p('外径の真の値は連続的に変わります。連続モデルで真の外径がちょうど50.30 mmになる確率は0です。0.01 mm単位に四捨五入する記録では、50.295 mm以上50.305 mm未満が50.30 mmと記録されます。記録が50.30 mmになる確率は、この幅のある区間から考えます。'),
        p('密度が一定なら、面積は密度と区間の幅の積です。正規密度は場所によって高さが変わるため、区間の確率を一点の密度と幅の積だけで正確には求められません。'),
        p('μ と σ の単位は mm、分散 σ² の単位は mm²です。μ は位置を、σ は広がりを決めます。密度の単位は 1/mm です。'),
        p('次の図は、冒頭の外径50.00 mmとは別の、部品の長さ22〜28 mmの例です。区間と平均を動かして面積を比べます。図の操作結果は保存されません。初期値に戻せます。'),
        fig('normal-density'),
        table('離散分布と正規分布の確率の求め方', ['確認すること','離散分布','正規分布'], [
          ['一点の確率','とりうる値では正の場合がある','幅0の区間なので0'],
          ['区間の確率','区間内の点確率を足す','区間の曲線の下の面積'],
          ['グラフの高さ','点確率を表す図がある','密度を表す。1を超える場合がある'],
          ['境界を含むか','境界の点確率が正なら確率が変わる','境界の点確率が0なので同じ'],
        ]),
        details('もっと正確に：密度の式と単位', f('f(x)＝exp(−(x−μ)²/(2σ²))/(σ√(2π))'), p('中心の密度は1/(σ√(2π))です。σ＝0.20 mmなら約1.99、σ＝0.10 mmなら約3.99で、単位はいずれも1/mmです。確率は0から1の範囲に収まります。σ＝0では値が一点に集まり、この教材の正規密度モデルの対象外です。')),
        ex('density-point'), ex('spread-compare'),
      ] },
      { sectionId: 'standardization', title: '標準化', blocks: [
        p('外径50.30 mmは平均からどれだけ離れているでしょうか。単位や尺度の違う値を同じ基準で比べるにはどうすればよいでしょうか。'),
        p('値 X から平均を引き、標準偏差で割ると、平均から標準偏差何個分離れているかを表せます。'),
        f('Z＝(X−μ)/σ　（σ＞0）'),
        p('外径50.30 mmなら Z＝(50.30−50.00)/0.20＝+1.5 です。平均より小さい値では負、平均では0です。単位は割り算で消えます。正規分布を標準化すると平均0、標準偏差1の標準正規分布になります。'),
        f('外径49.80 mmなら Z＝(49.80−50.00)/0.20＝−1.0、50.00 mmなら Z＝0'),
        p('次の図では測定値を選び、上下の目盛を比べます。操作結果は保存されず、初期値に戻せます。'),
        fig('normal-standardize'), ref('平方根と単位を復習する', 'math-powers-roots#units'),
        table('導入の例の外径と標準化した値の対応', ['外径 X（mm）','49.70','49.80','49.90','50.00','50.10','50.20','50.30'], [
          ['Z（単位なし）','−1.5','−1.0','−0.5','0','+0.5','+1.0','+1.5'],
        ]),
        p('X が0.10 mm増えると Z は0.5増え、値の順序は変わりません。別の工程の重さ106 gが平均100 g、標準偏差3 gなら Z＝+2.0です。外径50.30 mmの +1.5 と、平均から標準偏差何個分離れているかを比べられます。'),
        details('もっと正確に：逆の変換', f('X＝μ＋σZ'), p('σ＝0では割れません。すべて同じ値の場合は、この正規密度モデルの対象外です。')),
        ex('standardize-value'), ex('standardize-error'),
      ] },
      { sectionId: 'probability-calc', title: '確率計算', blocks: [
        p('外径が50.30 mm以上になる確率と、規格の内側に入る確率を、標準正規分布の表からどう求めればよいでしょうか。'),
        p('標準正規分布表は下側累積確率 Φ(z)＝P(Z≤z) を示します。行で整数と小数第1位、列で小数第2位を選びます。表は小数第4位まで丸めた値です。負の値は対称性で読みます。'),
        p('表題が Φ(z) なら −∞ から z までの面積です。P(0≤Z≤z) と書かれた表は、0から正の z までの面積を示します。右裾を求めるとき、前者は1から、後者は0.5から表の値を引きます。判断演習の表では、表題が示す範囲を確認しましょう。'),
        normalTable,
        f('Φ(−z)＝1−Φ(z)　　P(Z≥z)＝1−Φ(z)'),
        p('導入の外径 X≥50.30 mm は Z≥1.5 です。表から P(X≥50.30)＝1−0.9332＝0.0668。X≤49.70 mm は Z≤−1.5 で、対称性から同じ0.0668です。両側の P(X≤49.70 または X≥50.30) は0.1336です。取り除かない内側の P(49.70＜X＜50.30) は1−0.1336＝0.8664です。'),
        p('真の外径がちょうど50.30 mmになる確率は0ですが、50.30 mm以上の確率は右側の面積です。測定値を丸めて記録した場合の一点の頻度は、真の値の一点確率と区別します。'),
        f('P(a≤Z≤b)＝Φ(b)−Φ(a)　（a≤b）'),
        p('導入の規格の外側は P(Z≤−1.5 または Z≥1.5)＝0.0668＋0.0668＝0.1336 です。内側は1−0.1336＝0.8664 です。連続分布では端点の確率が0なので、端点を含むかどうかで確率は変わりません。'),
        p('次の図では領域と境界を動かします。操作結果は保存されず、初期値に戻せます。'),
        fig('normal-regions'),
        details('もっと正確に：表の丸めと確率', p('P(−0.75≤Z≤1.25) は表で 0.8944−(1−0.7734)＝0.6678、丸め前の値からは約0.6677です。表を使う問題では表の値で計算します。各値の丸め誤差は最大0.00005で、差では打ち消す場合もあります。Z≥4 の確率は約0.00003です。')),
        ex('upper-tail'), ex('interval-probability'), ex('rounding-comparison'),
      ] },
      { sectionId: 'normality-check', title: '正規モデルを使えるか', blocks: [
        p('実際の測定記録から、正規モデルを使ってよいかをどう判断すればよいでしょうか。'),
        p('連続測定値で工程が安定していることは候補の条件です。時系列で変化や混合を確認し、ヒストグラムや正規確率プロットで左右の偏り、外れ値、上下限の影響を調べます。左右対称なだけでは正規分布とは限りません。'),
        p('工程の時期ごとに平均が異なる場合、各時期が正規モデルに近くても、全期間を混ぜると違う形になることがあります。全期間の形と、各時期に同じモデルを使えるかは別に確かめます。モデルの確率と観測割合は、偶然の変動によっても異なることがあります。'),
        p('値の上下限付近への集中、片側に長い裾、少数の値しかとらない個数には、正規モデルをそのまま使うと問題が生じます。正規分布は上下に限りがなく、左右対称で連続だからです。連続測定値でも、時期による平均・標準偏差・形の変化や、丸めの刻みを確認します。'),
        p('連続測定値に多くの小さな原因が加わると、正規モデルの候補になることがあります。工程が安定しているか、形が左右対称に近いか、上下限の影響が小さいかを記録で確かめます。例えば下限0の量に N(1, 2²) を仮定すると、0未満の確率は約0.31になり、下限を無視できません。'),
        p('例えば午前は平均10 mm、午後は平均12 mmなら、両方をまとめたヒストグラムには山が二つ現れる場合があります。時期ごとの記録を分け、平均と広がりを比べましょう。'),
        p('次の図では比較する分布を選びます。操作結果は保存されず、初期値に戻せます。'),
        fig('normal-shapes'), p('図4の分布を別々の時期のものと考えます。平均と標準偏差が同じでも形が変われば、各時期に同じ正規モデルをそのまま使うことはできません。全期間をまとめた分布が正規分布に近いかは別に確かめます。'),
        p('図4の一様分布で |X|＞2 の確率が0になるのは、値の範囲 −√3〜√3 が −2〜2 の内側に収まるためです。同じ平均0、標準偏差1の左右対称な三角形の分布では、範囲は −√6〜√6 です。範囲が有限でも、|X|＞2 の確率は (1−2/√6)² ≈ 0.034 あります。'),
        details('もっと正確に：正規分布を使う理由と中心極限定理',
          p('独立で同じ分布に従い、分散が正で有限な確率変数を足すと、標準化した和の分布は項の数が増えるにつれて標準正規分布に近づきます。平均にも同じ考え方を使えます。中心極限定理は個々の測定値が必ず正規分布になるという意味ではありません。'),
          p('記録が正規分布に近くない場合は、目的と条件に応じて別の分布や方法を検討します。詳しい方法は後の単元で扱います。')),
        ref('密度と面積を復習する', 'random-variables#distribution'),
        ex('model-selection'), ex('model-observation'),
      ] },
    ],
    figures: [
      {
        figureId:'normal-density', altText:'密度と区間の面積を操作します。',
        variables:[{name:'部品の長さ X',unit:'mm'},{name:'密度',unit:'1/mm'}],
        axes:[{axis:'x',label:'部品の長さ X（mm）',scale:'linear'},{axis:'y',label:'密度（1/mm）',scale:'linear'}],
        legend:[{label:'曲線',meaning:'正規分布の密度。'},{label:'塗り',meaning:'選択した区間の面積。'}],
      },
      {
        figureId:'normal-standardize', altText:'測定値と標準化した値の対応を操作します。',
        kind:'diagram',
        legend:[{label:'上段',meaning:'測定値 X（mm）の目盛。'},{label:'下段',meaning:'標準化した値 Z（単位なし）の目盛。'},{label:'点と線',meaning:'同じ測定値と標準化した値の対応。'}],
      },
      {
        figureId:'normal-regions', altText:'標準正規分布の片側・両側・区間の面積を比較します。',
        variables:[{name:'Z',unit:'1'},{name:'密度',unit:'1'}],
        axes:[{axis:'x',label:'Z（単位なし）',scale:'linear'},{axis:'y',label:'密度',scale:'linear'}],
        legend:[{label:'曲線',meaning:'標準正規分布の密度。'},{label:'塗り',meaning:'表示範囲内の選択領域。'}],
      },
      {
        figureId:'normal-shapes', altText:'平均と標準偏差が同じ異なる分布の形を比較します。',
        variables:[{name:'X',unit:'1'},{name:'密度',unit:'1'}],
        axes:[{axis:'x',label:'X（単位なし）',scale:'linear'},{axis:'y',label:'密度',scale:'linear'}],
        legend:[{label:'実線',meaning:'正規分布。'},{label:'破線',meaning:'ラプラス分布または一様分布。'}],
      },
    ].map(figure => ({kind:'cartesian',rendererRef:'code:'+figure.figureId,educationalPurpose:figure.altText,...figure})),
    references: [{title:'OpenStax, Introductory Statistics 2e, §§6.1–6.2',
      url:'https://openstax.org/books/introductory-statistics-2e/pages/6-1-the-standard-normal-distribution',
      details:'Barbara Illowsky・Susan Dean、第2版。§6.1 標準化、§6.2 確率と表の利用を照合。本文では下側累積を使用。OpenStax は CC BY-NC-SA 4.0。例・図・設問は独自作成。確認日 2026-12-18。'},
      {title:'OpenStax, Introductory Statistics 2e, §6.2 Using the Normal Distribution',
      url:'https://openstax.org/books/introductory-statistics-2e/pages/6-2-using-the-normal-distribution',
      details:'第2版。連続分布の境界と補集合を照合。確認日 2026-12-18。'}],
  }
}
