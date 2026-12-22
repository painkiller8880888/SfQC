const p = text => ({kind:'paragraph',parts:[{kind:'text',text}]})
const f = text => ({kind:'formula',parts:[{kind:'mathText',text}]})
const fig = figureId => ({kind:'figureRef',figureId})
const ex = exerciseId => ({kind:'exerciseSlot',exerciseId})
const ref = (label,targetRef) => ({kind:'lessonRef',label,targetRef})
const details = (summary,...blocks) => ({kind:'details',summary,blocks})

export function llnLesson(sourceRefs) {
  return {
    availability:'included', lessonId:'law-large-numbers-clt', title:'大数の法則と中心極限定理',
    domain:'probability-distributions', revision:1,
    learningObjectives:[
      '標本平均の収束を確率として説明する。',
      '中心極限定理の条件と標準化を確認し、標準誤差を求める。',
      '観測値と標本平均の分布を区別し、正規近似の限界を説明する。',
    ],
    declaredSectionIds:['repeated-mean','law-of-large-numbers','clt-statement','sampling-distribution','misconceptions'],
    commonPrerequisites:['random-variables','descriptive-statistics'], conditionalPrerequisites:[],
    optionalReviews:[{fromRef:'law-large-numbers-clt#clt-statement',targetRef:'normal-distribution#normal-model',context:'標準正規分布の形を確認したい場合。'}],
    sourceItemIds:['SRC-0026'],sourceRefs,
    overview:[
      p('充填工程で、同じ条件から独立に得た測定値を平均します。測定を増やすと平均はどう変わるでしょうか。別々に同じ数だけ測ったときの平均のばらつきも考えます。'),
      p('一つの観測列の平均と、繰り返した標本平均の分布を区別します。大数の法則と中心極限定理がそれぞれ何を述べるか確認します。図の操作は保存されません。'),
    ],
    sections:[
      {sectionId:'repeated-mean',title:'繰り返して平均を求める',blocks:[
        p('同じ条件で得る確率変数を X₁,…,Xₙ とします。n は一つの標本に含まれる観測数です。標本平均は観測値の合計を n で割った値です。'),
        f('X̄ₙ＝(X₁＋…＋Xₙ)/n'),
        p('例えば 2、4、3 の順に得た値の平均は、2、3、3 と変わります。図では平均1の指数分布から独立に得た一つの列を使います。n を選び、その時点の累積平均を確認しましょう。'),
        fig('lln-running'),ref('確率変数の期待値を復習する','random-variables#expectation'),
        ex('mean-calculation'),
      ]},
      {sectionId:'law-of-large-numbers',title:'大数の法則',blocks:[
        p('独立同分布で有限の期待値 μ を持つ場合、標本平均が μ から固定した幅 ε＞0 を超えて離れる確率は、n が大きくなると0に近づきます。ここでは確率収束を扱います。'),
        f('P(|X̄ₙ−μ|＞ε) → 0　（n → ∞、ε＞0 は固定）'),
        p('例えば μ＝10、ε＝1 なら、平均が 9 未満または 11 より大きくなる確率を考えます。ある有限の n で必ず範囲内に入るという保証はありません。一つの列で平均が毎回 μ に近づくとも限りません。'),
        details('もっと正確に：分散が有限の場合',p('分散が σ² で有限なら、標本平均の分散は σ²/n です。チェビシェフの不等式から、幅 ε を超える確率は σ²/(nε²) 以下です。これは有限分散の場合の説明です。')),
        ex('lln-condition'),ex('lln-claim'),
      ]},
      {sectionId:'clt-statement',title:'中心極限定理と標準化',blocks:[
        p('独立同分布で平均 μ、有限かつ正の分散 σ² を持つ場合を考えます。和 Sₙ の期待値は nμ、標準偏差は σ√n です。平均の期待値は μ、標準偏差は σ/√n です。平均の標準偏差を標準誤差と呼びます。'),
        f('Sₙ＝X₁＋…＋Xₙ　　SE(X̄ₙ)＝σ/√n'),
        f('(Sₙ−nμ)/(σ√n)＝(X̄ₙ−μ)/(σ/√n)'),
        p('この標準化した量の分布は n が大きくなると標準正規分布に近づきます。個々の観測値の分布が正規分布に変わるという意味ではありません。'),
        ref('正規分布の形を復習する','normal-distribution#normal-model'),
        ex('standard-error'),ex('standardized-mean'),
      ]},
      {sectionId:'sampling-distribution',title:'同じ条件での繰り返し抽出',blocks:[
        p('同じ n で独立に標本を取り、標本ごとに平均を求めると、その平均自体が確率変数になります。その分布を標本平均の標本分布と呼びます。個々の観測値の分布とは区別します。'),
        p('図では平均1、分散1の指数分布を使い、各 n で 2000 標本を生成します。標準化平均のヒストグラムと標準正規密度を比べましょう。縦軸は密度で、範囲外の件数も表示します。'),
        fig('clt-histogram'),
        p('指数分布は右に裾が長く、n が小さいと標準化平均にも偏りが残ります。試行結果は定理の証明ではありません。正規母集団から独立に抽出した場合、標本平均は有限の n でも厳密に正規分布に従います。一般の母集団では条件に応じた近似です。'),
        ex('distribution-role'),
      ]},
      {sectionId:'misconceptions',title:'近似の条件とよくある誤解',blocks:[
        p('標本数 n とシミュレーションの反復回数は異なります。反復を増やすと図の分布を見やすくできますが、各標本の n は変わりません。'),
        p('n＝30 なら常に十分とは限りません。強い偏りや裾の重さ、依存がある場合は近似や定理の条件を確認します。正規母集団の場合は独立な標本平均が最初から正規分布に従います。'),
        p('同じ値を繰り返し測っても独立とは限りません。例えば全観測が同じ一つの確率変数なら、平均は観測数を増やしてもその値のままです。'),
        ex('finite-sample'),ex('normal-exact'),
      ]},
    ],
    figures:[
      {figureId:'lln-running',kind:'cartesian',rendererRef:'code:lln-running',
        educationalPurpose:'一つの観測列の累積平均と母平均を比較する。',
        altText:'固定した指数分布の観測列で累積平均を表示します。',
        variables:[{name:'観測数',unit:'1'},{name:'累積平均',unit:'1'}],
        axes:[{axis:'x',label:'観測数 n',scale:'linear'},{axis:'y',label:'累積平均',scale:'linear'}],
        legend:[{label:'線',meaning:'累積平均と母平均。'}]},
      {figureId:'clt-histogram',kind:'cartesian',rendererRef:'code:clt-histogram',
        educationalPurpose:'標準化平均の分布と標準正規密度を比較する。',
        altText:'指数分布からの標準化平均の密度ヒストグラムを表示します。',
        variables:[{name:'標準化平均',unit:'1'},{name:'密度',unit:'1'}],
        axes:[{axis:'x',label:'標準化平均',scale:'linear'},{axis:'y',label:'密度',scale:'linear'}],
        legend:[{label:'棒と曲線',meaning:'標準化平均の密度と標準正規密度。'}]},
    ],
    references:[{title:'OpenStax, Introductory Statistics 2e, §7.1 The Central Limit Theorem for Sample Means',
      url:'https://openstax.org/books/introductory-statistics-2e/pages/7-1-the-central-limit-theorem-for-sample-means-averages',
      details:'Barbara Illowsky・Susan Dean、第2版。§7.1 標本平均と中心極限定理を参照。例・図・設問は独自作成。確認日 2026-12-22。'}],
  }
}
