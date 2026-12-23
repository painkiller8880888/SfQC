/** @param {string} text @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const paragraph = text => ({ kind: 'paragraph', parts: [{ kind: 'text', text }] })
/** @param {string} text @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const formula = text => ({ kind: 'formula', parts: [{ kind: 'mathText', text }] })
/** @param {string} exerciseId @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const exercise = exerciseId => ({ kind: 'exerciseSlot', exerciseId })
/** @param {string} figureId @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const figure = figureId => ({ kind: 'figureRef', figureId })

/** @param {import('./lesson-contract.mjs').IncludedLessonDefinition['sourceRefs']} sourceRefs @returns {import('./lesson-contract.mjs').IncludedLessonDefinition} */
export function poissonLesson(sourceRefs) {
  return {
    availability: /** @type {'included'} */ ('included'), lessonId: 'poisson-distribution', title: 'ポアソン分布',
    domain: /** @type {'probability-distributions'} */ ('probability-distributions'), revision: 3,
    learningObjectives: [
      '一定の率、独立な増分、微小区画で複数件が生じる確率の条件を確認し、曝露量から期待件数を求める。',
      '点確率と累積確率を計算し、期待値・分散・標準偏差を単位とともに説明する。',
      '二項分布のポアソン近似の条件と目的の確率の誤差を確認する。',
    ],
    declaredSectionIds: ['poisson-model', 'point-probability', 'cumulative', 'mean-variance', 'binomial-approximation'],
    commonPrerequisites: ['random-variables', 'probability-foundations'], conditionalPrerequisites: [],
    optionalReviews: [
      { fromRef: 'poisson-distribution#binomial-approximation', targetRef: 'binomial-distribution#binomial-model', context: '不適合品数の二項モデルの条件を読み直す場合。' },
      { fromRef: 'poisson-distribution#binomial-approximation', targetRef: 'binomial-distribution#mean-variance', context: '二項分布の期待値と分散を読み直す場合。' },
    ],
    sourceItemIds: ['SRC-0023'], sourceRefs,
    overview: [
      paragraph('4 m²のパネルに傷が発生します。単位面積あたりの平均発生率が0.5件/m²のとき、傷は何件くらい発生するでしょうか。'),
      paragraph('モデルの条件から始め、点確率、以下・以上の確率、期待値と分散、二項分布の近似を順に確かめます。'),
    ],
    sections: [
      { sectionId: 'poisson-model', title: '曝露量と発生件数', blocks: [
        paragraph('一定の時間や面積を曝露量と呼びます。ここでは傷の件数をXとします。同じ大きさの区間で発生率が一定で、重ならない区間の件数は独立と仮定します。十分小さい区間で複数件が起こる確率は、その区間の長さに比べて無視できるとします。'),
        formula('λ＝発生率×曝露量＝0.5件/m²×4 m²＝2件'),
        paragraph('λは対象全体の期待件数です。傷が一つの製品に3件あれば、傷は3件、不適合品は1個です。発生率と期待件数の単位を確認しましょう。'),
        { kind: 'lessonRef', label: '独立性を復習する', targetRef: 'probability-foundations#independence' },
        figure('poisson-exposure'), exercise('count-or-product'), exercise('exposure-mean'),
      ] },
      { sectionId: 'point-probability', title: 'ちょうど何件かを求める', blocks: [
        paragraph('Po(λ)は期待件数λのポアソン分布です。kは0以上の整数です。eは約2.71828の定数で、e^(−λ)はλが増えるほど小さくなる値です。k!は1からkまでの整数の積で、0!＝1です。'),
        formula('P(X＝k)＝e^(−λ)×λ^k/k!　（λ＞0）'),
        paragraph('λ＝2ならP(X＝3)＝e^(−2)×8/6≈0.1804です。次の点確率は前の点確率にλ/(k＋1)を掛けて求められます。'),
        formula('P(X＝k＋1)＝P(X＝k)×λ/(k＋1)'),
        { kind: 'details', summary: 'もっと正確に：λ＝0', blocks: [paragraph('λ＝0ならX＝0の確率は1で、正の整数の確率は0です。負のλや整数でないkはこのモデルの範囲外です。')] },
        exercise('point-calculation'), exercise('factorial-reasoning'),
      ] },
      { sectionId: 'cumulative', title: '以下・以上と表の外の確率', blocks: [
        paragraph('以下は境界を含む小さい整数の点確率を足します。以上の余事象は境界より小さい整数です。'),
        formula('P(X≤k)＝Σ P(X＝i)（i＝0,…,k）'),
        formula('P(X≥k)＝1−P(X≤k−1)'),
        paragraph('Po(2)ではP(X≤2)≈0.6767、P(X≥3)≈0.3233です。k＝0以上は確率1です。0〜7の表の外にも8以上の確率が残ります。λ＞0なら有限のどの境界より先にも確率が残ります。'),
        { kind: 'table', caption: 'Po(2) の点確率（小数第4位まで）', columns: ['k','0','1','2','3','4','5','6','7'], rows: [['確率','0.1353','0.2707','0.2707','0.1804','0.0902','0.0361','0.0120','0.0034']] },
        { kind: 'lessonRef', label: '余事象を復習する', targetRef: 'probability-foundations#complement-addition' },
        exercise('complement-calculation'), exercise('outside-table'),
      ] },
      { sectionId: 'mean-variance', title: '期待値と分散', blocks: [
        paragraph('ポアソン分布では期待値と分散の数値がともにλです。期待値は繰り返したときの平均件数、分散は平均からのずれの二乗の平均です。'),
        formula('E[X]＝V[X]＝λ、標準偏差＝√λ'),
        paragraph('件数を数えるとき、平均と標準偏差の単位は件、分散は件²です。曝露量を増やし率が一定ならλも比例して増えます。'),
        { kind: 'lessonRef', label: '期待値を復習する', targetRef: 'random-variables#expectation' },
        { kind: 'lessonRef', label: '分散を復習する', targetRef: 'random-variables#variance' },
        exercise('exposure-variance'), exercise('moment-reasoning'),
      ] },
      { sectionId: 'binomial-approximation', title: '二項分布からの近似', blocks: [
        paragraph('ここでは傷の件数から、不適合品の個数に例を切り替えます。独立なn個の製品が共通の確率pで不適合なら二項分布です。nが大きくpが小さい場合、λ＝npとしてポアソン分布で近似できます。'),
        paragraph('B(10, 0.2)とPo(2)では、2個以上の確率はそれぞれ約0.6242と0.5940です。丸め前の値の差は約0.0302です。必要な精度は目的の確率に応じて確認します。点確率の最大差は裾確率の誤差上限には使えません。'),
        figure('poisson-binomial-approximation'), exercise('approximation-judgment'),
      ] },
    ],
    figures: [
      { kind: 'cartesian', figureId: 'poisson-exposure', rendererRef: 'code:poisson-exposure',
        educationalPurpose: '率と曝露量を変え、点確率と累積確率を比較する。',
        variables: [{ name: '件数', unit: '件' }, { name: '確率', unit: '1' }],
        axes: [{ axis: 'x', label: '件数', scale: 'linear' }, { axis: 'y', label: '確率', scale: 'linear' }],
        legend: [{ label: '強調した棒', meaning: '選択した事象に含まれる点確率。' }],
        altText: '発生率、面積、境界と事象を変えて確率を確認します。' },
      { kind: 'cartesian', figureId: 'poisson-binomial-approximation', rendererRef: 'code:poisson-binomial-approximation',
        educationalPurpose: '二項分布とポアソン分布の点確率差と裾確率差を比較する。',
        variables: [{ name: '個数', unit: '個' }, { name: '確率', unit: '1' }],
        axes: [{ axis: 'x', label: '個数', scale: 'linear' }, { axis: 'y', label: '確率', scale: 'linear' }],
        legend: [{ label: '強調色', meaning: 'ポアソン分布。' }, { label: '淡色', meaning: '二項分布。' }],
        altText: 'nを変えてB(n, 2/n)とPo(2)を比較します。棒は0〜8、最大点確率差は全域です。' },
    ],
    references: [{ title: 'OpenStax, Introductory Statistics 2e, §4.6 Poisson Distribution',
      url: 'https://openstax.org/books/introductory-statistics-2e/pages/4-6-poisson-distribution',
      details: 'Barbara Illowsky・Susan Dean、第2版。§4.6の計数モデルと期待値・分散を照合。例題・図・設問は独自に作成。確認日 2026-12-17。' }],
  }
}
