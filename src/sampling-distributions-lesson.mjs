const p = text => ({ kind: 'paragraph', parts: [{ kind: 'text', text }] })
const formula = text => ({ kind: 'formula', parts: [{ kind: 'mathText', text }] })
const figure = figureId => ({ kind: 'figureRef', figureId })
const exercise = exerciseId => ({ kind: 'exerciseSlot', exerciseId })
const link = (label, targetRef) => ({ kind: 'lessonRef', label, targetRef })
const details = (summary, ...blocks) => ({ kind: 'details', summary, blocks })

function distributionFigure(id, label) {
  return {
    figureId: id, kind: 'cartesian', rendererRef: 'code:sampling-' + id,
    educationalPurpose: label, altText: label,
    variables: [{ name: '統計量', unit: '1' }, { name: '密度', unit: '1' }],
    axes: [{ axis: 'x', label: '統計量', scale: 'linear' }, { axis: 'y', label: '密度', scale: 'linear' }],
    legend: [{ label: '青線', meaning: '確率密度。' }, { label: '色付き領域', meaning: '表示範囲内の上側領域。' }],
  }
}

export function samplingDistributionsLesson(sourceRefs) {
  return {
    availability: 'included', lessonId: 'sampling-distributions', title: '標本分布',
    domain: 'probability-distributions', revision: 5,
    learningObjectives: [
      '母集団、標本内の値、標本統計量の分布を区別する。',
      '標本平均の分散と標準誤差を条件に合わせて求める。',
      't・カイ二乗・F 分布の成立条件と自由度を確認し、表の確率を読む。',
    ],
    declaredSectionIds: ['common', 't', 'chi-square', 'f'],
    commonPrerequisites: ['population-sample', 'descriptive-statistics', 'random-variables'],
    conditionalPrerequisites: [],
    optionalReviews: [
      { fromRef: 'sampling-distributions#common', targetRef: 'sampling#design', context: '非復元抽出で独立性が変わる場合に抽出方法を確認する。' },
      { fromRef: 'sampling-distributions#t', targetRef: 'normal-distribution#normal-model', context: '正規母集団の形を確認したい場合。' },
      { fromRef: 'sampling-distributions#common', targetRef: 'law-large-numbers-clt#clt-statement', context: '標準化平均の正規近似の条件を確認したい場合。' },
    ],
    sourceItemIds: ['SRC-0024'], sourceRefs,
    overview: [
      p('同じ工程から部品を何度も取り出し、毎回の平均を記録します。部品一つ一つのばらつきと、記録した平均のばらつきは同じでしょうか。'),
      p('共通節で標本統計量の分布と標準誤差を確かめ、続いて平均を扱う t、分散を扱うカイ二乗、分散の比を扱う F の各分布を読みます。図の操作は保存されません。'),
    ],
    sections: [
      { sectionId: 'common', title: '標本平均と標準誤差', blocks: [
        p('母集団の分布、ある一回の標本内の値の分布、繰り返し抽出した標本統計量の分布は、それぞれ何を数えているでしょうか。'),
        p('母集団は調べたい対象全体です。母集団の分布は母集団の個々の値の分布です。一標本内の分布は、一回の抽出で得た個々の観測値の分布です。'),
        p('一回ごとに平均を一つ記録し、同じ条件で抽出を繰り返します。こうして得た平均の分布が、標本平均の標本分布です。分散など別の統計量を毎回計算すれば、その統計量の標本分布を考えられます。'),
        { kind: 'table', caption: '繰り返した標本の例', columns: ['抽出回', '観測値（g）', '標本平均（g）'], rows: [['1', '48、52', '50'], ['2', '49、55', '52'], ['3', '45、51', '48']] },
        p('表は2個ずつ3回抽出した例です。次の図では母平均50 g、母標準偏差4 gの正規母集団から選んだ標本の平均を1,000回記録し、標本数による分布の違いを見ます。'),
        figure('sample-means'),
        p('独立同分布で母平均 μ、有限の母分散 σ² を持つ観測を n 個取ると、平均の期待値は μ、分散は σ²/n です。平均の標準偏差を標準誤差と呼びます。母標準偏差 σ＝8、n＝16 なら分散は4、標準誤差は2です。'),
        formula('Var(X̄)＝σ²/n　　SE(X̄)＝σ/√n'),
        p('σ が未知なら標本標準偏差 s を使い、s/√n で標準誤差を推定します。正規母集団からの独立標本では平均も厳密に正規分布に従います。一般の独立同分布で有限かつ正の分散なら、標準化した平均は n が大きくなると標準正規分布に近づきます。近似の精度は母集団の形にも依存します。'),
        details('もっと正確に：非復元抽出と有限母集団',
          p('非復元抽出では観測間が一般に独立でなく、σ²/n を無条件には使えません。母集団 {0, 2} を全数抽出すると平均は常に1で、平均の分散は0です。')),
        link('抽出方法を復習する', 'sampling#design'),
        link('中心極限定理を復習する', 'law-large-numbers-clt#clt-statement'),
        exercise('sampling-mean-judgment'), exercise('sampling-mean-se'),
      ] },
      { sectionId: 't', title: 't 分布', blocks: [
        p('母標準偏差が未知のとき、正規母集団から独立に取った標本の平均を何で標準化できるでしょうか。'),
        p('n≥2 とし、S² は偏差平方和を n−1 で割った標本分散です。母標準偏差 σ>0 の正規母集団では、S>0 のとき次の統計量が自由度 n−1 の t 分布に従います。'),
        formula('T＝(X̄−μ)/(S/√n)　　自由度 ν＝n−1'),
        figure('t'),
        p('t 分布は実数全体をとり、0を中心に左右対称です。自由度が小さいほど裾が厚く、自由度が大きくなると標準正規分布に近づきます。表の上側確率は境界より大きい部分の面積です。自由度1では P(T≤1)＝0.75、対称性から P(T≤−1)＝0.25 です。'),
        p('自由度1の累積確率は 1/2＋arctan(x)/π です。例えば x＝0 なら累積も上側も0.5です。一般の自由度では表の行と上側確率の見出しを確認します。'),
        details('もっと正確に：自由度と分母',
          p('偏差の和が0なので自由に決められる偏差は n−1 個です。S＝0 では比を定義できません。非正規の小標本にこの厳密な分布をそのまま適用できません。')),
        link('正規分布の形を復習する', 'normal-distribution#normal-model'),
        exercise('sampling-t-judgment'), exercise('sampling-t-probability'),
      ] },
      { sectionId: 'chi-square', title: 'カイ二乗分布', blocks: [
        p('正規母集団のばらつきを標本分散から調べるとき、偏差平方和を何で割ると分布が決まるでしょうか。'),
        p('独立な正規標本で n≥2、σ>0 とします。S² の分母を n−1 とすると、偏差平方和を母分散で割った量は自由度 n−1 のカイ二乗分布に従います。'),
        formula('Q＝(n−1)S²/σ²　　自由度 ν＝n−1'),
        figure('chi-square'),
        p('値は0以上で、右に裾があります。自由度が大きいほど形の偏りは小さくなります。累積表は G(x)＝P(Q≤x)、上側表は 1−G(x) を示すので、表の見出しを確かめます。自由度2では x≥0 の上側確率は exp(−x/2) です。例えば x＝3 なら約0.223です。'),
        details('もっと正確に：支持域と上側',
          p('x<0 では累積確率は0、上側確率は1です。密度の高さは確率そのものではありません。母分散が0ならこの比は定義できません。')),
        exercise('sampling-chi-probability'),
      ] },
      { sectionId: 'f', title: 'F 分布', blocks: [
        p('独立な二つの正規標本の分散を比べるとき、分子と分母の順序はなぜ重要でしょうか。'),
        p('独立なカイ二乗変数 U、V の自由度をそれぞれ ν₁、ν₂ とします。各変数を自由度で割った値の比が F 分布です。自由度は分子、分母の順に指定します。'),
        formula('F＝(U/ν₁)/(V/ν₂)'),
        p('独立な正規2標本で n₁,n₂≥2、母分散がともに正なら、(S₁²/σ₁²)/(S₂²/σ₂²) は自由度 (n₁−1, n₂−1) の F 分布に従います。母分散が等しい場合は S₁²/S₂² に簡約できます。'),
        figure('f'),
        p('F は0以上で右に裾を持ち、二つの自由度で形が変わります。分子と分母を逆にすると自由度も入れ替わります。表では分子・分母の自由度を順に選び、見出しが累積確率 P(F≤x) か上側確率 P(F>x) かを確認します。片方が p なら、もう片方は 1−p です。自由度 (2, 2) では x≥0 の累積確率は x/(1+x) です。例えば x＝3 なら0.750です。'),
        details('もっと正確に：比の境界',
          p('分母の標本分散が0のとき、分散比は定義できません。x<0 の累積確率は0です。正の F の逆数は自由度を交換した F 分布に従います。')),
        exercise('sampling-f-judgment'), exercise('sampling-f-probability'),
      ] },
    ],
    figures: [
      { figureId: 'sample-means', kind: 'cartesian', rendererRef: 'code:sampling-sample-means',
        educationalPurpose: '標本数と平均のばらつきの関係を確認する。', altText: '反復した標本平均の分布と理論分散を比較します。',
        variables: [{ name: '標本平均', unit: 'g' }, { name: '密度', unit: '1/g' }],
        axes: [{ axis: 'x', label: '標本平均（g）', scale: 'linear' }, { axis: 'y', label: '密度（1/g）', scale: 'linear' }],
        legend: [{ label: '棒', meaning: '反復した標本平均の密度。' }, { label: '破線', meaning: '母平均。' }] },
      distributionFigure('t', 't 分布の自由度と上側確率を比較します。'),
      distributionFigure('chi-square', 'カイ二乗分布の自由度と上側確率を比較します。'),
      distributionFigure('f', 'F 分布の二つの自由度と上側確率を比較します。'),
    ],
    references: [
      { title: '日本規格協会、品質管理検定2級レベル表 Ver.20150130.2',
        url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4927.pdf',
        details: 'p.1「統計的方法の基礎」の統計量の分布を照合。確認日 2026-12-22。例・図・設問は独自作成。' },
      { title: 'NIST/SEMATECH e-Handbook of Statistical Methods, §1.3.6.6.4 t Distribution',
        url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3664.htm',
        details: '標準形の密度、実数の支持域、自由度1と正規分布への近づきを照合。オンライン版、確認日 2026-12-23。図と例は独自作成。' },
      { title: 'NIST/SEMATECH e-Handbook of Statistical Methods, §1.3.6.6.6 Chi-Square Distribution',
        url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3666.htm',
        details: '密度、累積分布、0以上の支持域と自由度を照合。オンライン版、確認日 2026-12-23。図と例は独自作成。' },
      { title: 'NIST/SEMATECH e-Handbook of Statistical Methods, §1.3.6.6.5 F Distribution',
        url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3665.htm',
        details: '自由度で割ったカイ二乗変数の比、密度、累積分布、支持域を照合。オンライン版、確認日 2026-12-23。図と例は独自作成。' },
      { title: 'NIST Copyrights & Disclaimers',
        url: 'https://www.nist.gov/copyrights-disclaimers',
        details: 'NIST サイトの著作権表示のある資料を除く公開情報の利用とクレジットの扱いを確認。確認日 2026-12-23。図・設問・例は独自作成。' },
    ],
  }
}
