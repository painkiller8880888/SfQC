import { previewExerciseDefinitions } from './descriptive-statistics-preview-exercises.mjs'
import { descriptiveStatisticsExerciseCategories } from './descriptive-statistics-exercise-preview-data.mjs'
import {
  ratiosPercentagesExerciseDefinitions,
  ratiosPercentagesIndependentCategories,
  ratiosPercentagesIndependentGeneratorTypes,
} from './math-ratios-percentages-exercises.mjs'
import { mathArithmeticExerciseDefinitions } from './math-arithmetic-exercises.mjs'
import { mathPowersRootsExerciseDefinitions } from './math-powers-roots-exercises.mjs'
import { mathAlgebraSigmaExerciseDefinitions } from './math-algebra-sigma-exercises.mjs'
import {
  mathCountingDecisionCount,
  mathCountingInlineExerciseIds,
  mathCountingInlineExerciseSectionIds,
} from './math-counting-exercises.mjs'
import { populationSampleExerciseIds } from './population-sample-exercises.mjs'
import { samplingIndependentCategories, samplingInlineExerciseIds } from './sampling-exercises.mjs'
import {
  probabilityFoundationsFixedExerciseDefinitions,
  probabilityFoundationsGeneratorTypes,
} from './probability-foundations-exercises.mjs'
import { probabilityOverviewRows } from './probability-foundations-data.mjs'
import { poissonLesson } from './poisson-lesson.mjs'
import { normalLesson } from './normal-lesson.mjs'
import { llnLesson } from './lln-lesson.mjs'
import { samplingDistributionsLesson } from './sampling-distributions-lesson.mjs'
import { samplingDistributionCategories, samplingDistributionInlineDefinitions, samplingDistributionTypes } from './sampling-distributions-exercises.mjs'
import { llnCategories, llnInlineDefinitions, llnTypes } from './lln-exercises.mjs'
import { normalCategories, normalInlineDefinitions, normalTypes } from './normal-exercises.mjs'
import { poissonCategories, poissonInlineDefinitions, poissonTypes } from './poisson-exercises.mjs'
import { binomialCategories, binomialInlineDefinitions, binomialTypes } from './binomial-exercises.mjs'
import {
  randomVariablesInlineExerciseDefinitions,
  randomVariablesIndependentCategories,
  randomVariablesGeneratorTypes,
} from './random-variables-exercises.mjs'

/** @typedef {import('./lesson-contract.mjs').ConditionalPrerequisite} ConditionalPrerequisite */
/** @typedef {import('./lesson-contract.mjs').LessonDomain} LessonDomain */
/** @typedef {import('./lesson-contract.mjs').OptionalReview} OptionalReview */
/** @typedef {import('./lesson-contract.mjs').PlannedLessonDefinition} PlannedLessonDefinition */
/** @typedef {import('./lesson-contract.mjs').SourceDefinition} SourceDefinition */
/** @typedef {import('./lesson-contract.mjs').LessonRegistry} LessonRegistry */

/** @type {SourceDefinition[]} */
const sourceDocuments = [
  {
    sourceId: "jsa-l3",
    title: "3級のレベル表",
    url: "https://webdesk.jsa.or.jp/pdf/qc/md_4609.pdf",
    version: "Ver.20150130.2",
    checkedAt: '2026-10-21',
    purpose: '教材単元と公式出題範囲の対応根拠を確認する。公式本文・設問は転載しない。',
    citations: [
      { sourceItemId: "SRC-0001", location: "p.1「データの取り方とまとめ方」" },
      { sourceItemId: "SRC-0002", location: "p.1「データの取り方とまとめ方」" },
      { sourceItemId: "SRC-0003", location: "p.1" },
      { sourceItemId: "SRC-0004", location: "p.1" },
      { sourceItemId: "SRC-0005", location: "p.1" },
      { sourceItemId: "SRC-0007", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0008", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0009", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0010", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0011", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0012", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0013", location: "p.1「QC七つ道具」" },
      { sourceItemId: "SRC-0014", location: "p.1" },
      { sourceItemId: "SRC-0015", location: "p.1" },
      { sourceItemId: "SRC-0016", location: "p.1" },
      { sourceItemId: "SRC-0017", location: "p.1" },
      { sourceItemId: "SRC-0018", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0019", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0020", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0021", location: "p.1" },
      { sourceItemId: "SRC-0022", location: "p.1" },
      { sourceItemId: "SRC-0038", location: "p.1「管理図」" },
      { sourceItemId: "SRC-0039", location: "p.1「X-R管理図」" },
      { sourceItemId: "SRC-0042", location: "p.1「p管理図、np管理図」" },
      { sourceItemId: "SRC-0044", location: "p.1「工程能力指数」" },
      { sourceItemId: "SRC-0048", location: "p.1には明記なし" },
      { sourceItemId: "SRC-0051", location: "p.1「相関分析」" },
    ],
  },
  {
    sourceId: "jsa-l4",
    title: "4級のレベル表",
    url: "https://webdesk.jsa.or.jp/pdf/qc/md_4610.pdf",
    version: "Ver.20150130.2",
    checkedAt: '2026-10-21',
    purpose: '教材単元と公式出題範囲の対応根拠を確認する。公式本文・設問は転載しない。',
    citations: [
      { sourceItemId: "SRC-0001", location: "p.1「事実に基づく判断」" },
      { sourceItemId: "SRC-0003", location: "p.1「事実に基づく判断」" },
      { sourceItemId: "SRC-0004", location: "p.1「データの基礎」" },
      { sourceItemId: "SRC-0005", location: "p.1「平均とばらつき」「平均と範囲」" },
      { sourceItemId: "SRC-0010", location: "p.1「平均とばらつき」" },
      { sourceItemId: "SRC-0038", location: "p.1のばらつき・工程基礎" },
    ],
  },
  {
    sourceId: "jsa-l2",
    title: "2級のレベル表",
    url: "https://webdesk.jsa.or.jp/pdf/qc/md_4927.pdf",
    version: "Ver.20150130.2",
    checkedAt: '2026-10-21',
    purpose: '教材単元と公式出題範囲の対応根拠を確認する。公式本文・設問は転載しない。',
    citations: [
      { sourceItemId: "SRC-0006", location: "p.1「データの取り方とまとめ方」" },
      { sourceItemId: "SRC-0014", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0015", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0016", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0017", location: "p.1「新QC七つ道具」" },
      { sourceItemId: "SRC-0018", location: "p.1では項目名の明記なし" },
      { sourceItemId: "SRC-0019", location: "p.1では項目名の明記なし" },
      { sourceItemId: "SRC-0020", location: "p.1では項目名の明記なし" },
      { sourceItemId: "SRC-0021", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0022", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0023", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0024", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0025", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0026", location: "p.1「統計的方法の基礎」" },
      { sourceItemId: "SRC-0027", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0028", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0029", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0030", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0031", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0032", location: "p.1「計量値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0033", location: "p.1「計数値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0034", location: "p.1「計数値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0035", location: "p.1「計数値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0036", location: "p.1「計数値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0037", location: "p.1「計数値データに基づく検定と推定」" },
      { sourceItemId: "SRC-0040", location: "p.1のテキスト抽出は「X − s管理図」" },
      { sourceItemId: "SRC-0041", location: "p.1「管理図」" },
      { sourceItemId: "SRC-0042", location: "p.1「管理図」" },
      { sourceItemId: "SRC-0043", location: "p.1「管理図」" },
      { sourceItemId: "SRC-0044", location: "p.1「工程能力調査、工程解析」との重なり" },
      { sourceItemId: "SRC-0046", location: "p.1「検査の種類と方法」と関連" },
      { sourceItemId: "SRC-0047", location: "p.1「検査の種類と方法」と関連" },
      { sourceItemId: "SRC-0048", location: "p.1「実験計画法」" },
      { sourceItemId: "SRC-0049", location: "p.1「実験計画法」" },
      { sourceItemId: "SRC-0050", location: "p.1「実験計画法」" },
      { sourceItemId: "SRC-0052", location: "p.1「相関分析」" },
      { sourceItemId: "SRC-0053", location: "p.1「単回帰分析」" },
      { sourceItemId: "SRC-0054", location: "p.1「単回帰分析」" },
      { sourceItemId: "SRC-0055", location: "p.1「単回帰分析」" },
      { sourceItemId: "SRC-0044", location: "p.1「品質保証：プロセス保証」" },
      { sourceItemId: "SRC-0062", location: "p.1「品質保証：プロセス保証」" },
      { sourceItemId: "SRC-0063", location: "p.1「品質保証：プロセス保証」" },
    ],
  },
  {
    sourceId: "jsa-m",
    title: "品質管理検定マトリックス（手法編）",
    url: "https://webdesk.jsa.or.jp/pdf/qc/md_4806.pdf",
    version: "Ver.20150130.2",
    checkedAt: '2026-10-21',
    purpose: '教材単元と公式出題範囲の対応根拠を確認する。公式本文・設問は転載しない。',
    citations: [
      { sourceItemId: "SRC-0040", location: "p.1は「Xbar-s管理図」" },
      { sourceItemId: "SRC-0044", location: "p.1「工程能力指数の計算と評価方法」" },
      { sourceItemId: "SRC-0045", location: "p.1に明示" },
      { sourceItemId: "SRC-0046", location: "p.1に明示" },
      { sourceItemId: "SRC-0047", location: "p.1に明示" },
    ],
  },
  {
    sourceId: "jsa-p",
    title: "品質管理検定マトリックス（実践編）",
    url: "https://webdesk.jsa.or.jp/pdf/qc/md_4606.pdf",
    version: "Ver.20150130.2",
    checkedAt: '2026-10-21',
    purpose: '教材単元と公式出題範囲の対応根拠を確認する。公式本文・設問は転載しない。',
    citations: [
      { sourceItemId: "SRC-0044", location: "p.1「工程能力調査，工程解析」" },
      { sourceItemId: "SRC-0044", location: "p.1「工程能力調査，工程解析」（2級○、3級△）" },
      { sourceItemId: "SRC-0062", location: "p.1「検査の目的・意義・考え方(適合，不適合)」（2級○、3級○）" },
      { sourceItemId: "SRC-0063", location: "p.1「検査の種類と方法」（2級○、3級○）" },
    ],
  },
]

/** @param {string[]} sourceItemIds */
function sourceRefsFor(sourceItemIds) {
  const used = new Set(sourceItemIds)
  return sourceDocuments
    .filter((source) => source.citations.some((citation) => used.has(citation.sourceItemId)))
    .map((source) => source.sourceId)
}

/**
 * @param {string} lessonId
 * @param {LessonDomain} domain
 * @param {string} title
 * @param {string} objective
 * @param {string[]} declaredSectionIds
 * @param {string[]} commonPrerequisites
 * @param {string[]} sourceItemIds
 * @param {ConditionalPrerequisite[]} [conditionalPrerequisites]
 * @param {OptionalReview[]} [optionalReviews]
 * @returns {PlannedLessonDefinition}
 */
function plannedLesson(
  lessonId,
  domain,
  title,
  objective,
  declaredSectionIds,
  commonPrerequisites,
  sourceItemIds,
  conditionalPrerequisites = [],
  optionalReviews = [],
) {
  return {
    availability: 'planned',
    lessonId,
    title,
    domain,
    learningObjectives: [objective],
    declaredSectionIds,
    commonPrerequisites,
    conditionalPrerequisites,
    optionalReviews,
    sourceItemIds,
    sourceRefs: sourceRefsFor(sourceItemIds),
    revision: 1,
  }
}

/** @param {string} text @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const probabilityParagraph = (text) => ({ kind: 'paragraph', parts: [{ kind: 'text', text }] })
/** @param {string} text @returns {import('./lesson-contract.mjs').LessonBodyBlock} */
const probabilityFormula = (text) => ({ kind: 'formula', parts: [{ kind: 'mathText', text }] })

/** @type {LessonRegistry['lessons']} */
const lessons = [
  {
    availability: 'included',
    lessonId: 'math-arithmetic',
    title: '四則計算と単位',
    domain: 'math-foundations',
    learningObjectives: ['整数・小数・負数の四則計算で順序と符号を使い、測定場面に合う計算、換算の要否、答えの単位を判断する。'],
    declaredSectionIds: ['operations', 'units-additive', 'units-multiplicative'],
    commonPrerequisites: [],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 4,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '測定した部品の厚さを比べたり、複数個の平均を求めたりするとき、どの順に計算し、単位をどう扱えばよいでしょうか。たとえば厚さ 1.2 mm と 0.8 mm の合計は 2.0 mm、平均は 1.0 mm です。測定値が cm と mm で書かれていたら、計算前にそろえる必要があります。' }] },
      { kind: 'table', caption: '部品の厚さの記録例', columns: ['部品', '厚さ'], rows: [['A', '1.2 mm'], ['B', '0.8 mm']] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: 'この単元では、まず計算順序と符号を確かめます。次に、同じ量の加減算で単位をそろえる理由を見て、最後に積・商や平均で答えにどの単位が残るかを判断します。' }] },
    ],
    sections: [
      {
        sectionId: 'operations',
        title: '計算の順序と符号',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '部品の測定値を式にしたとき、どこから計算すればよいでしょうか。演算の種類には優先順位があり、同じ優先順位の計算が続く場合は左から進めます。' }] },
          { kind: 'table', caption: '式を計算する順序', columns: ['順', '計算する部分', '確認点'], rows: [
            ['1', '括弧などの内側', '内側にさらに括弧があれば、内側から計算する'],
            ['2', '累乗', '指数がかかる数を先に計算する'],
            ['3', '掛け算・割り算', '同じ優先順位なので左から進める'],
            ['4', '足し算・引き算', '同じ優先順位なので左から進める'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'たとえば 2 − 3² では、累乗を先に計算してから引きます。式 −3 + 4 × (2 − 5) ÷ 3 では、括弧の中を先に計算し、その後の掛け算と割り算は左から進めます。掛け算と割り算が続くときは左から、足し算と引き算が続くときも左から計算します。独立して計算できる項が複数ある場合は、どの項から計算してもかまいません。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '2 − 3² = 2 − 9 = −7\n−3 + 4 × (2 − 5) ÷ 3 = −3 + 4 × (−3) ÷ 3 = −3 + (−12) ÷ 3 = −3 − 4 = −7' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '括弧が計算の順序を変える場合と、負の数を表すために数を囲む場合を区別します。(−3)² は負の数全体を二乗します。−3² は 3 を二乗してから、その前の負号を付けます。負の数を引くときは、その数の符号も確かめます。0 以外の数どうしを掛けるとき、または割るときは、同じ符号なら答えは正、異なる符号なら負になります。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '(−3)² = 9\n−3² = −(3²) = −9\n−5 − (−8) + 2 × (−3) = −5 + 8 − 6 = 3 − 6 = −3' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '小数では、演算ごとに小数点と桁の扱いを確かめます。' }] },
          { kind: 'table', caption: '小数の四則計算で確かめること', columns: ['計算', '手順'], rows: [
            ['1.24 + 0.3 = 1.54', '小数点をそろえて、0.3 を 0.30 と見て加える'],
            ['2.47 − 0.8 = 1.67', '小数点をそろえて、0.8 を 0.80 と見て引く'],
            ['1.26 × 0.35 = 0.441', '126 × 35 = 4410 と計算し、元の数の小数桁数の合計 4 桁に合わせて 0.4410 = 0.441 とする'],
            ['0.84 ÷ 0.07 = 12', '両方を 100 倍すると 84 ÷ 7 となる。同じ 0 でない数を割る数と割られる数の両方に掛けても商は変わらない'],
          ] },
          { kind: 'details', summary: '計算の途中で符号を取り違えていないか確かめる', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'この式では、先に掛け算を行い、引く数が負数であることを確認します。' }] },
            { kind: 'formula', parts: [{ kind: 'mathText', text: '−5 − (−8) + 2 × (−3) = −5 + 8 − 6 = 3 − 6 = −3' }] },
            { kind: 'table', caption: '途中式で確認する符号の誤り', columns: ['誤った途中式', '取り違えた規則', '確認する式'], rows: [
              ['−5 − (−8) を −5 − 8 とする', '負数を引くときの符号', '−5 − (−8) = −5 + 8'],
              ['2 × (−3) を 6 とする', '異なる符号の積', '2 × (−3) = −6'],
            ] },
            { kind: 'table', caption: '積と商の符号を判断する', columns: ['0 以外の数の符号', '答えの符号'], rows: [
              ['同じ符号（正 × 正、負 × 負）', '正'],
              ['異なる符号（正 × 負、負 × 正）', '負'],
            ] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '0 を含む積は 0 です。0 を 0 以外の数で割ると 0 になりますが、0 で割る計算は定義されません。したがって 0 ÷ a = 0 は a ≠ 0 のときに成り立ち、a ÷ 0 と 0 ÷ 0 は計算できません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'operations' },
        ],
      },
      {
        sectionId: 'units-additive',
        title: '単位をそろえた加減算',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '2枚の部品の厚さを足したり、一方から他方を引いたりするとき、どの単位で答えればよいでしょうか。同じ種類の量は単位をそろえると加減できます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '1.2 mm + 0.8 mm = 2.0 mm\n2枚目 − 1枚目 = 0.8 mm − 1.2 mm = −0.4 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '差が −0.4 mm ということは、2枚目の厚さが1枚目より 0.4 mm 小さいという意味です。負の答えでも、差を引く順序が指定されていれば、その順序を保ちます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '0.12 cm = 1.2 mm\n0.12 cm + 0.8 mm = 1.2 mm + 0.8 mm = 2.0 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'cm と mm はどちらも長さなので換算できます。1 cm = 10 mm です。どちらを共通単位にしても同じ長さを表します。計算の前に単位をそろえ、答えにも選んだ単位を付けます。' }] },
          { kind: 'table', caption: '加減算の前に確かめる量と単位', columns: ['量の組み合わせ', '計算前にすること', '判断'], rows: [
            ['1.2 mm と 0.8 mm', '単位は同じ', 'そのまま加減できる'],
            ['0.12 cm と 0.8 mm', '長さの共通単位に換算', '換算後に加減できる'],
            ['1 mm と 1 s', '長さと時間', '互いに換算できず、加減できない'],
          ] },
          { kind: 'details', summary: '単位が異なるときの換算例', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ長さを別の単位で表している場合は、どちらの単位にそろえてもかまいません。たとえば 1.2 mm + 0.08 cm は、0.08 cm = 0.8 mm として 2.0 mm にできます。cm にそろえる場合も同じ量を得ます。長さと時間のような異なる種類の量は、単位をそろえる換算ができません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'units-additive' },
        ],
      },
      {
        sectionId: 'units-multiplicative',
        title: '積・商に残る単位',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '厚さを何枚分かにしたり、測定値の平均や速度を求めたりすると、答えの単位はどうなるでしょうか。計算する数だけでなく、単位にも同じ演算を行います。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '0.5 mm × 2 = 1.0 mm\n平均 = (1.2 mm + 0.8 mm) ÷ 2 = 1.0 mm\n速度 = 5 mm ÷ 2 s = 2.5 mm/s\n面積 = 12 mm × 5 mm = 60 mm²\n同じ単位の比 = 6 mm ÷ 3 mm = 2' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '個数倍では 2 は単位のない個数なので、厚さの mm が残ります。平均は、同じ種類の測定値を共通の単位にそろえて合計し、1件以上の測定件数で割ります。分母は単位のない個数なので、平均の単位は元の測定値と同じ mm です。' }] },
          { kind: 'table', caption: '積・商の計算と答えの単位', columns: ['求めるもの', '計算', '答えの単位', '単位の意味'], rows: [
            ['個数倍', '0.5 mm × 2', 'mm', '単位のない個数を掛ける'],
            ['平均', '(1.2 mm + 0.8 mm) ÷ 2', 'mm', '測定値を件数で割る'],
            ['速度', '5 mm ÷ 2 s', 'mm/s', '長さを時間で割る'],
            ['面積', '12 mm × 5 mm', 'mm²', '長さどうしを掛ける'],
            ['同種の量の比', '6 mm ÷ 3 mm', '単位なし', '同じ単位が分子・分母で消える'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '速度では、分母の時間が非0なので、答えに mm/s が残ります。同じ種類の量を同じ単位で割ると、単位が約分されて単位のない数になります。比の分母も0にはできません。' }] },
          { kind: 'details', summary: '統計計算では単位の意味を後の学習につなげる', blocks: [
            { kind: 'paragraph', parts: [
              { kind: 'text', text: '平均の分母が何を数えているかは ' },
              { kind: 'lessonRef', label: '平均の計算', targetRef: 'descriptive-statistics#mean' },
              { kind: 'text', text: ' で使います。平均との差を二乗すると単位も二乗されることは ' },
              { kind: 'lessonRef', label: '分散', targetRef: 'descriptive-statistics#variance' },
              { kind: 'text', text: ' につながります。分散の単位と標準偏差の単位の関係は ' },
              { kind: 'lessonRef', label: '標準偏差', targetRef: 'descriptive-statistics#standard-deviation' },
              { kind: 'text', text: ' で確認できます。割合を計算するときの単位のそろえ方は ' },
              { kind: 'lessonRef', label: '比・割合', targetRef: 'math-ratios-percentages#ratio' },
              { kind: 'text', text: ' に続きます。' },
            ] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'units-multiplicative' },
        ],
      },
    ],
    figures: [],
    references: [
      { title: 'OpenStax, Prealgebra 2e, §2.1 “Use the Language of Algebra”', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', details: '演算の優先順位、累乗、乗除・加減を左から処理する規則と確認。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §3.2 “Add Integers”', url: 'https://openstax.org/books/prealgebra-2e/pages/3-2-add-integers', details: '正負の整数の加算と符号の説明を照合。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §3.3 “Subtract Integers”', url: 'https://openstax.org/books/prealgebra-2e/pages/3-3-subtract-integers', details: '負の整数を引く場合を含む減算と応用例を照合。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §3.4 “Multiply and Divide Integers”', url: 'https://openstax.org/books/prealgebra-2e/pages/3-4-multiply-and-divide-integers', details: '正負の整数の積・商と符号の説明を照合。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §5.2 “Decimal Operations”', url: 'https://openstax.org/books/prealgebra-2e/pages/5-2-decimal-operations', details: '小数の加減乗除の計算手順を照合。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §5.5 “Averages and Probability”', url: 'https://openstax.org/books/prealgebra-2e/pages/5-5-averages-and-probability', details: '平均を値の合計をデータの個数で割って求める説明を照合。確認日：2026-12-04。' },
      { title: 'OpenStax, Prealgebra 2e, §7.5 “Systems of Measurement”', url: 'https://openstax.org/books/prealgebra-2e/pages/7-5-systems-of-measurement', details: 'メートル法の単位換算と単位をそろえて測定量を加減する説明を照合。確認日：2026-12-04。' },
    ],
    credit: '本文の例と演習は独自に作成しています。OpenStax の例題・演習文は転載していません。',
  },
  {
    availability: 'included',
    lessonId: 'math-ratios-percentages',
    title: '分数・比・割合',
    domain: 'math-foundations',
    learningObjectives: [
      '比較する量を基準となる量で割って割合を求め、部分／全体の特例を区別する。',
      '分数・比・小数・百分率を変換し、分母の意味と比の順序を説明する。',
      '部分・全体の逆算、比較目的と条件、単位換算、丸め、0除算を判断する。',
    ],
    declaredSectionIds: ['ratio', 'reverse', 'comparing', 'rate-units', 'rounding-zero'],
    commonPrerequisites: ['math-arithmetic'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 4,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ日に、ライン A、B、C の完成品を検査しました。基準を満たさなかった製品を不適合品といい、1個、2個と数えます。' }] },
      { kind: 'table', caption: 'ラインごとの検査結果', columns: ['ライン', '検査数（個）', '不適合品数（個）'], rows: [
            ['A', '200', '6'],
            ['B', '50', '3'],
            ['C', '750', '15'],
            ['合計', '1,000', '24'],
          ] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '不適合品の個数だけを見ると、いちばん多いのはライン C の 15 個です。しかし C は、検査した個数もいちばん多いラインでした。C は、不適合品がいちばん出やすいラインだと言ってよいでしょうか。5つの節を続けて読み、分母に何を置くか、割合から逆算する方法、割合にそろえて比べてよい条件、単位つきの率、丸めと分母 0 の扱いを順に確かめます。図の操作は保存されません。' }] },
    ],
    sections: [
      {
        sectionId: 'ratio',
        title: '比・割合・百分率は何を比べているか読む',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ライン B では、50 個を検査して不適合品が 3 個でした。この「3 個」を何と比べると、不適合品の出やすさが分かるでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '一般に割合は、比較する量を基準となる量で割って求めます。百分率は、その割合を 100 倍して表したものです。分母は「何を基準に比べたか」を示します。部分と全体を比べる場合は、部分が比較する量、全体が基準となる量です。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '割合 ＝ 比較する量 ÷ 基準となる量\n百分率（%）＝ 割合 × 100' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ライン B では、全体は検査数の 50 個、部分は不適合品数の 3 個です。割合は 3 ÷ 50 ＝ 0.06、百分率にすると 6 % です。百分率を割合に戻すときは 100 で割ります。分数にするときは約分します。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '6 % ＝ 6 ÷ 100 ＝ 0.06 ＝ 6/100 ＝ 3/50' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ 50 個と 3 個でも、何と比べるかで別の数が作れます。次の表は、ライン B の値を、分母（比べる相手）に注目して並べたものです。' }] },
          { kind: 'table', caption: 'ライン B の値の表し方', columns: ['表し方', '値', '分母（比べる相手）にした量'], rows: [
            ['分数', '3/50', '検査数（50 個）'],
            ['小数', '0.06', '検査数（50 個）'],
            ['百分率', '6 %', '検査数（50 個）'],
            ['比（不適合品数 : 検査数）', '3 : 50', '検査数（50 個）'],
            ['比（不適合品数 : 適合品数）', '3 : 47', '適合品数（47 個）'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '上の 4 行は、不適合品数を検査数と比べた、同じ割合の別の書き方です。最後の行は、適合品数と比べた別の比なので、値も別になります。数を見たら、まず「何と比べているか」を確かめるのが、割合と比を読むときの判断の軸です。比は、両方の数を同じ数で割って、最も簡単な整数の比にして書きます（例：6 : 100 ＝ 3 : 50）。' }] },
          { kind: 'table', caption: '同じ 0.05 でも、数える対象と単位は異なる', columns: ['何を数えたか', '比べ方', '値と意味'], rows: [
            ['不適合品 5 個', '5 個 ÷ 対象製品 100 個', '0.05 ＝ 5 %（製品のうち不適合品が占める割合）'],
            ['不適合 5 件', '5 件 ÷ 対象製品 100 個', '0.05 件/個（製品 1 個あたりの不適合数）'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'どちらも数値部分は 0.05 ですが、前者は製品を数えた割合、後者は傷の件数を製品数で割った単位率です。単位と数えた対象が違うため、同じ意味の率として置き換えられません。何を 1 つとして数えたかは、前単元の観測単位で確かめます。' }] },
          { kind: 'lessonRef', label: '観測単位を確認する', targetRef: 'data-types#observation-unit' },
          { kind: 'lessonRef', label: '不適合品数と不適合数を確認する', targetRef: 'data-types#counting' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '次の図で、検査数と不適合品数を動かして、割合と比がどう変わるかを確かめます。図の最初の値はライン B のものですが、検査数は 0〜100 個の範囲で動かせます。' }] },
          { kind: 'figureRef', figureId: 'FIG-RATIO-METER' },
          { kind: 'details', summary: 'もっと正確に：部分／全体の範囲と、分母が 0 の比', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '比べる量が基準となる量の一部で、その全体に含まれるなら、割合は 0 以上 1 以下（百分率では 0〜100 %）です。基準量そのものを比べると 100 % です。一方、基準量が全体ではなく比較のものさしなら、前月の売上を 100 % として今月が 120 % のように、100 % を超えることがあります。一般の割合と、部分／全体の割合を区別し、分母の意味を確認します。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '比 a : b は、二つの量をこの順序で並べた組です。b が 0 でないときは a ÷ b の商にも対応します。たとえば 0 : 20 は 0 : 1 に約分できますが、50 : 0 は 1 : 0 に約分できても、50 ÷ 0 の商は定義できません。0 : 0 も 0 ÷ 0 の値としては定義できず、1 と扱いません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'ratio' },
        ],
      },
      {
        sectionId: 'reverse',
        title: '割合から個数や全体を逆に求める',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ライン B の不適合品率が 6 % で、検査数が 50 個だと分かっているとします。不適合品は何個でしょうか。逆に、不適合品が 3 個で、それが検査数の 6 % にあたるとき、検査数は何個でしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '第 1 節の式 割合 ＝ 部分 ÷ 全体 は、分からない量について解き直せます。式の形を暗記するのではなく、分からない量が部分か全体かを先に決めます。百分率で与えられたときは、100 で割って割合に直してから使います。' }] },
          { kind: 'table', caption: '求めたい量と式（ライン B）', columns: ['求めたい量', '式', 'ライン B の場合'], rows: [
            ['割合', '部分 ÷ 全体', '3 個 ÷ 50 個 ＝ 0.06'],
            ['部分（不適合品数）', '全体 × 割合', '50 個 × 0.06 ＝ 3 個'],
            ['全体（検査数）', '部分 ÷ 割合', '3 個 ÷ 0.06 ＝ 50 個'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '割合 ＝ 部分 ÷ 全体 の両辺に全体を掛けると、部分 ＝ 全体 × 割合 になります。この式を割合で割ると、全体 ＝ 部分 ÷ 割合 です。逆算したら、答えを元の式に戻して確かめます（例：3 ÷ 50 ＝ 0.06 ＝ 6 %）。' }] },
          { kind: 'details', summary: 'もっと正確に：割合が 0 のとき、整数にならないとき', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '割合が 0 % のときは、部分が 0 個になるので、部分 ÷ 割合 は 0 ÷ 0 の形になり、全体を決められません。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '実際に数えた個数は整数です。割合から逆算した値が整数にならないとき（例：検査数 130 個の 2 % は 2.6 個）は、実際の個数ではなく、その割合が続いたときの目安として読みます。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '2 % が正確な観測割合だと言うなら、130 個の 2.6 個という結果は整数の実績件数と一致せず、条件が合いません。将来の見込みなら 2.6 個は期待値の目安です。報告済みの割合を丸めている場合、丸めた率から直接計算しても正確な実績個数が得られるとは限りません。丸め方と検査数によっては、実績個数の候補を一つに絞れる場合もあります。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'reverse' },
        ],
      },
      {
        sectionId: 'comparing',
        title: '分母が違う結果は、割合にそろえて比べる',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ライン A〜C を比べるとき、不適合品の個数を比べる場合と、不適合品率を比べる場合とで、結論はどう変わるでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '導入の表に、各ラインの不適合品率を加えます。' }] },
          { kind: 'table', caption: 'ラインごとの不適合品率', columns: ['ライン', '検査数（個）', '不適合品数（個）', '不適合品率（%）'], rows: [
            ['A', '200', '6', '3.0'],
            ['B', '50', '3', '6.0'],
            ['C', '750', '15', '2.0'],
          ] },
          { kind: 'figureRef', figureId: 'FIG-RATIO-BARS' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '個数で比べると、C（15 個）、A（6 個）、B（3 個）の順です。今回の検査で観測した割合では、B（6.0 %）、A（3.0 %）、C（2.0 %）の順になり、順番が逆になります。不適合品の個数は検査した個数の影響を受けるので、検査数が違うと、個数の大小は観測割合の大小を表すとは限りません。今回 B の観測割合が高くても、それだけで B の工程では本来不適合品が発生しやすいとは結論できません。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '割合にそろえて比べる前に、分母が表す観測単位、対象期間、検査の基準と方法を確かめます。これらが異なると、同じ率として比べられないことがあります。割合は、どの製品・検査・事象を 1 つとして数えたかにも左右されます。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '百分率どうしの差は「%」ではなく「ポイント」で表します。B と A の差は 6.0 % − 3.0 % ＝ 3 ポイントです。何倍かは割り算で求め、B は A の 6.0 ÷ 3.0 ＝ 2 倍です。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '3 つのラインを合わせた全体の割合は、同じ判定基準・方法で検査し、対象製品群が互いに重ならず、再検査を含めない場合に、部分の合計を全体の合計で割って求めます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '全体の割合 ＝ 部分の合計 ÷ 全体の合計\n＝ (6 ＋ 3 ＋ 15) ÷ (200 ＋ 50 ＋ 750) ＝ 24 ÷ 1000 ＝ 0.024 ＝ 2.4 %' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ラインごとの割合を単純に平均すると、(3.0 ＋ 6.0 ＋ 2.0) ÷ 3 ＝ 約 3.7 % となり、この全体率とは一致しません。分母がすべて同じなら一致します。また分母が違っても、各群の率が同じ場合などは一致することがあります。一般には、全体率を部分の合計 ÷ 分母の合計で求めます。' }] },
          { kind: 'details', summary: 'もっと正確に：群を合わせる単位と再検査', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'この表では、同じ判定基準・方法のもと、ライン A・B・C の対象製品が重ならず、各製品を一度ずつ数える場合を考えています。群別の分子と分母を足すと、製品単位の全体率を求められます。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ製品を再検査し、その結果を別々の群に入れて単純合算すると、その製品が複数回分母に入ります。その場合に求められるのは製品単位の割合ではなく、検査回数を基準にした率になり得ます。製品ごとの不適合品率を求めるなら、1製品を一度だけ対象にする方法へそろえます。何を 1 つの観測単位とするかは、前単元の観測単位に戻って確かめます。' }] },
            { kind: 'lessonRef', label: '観測単位の復習', targetRef: 'data-types#observation-unit' },
          ] },
          { kind: 'details', summary: 'もっと正確に：検査数が少ないときの割合の動きやすさ', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '検査数が少ないと、不適合品が 1 個増えただけで割合が大きく動きます。ライン B で 1 個増えると 4 ÷ 50 ＝ 8 % で、2 ポイント上がります。ライン C で 1 個増えても 16 ÷ 750 ＝ 約 2.13 % で、約 0.13 ポイントしか上がりません。割合の差が偶然によるものかどうかは、別の方法で調べます。この単元では扱いません。' }] },
          ] },
          { kind: 'details', summary: 'もっと正確に：全体の割合は、検査数で重みを付けた平均', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '全体の割合 2.4 % は、各ラインの割合に検査数の重みを付けた平均になっています。各ラインの不適合品数は「検査数 × 割合」で、200 個 × 0.03 ＝ 6 個、50 個 × 0.06 ＝ 3 個、750 個 × 0.02 ＝ 15 個です。この合計 24 個を、検査数の合計 1,000 個で割ったものが 2.4 % です。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'comparing' },
        ],
      },
      {
        sectionId: 'rate-units',
        title: '単位つきの率は、単位をそろえて求める',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ライン A〜C は、検査にかけた時間も違いました。どのラインがいちばん速く検査したかを比べるには、何をそろえればよいでしょうか。' }] },
          { kind: 'table', caption: 'ラインごとの検査数と検査時間', columns: ['ライン', '検査数（個）', '検査時間'], rows: [
            ['A', '200', '2 時間'],
            ['B', '50', '30 分'],
            ['C', '750', '5 時間'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '検査時間の単位が、時間と分で混ざっています。B を 50 個 ÷ 30 分 ＝ 約 1.67 個/分 と計算しても、A の「個/時」とは単位が違うので、そのままでは比べられません。分母の時間を同じ単位にそろえます。1 時間 ＝ 60 分なので、B の 30 分は 30 ÷ 60 ＝ 0.5 時間です。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '検査速度（個/時）＝ 検査数（個）÷ 検査時間（時）\nA：200 個 ÷ 2 時間 ＝ 100 個/時\nB：50 個 ÷ 0.5 時間 ＝ 100 個/時\nC：750 個 ÷ 5 時間 ＝ 150 個/時' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '単位率は、分母の量を 1 単位あたりにそろえて表します。個 ÷ 時間 ＝ 個/時 のように異なる種類の量を割ると単位が残り、同じ単位どうしなら個 ÷ 個のように単位が消えます。何あたりの量を知りたいかで分母と単位を決めます。検査速度は、A と B が同じ 100 個/時で、C がいちばん速いことが分かります。' }] },
          { kind: 'details', summary: 'もっと正確に：面積の換算と、分母を入れ替えた率', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '長さの単位を二乗した面積では、換算の数も二乗になります。1 m ＝ 100 cm なので、1 m² ＝ 100 × 100 ＝ 10,000 cm² です。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '率は、分母にする量を入れ替えると別の量になります。100 個/時 は、1 個あたり 0.01 時間（36 秒）とも書けます。何あたりを知りたいかで、分母を決めます。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'rate-units' },
        ],
      },
      {
        sectionId: 'rounding-zero',
        title: '丸めは最後に行い、分母が 0 の割合は定義しない',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '別の日のロットで、300 個を検査して不適合品が 7 個でした。この割合を 12,000 個の生産に当てはめるとき、割合を途中で丸めてもよいでしょうか。また、検査をしなかった日の不適合品率は、どう扱えばよいでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '7 ÷ 300 ＝ 0.02333…（3 が続く）で、割り切れません。百分率にすると 2.333…% で、小数第 2 位を四捨五入して小数第 1 位まで求めると、約 2.3 % です。四捨五入は、求める桁の 1 つ下の数字が 5 以上なら切り上げ、4 以下なら切り捨てる丸め方です。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'この割合を 12,000 個に当てはめるとき、割合をどこで丸めるかで、結果が変わります。' }] },
          { kind: 'table', caption: '割合を丸める位置による不適合品数の見込み', columns: ['割合の使い方', '使った割合', '不適合品数の見込み（個）'], rows: [
            ['丸めない（7 ÷ 300）', '0.02333…', '280'],
            ['小数第 5 位を四捨五入し、第 4 位まで', '0.0233', '279.6'],
            ['小数第 3 位を四捨五入し、第 2 位まで', '0.02', '240'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '丸めた割合で後の計算を進めると、結果がずれることがあります。そこで、途中の値は丸めずに持ち、丸めるのは、答えとして書く最後の値だけにします。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '次に、検査をしなかった日を考えます。検査数が 0 個なら、不適合品数も 0 個で、不適合品率は 0 ÷ 0 になります。分母が 0 の割り算は、値が決まりません。この日の不適合品率は、0 % ではなく、定義できないと考えます。0 % になるのは、検査をしたうえで不適合品が 0 個だったとき（例：0 ÷ 50 ＝ 0 %）です。第 1 節の図で検査数を 0 にすると、この違いを確かめられます。' }] },
          { kind: 'details', summary: 'もっと正確に：5 のときの丸めと、分子が 0 でないとき', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'ちょうど 5 のとき（例：2.5 を整数にする）も、四捨五入では切り上げて 3 にします。他の丸め方もありますが、この教材では四捨五入に統一します。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '分母が 0 の割り算は、分子が 0 でない場合（例：5 ÷ 0）も定義できません。ただし、不適合品数は検査数を超えないので、検査数が 0 個のロットで不適合品数が 1 個以上になることはありません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'rounding-zero' },
        ],
      },
    ],
    figures: /** @type {import('./lesson-contract.mjs').FigureDefinition[]} */ ([
      {
        kind: 'diagram',
        figureId: 'FIG-RATIO-METER',
        rendererRef: 'code:ratio-meter',
        educationalPurpose: '検査数（分母）と不適合品数（分子）を動かし、割合・百分率・比の変化と、検査数 0 のときの違いを確かめる。',
        legend: [
          { label: '検査した 1 個（全体）', meaning: '検査数だけ並べたマス。最大 100 マスで表す。' },
          { label: 'そのうち不適合品（部分）', meaning: '不適合品の割合に応じて色を付けたマス。' },
        ],
        altText: '検査数と不適合品数のスライダーを動かすと、マスの色分けと、割合・百分率・比の値が変わる図。検査数が 0 個のときは、割合が定義できないと表示する。',
      },
      {
        kind: 'diagram',
        figureId: 'FIG-RATIO-BARS',
        rendererRef: 'code:ratio-bars',
        educationalPurpose: '個数で見た順番と、割合で見た順番が逆になることを、同じ3つのラインで比べる。',
        legend: [
          { label: '不適合品数（個）', meaning: 'ラインごとの不適合品の個数。' },
          { label: '不適合品率（%）', meaning: 'ラインごとの不適合品数を検査数で割った百分率。' },
        ],
        altText: '左は不適合品数の棒グラフで、ライン A が 6 個、ライン B が 3 個、ライン C が 15 個。右は不適合品率の棒グラフで、ライン A が 3.0 %、ライン B が 6.0 %、ライン C が 2.0 %。個数は C が最大、割合は B が最大。',
      },
    ]),
    references: [
      { title: 'OpenStax, Prealgebra, §5.6 “Ratios and Rate”', url: 'https://openstax.org/books/prealgebra/pages/5-6-ratios-and-rate', details: '同じ単位の量どうしの比と、違う単位の量どうしの率の区別を照合。確認日：2026-11-27。' },
      { title: 'OpenStax, Prealgebra, §6.1 “Understand Percent”', url: 'https://openstax.org/books/prealgebra/pages/6-1-understand-percent', details: '百分率と分数・小数の変換（100 で割る、100 を掛ける）を照合。確認日：2026-11-27。' },
      { title: 'OpenStax, Prealgebra 2e, §6.5 “Solve Proportions and their Applications”', url: 'https://openstax.org/books/prealgebra-2e/pages/6-5-solve-proportions-and-their-applications', details: '百分率の問題で、部分や全体を求める考え方を照合。例と設問は独自に作成しました。確認日：2026-11-27。' },
    ],
  },
  {
    availability: 'included',
    lessonId: 'math-powers-roots',
    title: '指数と平方根',
    domain: 'math-foundations',
    learningObjectives: ['二乗・平方根の値と意味、符号、単位を説明する。'],
    declaredSectionIds: ['powers-roots', 'square-roots', 'sign-parens', 'units'],
    commonPrerequisites: ['math-arithmetic'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 4,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '測定値が 9 mm と 11 mm なら、平均は 10 mm です。平均からの差（偏差）は −1 mm と +1 mm で、足すと 0 mm になります。正と負が打ち消し合うと、値のばらつきが見えません。' }] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '偏差の合計が 0 でも、ばらつきがあることをどう表せばよいでしょうか。' }] },
      { kind: 'figureRef', figureId: 'FIG-POWER-ROOTS-NUMBER-LINE' },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '打ち消しを避ける方法の一つは、偏差の符号を除いた大きさ（絶対値、第3節で説明）を見ることです。分散と標準偏差の計算では偏差を二乗するので、ここでは二乗の意味から学びます。' }] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '第1節では指数と二乗、第2節では平方根の記号と実数の平方根、第3節では符号・括弧・絶対値、第4節では単位と基本統計量とのつながりを確認します。' }] },
    ],
    sections: [
      {
        sectionId: 'powers-roots',
        title: '指数と二乗',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '一辺が分かる正方形の面積を、どのように求められるでしょう。' }] },
          { kind: 'figureRef', figureId: 'FIG-POWER-ROOTS-SQUARE-AREA' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '正の整数 n に対する aⁿ は、底 a を n 個掛け合わせたものです。二乗 a² は、底を2個掛けることを表します。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '1.5 mm × 1.5 mm = 2.25 mm²; a² = a × a' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '長さどうしを掛けると単位も mm × mm となり、面積の単位 mm² になります。辺から面積を求めるときは、辺の長さを二乗します。' }] },
          { kind: 'details', summary: 'もっと正確に：指数の意味', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'この節では指数が正の整数の場合を扱います。指数は掛け合わせる底の個数を表します。たとえば a³ = a × a × a です。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'squares-check' },
        ],
      },
      {
        sectionId: 'square-roots',
        title: '平方根と主平方根',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '面積が 4 mm² の正方形では、辺の長さは √(4 mm²) = 2 mm です。辺の長さは負になりません。ここで単位を外した数値の方程式 y² = 4 を考えると、その実数解はいくつあるでしょう。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'y² = 4 の実数解は −2 と 2; √4 = 2' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '√4 は二乗して4になる非負の値で、2です。方程式 y² = 4 は、二乗して4になるすべての実数を求めるため、解は −2 と 2 の2つです。' }] },
          { kind: 'table', caption: '実数の平方根と平方根記号', columns: ['中に入る数 a', 'a の実数の平方根', '√a'], rows: [
            ['a > 0', '2つ（−√a と √a）', '非負の平方根を1つ表す'],
            ['a = 0', '0 だけ', '0'],
            ['a < 0', 'なし', '実数の範囲では定義されない'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '実数 a ≥ 0 に対し、√a は二乗すると a になる非負の値（主平方根）です。正の数の平方根には正負の2つの値がありますが、√a はそのうち非負の値だけを表します。' }] },
          { kind: 'details', summary: 'もっと正確に：平方根と方程式の解', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'a > 0 なら x² = a の解は −√a と √a の2つです。a = 0 なら解は0だけです。a < 0 では、実数を二乗して負の値にならないため、実数解はありません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'square-roots-check' },
        ],
      },
      {
        sectionId: 'sign-parens',
        title: '符号・括弧・絶対値の判断',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '−3 を二乗するとき、どこまでを二乗しますか。括弧の有無で式の値が変わります。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '(−3)² = (−3) × (−3) = 9; −3² = −(3 × 3) = −9' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '−a は a の符号を反転した値です。したがって (−a)² = a² ですが、−a² = −(a²) です。これらの値が等しくなるのは a = 0 のときだけです。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '絶対値 |x| は、数直線上で x が原点からどれだけ離れているかを表す距離です。距離は負になりません。' }] },
          { kind: 'table', caption: '数直線上の距離と二乗・平方根', columns: ['x', '原点からの距離 |x|', 'x²', '√(x²)'], rows: [
            ['−3', '3', '9', '3'],
            ['0', '0', '0', '0'],
            ['5', '5', '25', '5'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '負・0・正のどの場合も、二乗してから主平方根を取ると、原点からの距離になります。すべての実数 x について √(x²) = |x| です。' }] },
          { kind: 'details', summary: 'もっと正確に：負号と括弧', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'a が0でないとき a² は正なので、a² と −a² は異なる値です。等しくなる条件は a² = −a²、つまり 2a² = 0 から a = 0 です。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'sign-parens-check' },
        ],
      },
      {
        sectionId: 'units',
        title: '二乗の単位と次の単元へ',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '偏差を二乗すると単位はどうなり、平方根を取ると何が戻るでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '二乗では値だけでなく単位も掛け合わせます。偏差を二乗した値は 0 以上で、単位は mm² です。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '(−2 mm)² = 4 mm²; √(4 mm²) = 2 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'この例の数値だけを見ると、y² = 4 の実数解は −2 と 2 ですが、√4 は 2 です。二乗した値が正なら、平方根の値だけから元の偏差の符号は分かりません。一方、二乗した値が 0 なら元の偏差も 0 です。平方根を取ると単位は mm に戻ります。' }] },
          { kind: 'paragraph', parts: [
            { kind: 'text', text: '分散は測定値の単位の平方、標準偏差は分散の平方根なので測定値と同じ単位です。計算の説明は ' },
            { kind: 'lessonRef', label: '基本統計量の分散', targetRef: 'descriptive-statistics#variance' },
            { kind: 'text', text: ' と ' },
            { kind: 'lessonRef', label: '標準偏差', targetRef: 'descriptive-statistics#standard-deviation' },
            { kind: 'text', text: ' で確認できます。ここでは分散の計算手順には進まず、二乗と平方根の意味をつなぎます。' },
          ] },
          { kind: 'details', summary: 'もっと正確に：単位と平方根', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'ここで mm は正の長さの単位です。√(4 mm²) は非負の長さ 2 mm を表します。二乗結果が正なら元の偏差の符号を判定できませんが、二乗結果が 0 の場合は元の偏差も 0 です。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'units-review-check' },
        ],
      },
    ],
    figures: /** @type {import('./lesson-contract.mjs').FigureDefinition[]} */ ([
      {
        kind: 'diagram',
        figureId: 'FIG-POWER-ROOTS-NUMBER-LINE',
        rendererRef: 'code:power-roots-number-line',
        educationalPurpose: '平均と測定値の偏差が正負で相殺されることを数直線上で確かめる。',
        legend: [
          { label: '測定値', meaning: '数直線上の 9 mm と 11 mm。平均からの偏差は −1 mm と +1 mm。' },
          { label: '平均', meaning: '9 mm と 11 mm の平均 10 mm。' },
        ],
        altText: '数直線に測定値9 mmと11 mm、平均10 mmを示す。平均との差はそれぞれ−1 mmと+1 mmで、偏差を足すと0 mmになる。',
      },
      {
        kind: 'diagram',
        figureId: 'FIG-POWER-ROOTS-SQUARE-AREA',
        rendererRef: 'code:power-roots-square-area',
        educationalPurpose: '正方形の辺の長さと、辺どうしの積で求める面積を比べる。',
        legend: [
          { label: '正方形の辺', meaning: '各正方形の横と縦の辺の長さ。' },
          { label: '面積', meaning: '一辺を二乗して得られる正方形の面積。' },
        ],
        altText: '辺が1 mmの正方形の面積は1 mm²、辺が1.5 mmの正方形の面積は1.5 mm×1.5 mm=2.25 mm²。長さの辺を掛けると平方ミリメートルになる。',
      },
    ]),
    references: [
      { title: 'OpenStax, Prealgebra 2e, §10.2 “Use Multiplication Properties of Exponents”', url: 'https://openstax.org/books/prealgebra-2e/pages/10-2-use-multiplication-properties-of-exponents', details: '正の整数の指数と同じ底を掛け合わせる意味を照合。例と設問は独自に作成しました。確認日：2026-12-07。' },
      { title: 'OpenStax, Prealgebra 2e, §5.7 “Simplify and Use Square Roots”', url: 'https://openstax.org/books/prealgebra-2e/pages/5-7-simplify-and-use-square-roots', details: '実数の平方根と非負の主平方根、負の数の平方根の範囲を照合。例と設問は独自に作成しました。確認日：2026-12-07。' },
    ],
  },
  {
    availability: 'included',
    lessonId: 'math-algebra-sigma',
    title: '文字式と総和記号',
    domain: 'math-foundations',
    learningObjectives: ['添字と総和記号を展開する。', '変数・添字・基準値を読み、式を変形する。', '括弧内の差を二乗する順序を説明する。', '平均を基準とする偏差の和を基本統計量につなげる。'],
    declaredSectionIds: ['sigma', 'expressions', 'square-order', 'descriptive-statistics-bridge'],
    commonPrerequisites: ['math-ratios-percentages', 'math-powers-roots'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 3,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '測定値を何百個も足すとき、すべての項を書き並べずに表す方法はあるでしょうか。総和記号を使うと、どの値をどこからどこまで足すかを短く書けます。' }] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '4つの節を通して、総和記号の範囲、文字式の読み方、二乗と合計の順序、平均を基準にした偏差の和を順に確かめます。' }] },
    ],
    sections: [
      {
      sectionId: 'sigma',
      title: '総和記号：何を何番目から何番目まで足すか',
      blocks: [
        { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ種類の測定をたくさん行うと、合計を表す式も長くなります。総和記号を使うと、何番目の値を、何番目から何番目まで足すかをまとめて書けます。' }] },
        { kind: 'paragraph', parts: [{ kind: 'text', text: 'Σ の下にある i=1 は足し始める添字、上の 3 は最後の添字です。範囲の両端を含め、右側の x_i を i=1、2、3 と置き換えて足します。x_i は i 番目の測定値を表します。' }] },
        { kind: 'formula', parts: [{ kind: 'mathText', text: 'Σ_{i=1}^{3} x_i = x_1 + x_2 + x_3' }] },
        { kind: 'figureRef', figureId: 'FIG-MATH-SIGMA-STRUCTURE' },
        { kind: 'paragraph', parts: [{ kind: 'text', text: 'x_1=1 mm、x_2=2 mm、x_3=3 mm なら、Σ_{i=1}^{3}x_i=1 mm+2 mm+3 mm=6 mm です。値を1項ずつ加える変化を下の図で確かめます。' }] },
        { kind: 'figureRef', figureId: 'FIG-MATH-SIGMA-STEPPER' },
        { kind: 'exerciseSlot', exerciseId: 'summation-range' },
      ],
      },
      {
        sectionId: 'expressions',
        title: '文字式：測定値と共通の基準値',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'すべての測定値から同じ基準値を引く式は、どのように読めばよいでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'x_i は i 番目の測定値です。i が異なると別の位置を参照しますが、測定値の値が同じこともあります。一方、c は基準値で、どの測定値にも同じ値を使います。差 d_i=x_i−c は元の測定値と同じ単位です。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'x_i − c = d_i' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'x_i を求めるには、等式の両辺に同じ c を足します。左辺では −c と +c が打ち消し合います。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'x_i − c + c = d_i + c;  x_i = d_i + c' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'たとえば基準値 20 g からの差が −6 g なら、測定値は 14 g です。負の差は、測定値が基準値より小さいことを示します。' }] },
          { kind: 'exerciseSlot', exerciseId: 'expression-reading' },
          { kind: 'exerciseSlot', exerciseId: 'solve-for-measurement' },
        ],
      },
      {
        sectionId: 'square-order',
        title: '二乗と総和の順序',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '二乗してから合計する式と、合計してから二乗する式は同じでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'Σ_{i=1}^{3}(x_i−c)^2 は、各測定値と基準値の差を二乗してから足します。括弧の外の 2 は各差にかかります。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'Σ_{i=1}^{3}(x_i−c)^2 = (x_1−c)^2+(x_2−c)^2+(x_3−c)^2' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '(Σ_{i=1}^{3}(x_i−c))^2 は、まず差をすべて足して、その合計を一度だけ二乗します。外側の括弧が二乗の対象を示します。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '(Σ_{i=1}^{3}(x_i−c))^2 = ((x_1−c)+(x_2−c)+(x_3−c))^2' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '測定値が 1、2、3 mm、基準値 c=2 mm のとき、各差は −1、0、+1 mm です。二乗してから合計すると 2 mm²、差を合計してから二乗すると 0 mm² になります。差は mm、二乗と平方和は mm² です。' }] },
          { kind: 'details', summary: 'もっと正確に（差の平方和が0になる条件）', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '二乗してから合計した値が0になるのは、すべての測定値が基準値 c と一致するときです。たとえば測定値が2、2、2 mmでも、基準値が1 mmなら (2−1)^2+(2−1)^2+(2−1)^2=3 mm² です。基準値を平均値とした場合に限り、差の平方和が0になることと、測定値にばらつきがないことは同じ意味です。' }] },
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '基準値を変えると、二つの式の大小関係も変わる場合があります。下の図では c=0〜4 mm を選び、差・二つの計算結果・単位を比べます。操作値は保存されません。' }] },
          { kind: 'figureRef', figureId: 'FIG-MATH-SIGMA-SQUARE-ORDER' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '二つの式が同じ値になる例もあります。測定値が2、2、3 mm、基準値 c=2 mmなら、各差は0、0、1 mmです。二乗してから合計した値も、差を合計してから二乗した値も1 mm²になります。' }] },
          { kind: 'exerciseSlot', exerciseId: 'square-order' },
          { kind: 'exerciseSlot', exerciseId: 'first-error' },
        ],
      },
      {
        sectionId: 'descriptive-statistics-bridge',
        title: '基本統計量への橋渡し：平均値を基準にした差の合計',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '平均値を基準値にしたとき、偏差の和が0になるのはなぜでしょうか。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'n 個の測定値の平均を c とすると、測定値の合計は n×c です。各測定値から同じ c を1回ずつ引くので、偏差の和は測定値の合計から n×c を引いた値になります。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'Σ_{i=1}^{n}(x_i−c) = Σ_{i=1}^{n}x_i − nc' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '測定値が1、2、3 mmなら平均値 c=2 mmです。測定値の合計は6 mm、3cも6 mmなので、偏差の和は0 mmになります。対称に並んでいるからではなく、平均の定義から成り立ちます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'Σ_{i=1}^{3}(x_i−2) = (1−2)+(2−2)+(3−2) = 0 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '分散では、偏差を二乗して合計した値を使います。平均と偏差の意味は「平均」の節、平方和を用いる分散の計算は「分散」の節で確認できます。' }] },
          { kind: 'exerciseSlot', exerciseId: 'mean-deviation-sum' },
          { kind: 'lessonRef', label: '基本統計量：平均', targetRef: 'descriptive-statistics#mean' },
          { kind: 'lessonRef', label: '基本統計量：分散', targetRef: 'descriptive-statistics#variance' },
        ],
      },
    ],
    figures: [
      {
        kind: 'diagram', figureId: 'FIG-MATH-SIGMA-STRUCTURE', rendererRef: 'code:sigma-structure',
        educationalPurpose: '総和記号の開始位置、終了位置、各項を対応づける。',
        legend: [
          { label: '下限 i=1', meaning: '足し始める添字。' },
          { label: '上限 3', meaning: '最後に足す添字。' },
          { label: 'x_i', meaning: '各添字で足す項。' },
        ],
        altText: '総和記号の下限 i=1 は開始位置、上限 i=3 は終了位置、右側の x_i は各位置で足す項を示す。開始位置から終了位置まで両端を含めて足す。',
      },
      {
        kind: 'diagram', figureId: 'FIG-MATH-SIGMA-STEPPER', rendererRef: 'code:sigma-expansion-stepper',
        educationalPurpose: '固定した上下限のもと、総和記号の項を一つずつ展開する。',
        legend: [{ label: '加算済み', meaning: '開始位置から、現在までに加えた項。' }, { label: '未加算', meaning: 'これから加える項。' }],
        altText: '上限3、下限1の総和を0項から3項まで展開する。測定値x1=1 mm、x2=2 mm、x3=3 mmの式と合計を表示し、前後とリセットの操作ができる。',
      },
      {
        kind: 'diagram', figureId: 'FIG-MATH-SIGMA-SQUARE-ORDER', rendererRef: 'code:sigma-square-order',
        educationalPurpose: '基準値を変え、各差の二乗和と差の合計の二乗の違いを比べる。',
        legend: [
          { label: 'x_i−c', meaning: '測定値と基準値の差（mm）。' },
          { label: '(x_i−c)^2', meaning: '各差を二乗した値（mm²）。' },
        ],
        altText: '測定値1、2、3 mmに対して基準値cを0から4 mmまで選び、各差、差の二乗、二乗してから合計した値と合計してから二乗した値を比較する。初期値は平均値2 mm。',
      },
    ],
    references: [
      { title: 'OpenStax, Intermediate Algebra 2e, §12.1 “Sequences”, “Summation Notation”, Example 12.9', url: 'https://openstax.org/books/intermediate-algebra-2e/pages/12-1-sequences', details: 'Σ の上下限、有限和の展開と計算を照合。例と設問は独自に作成しました。確認日：2026-12-08。' },
      { title: 'OpenStax, Introductory Statistics 2e, Appendix F, Table F2 “Symbols and their Meanings”', url: 'https://openstax.org/books/introductory-statistics-2e/pages/f-mathematical-phrases-symbols-and-formulas', details: 'Σ が総和を表す記号として使われることを照合。例と設問は独自に作成しました。確認日：2026-12-08。' },
      { title: 'OpenStax, Prealgebra 2e, §2.1 “Use the Language of Algebra”', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', details: '変数と定数、代数記号の読み方を照合。例と設問は独自に作成しました。確認日：2026-12-08。' },
      { title: 'OpenStax, Prealgebra 2e, §2.2 “Evaluate, Simplify, and Translate Expressions”', url: 'https://openstax.org/books/prealgebra-2e/pages/2-2-evaluate-simplify-and-translate-expressions', details: '式への値の代入と簡単化を照合。例と設問は独自に作成しました。確認日：2026-12-08。' },
      { title: 'OpenStax, Prealgebra 2e, §2.3 “Solving Equations Using the Subtraction and Addition Properties of Equality”', url: 'https://openstax.org/books/prealgebra-2e/pages/2-3-solving-equations-using-the-subtraction-and-addition-properties-of-equality', details: '等式の両辺に同じ値を加えて、変数を含む項を分離する説明を照合。例と設問は独自に作成しました。確認日：2026-12-08。' },
    ],
  },
  {
    availability: 'included',
    lessonId: 'math-counting',
    title: '数え方の基本',
    domain: 'math-foundations',
    learningObjectives: [
      '積の法則を小さな場合の列挙から導き、各段階で掛けられる条件を説明する。',
      '順序を区別するか、同じものをくり返し選ぶかを判断して順列・組合せを選ぶ。',
      '0!、r=0、r=n、r>nの意味を確認し、場面に合う式で数える。',
    ],
    declaredSectionIds: ['product-rule', 'permutation', 'combination', 'choosing-method'],
    commonPrerequisites: ['math-ratios-percentages'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 1,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ5個の製品から2個を選んでも、測る順番を決めるか、同時に試験するかで数え方が変わります。Aさんは20通り、Bさんは10通りと考えました。どちらが何を数えているのでしょうか。' }] },
      { kind: 'table', caption: '5個の製品から2個を選ぶときの見方', columns: ['場面', '数え方', '結果'], rows: [
        ['1個目・2個目の順番を決める', '5P2', '5 × 4 ＝ 20通り'],
        ['2個をまとめて選び、順番を区別しない', '5C2', '20 ÷ 2! ＝ 10通り'],
      ] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '4つの節を通して、段階ごとの選び方を掛ける積の法則から順列・組合せへ進み、最後に問題文から使う数え方を判断します。図の操作は保存されません。' }] },
    ],
    sections: [
      {
        sectionId: 'product-rule',
        title: '積の法則：段階ごとの選び方を掛ける',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '製品がラインL1・L2のどちらかで作られ、検査員が甲・乙・丙のいずれか1人だとします。「どのラインの製品を、だれが検査するか」は、ラインを選び、続けて検査員を選ぶ2段階です。少数の場合は樹形図で全部を書き出せます。' }] },
          { kind: 'figureRef', figureId: 'FIG-COUNTING-TREE' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'どのラインを選んでも検査員は3人から選べるので、全体は2 × 3 ＝ 6通りです。段階が3つ以上続く場合も、各段階で何通り選べるかを掛けます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '全体の数 ＝ 第1段階の数 × 第2段階の数 × …' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'また、製品5個のそれぞれに合格・不合格の2通りを記録すると、結果の並びは2 × 2 × 2 × 2 × 2 ＝ 2⁵ ＝ 32通りです。同じ判定をくり返し使えるため、各段階の候補数は2のままです。' }] },
          { kind: 'details', summary: 'もっと正確に：積の法則が使える条件', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '積の法則で各段階の数を掛けるには、前の段階で何を選んでも、次の段階の選び方の数が同じである必要があります。選べる内容が変わるのはかまいません。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '例えばラインL1では検査員を3人から選べても、ラインL2では甲だけが検査する決まりなら、枝ごとの数は3と1です。全体は2 × 3ではなく、場合に分けて3 ＋ 1 ＝ 4通りと数えます。枝によって選べる数が異なる場合は、分けて数えて足します。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'product-rule' },
        ],
      },
      {
        sectionId: 'permutation',
        title: '順列と階乗：順序を区別して並べる',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '5個の製品から2個を選び、別々の検査工程で1個ずつ測る順序を考えます。最初の工程は5通り、次の工程は残り4通りです。P-01を先に測ってP-02を次に測る結果と、順序を入れ替えた結果は別です。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '5P2 ＝ 5 × 4 ＝ 20通り\nnPr ＝ n × (n−1) × … × (n−r＋1)\nnPr ＝ n! ÷ (n−r)!' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '1からnまでの整数を掛けた n × (n−1) × … × 1 を階乗といい、n! と書きます。例えば5! ＝ 5 × 4 × 3 × 2 × 1 ＝ 120です。nPrの式では、並べない残りの (n−r)! 通りを取り除いています。' }] },
          { kind: 'details', summary: 'もっと正確に：0! ＝ 1 と、r＝0・r＝nの場合', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'n個全部を並べる数 nPn は n! です。式 nPr ＝ n! ÷ (n−r)! に r＝n を入れても同じ値になるよう、0! ＝ 1 と定めます。掛けるものが1つもない積（空積）を、掛け算で値を変えない1とする考え方にも対応します。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'r＝0なら nP0 ＝ n! ÷ n! ＝ 1です。「何も並べない」という並べ方が1通りあります。nPrはnとrが0以上の整数で、r≦nの範囲で使います。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'permutation-calculation' },
          { kind: 'exerciseSlot', exerciseId: 'permutation-zero' },
        ],
      },
      {
        sectionId: 'combination',
        title: '組合せ：順序を区別せずに選ぶ',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '5個の製品から2個を選んで順に測ると、5P2 ＝ 20通りです。測るだけで順序を区別しないなら、P-01とP-02の組は、P-01→P-02とP-02→P-01の2回数えられています。どの組も2!通りずつ数えられているため、組の数は20 ÷ 2 ＝ 10通りです。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'nCr ＝ nPr ÷ r! ＝ n! ÷ (r! × (n−r)!)\n5C2 ＝ 5P2 ÷ 2! ＝ 20 ÷ 2 ＝ 10通り' }] },
          { kind: 'figureRef', figureId: 'FIG-COUNTING-ENUMERATION' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'r＝0なら何も選ばない組が1つ、r＝nなら全部を選ぶ組が1つなので、nC0 ＝ nCn ＝ 1です。また5C2 ＝ 5C3 ＝ 10です。選ぶ2個を決めることと、選ばない3個を決めることは同じだからです。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '5個の製品をそれぞれ合格・不合格に判定した32通りを、不合格の位置の選び方で分けると、不合格が0〜5個の順に1・5・10・10・5・1通りです。合計は32通りになります。二項分布では、ちょうどr回不合格になる位置の選び方 nCr が係数として使われます。' }] },
          { kind: 'table', caption: '5個の判定結果を不合格の個数で分けた数', columns: ['不合格の個数 r', '0', '1', '2', '3', '4', '5', '合計'], rows: [
            ['並びの数 5Cr', '1', '5', '10', '10', '5', '1', '32'],
          ] },
          { kind: 'details', summary: 'もっと正確に：組合せの数が整数になる理由', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'nPr通りの順列は、どれもただ1つの組に属します。どの組にもr!通りの順列があるので、順列を組ごとに同じ大きさのまとまりへ分けられます。したがってnPrはr!で割り切れ、商が組合せの数です。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'combination-calculation' },
        ],
      },
      {
        sectionId: 'choosing-method',
        title: '数え方を選ぶ：順序と重複を先に判断する',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '式を選ぶ前に、何を1通りと数えるかを決め、順序を区別するか、同じものをくり返し選べるかを確認します。役や位置、曜日が違う場合は順序を区別します。取り出したら戻さない場合、同じものを再び選べません。' }] },
          { kind: 'table', caption: '5個から2個を選ぶ数え方', columns: ['順序', 'くり返し', '数え方', '例の数'], rows: [
            ['区別する', '選べる', '積の法則', '5² ＝ 25通り'],
            ['区別する', '選べない', '順列', '5P2 ＝ 20通り'],
            ['区別しない', '選べない', '組合せ', '5C2 ＝ 10通り'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '異なるn個からr個を選ぶ順列・組合せでは、r>nのとき選べるものが足りず、選び方は0通りです。例えば4個から異なる6個は選べません。公式に入れると負の階乗が現れるため、式を使う前にr≦nかを確かめます。' }] },
          { kind: 'details', summary: 'もっと正確に：重複組合せ', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '順序を区別せず、同じものをくり返し選ぶ数え方は重複組合せと呼ばれます。この教材では扱いません。n個からr個を選ぶ順列をr!で割るだけでは求められません。例えば{A,A}は並べ替えても1通りしかないため、重複のない組合せとは同じように割れません。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '同じものを含む並びは、同じ結果をまとめる数え方を使います。製品の合格・不合格の並びでは、不合格の位置を選ぶ組合せで数えられます。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'choosing-method-repetition' },
          { kind: 'exerciseSlot', exerciseId: 'choosing-method-too-many' },
        ],
      },
    ],
    figures: [
      {
        kind: 'diagram',
        figureId: 'FIG-COUNTING-TREE', rendererRef: 'code:math-counting-tree',
        educationalPurpose: 'ラインと検査員を選ぶ小さな場合を列挙し、積の法則と一致させる。',
        legend: [{ label: '太い線', meaning: '選んだ経路。' }, { label: '番号', meaning: '経路の全体順。' }],
        altText: 'ライン2種類の各枝から検査員3人へ枝が伸び、終点6つを持つ樹形図。6通りから経路を選んで確認できる。',
      },
      {
        kind: 'diagram',
        figureId: 'FIG-COUNTING-ENUMERATION', rendererRef: 'code:math-counting-enumeration',
        educationalPurpose: '順列、組ごとにまとめた順列、組合せ、くり返しありの並びを同じ小さな集合で比較する。',
        legend: [{ label: '枠', meaning: '同じ組にまとめた順列。' }],
        altText: 'n=3,4,5とr=0からn、4種類の数え方を切り替え、各順列・組・くり返しありの並びを列挙する。',
      },
    ],
    references: [
      { title: 'OpenStax, Contemporary Mathematics (Web版), §7.1 “The Multiplication Rule for Counting”', url: 'https://openstax.org/books/contemporary-mathematics/pages/7-1-the-multiplication-rule-for-counting', details: '複数段階の選び方の数を掛ける積の法則と、各位置で同じ記号をくり返せる並びを照合。例と設問は独自に作成しました。確認日：2026-12-11。' },
      { title: 'OpenStax, Contemporary Mathematics (Web版), §7.2 “Permutations”', url: 'https://openstax.org/books/contemporary-mathematics/pages/7-2-permutations', details: '順列の定義、積の法則からの導出、階乗、0!、r≦nでの nPr ＝ n! ÷ (n−r)! を照合。例と設問は独自に作成しました。確認日：2026-12-11。' },
      { title: 'OpenStax, Contemporary Mathematics (Web版), §7.3 “Combinations”', url: 'https://openstax.org/books/contemporary-mathematics/pages/7-3-combinations', details: '順序を区別しない組合せの定義、順列をr!で割る導出、nCrの式、場面から順列と組合せを見分ける判断を照合。例と設問は独自に作成しました。確認日：2026-12-11。' },
    ],
    credit: '本文の例、設問、図のデータは独自に作成しています。OpenStaxの例題・演習文や画像は使用していません。',
  },
  {
    availability: 'included',
    lessonId: 'data-types',
    title: 'データの種類',
    domain: 'data-description',
    learningObjectives: ['記録する1観測の単位を決め、測定・計数・カテゴリの違いと、集計対象に合う数え方を説明する。'],
    declaredSectionIds: ['observation-unit', 'counting', 'types'],
    commonPrerequisites: [],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: ['SRC-0001'],
    sourceRefs: sourceRefsFor(['SRC-0001']),
    revision: 10,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '検査で基準を超える傷が3件見つかりました。しかし不適合品は2個です。なぜでしょうか？' }] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '製品10個を検査し、製品ごとに見つかった傷と、検査前に決めた基準を超えた傷を記録しました。' }] },
      { kind: 'table', caption: '製品1個を1行にした検査記録', columns: ['製品番号', '見つかった傷（件）', '基準を超えた傷（件）'], rows: [
        ['A', '3', '2'], ['B', '1', '1'], ['C', '1', '0'], ['D〜J', '0', '0'],
      ] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: 'D〜Jは7製品分の記録を1行にまとめて表示しています。3つの節を続けて読み、何を観測対象とするか、何を数えると答えになるか、記録した値をどう分類するかを順に確かめます。' }] },
    ],
    sections: [
      {
        sectionId: 'observation-unit',
        title: '観測単位',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'データを記録するときには、まず何を一つの観測対象とするかを決めます。この一つ分の対象を観測単位といいます。製品を観測単位とする場合、この例では製品1個につき1行の記録を作ります。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '観測単位を決めてから、どの項目をどう記録するかを決めます。同じ検査結果でも、傷1件を観測単位にすると、傷1件につき1行の記録になります。次の明細には、基準を超えた傷を載せています。' }] },
          { kind: 'table', caption: '基準を超えた傷の明細（1行＝傷1件）', columns: ['傷番号', '製品番号'], rows: [
            ['傷1', 'A'], ['傷2', 'A'], ['傷3', 'B'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '製品Aは2行に現れ、製品C〜Jは1行もありません。Cには傷が1件ありますが、基準内なのでこの明細には載りません。D〜Jには傷がありません。明細に行がない理由は1つではないので、検査した製品数（10個）は明細からは分かりません。検査した製品数は、製品1個を1行にした検査記録で確かめます。' }] },
          { kind: 'details', summary: 'もっと正確に（観測単位を決める順序）', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '記録を作る前に、何について記録するか（製品か、傷か）を決めます。製品の長さ・傷の件数・適合状態を記録するなら、観測単位は製品1個です。傷の種類や位置を記録するなら、観測単位は傷1件です。抽出した明細を読むときは、どんな条件で行を選んだ表かも確認します。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'identify-observation-unit' },
        ],
      },
      {
        sectionId: 'counting',
        title: '不適合数と不適合品数',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '「不適合はいくつ？」と聞かれたら、傷を数えるのか、製品を数えるのか。この単元では、基準を超えた傷1件を不適合1件、基準を超えた傷が1件以上ある製品を不適合品とします。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: [
            '見つかった傷 = 3 + 1 + 1 = 5 件',
            '不適合数 = 2 + 1 = 3 件（基準を超えた傷を数える）',
            '不適合品数 = A, B の 2 個（基準を超えた傷がある製品を数える）',
          ].join('\n') }] },
          { kind: 'table', caption: '同じ検査結果から得られる数',
            columns: ['数', '数える対象', '製品記録での数え方', '傷明細での数え方', '結果'],
            rows: [
              ['不適合数', '傷', '基準を超えた傷の列を合計', '明細の行を数える', '3 件'],
              ['不適合品数', '製品', '基準を超えた傷が1以上の行を数える', '製品番号を重複なく数える', '2 個'],
              ['検査した製品数', '製品', '元の記録の行を数える', '分からない', '10 個'],
            ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '不適合は「件」、不適合品は「個」と単位を書き分けると、どちらを数えたかが答えに残ります。冒頭の問いの答えは、不適合3件・不適合品2個です。' }] },
          { kind: 'details', summary: 'もっと正確に（2つの数え方を使う場面）', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '製品ごとに適合・不適合を判定して数える見方と、製品にある不適合の件数を数える見方は、抜取検査でも別のモデルとして扱われます。どちらを数えるかは、記録を集計する前に決めます。' }] },
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '演習の事例1と事例2では、同じ6製品の検査結果を製品記録と傷明細の両方で確かめます。事例3では、別の検査の傷明細を使い、製品と傷の数え方を確かめます。「別の問題」で事例を切り替えられます。' }] },
          { kind: 'exerciseSlot', exerciseId: 'defect-aggregation' },
        ],
      },
      {
        sectionId: 'types',
        title: '計量値・計数値・カテゴリ',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '記録した値は何を表しているでしょうか。種類や判定を表すか、数量を表すかを先に確かめます。数量なら、その値を測って得たのか、数えて得たのかを考えます。' }] },
          { kind: 'figureRef', figureId: 'FIG-DT-TYPES' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '長さを整数mmに丸めて記録すると、表には整数しか並びません。それでも長さは計数値になりません。丸めで変わるのは記録の細かさで、長さそのものは連続的な量です。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '適合状態を「0＝適合、1＝不適合」と記録すると、0と1は判定を表すコードです。0/1の合計は常に、集計した行にある1の個数です。その合計から検査全体の不適合品数を求めるには、各不適合品が過不足なく1回ずつ1として現れることを確かめます。検査した全製品を1製品1行で記録し、全行でコードの意味をそろえると、この条件を満たせます。傷明細の行数は不適合品数と一致するとは限りません。明細では製品番号を重複なく数えます。' }] },
          { kind: 'heading', level: 3, text: '記録と集計の違い' },
          { kind: 'table', caption: '製品ごとの適合状態', columns: ['製品番号', '適合状態コード', '判定'], rows: [
            ['P-01', '1', '不適合'], ['P-02', '0', '適合'], ['P-03', '1', '不適合'], ['P-04', '0', '適合'],
          ] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '不適合品数 = 1 + 0 + 1 + 0 = 2 個' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '製品ごとの0と1は適合状態を区別するカテゴリのコードです。この表では全製品を1製品1行で記録しているので、不適合品のP-01とP-03がそれぞれ1回ずつ1として現れます。集計した1の個数は検査全体の不適合品2個を表します。この2個は離散的な計数値です。' }] },
          { kind: 'details', summary: 'もっと正確に（数字で書かれた値の扱い）', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '数字で記録されていても、量を表すとは限りません。適合状態コードや製品番号は、種類や個体を区別するための記号です。不適合品が記録から漏れると過少計上の原因に、同じ不適合品を複数行で1と記録すると過大計上の原因になります。漏れと重複が同時にあると数が打ち消し合い、合計だけでは誤りに気づけないことがあります。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'classify-record' },
        ],
      },
    ],
    figures: [{
      kind: 'diagram',
      figureId: 'FIG-DT-TYPES',
      rendererRef: 'code:data-type-flow',
      educationalPurpose: '記録した値が表す内容と、数量の得かたを順に確認して分類する。',
      legend: [
        { label: 'カテゴリ', meaning: '種類・判定を記録した値。' },
        { label: '計量値', meaning: '連続量を測って得た値。' },
        { label: '計数値', meaning: '個数を数えて得た離散的な値。' },
      ],
      altText: '記録した値が種類・判定ならカテゴリ。数量なら得かたを確認し、測った値は計量値、数えた値は計数値に分ける。',
    }],
    references: [
      {
        title: 'OpenStax, Introductory Statistics 2e, §1.2 “Data, Sampling, and Variation in Data and Sampling”',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling',
        details: '計量値・計数値・カテゴリの区別を照合。確認日：2026-11-20。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §1.3 “Frequency, Frequency Tables, and Levels of Measurement”',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement',
        details: '計量値・計数値・カテゴリの区別を照合。確認日：2026-11-20。',
      },
      {
        title: 'ISO 2859-4:2020, 3rd edition (2020-06), Abstract',
        url: 'https://www.iso.org/standard/64506.html',
        details: '“The conforming-nonconforming model” と “The nonconformities model” で、不適合品と不適合件数の集計対象を照合。確認日：2026-11-20。例と設問は独自に作成。',
      },
    ],
  },
  {
    availability: 'included',
    lessonId: 'population-sample',
    title: '母集団と標本',
    domain: 'data-description',
    learningObjectives: ['母集団・標本・抽出単位・推定対象を例で区別する。'],
    declaredSectionIds: ['population', 'sample-unit', 'parameter-statistic', 'estimation-target'],
    commonPrerequisites: ['data-types#observation-unit'],
    conditionalPrerequisites: [],
    optionalReviews: [{
      fromRef: 'population-sample#parameter-statistic',
      targetRef: 'descriptive-statistics#variance',
      context: '母数と標本統計量の分散を区別する例を読み直す場合。',
    }],
    sourceItemIds: ['SRC-0003'],
    sourceRefs: sourceRefsFor(['SRC-0003']),
    revision: 3,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: 'ある工場の切削工程では、シャフトを20本まとめてロット L-07 としています。担当者は4本を取り出して直径を測り、平均は 10.02 mm でした。この数字から、どこまでの製品について何が言えるでしょうか。' }] },
      { kind: 'table', caption: 'ロット L-07 から取り出した4本', columns: ['シャフト番号', '直径 (mm)'], rows: [
        ['S-01', '10.03'], ['S-08', '10.04'], ['S-16', '10.00'], ['S-18', '10.01'],
      ] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '知りたいのがロット L-07 の平均直径か、同じ条件で工程が作るシャフトの平均直径かで、母集団が変わります。4つの節を通して、知りたいことから母集団を決め、標本と抽出単位を区別し、母数と標本統計量、推定対象の関係を確かめます。' }] },
    ],
    sections: [
      {
        sectionId: 'population',
        title: '母集団：知りたいことから対象全体を決める',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '4本の測定結果を使って判断したいのは、どこからどこまでの製品でしょうか。データを取る前に、まず何について知りたいかを言葉にします。その答えとなる対象全体を母集団といいます。この製品の例では、母集団は測定値ではなく、知りたい対象である製品の集まりです。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '観測単位はシャフト1本です。母集団は、その観測単位をどこまで集めたものを相手にするかを決めます。' }] },
          { kind: 'figureRef', figureId: 'FIG-PS-POPULATION' },
          { kind: 'table', caption: '知りたいことと母集団の対応', columns: ['知りたいこと', '母集団', '全部を測れるか'], rows: [
            ['ロット L-07 の平均直径', 'ロット L-07 の20本', '測れる（有限）'],
            ['同じ条件で作るシャフトの平均直径', '同じ条件で工程が生み出す製品全体（作った分・これから作る分）', '全部は測れない'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '工程が作る製品全体を母集団にする場合、すでに作ったロットもこれから作る製品も含みます。ロット L-07 はその一部ですが、条件が同じでもロットが母集団全体を代表するとは限りません。取り出し方や一般化の条件は、後の「標本抽出と誤差」で扱います。' }] },
          { kind: 'details', summary: 'もっと正確に：工程の母集団は同じ条件が続くことを前提にする', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '材料・設備・作業方法などの条件が変われば、同じ母集団とは考えられないことがあります。条件が保たれているかを確かめる方法は、後の単元で扱います。条件が同じでも、手元のロットや標本が母集団を代表するかは別に確かめます。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'identify-population' },
        ],
      },
      {
        sectionId: 'sample-unit',
        title: '標本と抽出単位：実際に調べる部分と取り出す単位',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '母集団のうち、実際に取り出して調べた部分を標本といいます。標本に含まれる観測単位の数を標本の大きさといい、n で表します。ロット L-07 が母集団で、測った4本が標本なら n = 4 です。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '母集団の全部を調べることを全数調査、一部を取り出して調べることを標本調査といいます。標本を取り出すときに1回ごとに選ぶ単位は抽出単位です。抽出単位は観測単位と同じとは限りません。' }] },
          { kind: 'table', caption: '同じ部品を測る場合でも、取り出し方で抽出単位が変わる', columns: ['取り出し方', '観測単位', '抽出単位'], rows: [
            ['ロットから部品を1個ずつ選ぶ', '部品1個', '部品1個'],
            ['箱を選び、その中の部品をすべて測る', '部品1個', '箱1つ'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '箱を選んで中の部品を全部測る場合、記録は部品ごとに作っても、選ぶ操作は箱ごとです。何を単位に選んだかは、抽出方法や誤差を考える出発点になります。' }] },
          { kind: 'details', summary: 'もっと正確に：工程の母集団と全数調査', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ条件で工程が生み出す製品全体を母集団とする場合、これから作る製品はまだ測れません。ある期間に作った製品を全部測っても、それはその期間の製品についての全数調査です。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'この教材では測定誤差（同じ製品を測り直したときの値のずれ）を考えない設定で説明します。測定誤差は「標本抽出と誤差」で扱います。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'identify-sampling-unit' },
        ],
      },
      {
        sectionId: 'parameter-statistic',
        title: '母数と標本統計量：決まった値と標本で変わりうる値',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '母集団全体について決まる値を母数といいます。標本の測定値から計算する値を標本統計量といいます。母集団と対象の変量が決まれば、母平均や母分散など、対象とする母数の値が定まります。標本統計量は標本を選び直すと変わることがあります。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '標本平均と比べるため、図では説明のためにロット L-07 の20本すべての直径を測定誤差なしで把握した設定にします。合計は 200.00 mm、母平均 μ = 200.00 ÷ 20 = 10.00 mm です。実際の検査では全数の値が分からないことが多く、標本平均 x̄ を計算して見積もります。' }] },
          { kind: 'figureRef', figureId: 'FIG-PS-SAMPLE-MEAN' },
          { kind: 'table', caption: '母数と標本統計量', columns: ['比べる点', '母数', '標本統計量'], rows: [
            ['何から決まるか', '母集団全体', '標本の測定値'],
            ['平均の記号', 'μ（母平均）', 'x̄（標本平均）'],
            ['標本を選び直すと', '変わらない', '変わりうる'],
            ['ふだん分かるか', '分からないことが多い', '計算できる'],
          ] },
          { kind: 'details', summary: 'もっと正確に：基本統計量で学んだ3つの分散', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '基本統計量では母分散・標本内の分散・不偏分散を区別しました。母分散は母集団と対象の変量が決まれば定まり、全数を誤差なく測れば計算できる母数です。標本内の分散と不偏分散は標本から計算する標本統計量です。' }] },
            { kind: 'formula', parts: [{ kind: 'mathText', text: '母分散：σ² = Σ(xᵢ − μ)² ÷ N\n標本内の分散：Σ(xᵢ − x̄)² ÷ n\n不偏分散：V = Σ(xᵢ − x̄)² ÷ (n − 1)' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '不偏分散 V が母分散に近いことを、1回ごとの計算値について保証するわけではありません。不偏性は、同じ条件で標本をくり返し取ったときの V の期待値についての性質です。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '有限分散を持つ同じ母集団から、独立に同じ分布で取り出し、n ≥ 2 の場合、V の期待値は母分散 σ² に一致します。有限ロットから、1本ずつ独立に同じ確率で取り出して元に戻す復元抽出は、この条件を満たす例です。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'N で割る母分散を使い、有限ロットから大きさ n の全ての組が等確率となる単純無作為非復元抽出を行うと、V の期待値は N ÷ (N − 1) × σ² です。N = 20 なら20 ÷ 19倍です。各製品の包含確率が等しいだけでは、この関係を保証しません。補正の導出や標本分布は後の単元で扱います。' }] },
            { kind: 'lessonRef', label: '基本統計量「範囲と分散」の母分散・不偏分散を復習する', targetRef: 'descriptive-statistics#variance' },
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '第3節では、標本平均の計算手順と、母数・標本統計量の意味を別々に確かめます。' }] },
          { kind: 'exerciseSlot', exerciseId: 'sample-mean' },
          { kind: 'exerciseSlot', exerciseId: 'parameter-or-statistic' },
        ],
      },
      {
        sectionId: 'estimation-target',
        title: '推定対象：同じデータでも知りたいことで母集団が変わる',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '標本から見積もりたい母数を推定対象といいます。推定対象は、どの母集団のどの値かまで決めて定まります。用語は母集団・標本・母数の順に学びましたが、実際に調べるときは、標本を取る前に母集団と推定対象を決めます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '知りたいこと → 母集団・推定対象（母数）→ 抽出方法・抽出単位・標本の大きさ n → 標本の取得・標本統計量 → 推定・判断' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ4本、同じ標本平均 10.02 mm でも、ロット平均を知りたい場合と工程全体の平均を知りたい場合で母集団が変わります。' }] },
          { kind: 'table', caption: '同じ標本を2つの目的に使う場合', columns: ['比べる点', 'ロットを知りたい', '工程を知りたい'], rows: [
            ['知りたいこと', 'ロット L-07 の平均直径', '同じ条件で作るシャフトの平均直径'],
            ['母集団', 'ロット L-07 の20本', '同じ条件で工程が生み出すシャフト全体'],
            ['推定対象', 'ロット L-07 の平均直径', '工程が同じ条件で作るシャフトの平均直径'],
            ['標本統計量', '同じ標本平均 10.02 mm', '同じ標本平均 10.02 mm'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '工程を知りたい場合、データを取ったロット L-07（観測元）と、推定対象を持つ母集団（工程が作る製品全体）は一致しません。ロットが工程全体を代表すると考えてよいか、どのように取り出すかは後の単元で扱います。' }] },
          { kind: 'details', summary: 'もっと正確に：平均だけでは出荷判断は決まらない', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'ロットの平均直径が規格の中心でも、1本ずつ規格に入るとは限りません。出荷判断では平均直径のほかに、規格外の製品の割合なども確かめます。判断方法は後の単元で扱います。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'choose-estimation-target' },
        ],
      },
    ],
    figures: [
      {
        kind: 'diagram',
        figureId: 'FIG-PS-POPULATION',
        rendererRef: 'code:population-frame',
        educationalPurpose: '知りたいことを切り替え、母集団と観測元・標本の範囲を区別する。',
        legend: [
          { label: '母集団', meaning: '知りたい対象全体。工程を選ぶと過去と将来の製品を含む。' },
          { label: '標本', meaning: 'ロット L-07 から測った4本。' },
        ],
        altText: 'ロット L-07 の20本を母集団とする場合と、同じ条件で工程が作る全製品を母集団とする場合を切り替える図。工程を選ぶとロット L-07 は母集団の一部で、測った4本が標本として示される。',
      },
      {
        kind: 'diagram',
        figureId: 'FIG-PS-SAMPLE-MEAN',
        rendererRef: 'code:sample-mean',
        educationalPurpose: 'ロットの母平均と、選び直すと変わりうる標本平均を比べる。',
        legend: [
          { label: '標本', meaning: 'ロットから選んだ4本。ボタンで5通りを切り替える。' },
          { label: '標本平均', meaning: 'その標本の直径を合計して4で割った値。' },
          { label: '母平均', meaning: 'ロット全体を測って得た平均 10.00 mm。' },
        ],
        altText: 'ロット L-07 の20本から選んだ4本を切り替え、選んだ値と標本平均を表で読む図。母平均は10.00 mmで、5通りの標本平均は9.98、9.99、10.00、10.01、10.02 mm。',
      },
    ],
    references: [
      { title: 'JSA「3級のレベル表」Ver.20150130.2, p.1', url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4609.pdf#page=1', details: '3級の試験範囲には4級の範囲を含むことと、データの取り方に関する記載を照合。確認日：2026-12-10。' },
      { title: 'JSA「4級のレベル表」Ver.20150130.2, p.1', url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4610.pdf#page=1', details: '「データの基礎（母集団、サンプリング、サンプルを含む）」の範囲を照合。確認日：2026-12-10。' },
      { title: 'OpenStax, Introductory Statistics 2e, §1.1 “Definitions of Statistics, Probability, and Key Terms”', url: 'https://openstax.org/books/introductory-statistics-2e/pages/1-1-definitions-of-statistics-probability-and-key-terms', details: '母集団・標本・母数・統計量の用語と関係を照合。具体例、数値、図、設問は独自に作成。確認日：2026-12-10。' },
    ],
  },
  {
    availability: 'included',
    lessonId: 'descriptive-statistics',
    title: '基本統計量',
    domain: 'data-description',
    learningObjectives: ['量的データの平均、偏差、分散、標準偏差を計算し、中心と散らばりを単位と目的に沿って説明する。'],
    declaredSectionIds: ['mean', 'deviation', 'variance', 'standard-deviation'],
    commonPrerequisites: ['data-types#types', 'math-ratios-percentages', 'math-powers-roots'],
    conditionalPrerequisites: [],
    optionalReviews: [
      { fromRef: 'descriptive-statistics#variance', targetRef: 'math-algebra-sigma#sigma', context: '平均節で意味を説明したΣを分散の最初の公式でも使う。必要ならその近くのリンクから総和記号を復習できる。' },
    ],
    sourceItemIds: ['SRC-0005'],
    sourceRefs: sourceRefsFor(['SRC-0005']),
    revision: 8,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ目標長さ 100 mm のシャフトを作るライン A と B から、3本ずつ測りました。平均は同じでも、散らばり方は同じでしょうか。4つの節を続けて読み、中心と散らばりを順に確かめます。' }] },
      { kind: 'table', caption: '測定した長さ（mm）', columns: ['ライン', '1本目', '2本目', '3本目'], rows: [['A', '98', '100', '102'], ['B', '99', '100', '101']] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: 'まず平均で中心を確かめ、偏差で平均からのずれを読みます。次に範囲と分散で散らばりを比べ、最後に標準偏差を元の長さの単位で読みます。図の点は動かせます。操作結果はこのページだけに表示され、保存されません。' }] },
    ],
    sections: [
      {
        sectionId: 'mean',
        title: '平均',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '3本の長さの「中心」は数直線のどこにあるでしょう。平均は、測定値を全部足して本数で割ると求まります。' }] },
          { kind: 'figureRef', figureId: 'FIG-DS-MEAN' },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'A：(98 + 100 + 102) ÷ 3 = 100 mm; B：(99 + 100 + 101) ÷ 3 = 100 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A も B も平均は 100 mm です。平均は元の値と同じ単位になりますが、実際の測定値のどれかと一致するとは限りません。' }] },
          { kind: 'details', summary: 'もっと正確に（記号と使える条件）', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '調べたい対象全体の平均を母平均 μ、実際に測った一部（標本）の平均を標本平均 x̄ と書きます。標本平均は x̄ = (Σxᵢ) ÷ n とも表します。平均が使えるのは同じ種類の量を同じ単位で測った場合です。カテゴリに便宜上つけた番号には使いません。' }] },
            { kind: 'lessonRef', label: '総和記号 Σ の読み方', targetRef: 'math-algebra-sigma#sigma' },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'mean' },
        ],
      },
      {
        sectionId: 'deviation',
        title: '偏差',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A の 98 mm は、平均 100 mm からどちらへ、どれだけ外れているでしょう。値から平均を引いた符号付きの差が偏差です。' }] },
          { kind: 'figureRef', figureId: 'FIG-DS-DEVIATION' },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'A：98 − 100 = −2; 100 − 100 = 0; 102 − 100 = +2 (mm); B：99 − 100 = −1; 100 − 100 = 0; 101 − 100 = +1 (mm)' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A の偏差は −2、0、+2 mm、B は −1、0、+1 mm です。偏差が 0 mm の測定値は、平均と同じ長さです。偏差の単位は元の測定値と同じです。ところが偏差を全部足すと、正と負が打ち消し合って両方とも 0 mm になります。偏差の和だけでは散らばりを比べられません。' }] },
          { kind: 'details', summary: '記号と条件', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '母集団の偏差は xᵢ − μ、標本の偏差は xᵢ − x̄ と書きます。偏差の合計が 0 になるのは、平均が偏差の合計を 0 にする位置として決まるためです。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'deviation' },
        ],
      },
      {
        sectionId: 'variance',
        title: '範囲と分散',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A と B の長さは、それぞれどれだけ散らばっていますか。まず最大値から最小値を引いて範囲を求めます。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '範囲 A：102 mm − 98 mm = 4 mm、B：101 mm − 99 mm = 2 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '範囲は両端の2点だけを使います。3本すべてのずれを使うには、正と負が打ち消し合わないよう偏差を二乗します。その合計を偏差平方和 S といい、単位は mm² です。' }] },
          { kind: 'figureRef', figureId: 'FIG-DS-VARIANCE' },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'A：(-2)² + 0² + (+2)² = 8 mm²; B：(-1)² + 0² + (+1)² = 2 mm²' }] },
          { kind: 'heading', level: 3, text: '全部を測るか、標本から見積もるか' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '調べたい対象全体が母集団です。例えば有限のロットなら、そのロットの全製品が母集団です。母集団全体を測ったときの母分散は、偏差平方和を個数 N で割ります。測った標本そのものを記述する分散は n で割ります。同じ母集団から独立に得た標本で母分散を見積もるときは、n − 1 で割る不偏分散 V を使います。' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: '母分散：σ² = Σ(xᵢ − μ)²/N; 標本内の分散：Σ(xᵢ − x̄)²/n; 不偏分散：V = Σ(xᵢ − x̄)²/(n − 1)' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A と B はどちらも3本の標本です。n − 1 で割った V は A が 8 ÷ 2 = 4 mm²、B が 2 ÷ 2 = 1 mm² です。標本が変わると V も変わりえますが、異なる標本で同じ値になることもあります。' }] },
          { kind: 'details', summary: 'n − 1 で割ると母分散に合うのか確かめる', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'ここでは、ライン A・B の例とは別の小さなロットを使います。1本取るたびに元に戻し、どの製品も同じ確率で独立に取り出します。試行を重ねると、n と n − 1 で割った値の平均が、それぞれの期待値にどう近づくかを観察できます。' }] },
            { kind: 'figureRef', figureId: 'FIG-DS-SIMULATION' },
          ] },
          { kind: 'details', summary: '分散の使い分けと注意', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'n ≥ 2 のとき、分散が有限の同じ母集団から独立に取った標本では、n − 1 で割った V の期待値が母分散に一致します。有限ロットなら、取った製品を毎回戻して等確率で引き直す方法が、この条件を満たします。1回の V や有限回の平均が母分散と一致する保証はありません。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '一方、N 個の有限ロットから同じ製品を戻さずに単純無作為抽出すると、標本内の値は独立ではありません。このとき V の期待値は、N で割って定義した母分散の N ÷ (N − 1) 倍です。分散が 0 の場合を除き、母分散には一致しません。' }] },
            { kind: 'lessonRef', label: '総和記号 Σ の読み方', targetRef: 'math-algebra-sigma#sigma' },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'variance' },
        ],
      },
      {
        sectionId: 'standard-deviation',
        title: '標準偏差',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: '分散は mm² なので、長さとして感覚をつかみにくい値です。分散の平方根を取ると、測定値と同じ単位の標準偏差 s に戻ります。' }] },
          { kind: 'figureRef', figureId: 'FIG-DS-STANDARD-DEVIATION' },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'A：s = √4 = 2 mm; B：s = √1 = 1 mm' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'A は平均 100 mm の周りに約 2 mm、B は約 1 mm の散らばりがあります。標準偏差は測定値と同じ単位なので、規格や公差と比べやすくなります。標準偏差は偏差の絶対値を単純に平均した値ではありません。分布の形などが分からなければ「大半の値が平均から s 以内に入る」とは言えません。' }] },
          { kind: 'table', caption: '同じ平均でも散らばりは異なる', columns: ['指標', 'A', 'B', '意味'], rows: [
            ['平均', '100 mm', '100 mm', 'データの中心'],
            ['範囲', '4 mm', '2 mm', '最大値と最小値の幅'],
            ['偏差平方和 S', '8 mm²', '2 mm²', '偏差の二乗の合計'],
            ['不偏分散 V', '4 mm²', '1 mm²', 'S ÷ (n − 1)'],
            ['標準偏差 s', '2 mm', '1 mm', '√V。測定値と同じ単位'],
          ] },
          { kind: 'details', summary: '読み方の注意', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '母集団全体の標準偏差を σ、標本から計算する標準偏差を s と書きます。不偏分散 V の平方根が、母標準偏差の不偏な推定値になるとは限りません。' }] },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'standard-deviation' },
        ],
      },
    ],
    figures: /** @type {import('./lesson-contract.mjs').FigureDefinition[]} */ ([
      ...['MEAN', 'DEVIATION', 'VARIANCE', 'STANDARD-DEVIATION'].map((name) => ({
        kind: 'cartesian',
        figureId: 'FIG-DS-' + name,
        rendererRef: 'code:interactive-variance-comparison',
        educationalPurpose: '平均と各値の関係を動かしながら確認する。',
        variables: [{ name: '測定値', unit: 'mm' }],
        axes: [
          { axis: 'x', label: '測定値（mm）', scale: 'linear' },
          { axis: 'y', label: 'ラインと観測番号', scale: 'categorical' },
        ],
        legend: [
          { label: '観測値', meaning: 'ラインごとの3つの測定値。点を動かして変更する。' },
          { label: '平均・偏差・散らばり', meaning: '選んだ節に応じて同じデータから計算する。' },
        ],
        altText: 'ライン A と B の測定値を動かし、平均・偏差・散らばりの変化を読み上げ用の表でも確認できる図。',
      })),
      {
        kind: 'diagram',
        figureId: 'FIG-DS-SIMULATION',
        rendererRef: 'code:variance-simulation',
        educationalPurpose: '独立な復元抽出を重ね、n と n − 1 で割った分散の平均がそれぞれの期待値にどう近づくかを観察する。',
        legend: [{ label: '試行平均', meaning: '同じロットから独立に復元抽出した標本の分散の平均。' }],
        altText: 'ライン A・B の例とは別のロットから独立に復元抽出し、n と n − 1 で割る方法の試行平均を数値と棒で比較する。',
      },
    ]),
    references: [
      { title: 'JSA「3級のレベル表」Ver.20150130.2, p.1', url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4609.pdf#page=1', details: '「基本統計量とグラフ」の出題範囲を照合。確認日：2026-11-25。' },
      { title: 'JSA「4級のレベル表」Ver.20150130.2, p.1', url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4610.pdf#page=1', details: '「平均とばらつきの概念」「平均と範囲」の出題範囲を照合。確認日：2026-11-25。' },
      { title: 'OpenStax, Introductory Statistics 2e, §2.7 (2023)', url: 'https://openstax.org/books/introductory-statistics-2e/pages/2-7-measures-of-the-spread-of-the-data', details: '用語と式の照合に使用。例と設問は独自に作成しました。CC BY-NC-SA 4.0。本文確認日・到達確認日：2026-11-11。' },
      { title: 'Wikipedia「自由度」§統計学', url: 'https://ja.wikipedia.org/wiki/%E8%87%AA%E7%94%B1%E5%BA%A6#%E7%B5%B1%E8%A8%88%E5%AD%A6', details: '分散の計算に関わる自由度の補足資料。確認日：2026-11-25。' },
    ],
    credit: '配色：Solarized by Ethan Schoonover (Copyright (c) 2011; MIT License).',
  },
  {
    availability: 'included',
    lessonId: 'sampling',
    title: '標本抽出と誤差',
    domain: 'data-description',
    learningObjectives: [
      '標本変動・抽出の偏り・測定誤差を区別し、標本数の増加で変わるものと変わらないものを説明する。',
      '抽出方式を場面に合わせて選び、抽出枠と手順から標本で述べられる範囲を判断する。',
    ],
    declaredSectionIds: ['error', 'design'],
    commonPrerequisites: ['population-sample', 'descriptive-statistics'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: ['SRC-0004', 'SRC-0006'],
    sourceRefs: sourceRefsFor(['SRC-0004', 'SRC-0006']),
    revision: 1,
    overview: [
      { kind: 'paragraph', parts: [{ kind: 'text', text: '本日生産したピンのロット T-05 は24本です。機械 A と B のピンが交互に並び、6枚のトレイに4本ずつ入っています。無作為に4本を選ぶと、標本平均が 50.10 mm になることも 49.95 mm になることもあります。全数の平均は 50.00 mm ですが、選ぶ標本によって平均が変わりうるからです。' }] },
      { kind: 'table', caption: 'ロット T-05 の構成と値', columns: ['対象', '本数', '平均直径', '補足'], rows: [
        ['機械 A', '12本', '50.10 mm', 'トレイの中で機械 B と交互に入る'],
        ['機械 B', '12本', '49.90 mm', 'トレイの中で機械 A と交互に入る'],
        ['ロット全体', '24本', '50.00 mm', '6トレイ。どのトレイも A・B 各2本'],
      ] },
      { kind: 'paragraph', parts: [{ kind: 'text', text: '標本と母集団を区別したうえで、まず標本平均と母平均の差がどのような誤差から生じるかを見ます。次に、単純無作為・層別・系統・集落・二段抽出の手順を比べ、どの範囲の母集団について説明できるかを確かめます。' }] },
    ],
    sections: [
      {
        sectionId: 'error',
        title: '誤差：標本変動・抽出の偏り・測定誤差を区別する',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ロット T-05 から得た標本平均が母平均と違うとき、その差はどこから来たのでしょうか。標本から計算した値と、知りたい母集団の値との差には、標本の選び方や測定のしかたが関わります。' }] },
          { kind: 'table', caption: '標本平均と母平均の差につながる主な原因', columns: ['原因', '何が変わるか', 'ロット T-05 の例'], rows: [
            ['標本変動', '無作為に選んでも、標本に入る観測単位の組合せで標本統計量が変わりうる', '機械 A のピンが多く入る標本も、B が多く入る標本もある'],
            ['抽出の偏り', '選び方や抽出枠のため、母集団の一部が選ばれやすい、または選ばれない', '取り出しやすい棚にある機械 A のピンだけを選ぶ'],
            ['測定誤差', '同じ対象でも測定値が真の値からずれる', 'ノギスの0点のずれで、すべてのピンが 0.03 mm 大きく測られる'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '標本変動は無作為抽出でも起こります。標本統計量は標本を選び直すと変わりうる値です。抽出の偏りは選ぶ手順や対象の枠に原因があり、測定誤差は測る段階に原因があります。測定誤差には、同じ向きにずれる「かたより」と、測り直すたびに散らばる「ばらつき」があります。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '同じ対象を繰り返し測るとき、各回の誤差が平均 0 で互いに独立なら、測定値を平均したときの偶然誤差のばらつきは小さくなります。一方、誤差に相関がある場合や毎回共通するずれがある場合、その成分は平均しても残ることがあります。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '図1では標本の大きさと測定器のずれを変え、同じロットから標本をくり返して取ります。点1つが1回の標本平均を表します。' }] },
          { kind: 'figureRef', figureId: 'FIG-SAMPLING-ERROR' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '24本すべてを抽出枠に含め、測定器にずれがない条件で単純無作為・非復元抽出をすると、標本平均は母平均 50.00 mm の周りで変わります。標本数 n を大きくすると、この無作為抽出によるばらつきは小さくなる傾向があります。ただし、個々の標本平均が母平均に近づくとは限りません。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '一方、機械 A の12本だけから選ぶ場合、標本数を増やしても抽出枠に含まれない機械 B のピンは入りません。選び方によるずれは残ります。測定器が常に +0.03 mm のずれを持つ場合も、すべての測定値が同じ向きに動き、標本数を増やしても測定のかたよりは解消しません。' }] },
          { kind: 'details', summary: 'もっと正確に：非復元抽出と不偏分散の条件', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: '有限ロットから一度選んだ製品を戻さずに n 本を選ぶと、同じ製品を重ねて選ぶことはありません。標本内の抽出は独立ではありません。これに対し、選ぶたびに製品を戻して同じ確率で引き直す抽出は、各回が独立です。' }] },
            { kind: 'formula', parts: [{ kind: 'mathText', text: '有限母集団の母分散：σ² = Σ(xᵢ − μ)²/N\n単純無作為・非復元抽出の標本平均：Var(x̄) = (N − n)/(N − 1) × σ²/n\n独立抽出の標本平均：Var(x̄) = σ²/n' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '母分散を N で割って定義し、有限の N > 1 個から 2 ≤ n ≤ N 個を単純無作為・非復元で選ぶとき、標本内の偏差平方和を n − 1 で割った標本分散の期待値は、母分散の N ÷ (N − 1) 倍です。復元抽出など、同じ分布から独立に選ぶ条件では期待値が母分散に一致します。どちらの関係も、1回の標本分散が母分散に等しいことを意味しません。' }] },
            { kind: 'lessonRef', label: '母分散と不偏分散の定義・条件を復習する', targetRef: 'descriptive-statistics#variance' },
            { kind: 'lessonRef', label: '標本統計量と抽出単位を復習する', targetRef: 'population-sample#parameter-statistic' },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'error-cause-classification' },
          { kind: 'exerciseSlot', exerciseId: 'sample-size-and-bias' },
        ],
      },
      {
        sectionId: 'design',
        title: '抽出方式：場面に合わせて選び、一般化の範囲を考える',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'ロット T-05 から4本を選ぶとき、取り出しやすい棚だけから選ぶ偏りを避けるには、どのような手順を使えばよいでしょうか。無作為抽出は、母集団から所定の確率で選ぶ機会を作る方法で、母集団の分け方や選ぶ順序に応じて方式を選びます。' }] },
          { kind: 'table', caption: 'ロット T-05 から4本を選ぶ主な方式', columns: ['方式', '手順', 'このロットでの例'], rows: [
            ['単純無作為抽出', '母集団全体から、各組合せが等しい確率になるよう選ぶ', '24本に番号を付け、乱数で4本を選ぶ'],
            ['層別抽出', '性質の似た層に分け、各層の中から無作為に選ぶ', '機械 A・B を各12本の層とし、各層から2本ずつ選ぶ'],
            ['系統抽出', '並べた順に、開始点を無作為に決め、一定間隔で選ぶ', '1〜6番から開始し、6本おきに4本を選ぶ'],
            ['集落抽出', '集落を無作為に選び、選んだ集落内を全数調べる', '6枚のトレイから1枚を選び、その4本を測る'],
            ['二段抽出', '集落などを選んでから、その中でさらに対象を無作為に選ぶ', 'トレイを2枚選び、各トレイから2本ずつ選ぶ'],
          ] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '層別抽出では、層の中が似ていて層どうしに違いがあるように分けると、層ごとの差を標本に反映できます。比例配分なら、各層から選ぶ数の割合を層の大きさの割合に合わせます。層ごとの抽出割合が異なる場合は、単純平均ではなく層の大きさに応じて重みを付けた集計が必要になることがあります。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '集落抽出では、1つの集落の中に母集団の多様な観測単位が含まれていると、選んだ集落で全体を捉えやすくなります。K個の集落から m 個を重複なく単純無作為に選び、選んだ集落を全数調べると、集落の大きさにかかわらず、どの単位も選ばれる確率は m/K です。例えば、40 mm のピンが2本入ったトレイAと50 mm のピンが8本入ったトレイBのどちらか1枚を等確率で選ぶと、全10本それぞれの包含確率は 1/2 ですが、選んだトレイ内の平均の期待値は (40 + 50) ÷ 2 = 45 mm、10本の平均は (2 × 40 + 8 × 50) ÷ 10 = 48 mm です。集落の平均を単純に平均しても、個体単位の母平均と一致するとは限りません。二段抽出で各選択集落から同じ本数を選ぶ場合は、集落の大きさによって個々の包含確率が異なります。最初に選ぶ集落は抽出単位で、測定するピンは観測単位です。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: '図2では同じロットから方式を切り替え、どのピンが選ばれたかと標本平均を確認します。方式の期待値は、各方式で定めた抽出条件を満たす場合について考えます。' }] },
          { kind: 'figureRef', figureId: 'FIG-SAMPLING-DESIGN' },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'T-05では機械 A と B が交互に並びます。系統抽出の開始を1〜6から等確率にし、6本おきに選ぶと、開始の位置により A だけか B だけの標本になります。6通りの標本平均は 50.12、49.88、50.08、49.92、50.10、49.90 mm です。開始点全体ではどのピンも同じ確率で含まれ、6通りの平均は母平均 50.00 mm ですが、この並びと間隔が重なるため1回の標本平均は母平均から大きく離れうります。これは具体的な周期によるばらつきの例で、系統抽出全般に当てはまる性質ではありません。' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'T-05の各トレイは機械 A・B のピンを2本ずつ含むため、トレイを1枚選ぶ集落抽出でも標本平均は 50.00 mm です。別の詰め方で同じ機械のピンが一つのトレイに集まっていれば、1枚だけ選ぶ場合の標本平均は機械ごとの差に左右されます。これはこのロットの詰め方による結果です。' }] },
          { kind: 'details', summary: 'もっと正確に：抽出方式の期待値と一般化の範囲', blocks: [
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'T-05の問いです。このロットへの一般化には、24本すべてが抽出枠に含まれ、定めた確率で選ばれることが必要です。ロット T-05 の4本から分かるのは、この当日ロットについての見積もりです。別日や工程全体の平均を述べるには、対象となる日や工程条件を母集団に含め、その変動を捉えられるよう別の抽出計画を立てます。同じ条件が続くことを確認することも必要です。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'T-05の図2で単純無作為抽出の期待値が 50.00 mm になるのは、24本のすべての4本組が等確率だからです。比例配分の層別抽出は各層内で等確率に選び、層の割合と標本の割合が一致する場合、開始点を等確率に選ぶ系統抽出は開始1〜6が等確率の場合、等サイズの集落抽出は6トレイから一様に選ぶ場合に、標本平均の期待値が 50.00 mm になります。二段抽出は異なる2トレイを一様に選び、各トレイ内でも2本を一様に選ぶ場合です。これらの期待値は条件についての理論値で、有限回の図の結果が 50.00 mm になる保証ではありません。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: 'K個の集落から m 個を重複なく等確率に選び、選んだ集落内を全数調べる一段集落抽出では、どの単位の包含確率も m/K です。集落の大きさには依存しません。例えば、40 mm のピンを2本含むトレイAと50 mm のピンを8本含むトレイBの一方を等確率で選んで全数測定すると、全10本の各包含確率は 1/2 ですが、選んだトレイ平均の期待値は (40 + 50) ÷ 2 = 45 mm、ロットの個体単位平均は (2 × 40 + 8 × 50) ÷ 10 = 48 mm です。包含確率が等しくても、集落を等しい重みで平均した値が個体単位の母平均を推定するとは限りません。二段抽出で各選択集落から同じ r 個を無作為に選ぶとき、集落 j の大きさを N_j とすれば、個々の単位の包含確率は (m/K) × (r/N_j) となり、集落の大きさによって異なります。層別で配分数を比例から変える場合も、単純な標本平均に偏りが生じることがあります。抽出の無作為化だけで単純平均の偏りがなくなるとは限らず、推定対象・層や集落の大きさ・包含確率に応じて重みを付けます。' }] },
            { kind: 'paragraph', parts: [{ kind: 'text', text: '系統抽出は並びに周期がない場合や、周期と間隔が重ならない場合に選びやすい方法です。開始点をいつも同じにする、取り出しやすい集落だけを選ぶなど、手順が等確率でないと偏りが生じえます。集落・二段抽出の分散計算と標本分布は後の単元で扱います。' }] },
            { kind: 'lessonRef', label: '抽出単位と観測単位を復習する', targetRef: 'population-sample#sample-unit' },
          ] },
          { kind: 'exerciseSlot', exerciseId: 'proportional-allocation-inline' },
          { kind: 'exerciseSlot', exerciseId: 'systematic-sampling-periodicity' },
        ],
      },
    ],
    figures: [
      {
        kind: 'cartesian',
        figureId: 'FIG-SAMPLING-ERROR',
        rendererRef: 'code:sampling-error',
        educationalPurpose: '標本の大きさ・抽出枠・測定器のずれを変え、標本変動、抽出の偏り、測定誤差の違いを観察する。',
        variables: [{ name: '標本平均', unit: 'mm' }, { name: '標本の回数', unit: '回' }],
        axes: [
          { axis: 'x', label: '標本平均 (mm)', scale: 'linear' },
          { axis: 'y', label: '標本の回数', scale: 'linear' },
        ],
        legend: [
          { label: '点', meaning: '1回の標本から得た標本平均' },
          { label: '母平均', meaning: 'ロット T-05 全24本の平均 50.00 mm' },
          { label: '最終標本', meaning: '直近の抽出で得た標本平均' },
        ],
        altText: 'T-05の24本から標本をくり返し取り、標本の大きさ、抽出枠、測定器のずれを選びながら標本平均を分布として積み上げる。母平均は50.00 mm。',
      },
      {
        kind: 'diagram',
        figureId: 'FIG-SAMPLING-DESIGN',
        rendererRef: 'code:sampling-design',
        educationalPurpose: '同じロットで抽出方式ごとの選ばれ方・標本平均と、系統抽出の開始点全体の結果を比べる。',
        legend: [
          { label: '太い枠', meaning: '選ばれたピンまたはトレイ' },
          { label: '実線', meaning: '機械 A のピン' },
          { label: '破線', meaning: '機械 B のピン' },
          { label: '方式別の履歴', meaning: '実際に引いた標本平均の回数・最小・最大' },
        ],
        altText: 'T-05の24本をトレイごとに表示し、単純無作為・層別・系統・集落・二段抽出で選ばれたピンとトレイ、標本平均を確認する。',
      },
    ],
    references: [
      {
        title: '日本規格協会「品質管理検定 3級のレベル表」',
        url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4609.pdf',
        details: 'Ver.20150130.2、p.1「サンプリングと誤差」。標本誤差と測定誤差の公式範囲との対応を確認。確認日：2026-12-10。',
      },
      {
        title: '日本規格協会「品質管理検定 2級のレベル表」',
        url: 'https://webdesk.jsa.or.jp/pdf/qc/md_4927.pdf',
        details: 'Ver.20150130.2、p.1「サンプリングの種類《2段、層別、集落、系統》と性質」。抽出方式の公式範囲との対応を確認。確認日：2026-12-10。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling',
        details: '§1.2「Data, Sampling, and Variation in Data and Sampling」。抽出方式、標本変動、抽出の偏り、測定誤差を照合。例と設問は独自に作成。確認日：2026-12-10。',
      },
    ],
    credit: 'ロット T-05、本文の例とすべての演習は独自に作成。',
  },
  plannedLesson('data-transform', 'data-description', 'データ変換', '変換の目的、尺度、変換前後の解釈を説明する。', [], ['data-types#types', 'math-algebra-sigma'], ['SRC-0002']),
  plannedLesson('qc-seven-tools', 'quality-methods', 'QC七つ道具', '七つ道具を目的に応じて選び、作成・読取り・結論の限界を説明する。', ['pareto', 'cause-effect', 'check-sheet', 'histogram', 'scatter', 'graphs', 'stratification'], ['data-types#types'], ['SRC-0007', 'SRC-0008', 'SRC-0009', 'SRC-0010', 'SRC-0011', 'SRC-0012', 'SRC-0013'], [], [
    { fromRef: 'qc-seven-tools', targetRef: 'descriptive-statistics', context: 'ヒストグラムや散布図を読む際に、中心・散らばりの見方を振り返る場合。' },
  ]),
  plannedLesson('new-qc-tools', 'quality-methods', '新QC七つ道具', '新QC七つ道具の用途、基本手順、読み方を説明する。', ['affinity', 'relations', 'tree', 'matrix', 'arrow', 'pdpc', 'matrix-data'], [], ['SRC-0014', 'SRC-0015', 'SRC-0016', 'SRC-0017', 'SRC-0018', 'SRC-0019', 'SRC-0020'], [], [
    { fromRef: 'new-qc-tools', targetRef: 'qc-seven-tools', context: '図表による整理の経験があると手順を理解しやすい場合。必修の順序にはしない。' },
  ]),
  {
    availability: 'included',
    lessonId: 'probability-foundations',
    title: '確率の基礎',
    domain: 'probability-distributions',
    learningObjectives: [
      '標本空間と事象を定め、同様に確からしい結果の個数から確率を求める。',
      '余事象・和事象の確率を計算し、事象が排反かどうかを確かめる。',
      '条件付き確率の条件の向きと分母を読み取り、条件付き確率と無条件確率を区別する。',
      '独立性を積の条件で判定し、復元抽出・非復元抽出や独立な段階の計算に使う。',
      'モデル上の確率と、有限回の試行で観測した相対度数を区別する。',
    ],
    declaredSectionIds: ['sample-space', 'complement-addition', 'conditional', 'independence'],
    commonPrerequisites: ['math-ratios-percentages'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: [],
    sourceRefs: [],
    revision: 1,
    overview: [
      probabilityParagraph('確率を使うときは、どの結果を同じ可能性として数えるのか、何を「起きた」とみなすのかを先に決めます。この単元では、A社の2つのラインで作った製品20個から1個を無作為に選ぶ例を共通して使います。'),
      { kind: 'table', caption: 'A社のロットに含まれる製品', columns: ['ライン', '不適合品', '適合品', '合計'], rows: probabilityOverviewRows() },
      probabilityParagraph('Aを「L2製」、Dを「不適合品」とします。20個から各製品が同じ確率で選ばれるなら、1個選ぶときのモデル上の確率は該当する製品数を20で割ります。Dなら4/20=0.2です。これは抽出前に定めたモデル上の確率です。'),
      probabilityFormula('P(E) = 事象Eに当てはまる結果の数 ÷ 同様に確からしい全結果の数'),
      probabilityParagraph('実際に何度か抽出すると、観測した不適合品の割合は試行ごとに変わります。有限回の相対度数が必ず0.2になるわけではありません。図1では毎回同じロットに戻して混ぜ、決められたseedで再現できる試行と、モデル上の0.2を見比べます。'),
      { kind: 'figureRef', figureId: 'FIG-PROB-SAMPLING' },
    ],
    sections: [
      {
        sectionId: 'sample-space',
        title: '標本空間と事象',
        blocks: [
          probabilityParagraph('確率を考える試行では、結果として起こり得るものを標本空間として定めます。その結果のうち、問いに当てはまるものを事象と呼びます。1から5までの数字が同じ確率で出る円盤を2回回し、各回の結果が互いに独立だと仮定するなら、順序を区別した25組が標本空間となり、25組は同様に確からしくなります。各回の数字が一様に出ることだけでは、2回の組が等確率とは限りません。'),
          probabilityParagraph('全結果が同様に確からしい場合は、事象に入る結果数を全結果数で割れます。現実の結果が均等でない場合に、単に結果の個数だけを数えて確率とすることはできません。'),
          probabilityParagraph('共通例では、AはL2製品の8個、Dは不適合品の4個です。A∩DはL2製であり不適合品でもある3個、A∪DはL2製または不適合品の9個、Dᶜは適合品の16個です。'),
          { kind: 'figureRef', figureId: 'FIG-PROB-EVENT-GRID' },
          probabilityParagraph('図では事象を切り替え、該当する製品を全20個の中から確かめます。A∩Dは2つの条件をともに満たし、A∪Dは少なくとも一方を満たします。'),
          { kind: 'exerciseSlot', exerciseId: 'sample-space-equal-outcomes' },
          { kind: 'exerciseSlot', exerciseId: 'sample-space-uniform-pick' },
        ],
      },
      {
        sectionId: 'complement-addition',
        title: '余事象と和事象',
        blocks: [
          probabilityParagraph('事象Aが起きないことを余事象Aᶜと書きます。AとAᶜは重ならず、全結果を合わせるため、確率の合計は1です。'),
          probabilityFormula('P(Aᶜ) = 1 − P(A)'),
          probabilityParagraph('「AまたはB」は、Aだけ、Bだけ、両方を含む和事象A∪Bです。AとBの確率をそのまま足すと、両方に当てはまる結果を2回数えます。'),
          probabilityFormula('P(A∪B) = P(A) + P(B) − P(A∩B)'),
          probabilityParagraph('共通例では、AがL2製、Dが不適合品です。L2製8個と不適合品4個を足し、重なった3個を1回引くと、A∪Dは9個です。したがってP(A∪D)=8/20+4/20−3/20=9/20=0.45です。交わりがない場合だけ、2つの確率を足す式に簡略化できます。'),
          probabilityParagraph('排反とは、AとBが同時に起こらないこと、すなわちAとBが標本空間の結果を共有しない（A∩B=∅）ことです。そのためP(A∩B)=0となります。排反かどうかは事象の定義と対象の結果から確認します。'),
          { kind: 'exerciseSlot', exerciseId: 'complement-addition-union' },
          { kind: 'exerciseSlot', exerciseId: 'complement-addition-disjoint' },
        ],
      },
      {
        sectionId: 'conditional',
        title: '条件付き確率',
        blocks: [
          probabilityParagraph('条件付き確率P(A｜B)は、Bが起きたと分かっているときにAも起きている確率です。最初に全体ではなくBに当てはまる結果へ範囲を絞り、その中にA∩Bがいくつあるかを数えます。'),
          probabilityFormula('P(A｜B) = P(A∩B) ÷ P(B)　（P(B) > 0）'),
          probabilityParagraph('この定義を整理すると、独立とは限らない場合にも乗法定理 P(A∩B)=P(B)P(A｜B) が成り立ちます（P(B)>0）。同じ共通部分をAの条件から見ると、P(A∩B)=P(A)P(B｜A)（P(A)>0）です。条件付き確率の値は、AやBの起こりやすさに応じて変わります。'),
          probabilityParagraph('共通例では、P(L2製｜不適合品)=3/4=0.75ですが、P(不適合品｜L2製)=3/8=0.375です。条件の向きを入れ替えると分母が変わり、同じ確率にはなりません。'),
          probabilityParagraph('同じ表から、積事象P(A∩D)=3/20を直接数えられます。また、乗法定理でP(A)P(D｜A)=(8/20)(3/8)=3/20、またはP(D)P(A｜D)=(4/20)(3/4)=3/20と計算できます。どちらも同じ積事象の確率です。'),
          { kind: 'figureRef', figureId: 'FIG-PROB-CONDITIONAL' },
          probabilityParagraph('図3では、4つの条件と3つの事象の組合せを選べます。条件に当てはまる集合の大きさが分母になり、そのうち条件と事象の両方に当てはまる結果が分子になります。P(B)=0のときはこの定義の分母が0になるため、この式で条件付き確率を定義できません。'),
          {
            kind: 'details',
            summary: '必要な場合のベイズの公式',
            blocks: [
              probabilityParagraph('条件付き確率の定義を整理すると、P(A)>0かつP(B)>0のときP(A｜B)=P(B｜A)P(A)/P(B)と表せます。P(A)>0ならP(B｜A)を定義でき、P(B)>0なら左辺と右辺の分母を定義できます。Bを観測した後に、Aの可能性を更新する式です。分母P(B)にはAの場合とAでない場合の両方が含まれるため、事象全体を分けて計算します。'),
              probabilityParagraph('この表では、P(A｜D)=3/4=0.75を直接数えた値と、ベイズの式 P(A｜D)=P(D｜A)P(A)/P(D)=0.375×0.4/0.2=0.75 が一致します。'),
            ],
          },
          { kind: 'exerciseSlot', exerciseId: 'conditional-denominator' },
          { kind: 'exerciseSlot', exerciseId: 'conditional-direction' },
        ],
      },
      {
        sectionId: 'independence',
        title: '独立と積の法則',
        blocks: [
          probabilityParagraph('AとBが独立とは、一方が起きたと知っても、もう一方の確率が変わらないことです。確率で確認する方法はP(A∩B)=P(A)P(B)です。P(B)>0なら、P(A｜B)=P(A)とも表せます。'),
          probabilityFormula('独立なら P(A∩B) = P(A)P(B)'),
          probabilityParagraph('共通例では、AをL2製、Dを不適合品とします。1個を一様に選ぶ有限ロットのモデルでは、P(D｜A)=3/8=0.375でP(D)=4/20=0.2です。0.375≠0.2なので、このロットから1個を選ぶ試行においてAとDは独立ではありません。積で確かめても、P(A)P(D)=0.4×0.2=0.08に対し、P(A∩D)=3/20=0.15です。'),
          probabilityParagraph('この結論は、有限ロットの製品20個を標本空間とするモデルについてのものです。製造工程でL2の不適合率が高いかどうかは、有限ロットの個数が積に一致するかだけでは判断できません。工程の変動を含めた判断は、後の推定・検定で扱います。'),
          probabilityParagraph('独立と排反は別の性質です。公平なコインを1回投げるとき、「表」と「裏」は排反です。P(表∩裏)=0ですが、P(表)P(裏)=1/4なので独立ではありません。確率が正の排反事象は独立になりません。'),
          probabilityParagraph('独立になる例として、公平な硬貨を1回投げ、公平な6面さいころを1回投げる組を考えます。硬貨の表裏とさいころの目の12組がすべて同じ確率だと仮定すると、P(表)=1/2、P(6)=1/6、P(表∩6)=1/12=(1/2)(1/6)で、2事象は独立です。'),
          probabilityParagraph('余事象どうしも独立です。同じ12組で「裏」と「6以外」が同時に起きる組は5通りなので、P(裏∩6以外)=5/12=(1/2)(5/6)=P(裏)P(6以外)です。'),
          probabilityParagraph('同じ公平なコインを10回投げる問題で独立を仮定するなら、各回が同じ確率で行われ、各回の結果が他の回に影響しない試行として設定します。コインを同じものにすることだけから、数学的な独立性が証明されるわけではありません。'),
          probabilityParagraph('復元抽出で独立な選択を行う例では、毎回20個のロットから1個を一様に選び、次の抽出前に戻して十分に混ぜ、各抽出の乱数選択も独立と仮定します。このとき2回とも不適合品となる確率は(4/20)×(4/20)=0.04です。戻さずに選ぶ場合は、1個目が不適合品なら2回目の確率は3/19となり、(4/20)×(3/19)です。'),
          probabilityParagraph('「戻す」という操作だけで、どのような抽出方法でも独立が保証されるわけではありません。ここで積の式を使えるのは、復元に加えて、各回に同じ確率モデルを適用し、抽出が互いに独立だと仮定したためです。'),
          probabilityFormula('P(AまたはB) = 1 − P(Aᶜ)P(Bᶜ)　（AとBが独立のとき）'),
          probabilityParagraph('独立な2段階の検査で少なくとも一方が不適合となる確率は、両方が適合する確率の余事象として求められます。各段階の不適合率をp、qとすると、1−(1−p)(1−q)=p+q−pqです。少なくとも一方という和事象を、余事象や加法定理で計算した結果です。'),
          { kind: 'exerciseSlot', exerciseId: 'independence-vs-exclusive' },
          { kind: 'exerciseSlot', exerciseId: 'independence-product' },
        ],
      },
    ],
    figures: [
      {
        kind: 'cartesian', figureId: 'FIG-PROB-SAMPLING', rendererRef: 'code:probability-sampling-simulation',
        educationalPurpose: '復元抽出の決定的シミュレーションで、有限回の観測相対度数とモデル上の不適合確率を比較する。',
        variables: [{ name: '試行回数', unit: '回' }, { name: '不適合品の相対度数', unit: '割合' }],
        axes: [
          { axis: 'x', label: '試行回数（回）', scale: 'linear' },
          { axis: 'y', label: '不適合品の相対度数（0〜1）', scale: 'linear' },
        ],
        legend: [
          { label: '実線', meaning: '固定seedでの不適合品の観測相対度数' },
          { label: '破線', meaning: 'モデル上の不適合確率0.2' },
        ],
        altText: '横軸0から現在の試行数まで、縦軸0〜1のグラフで、固定seedによる不適合品の相対度数とモデル上の確率0.2を比較する。10、100、1000回を累積追加し、初期状態に戻せる。',
      },
      {
        kind: 'diagram', figureId: 'FIG-PROB-EVENT-GRID', rendererRef: 'code:probability-event-grid',
        educationalPurpose: '共通例の20製品に対して、A、D、A∩D、A∪D、Dᶜの要素を切り替えながら事象の範囲を確かめる。',
        legend: [
          { label: '枠で囲まれた製品', meaning: '選んだ事象に当てはまる製品' },
          { label: '選ばれた事象の個数', meaning: '同様に確からしい場合に全20個で割る分子' },
        ],
        altText: 'AをL2製、Dを不適合品とし、全20個の製品から選んだ事象に含まれる製品を文字と枠で示す。A、D、交わり、和、Dの余事象を切り替える。',
      },
      {
        kind: 'diagram', figureId: 'FIG-PROB-CONDITIONAL', rendererRef: 'code:probability-conditional-grid',
        educationalPurpose: '4種類の条件と3種類の事象を組み合わせ、条件内・条件外・条件と事象の両方に当てはまる製品を分け、分母が変わることを確かめる。',
        legend: [
          { label: '点線枠・「条件外」', meaning: '条件に当てはまらず、分母に含まれない製品' },
          { label: '破線枠・「条件内」', meaning: '条件に当てはまるが、求める事象には当てはまらない製品' },
          { label: '太い実線枠・「条件内＋事象」', meaning: '条件と求める事象の両方に当てはまり、分子と分母に含まれる製品' },
        ],
        altText: '全体、L2製、不適合品、L1製の4条件と、不適合品・L2製・L1製の3事象を並べた12個の選択可能なセルで、20製品を条件外・条件内の事象外・条件と事象の両方の3状態に分けて示す。',
      },
    ],
    references: [
      {
        title: 'OpenStax, Introductory Statistics 2e, §3.1 Terminology',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology',
        details: '標本空間・事象・確率の用語、同様に確からしい結果の数え方を照合。本文・ロット・演習は独自に作成。確認日：2026-12-15。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §3.2 Independent and Mutually Exclusive Events',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/3-2-independent-and-mutually-exclusive-events',
        details: '独立性と排反性の区別、独立な事象の積の条件、復元抽出の例を照合。本文・例は独自に作成。確認日：2026-12-15。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §3.3 Two Basic Rules of Probability',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability',
        details: '余事象・和事象の加法定理・積の法則と、重複する事象の扱いを照合。本文・例は独自に作成。確認日：2026-12-15。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §3.4 Contingency Tables',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/3-4-contingency-tables',
        details: '表から条件付き確率を読み取る際の条件側の分母と、条件の向きを照合。本文・表・設問は独自に作成。確認日：2026-12-15。',
      },
    ],
    credit: 'A社のL1・L2の20製品、全ての本文例・固定問題・独立演習・コード描画図とシミュレーションを独自に作成。確率の出典は各OpenStax節を参照。',
  },
  {
    availability: 'included',
    lessonId: 'random-variables',
    title: '確率変数',
    domain: 'probability-distributions',
    learningObjectives: [
      '試行結果に数値を対応させ、モデルでとりうる値から離散・連続を判断する。',
      '離散確率分布の条件と、連続確率変数の密度・区間面積・一点確率の関係を説明する。',
      '離散確率変数の期待値を計算し、確率分布の期待値と有限個の観測データの平均を区別する。',
      '離散確率変数の分散・標準偏差を計算し、単位と観測データの分散との関係を説明する。',
    ],
    declaredSectionIds: ['random-variable', 'distribution', 'expectation', 'variance'],
    commonPrerequisites: ['probability-foundations', 'math-algebra-sigma'],
    conditionalPrerequisites: [],
    optionalReviews: [
      {
        fromRef: 'random-variables#expectation',
        targetRef: 'descriptive-statistics#mean',
        context: '確率分布の期待値と記録したデータの平均を比べる場合。',
      },
      {
        fromRef: 'random-variables#variance',
        targetRef: 'descriptive-statistics#variance',
        context: '確率分布の分散と記録したデータの分散を比べる場合。',
      },
    ],
    sourceItemIds: ['SRC-0025'],
    sourceRefs: sourceRefsFor(['SRC-0025']),
    revision: 2,
    overview: [
      probabilityParagraph('ある工程で作った製品を1個取り出し、表面の傷の数を調べます。過去の記録から、1個あたりの傷の数は次の確率で起こると見積もられ、この教材ではその確率を正しい値として扱います。'),
      {
        kind: 'table',
        caption: '製品1個あたりの傷の数と、その確率',
        columns: ['傷の数（件）', '0', '1', '2', '3'],
        rows: [['確率', '0.3', '0.4', '0.2', '0.1']],
      },
      probabilityParagraph('係長は「明日の1個目の製品の傷は、平均すると1.1件になる」と言いました。しかし傷の数は0、1、2、3件のどれかで、1.1件の製品はありません。昨日検査した20個の平均は1.15件でした。1.1件は何を表すのでしょうか。'),
      probabilityParagraph('第1節では試行結果に数値を対応させ、モデルのとりうる値から離散・連続を判断します。第2節では離散分布の確率の条件と、連続分布の密度・面積を確かめます。第3節では確率を重みとする平均を求め、観測データの平均と比べます。第4節では期待値からの散らばりを分散と標準偏差で表し、基本統計量の分散と比べます。'),
      probabilityParagraph('連続分布は、積分を使わずに面積で読める一様分布の例で説明します。正規分布・二項分布・ポアソン分布と標本分布の詳細は、それぞれの後続単元で扱います。図の操作結果は保存されません。'),
    ],
    sections: [
      {
        sectionId: 'random-variable',
        title: '確率変数：試行結果を数値に対応させる',
        blocks: [
          probabilityParagraph('「製品を1個取り出す」試行の結果は製品そのものです。傷の数を確率で扱うには何をすればよいでしょうか。確率の基礎では、試行結果を集めた標本空間と事象を考えました。ここでは結果の1つ1つに、注目する数値を1つずつ対応させます。'),
          probabilityParagraph('製品を1個取り出すたびに、その製品の傷の数が1つに決まります。このように、試行の結果に応じて値が決まり、その値に確率が定まっているものを確率変数といい、大文字のXなどで表します。Xが実際にとった値は小文字のxで表します。'),
          probabilityFormula('X = 取り出した製品1個の傷の数（件）'),
          probabilityParagraph('確率変数を使うと、「傷が2件以上ある」という事象を「X ≥ 2」と数値の条件で表せます。確率の基礎で学んだ和の法則をそのまま使います。'),
          probabilityFormula('P(X ≥ 2) = P(X = 2) + P(X = 3) = 0.2 + 0.1 = 0.3'),
          probabilityParagraph('確率変数は、確率を考えるモデルでとりうる値の形から、離散と連続に分けます。この教材では、値を1つずつ並べて確率を与える離散分布と、区間上の値を密度で扱う連続分布を説明します。判断の基準は「モデルでとりうる値を1つずつ並べられるか」です。'),
          {
            kind: 'table',
            caption: '離散と連続を判断するときの見方',
            columns: ['確認点', '離散確率変数', '連続確率変数'],
            rows: [
              ['モデルでとりうる値', '有限個、または0, 1, 2, …と並べられる', '区間上の実数をとり、並べきれない'],
              ['例の目安', '傷の数、不適合品の数', '区間上で扱う長さ、重さ、時間'],
              ['確率の与え方', '値ごとに確率を与える', '区間の確率を密度の面積で表す'],
            ],
          },
          probabilityParagraph('「数える量は離散、測る量は連続」は目安で、判断の基準はモデルでとりうる値です。例えば長さを0.1 mm刻みの値だけをとるものとしてモデル化すれば、測定値でも離散確率変数として扱えます。確率変数は、これから行う試行でどの値がどの確率で出るかを表すもので、すでに記録したデータそのものとは区別します。'),
          {
            kind: 'details',
            summary: 'もっと正確に：丸めた測定値、混合分布、0/1の確率変数',
            blocks: [
              probabilityParagraph('直径を0.1 mm単位に丸めた値をとるとモデル化すれば離散確率変数です。丸める前の直径を区間上の値としてモデル化すれば連続確率変数です。同じ量でもモデルの決め方で扱いが変わります。'),
              probabilityParagraph('離散でも密度をもつ連続分布でもない分布や、離散部分と連続部分が混ざった分布もあります。この教材では扱いません。'),
              probabilityParagraph('「不適合品なら1、適合品なら0」のように、2つの結果に0と1を対応させた確率変数も離散です。0と1は結果を表す数値として対応させており、値1となる確率は不適合品となる確率です。'),
            ],
          },
          { kind: 'exerciseSlot', exerciseId: 'random-variable-classification' },
        ],
      },
      {
        sectionId: 'distribution',
        title: '確率分布：離散は確率の表、連続は密度と面積',
        blocks: [
          probabilityParagraph('導入の表は、どんな条件を満たせば「確率変数Xの確率の表」として使えるでしょうか。長さのような連続な量でも同じ表を作れるでしょうか。確率分布は、確率変数がとる値の範囲と、その範囲に入る確率との対応です。'),
          probabilityParagraph('離散確率変数では、範囲に入る値ごとの確率を足せば、その範囲の確率を求められます。値ごとに確率を並べた表または式で分布を表せます。p(x) = P(X = x) とすると、各確率は0以上で、すべての値の確率を足すと1になります。'),
          probabilityFormula('0 ≤ p(x) ≤ 1;　Σ p(x) = 1'),
          probabilityFormula('導入の例：0.3 + 0.4 + 0.2 + 0.1 = 1'),
          probabilityParagraph('導入のXは0、1、2、3のどれか1つの値に必ずなります。これらは互いに排反で、合わせると標本空間全体を覆うため、確率の和は1です。Σは総和記号の節で学んだとおり、とりうる値すべてについて足すことを表します。'),
          probabilityParagraph('連続確率変数では、値を1つずつ並べきれません。密度をもつ連続分布では、値ごとの確率の代わりに確率密度f(x)を使います。密度は負にならず、グラフ全体の面積は1です。「Xが区間aからbに入る確率」は、その区間で密度のグラフと横軸に挟まれた面積です。'),
          probabilityParagraph('図1は導入とは別の例で、製品1個の加工時間T（分）が0〜4分のどこでも同じように起こる一様分布を使います。密度の高さは0.25（1/分）で一定です。区間の確率は長方形の面積「幅×高さ」で求まります。図の端点aとbはどちらが左でもよく、同じ値にすると幅と面積が0になります。'),
          { kind: 'figureRef', figureId: 'random-variables-uniform-density' },
          probabilityFormula('0 ≤ a, b ≤ 4 のとき、P(min(a,b) ≤ T ≤ max(a,b)) = |a − b| × 0.25'),
          probabilityParagraph('密度の高さ0.25は確率ではなく単位は1/分です。幅（分）を掛けて初めて確率になります。連続確率変数でちょうど1つの値をとる確率は、幅0の面積なので0です。これはその値が起こらないという意味ではなく、確率を点ではなく区間に対して考えるという意味です。したがって、一様分布のこの例ではP(1 ≤ T ≤ 3)とP(1 < T < 3)は同じ値になります。'),
          probabilityParagraph('「密度×幅」で確率が求まるのは、区間内で密度が一定のときです。例えば0〜0.5 mmに一様なずれの密度は2（1/mm）で、1を超えますが、区間全体の面積は2×0.5=1です。'),
          {
            kind: 'details',
            summary: 'もっと正確に：一様でない密度と積分',
            blocks: [
              probabilityParagraph('密度のグラフが曲線の場合も確率は区間の面積ですが、高さが一定でないので「密度×幅」では求まりません。曲線の下の面積を計算する積分はこの教材では扱いません。後の正規分布では、面積を表やソフトウェアで求めます。ここでは「確率は面積」「密度は確率ではない」「1点の確率は0」を押さえます。'),
            ],
          },
          { kind: 'exerciseSlot', exerciseId: 'distribution-total-probability' },
          { kind: 'exerciseSlot', exerciseId: 'distribution-point-probability' },
        ],
      },
      {
        sectionId: 'expectation',
        title: '期待値：確率を重みとする和',
        blocks: [
          probabilityParagraph('係長の「平均すると1.1件」は、導入の確率の表からどう計算できるでしょうか。基本統計量の平均は、記録した値を足してデータ数で割ります。同じ値が何度も記録されているときは「値×その値の割合」を足して求めることもできます。確率変数では、その割合の代わりに確率を使います。'),
          probabilityParagraph('この教材で計算する有限個の値をとる離散確率変数では、値に確率を掛けて足した値を期待値といい、E[X]またはμで表します。確率を重みとする平均です。'),
          probabilityFormula('E[X] = Σ x p(x)'),
          probabilityFormula('0×0.3 + 1×0.4 + 2×0.2 + 3×0.1 = 0 + 0.4 + 0.4 + 0.3 = 1.1（件）'),
          probabilityParagraph('係長の1.1件はこの期待値です。確率が大きい値ほど重く数えた平均なので、1件寄りの値になります。期待値は1個の製品に実際にある傷の数ではないため、とりうる値0、1、2、3件のどれとも一致しなくてかまいません。期待値の単位はXと同じ件です。'),
          probabilityParagraph('図2では、期待値が同じでも確率の分かれ方が異なる工程A、B、Cを比べます。棒の高さが確率、破線が期待値の位置です。分散と標準偏差は次の節で扱います。'),
          { kind: 'figureRef', figureId: 'random-variables-process-variance' },
          probabilityParagraph('3つの工程の期待値はどれも1.1件ですが、分布の形は異なります。期待値は分布の中心を表す1つの値で、散らばり方までは表しません。'),
          probabilityParagraph('昨日検査した20個では、傷の数の度数が0件は5個、1件は9個、2件は4個、3件は2個でした。'),
          {
            kind: 'table',
            caption: '昨日検査した製品20個の傷の数',
            columns: ['傷の数（件）', '0', '1', '2', '3', '合計'],
            rows: [
              ['度数（個）', '5', '9', '4', '2', '20'],
              ['割合', '0.25', '0.45', '0.2', '0.1', '1'],
            ],
          },
          probabilityFormula('データの平均 = (0×5 + 1×9 + 2×4 + 3×2) ÷ 20 = 23 ÷ 20 = 1.15（件）'),
          {
            kind: 'table',
            caption: 'データの平均と確率変数の期待値',
            columns: ['比較点', 'データの平均', '確率変数の期待値'],
            rows: [
              ['重み', '記録した値の割合（度数÷個数）', '値の確率'],
              ['対象', 'すでに記録した20個', 'これから行う試行（確率分布）'],
              ['値の変化', '標本を取り直すと変わりうる（今回は1.15件）', '確率分布が同じなら変わらない（今回は1.1件）'],
            ],
          },
          probabilityParagraph('割合と確率が近ければ、データの平均と期待値も近くなります。しかし有限個のデータでは割合が確率からずれることがあり、データの平均が期待値と一致するとは限りません。差があるだけで確率分布が誤りとは判断できません。'),
          { kind: 'lessonRef', label: '記録したデータの平均を復習する', targetRef: 'descriptive-statistics#mean' },
          {
            kind: 'details',
            summary: 'もっと正確に：期待値を長期的な平均として読む場合と、連続確率変数',
            blocks: [
              probabilityParagraph('同じ確率分布から独立に試行を繰り返し、期待値が有限なら、結果の平均は期待値に近づいていく性質があります（大数の法則。後の単元で条件とともに扱います）。何回繰り返しても標本平均が期待値にちょうど一致する、という意味ではありません。'),
              probabilityParagraph('連続確率変数の期待値も、値を密度で重み付けする考え方で定義します。図1のように密度が0〜4分で一様なら、期待値は区間の中央の2分です。一般の場合の計算はこの教材では扱いません。'),
            ],
          },
          { kind: 'exerciseSlot', exerciseId: 'expectation-weighted-sum' },
          { kind: 'exerciseSlot', exerciseId: 'expectation-vs-sample-mean' },
        ],
      },
      {
        sectionId: 'variance',
        title: '分散と標準偏差：期待値からの散らばり',
        blocks: [
          probabilityParagraph('図2の工程A・B・Cは期待値がどれも1.1件でした。散らばりの違いをどう数値で表せばよいでしょうか。基本統計量では、データの平均からの偏差を二乗して平均し、分散を求めました。ここで扱う有限個の値をとる離散確率変数でも同じ考え方で、期待値μからのずれx−μを二乗し、確率を重みとして足します。これを分散といい、V[X]またはσ²で表します。分散の平方根（0以上）を標準偏差σといいます。'),
          probabilityFormula('V[X] = Σ (x − μ)² p(x),　μ = E[X] = 1.1'),
          probabilityFormula('(0−1.1)²×0.3 + (1−1.1)²×0.4 + (2−1.1)²×0.2 + (3−1.1)²×0.1'),
          probabilityFormula('= 1.21×0.3 + 0.01×0.4 + 0.81×0.2 + 3.61×0.1'),
          probabilityFormula('= 0.363 + 0.004 + 0.162 + 0.361 = 0.89（件²）'),
          probabilityFormula('σ = √0.89 ≈ 0.94（件、小数第3位を四捨五入）'),
          probabilityParagraph('分散は0以上なので、標準偏差も0以上です。確率1で1つの値だけが出ると、期待値からのずれはいつも0で、分散と標準偏差はどちらも0になります。散らばりがない分布も扱えます。'),
          probabilityParagraph('偏差を二乗するため、分散の単位はXの単位の二乗（件²）です。標準偏差は平方根をとって元の単位（件）に戻るため、期待値と同じ単位で散らばりの大きさを比べられます。図2では期待値が1.1件のまま、工程Aの分散は0.89件²、Bは0.29件²、Cは1.49件²です。期待値から遠い値に確率が多く配分されたCほど、分散が大きくなります。'),
          {
            kind: 'table',
            caption: '期待値が1.1件の3工程の確率と分散',
            columns: ['工程', 'P(X=0)', 'P(X=1)', 'P(X=2)', 'P(X=3)', '期待値（件）', '分散（件²）'],
            rows: [
              ['A', '0.3', '0.4', '0.2', '0.1', '1.1', '0.89'],
              ['B', '0.1', '0.7', '0.2', '0', '1.1', '0.29'],
              ['C', '0.5', '0.1', '0.2', '0.2', '1.1', '1.49'],
            ],
          },
          {
            kind: 'table',
            caption: '記録したデータの分散と確率分布の分散',
            columns: ['量', '中心', '式', '値（件²）'],
            rows: [
              ['データの分散（nで割る）', 'データの平均1.15件', '16.55 ÷ 20', '0.8275'],
              ['不偏分散（n−1で割る）', 'データの平均1.15件', '16.55 ÷ 19', '約0.8711'],
              ['確率分布の分散', '期待値1.1件', 'Σ(x−1.1)² p(x)', '0.89'],
            ],
          },
          probabilityParagraph('記録したn個の値そのものの散らばりを表す分散は、平均からの偏差平方和をnで割ります。これは偏差平方に、記録した値の割合を掛けて足した値です。一方、確率変数の分散は確率分布で決まる期待値を中心に、確率を重みにして求めます。昨日の20個ではデータの分散は16.55÷20=0.8275件²で、確率分布の分散0.89件²とは一致しません。'),
          probabilityParagraph('母分散を標本から推定する目的では、標本平均を中心に使うことによる偏りを補うため、偏差平方和をn−1で割る不偏分散を使うことがあります。昨日の20個では16.55÷19≒0.8711件²です。分散の定義と、標本から母分散を推定するための計算を区別します。'),
          { kind: 'lessonRef', label: '記録したデータの分散を復習する', targetRef: 'descriptive-statistics#variance' },
          {
            kind: 'details',
            summary: 'もっと正確に：分散の別の計算式と不偏分散の条件',
            blocks: [
              probabilityParagraph('二乗の期待値が有限の場合、分散は「二乗の期待値−期待値の二乗」でも求められます。V[X] = E[X²] − μ² です。導入の例ではE[X²] = 0×0.3 + 1×0.4 + 4×0.2 + 9×0.1 = 2.1なので、2.1−1.1²=2.1−1.21=0.89件²となり、偏差平方の加重和と一致します。途中で丸めず、最後に丸めます。'),
              probabilityParagraph('不偏分散が母分散の不偏推定量となるのは、n≥2の独立同分布の標本で、母分散が有限の場合です。記録したデータの偏差平方和をn−1で割ること自体を、どのデータにも当てはまる分散の定義とはしません。'),
            ],
          },
          { kind: 'exerciseSlot', exerciseId: 'variance-weighted-squared-deviations' },
          { kind: 'exerciseSlot', exerciseId: 'standard-deviation-unit' },
        ],
      },
    ],
    figures: [
      {
        kind: 'cartesian',
        figureId: 'random-variables-uniform-density',
        rendererRef: 'code:random-variables-uniform-density',
        educationalPurpose: '一様分布の密度の高さと区間確率を面積として読み、区間幅・端点・一点確率0を確かめる。',
        variables: [{ name: '加工時間 T', unit: '分' }, { name: '確率密度', unit: '1/分' }],
        axes: [
          { axis: 'x', label: '加工時間 T（分）', scale: 'linear' },
          { axis: 'y', label: '密度（1/分）', scale: 'linear' },
        ],
        legend: [
          { label: '水平線', meaning: '加工時間0〜4分に一様な確率密度0.25（1/分）。' },
          { label: '塗られた長方形', meaning: '端点aとbの間の区間確率。面積は|a−b|×0.25。' },
          { label: '端点スライダー', meaning: '端点aとbを0〜4分の範囲で0.1分ずつ動かします。' },
        ],
        altText: '横軸0〜4分、縦軸が確率密度（1/分）の図。一様密度0.25の下で、2つの端点a・bの間の面積を示し、端点を動かすと区間確率が変わる。端点が同じなら面積は0。',
      },
      {
        kind: 'cartesian',
        figureId: 'random-variables-process-variance',
        rendererRef: 'code:random-variables-process-variance',
        educationalPurpose: '期待値が同じ3つの確率分布を切り替え、確率の配分と分散の大きさを比較する。',
        variables: [{ name: '傷の数 X', unit: '件' }, { name: '確率 P(X＝x)', unit: '1' }],
        axes: [
          { axis: 'x', label: '傷の数 X（件）', scale: 'linear' },
          { axis: 'y', label: '確率', scale: 'linear' },
        ],
        legend: [
          { label: '棒', meaning: '傷の数0〜3件がとる確率。' },
          { label: '破線', meaning: '3工程で共通の期待値1.1件。' },
          { label: '分散の表示', meaning: '期待値からのずれの二乗を確率で重み付けした値（件²）。' },
        ],
        altText: '傷の数0〜3件を横軸、確率を縦軸にした棒グラフ。工程A、B、Cを切り替えて確率分布を比較する。すべての期待値は1.1件で、分散はAが0.89件²、Bが0.29件²、Cが1.49件²。',
      },
    ],
    references: [
      {
        title: 'OpenStax, Introductory Statistics 2e, §4.1 “Probability Distribution Function (PDF) for a Discrete Random Variable”',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/4-1-probability-distribution-function-pdf-for-a-discrete-random-variable',
        details: '著者 Barbara Illowsky・Susan Dean。第2版（2023-12-13刊行）の、離散確率分布で確率が0以上1以下となることと総和が1となることを照合。原文・例題・設問は転載せず、本文・例・図・演習は独自に作成。確認日：2026-12-16。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §4.2 “Mean or Expected Value and Standard Deviation”',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/4-2-mean-or-expected-value-and-standard-deviation',
        details: '著者 Barbara Illowsky・Susan Dean。第2版（2023-12-13刊行）の期待値を値と確率の積の和で求めること、標準偏差が分散の平方根であること、長期的平均の読み方を照合。原文・例題・設問は転載せず、本文・例・図・演習は独自に作成。確認日：2026-12-16。',
      },
      {
        title: 'OpenStax, Introductory Statistics 2e, §5.1 “Continuous Probability Functions”',
        url: 'https://openstax.org/books/introductory-statistics-2e/pages/5-1-continuous-probability-functions',
        details: '著者 Barbara Illowsky・Susan Dean。第2版（2023-12-13刊行）の、密度の下の面積が確率に対応すること、全体の面積が1であること、連続分布の一点確率が0であることを照合。原文・図・例題・設問は転載せず、本文・例・図・演習は独自に作成。確認日：2026-12-16。',
      },
    ],
    credit: '主要な例、数値、図、演習は独自に作成。OpenStaxの参照は概念の確認に限る。',
  },
  normalLesson(sourceRefsFor(['SRC-0021'])),
  {
    availability: 'included',
    lessonId: 'binomial-distribution',
    title: '二項分布',
    domain: 'probability-distributions',
    revision: 3,
    learningObjectives: [
      '固定回数の二値試行で独立性と一定確率を確認し、二項分布を適用できるか判断する。',
      '組合せ数と1通りの確率から点確率を求め、以下・以上と余事象を区別する。',
      '期待値と分散を求め、観測値との違いと単位を説明する。',
    ],
    declaredSectionIds: ['binomial-model', 'point-probability', 'cumulative', 'mean-variance'],
    commonPrerequisites: ['random-variables', 'probability-foundations', 'math-counting'],
    conditionalPrerequisites: [],
    optionalReviews: [],
    sourceItemIds: ['SRC-0022'],
    sourceRefs: sourceRefsFor(['SRC-0022']),
    overview: [
      probabilityParagraph('ある工程から4個を検査します。各製品は互いに独立に、確率0.1で不適合となると仮定します。不適合品は何個見つかりやすいでしょうか。'),
      probabilityParagraph('第1節でモデルの条件を確認し、第2節で点確率、第3節で累積確率、第4節で期待値と分散を求めます。'),
    ],
    sections: [
      {
        sectionId: 'binomial-model', title: '二項分布を使う条件',
        blocks: [
          probabilityParagraph('検査する回数をn、各回で不適合となる確率をpとします。各回は適合か不適合の二値で、互いに独立、pは全回で一定と仮定します。不適合回数をX、実際の個数をkとします。'),
          probabilityFormula('X ～ B(n, p)、nは1以上の整数、0 ≤ p ≤ 1、k = 0, 1, …, n'),
          probabilityParagraph('p=0なら必ずX=0、p=1なら必ずX=nです。独立とは、先行する試行の結果の組合せを知っても、次の結果の確率が変わらないことです。'),
          { kind: 'figureRef', figureId: 'binomial-sequences' },
          probabilityParagraph('非復元抽出では一般に独立性が成り立ちません。10個中1個が不適合なら、各位置の周辺確率は1/10でも、1個目が不適合と分かれば次は0、適合と分かれば次は1/9です。'),
          { kind: 'exerciseSlot', exerciseId: 'model-conditions' },
        ],
      },
      {
        sectionId: 'point-probability', title: 'ちょうど何個かを求める',
        blocks: [
          probabilityParagraph('ちょうどk回となる1通りの並びでは、独立性からpをk回、1−pをn−k回掛けます。不適合となる位置の選び方はnCk通りあり、それぞれ排反です。'),
          probabilityFormula('P(X=k) = nCk × pᵏ × (1−p)ⁿ⁻ᵏ'),
          probabilityParagraph('B(4, 0.1) の1つの不適合を含む特定の並びは0.1×0.9³=0.0729です。位置は4通りなのでP(X=1)=0.2916です。組合せ数を使う前にモデルの条件を確認しましょう。'),
          { kind: 'exerciseSlot', exerciseId: 'point-calculation' },
          { kind: 'exerciseSlot', exerciseId: 'point-reasoning' },
        ],
      },
      {
        sectionId: 'cumulative', title: '以下・以上と余事象',
        blocks: [
          probabilityParagraph('「以下」は境界を含む小さい整数、「以上」は境界を含む大きい整数の点確率を足します。全点の確率の和は1です。'),
          probabilityFormula('P(X≤k) = Σ P(X=i) （i=0,…,k）'),
          probabilityFormula('P(X≥k) = 1−P(X≤k−1)'),
          probabilityParagraph('k=0の以上は確率1で、その余事象には整数がありません。k=nの以下も確率1です。図で条件を変え、選んだ棒と余事象を確かめましょう。'),
          { kind: 'figureRef', figureId: 'binomial-probabilities' },
          { kind: 'exerciseSlot', exerciseId: 'tail-calculation' },
          { kind: 'exerciseSlot', exerciseId: 'tail-reasoning' },
        ],
      },
      {
        sectionId: 'mean-variance', title: '期待値と分散',
        blocks: [
          probabilityParagraph('各回を不適合なら1、適合なら0と数えると、期待値はp、分散はp(1−p)です。独立なn回の合計では期待値と分散をそれぞれ足します。'),
          probabilityFormula('E[X] = np、V[X] = np(1−p)'),
          probabilityParagraph('B(4, 0.1) では期待値は0.4個、分散は0.36個²です。期待値は多数回繰り返したときの平均を表し、1回の検査で端数の個数が出る意味ではありません。p=0または1では分散は0です。'),
          { kind: 'exerciseSlot', exerciseId: 'variance-calculation' },
          { kind: 'exerciseSlot', exerciseId: 'mean-reasoning' },
        ],
      },
    ],
    figures: [
      {
        kind: 'cartesian', figureId: 'binomial-sequences', rendererRef: 'code:binomial-sequences',
        educationalPurpose: '4回の二値試行の並びを不適合回数でまとめ、組合せ数と点確率を結び付ける。',
        variables: [{ name: '不適合回数', unit: '回' }, { name: '並びの確率', unit: '1' }],
        axes: [{ axis: 'x', label: '試行の並び', scale: 'linear' }, { axis: 'y', label: '確率', scale: 'linear' }],
        legend: [{ label: '強調枠', meaning: '選んだ回数になる並び。' }],
        altText: 'n=4、p=0.1の16通りの並びを表示し、選んだ不適合回数の並びを強調します。',
      },
      {
        kind: 'cartesian', figureId: 'binomial-probabilities', rendererRef: 'code:binomial-probabilities',
        educationalPurpose: '点確率と累積確率、余事象を同じ軸の棒で比較する。',
        variables: [{ name: '不適合回数', unit: '個' }, { name: '点確率', unit: '1' }],
        axes: [{ axis: 'x', label: '不適合回数', scale: 'linear' }, { axis: 'y', label: '確率', scale: 'linear' }],
        legend: [{ label: '強調した棒', meaning: '選択した事象に含まれる点確率。' }],
        altText: '試行回数、確率、整数の境界、事象を変えて二項分布と余事象を比較します。',
      },
    ],
    references: [{
      title: 'OpenStax, Introductory Statistics 2e, §4.3 Binomial Distribution',
      url: 'https://openstax.org/books/introductory-statistics-2e/pages/4-3-binomial-distribution',
      details: 'Barbara Illowsky・Susan Dean、第2版。§4.3の二項分布の条件、確率、平均と標準偏差を照合。例題・図・設問は独自に作成。確認日 2026-12-17。',
    }],
  },
  poissonLesson(sourceRefsFor(['SRC-0023'])),
  samplingDistributionsLesson(sourceRefsFor(['SRC-0024'])),
  llnLesson(sourceRefsFor(['SRC-0026'])),
  plannedLesson('inference-basics', 'statistical-analysis', '推定と検定の基礎', '推定と検定、帰無仮説、信頼区間、p値、誤りの意味を説明する。', [], ['population-sample', 'probability-foundations'], ['SRC-0027']),
  plannedLesson('mean-inference', 'statistical-analysis', '母平均の推定・検定', '母平均の区間推定・検定を条件別に選び、計算と結論を解釈する。', ['z', 't', 'large-sample'], ['inference-basics', 'descriptive-statistics', 'sampling-distributions#common'], ['SRC-0028'], [
    { conditionId: 'mean-inference-z-normal-model', methodSectionRef: 'mean-inference#z', condition: '母標準偏差が既知で、正規母集団を仮定するz法を選ぶ場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'mean-inference-t-sampling-distribution', methodSectionRef: 'mean-inference#t', condition: '母標準偏差が未知で、t法を選ぶ場合。', prerequisiteRef: 'sampling-distributions#t' },
    { conditionId: 'mean-inference-t-small-sample-normality', methodSectionRef: 'mean-inference#t', condition: 't法を小標本で使い、母集団の正規性を仮定する場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'mean-inference-large-sample-clt', methodSectionRef: 'mean-inference#large-sample', condition: '大標本近似を使い、標本サイズと近似条件を判断する場合。', prerequisiteRef: 'law-large-numbers-clt' },
  ]),
  plannedLesson('variance-inference', 'statistical-analysis', '1母分散の推定・検定', '1母分散の推定・検定を分布仮定と自由度を明示して解釈する。', ['chi-square'], ['inference-basics', 'descriptive-statistics', 'sampling-distributions#common'], ['SRC-0029'], [
    { conditionId: 'variance-inference-chi-square-distribution', methodSectionRef: 'variance-inference#chi-square', condition: '正規母集団を前提とするカイ二乗法を選ぶ場合。', prerequisiteRef: 'sampling-distributions#chi-square' },
    { conditionId: 'variance-inference-normal-population', methodSectionRef: 'variance-inference#chi-square', condition: '分散推論に正規母集団の仮定を置く場合。', prerequisiteRef: 'normal-distribution' },
  ]),
  plannedLesson('variance-ratio-inference', 'statistical-analysis', '2母分散の比の推定・検定', '2母分散の比の推定・検定を独立性・分布条件とともに扱う。', ['f'], ['variance-inference', 'sampling-distributions#common'], ['SRC-0030'], [
    { conditionId: 'variance-ratio-inference-f-distribution', methodSectionRef: 'variance-ratio-inference#f', condition: '独立な正規母集団の分散比をF法で比較する場合。', prerequisiteRef: 'sampling-distributions#f' },
    { conditionId: 'variance-ratio-inference-normal-populations', methodSectionRef: 'variance-ratio-inference#f', condition: '独立な正規母集団を仮定するF法を選ぶ場合。', prerequisiteRef: 'normal-distribution' },
  ]),
  plannedLesson('mean-difference-inference', 'statistical-analysis', '2母平均差の推定・検定', '独立2標本の母平均差を、等分散・Welch等の方法条件を区別して扱う。', ['pooled-t', 'welch', 'large-sample'], ['mean-inference', 'sampling-distributions#common'], ['SRC-0031'], [
    { conditionId: 'mean-difference-large-sample-clt', methodSectionRef: 'mean-difference-inference#large-sample', condition: '独立2標本の平均差に大標本近似を使う場合。', prerequisiteRef: 'law-large-numbers-clt' },
    { conditionId: 'mean-difference-pooled-t-distribution', methodSectionRef: 'mean-difference-inference#pooled-t', condition: '等分散を仮定するpooled t法を選ぶ場合。', prerequisiteRef: 'sampling-distributions#t' },
    { conditionId: 'mean-difference-pooled-t-normality', methodSectionRef: 'mean-difference-inference#pooled-t', condition: 'pooled t法を小標本で使い、各母集団の正規性を仮定する場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'mean-difference-welch-t-distribution', methodSectionRef: 'mean-difference-inference#welch', condition: '等分散を置かないWelch法を選ぶ場合。', prerequisiteRef: 'sampling-distributions#t' },
    { conditionId: 'mean-difference-welch-normality', methodSectionRef: 'mean-difference-inference#welch', condition: 'Welch法を小標本で使い、各母集団の正規性を仮定する場合。', prerequisiteRef: 'normal-distribution' },
  ]),
  plannedLesson('paired-inference', 'statistical-analysis', '対応データの推定・検定', '対応データを差に変換し、差の平均を推定・検定する。', ['t', 'large-sample'], ['mean-inference', 'descriptive-statistics', 'sampling-distributions#common'], ['SRC-0032'], [
    { conditionId: 'paired-inference-large-sample-clt', methodSectionRef: 'paired-inference#large-sample', condition: '対応差の平均に大標本近似を使う場合。', prerequisiteRef: 'law-large-numbers-clt' },
    { conditionId: 'paired-inference-t-distribution', methodSectionRef: 'paired-inference#t', condition: '対応差にt法を使う場合。', prerequisiteRef: 'sampling-distributions#t' },
    { conditionId: 'paired-inference-t-small-sample-normality', methodSectionRef: 'paired-inference#t', condition: '対応差のt法を小標本で使い、差の正規性を仮定する場合。', prerequisiteRef: 'normal-distribution' },
  ]),
  plannedLesson('proportion-count-inference', 'statistical-analysis', '不適合品率・不適合数の推定・検定', '母不適合品率・不適合数とその2標本比較を、データ型・条件別に扱う。', ['rate', 'count'], ['inference-basics', 'probability-foundations'], ['SRC-0033', 'SRC-0034', 'SRC-0035', 'SRC-0036'], [
    { conditionId: 'proportion-count-rate-binomial-model', methodSectionRef: 'proportion-count-inference#rate', condition: '不適合品率を二項法で推論する場合。', prerequisiteRef: 'binomial-distribution' },
    { conditionId: 'proportion-count-rate-normal-approximation', methodSectionRef: 'proportion-count-inference#rate', condition: '不適合品率に正規近似を使い、期待成功数・失敗数の条件を満たす場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'proportion-count-count-poisson-model', methodSectionRef: 'proportion-count-inference#count', condition: '一定曝露量あたりの不適合数をPoisson法で推論する場合。', prerequisiteRef: 'poisson-distribution' },
  ]),
  plannedLesson('contingency-tests', 'statistical-analysis', '分割表による検定', '分割表で独立性等を検定し、期待度数条件と結論を解釈する。', ['pearson'], ['inference-basics', 'probability-foundations', 'sampling-distributions#common'], ['SRC-0037'], [
    { conditionId: 'contingency-tests-pearson-chi-square', methodSectionRef: 'contingency-tests#pearson', condition: '観測の独立性と期待度数の条件を確認してPearsonのカイ二乗検定を選ぶ場合。', prerequisiteRef: 'sampling-distributions#chi-square' },
  ]),
  plannedLesson('control-charts', 'quality-methods', '管理図', '管理図の目的と限界を説明し、計量・計数の図を条件に応じて選ぶ。', ['basics', 'xbar-r', 'xbar-s', 'x-rs', 'p-np', 'u-c'], ['data-types', 'descriptive-statistics', 'sampling'], ['SRC-0038', 'SRC-0039', 'SRC-0040', 'SRC-0041', 'SRC-0042', 'SRC-0043'], [
    { conditionId: 'control-charts-xbar-r-normal-model', methodSectionRef: 'control-charts#xbar-r', condition: '標準的な限界係数と確率解釈を伴うXbar-R図を使う場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'control-charts-xbar-s-normal-model', methodSectionRef: 'control-charts#xbar-s', condition: '標準的な限界係数と確率解釈を伴うXbar-s図を使う場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'control-charts-x-rs-normal-model', methodSectionRef: 'control-charts#x-rs', condition: '標準的な限界係数と確率解釈を伴うX-Rs図を使う場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'control-charts-p-np-binomial-model', methodSectionRef: 'control-charts#p-np', condition: '不適合品率を二項計数で扱うp図またはnp図を使う場合。', prerequisiteRef: 'binomial-distribution' },
    { conditionId: 'control-charts-u-c-poisson-model', methodSectionRef: 'control-charts#u-c', condition: '単位あたり不適合数をPoisson計数で扱うu図またはc図を使う場合。', prerequisiteRef: 'poisson-distribution' },
  ], [
    { fromRef: 'control-charts', targetRef: 'qc-seven-tools#graphs', context: '管理図の線・軸・記録値の見方を一般的なグラフから復習する場合。' },
  ]),
  plannedLesson('process-capability', 'quality-methods', '工程能力指数', '工程の安定性や分布条件を確認し、選んだ方法の工程能力指数を計算・解釈する。', ['capability'], ['descriptive-statistics', 'sampling'], ['SRC-0044'], [
    { conditionId: 'process-capability-normal-process', methodSectionRef: 'process-capability#capability', condition: '安定した正規工程にCp/Cpkを適用する場合。', prerequisiteRef: 'normal-distribution' },
    { conditionId: 'process-capability-sampling', methodSectionRef: 'process-capability#capability', condition: '安定性の確認に標本データを用いる場合。', prerequisiteRef: 'sampling' },
  ], [
    { fromRef: 'process-capability', targetRef: 'control-charts#basics', context: '工程の安定性を管理図で確認する学習へ戻る場合。管理図を使わない確認方法を排除しない。' },
  ]),
  plannedLesson('sampling-inspection', 'quality-methods', '抜取検査', 'ロット・抽出・判定の関係と計数・計量方式を説明する。', ['purpose', 'types', 'attribute', 'variable'], ['population-sample', 'data-types', 'probability-foundations'], ['SRC-0045', 'SRC-0046', 'SRC-0047', 'SRC-0062', 'SRC-0063'], [
    { conditionId: 'sampling-inspection-attribute-binomial-model', methodSectionRef: 'sampling-inspection#attribute', condition: '計数結果でロットを判定し、採用する計画が二項モデルに基づく場合。', prerequisiteRef: 'binomial-distribution' },
    { conditionId: 'sampling-inspection-variable-normal-model', methodSectionRef: 'sampling-inspection#variable', condition: '計量値でロットを判定し、採用する計画が正規モデルに基づく場合。', prerequisiteRef: 'normal-distribution' },
  ]),
  plannedLesson('experimental-design', 'quality-methods', '実験計画法', '因子・水準・応答・実験単位を定め、1元・2元配置を条件付きで分析する。', ['one-factor', 'two-factor'], ['data-types', 'descriptive-statistics'], ['SRC-0048', 'SRC-0049', 'SRC-0050'], [
    { conditionId: 'experimental-design-one-factor-inference', methodSectionRef: 'experimental-design#one-factor', condition: '一元配置実験で群平均を分散分析により比較する場合。', prerequisiteRef: 'inference-basics' },
    { conditionId: 'experimental-design-one-factor-f-distribution', methodSectionRef: 'experimental-design#one-factor', condition: '一元配置実験の群平均比較でF分布を用いる場合。残差の独立性・分散・分布条件も確認する。', prerequisiteRef: 'sampling-distributions#f' },
    { conditionId: 'experimental-design-two-factor-inference', methodSectionRef: 'experimental-design#two-factor', condition: '二元配置実験で主効果または交互作用を推論する場合。', prerequisiteRef: 'inference-basics' },
    { conditionId: 'experimental-design-two-factor-f-distribution', methodSectionRef: 'experimental-design#two-factor', condition: '二元配置実験でF分布を用いる場合。実験配置と誤差の条件も確認する。', prerequisiteRef: 'sampling-distributions#f' },
  ], [
    { fromRef: 'experimental-design', targetRef: 'qc-seven-tools#graphs', context: '因子・応答を図で比べる例を復習する場合。' },
  ]),
  plannedLesson('correlation', 'statistical-analysis', '相関係数', '相関係数の意味・計算・限界を説明する。', [], ['data-types#types', 'descriptive-statistics'], ['SRC-0051'], [], [
    { fromRef: 'correlation', targetRef: 'qc-seven-tools#scatter', context: '相関係数の前に散布図で二変数の関係を確認する場合。' },
  ]),
  plannedLesson('serial-correlation', 'statistical-analysis', '系列相関', '時系列順の相関が独立観測の前提に与える影響を説明する。', [], ['correlation'], ['SRC-0052']),
  plannedLesson('simple-regression', 'statistical-analysis', '単回帰分析', '単回帰式と残差の基本を説明し、推論を行う場合は方法条件を確認する。', ['anova', 'residuals'], ['correlation', 'math-algebra-sigma'], ['SRC-0053', 'SRC-0054', 'SRC-0055'], [
    { conditionId: 'simple-regression-anova-inference', methodSectionRef: 'simple-regression#anova', condition: '回帰の推論を行う場合。', prerequisiteRef: 'inference-basics' },
    { conditionId: 'simple-regression-anova-common-distribution', methodSectionRef: 'simple-regression#anova', condition: '回帰推論の標本分布に共通する考え方を用いる場合。', prerequisiteRef: 'sampling-distributions#common' },
    { conditionId: 'simple-regression-anova-t-distribution', methodSectionRef: 'simple-regression#anova', condition: '回帰係数の区間推定・t検定を行い、残差条件を確認する場合。', prerequisiteRef: 'sampling-distributions#t' },
    { conditionId: 'simple-regression-anova-f-distribution', methodSectionRef: 'simple-regression#anova', condition: 'モデル全体のF検定を行い、残差条件を確認する場合。', prerequisiteRef: 'sampling-distributions#f' },
  ], [
    { fromRef: 'simple-regression', targetRef: 'qc-seven-tools#scatter', context: '回帰式を読む前に散布図で関係・外れ値候補を確認する場合。' },
  ]),
]

const ratiosPercentagesExerciseRevisions = new Map([
  ['comparing', 2],
  ['comparison-calculation', 2],
  ['comparison-judgment', 2],
  ['rate-unit-calculation', 2],
  ['rounding-judgment', 2],
])

const statisticsExerciseRevisions = new Map([
  ['comprehensive-variance-comparison', 3],
  ['data-transformation-add-constant', 3],
  ['data-transformation-unit', 3],
  ['unbiased-variance-mean-and-sum', 3],
  ['unbiased-variance-denominator', 3],
  ['unbiased-variance-conditions', 4],
])

/** @type {Record<string, string>} */
const samplingExerciseSectionIds = {
  'error-cause-classification': 'error',
  'sample-size-and-bias': 'error',
  'proportional-allocation-inline': 'design',
  'systematic-sampling-periodicity': 'design',
}

/** @param {string} exerciseId @returns {string} */
function mathAlgebraSigmaSectionId(exerciseId) {
  switch (exerciseId) {
    case 'summation-range': return 'sigma'
    case 'expression-reading':
    case 'solve-for-measurement': return 'expressions'
    case 'square-order':
    case 'first-error': return 'square-order'
    case 'mean-deviation-sum': return 'descriptive-statistics-bridge'
    default: throw new Error(`Unknown math-algebra-sigma exercise: ${exerciseId}`)
  }
}

/** @type {import('./lesson-contract.mjs').ExerciseCatalog} */
const exerciseCatalog = {
  categories: [
    ...descriptiveStatisticsExerciseCategories.map(({ id, title, typeIds }) => ({
      lessonId: 'descriptive-statistics',
      categoryId: id,
      title,
      exerciseIds: [...typeIds],
    })),
    ...ratiosPercentagesIndependentCategories.map(({ id, title, exerciseIds }) => ({
      lessonId: 'math-ratios-percentages',
      categoryId: id,
      title,
      exerciseIds: [...exerciseIds],
    })),
    { lessonId: 'probability-foundations', categoryId: 'probability-judgment', title: '確率の使い分けの判断', exerciseIds: ['probability-judgment'] },
    { lessonId: 'probability-foundations', categoryId: 'probability-calculation', title: '確率の計算', exerciseIds: ['probability-union-calculation', 'probability-stage-calculation'] },
    { lessonId: 'math-counting', categoryId: 'counting-judgment', title: '数え方の判断', exerciseIds: ['counting-decision'] },
    { lessonId: 'math-counting', categoryId: 'counting-calculation', title: '順列・組合せの計算', exerciseIds: ['counting-calculation'] },
    { lessonId: 'population-sample', categoryId: 'role-identification', title: '役割の同定', exerciseIds: ['role-identification'] },
    ...samplingIndependentCategories.map(({ id, title, exerciseIds }) => ({
      lessonId: 'sampling',
      categoryId: id,
      title,
      exerciseIds: [...exerciseIds],
    })),
    ...randomVariablesIndependentCategories.map(({ id: categoryId, title, exerciseIds }) => ({
      lessonId: 'random-variables',
      categoryId,
      title,
      exerciseIds: [...exerciseIds],
    })),
    ...poissonCategories.map(({ id: categoryId, title, exerciseIds }) => ({ lessonId: 'poisson-distribution', categoryId, title, exerciseIds })),
    ...normalCategories.map(({ id: categoryId, title, exerciseIds }) => ({ lessonId: 'normal-distribution', categoryId, title, exerciseIds })),
    ...llnCategories.map(({ id: categoryId, title, exerciseIds }) => ({ lessonId: 'law-large-numbers-clt', categoryId, title, exerciseIds })),
    ...samplingDistributionCategories.map(({ id: categoryId, title, exerciseIds }) => ({ lessonId: 'sampling-distributions', categoryId, title, exerciseIds })),
    ...binomialCategories.map(({ id: categoryId, title, exerciseIds }) => ({
      lessonId: 'binomial-distribution', categoryId, title, exerciseIds,
    })),
  ],
  generators: [
    {
      generatorId: 'data-types-cases',
      types: [{ typeId: 'defect-aggregation', mode: 'index', minimum: 0, maximum: 2 }],
    },
    {
      generatorId: 'population-sample-cases',
      types: populationSampleExerciseIds.map((typeId) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: typeId === 'role-identification' ? 5 : 0,
      })),
    },
    {
      generatorId: 'sampling-inline',
      types: samplingInlineExerciseIds.map((typeId) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: 0,
      })),
    },
    {
      generatorId: 'sampling-independent',
      types: samplingIndependentCategories.map(({ typeId }) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: 2,
      })),
    },
    {
      generatorId: 'math-ratios-percentages-inline',
      types: Object.entries(ratiosPercentagesExerciseDefinitions).map(([typeId, definition]) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: definition.count - 1,
      })),
    },
    {
      generatorId: 'math-counting-inline',
      types: mathCountingInlineExerciseIds.map((typeId) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: 0,
      })),
    },
    {
      generatorId: 'math-counting-independent',
      types: [
        { typeId: 'counting-decision', mode: /** @type {'index'} */ ('index'), minimum: 0, maximum: mathCountingDecisionCount - 1 },
        { typeId: 'counting-calculation', mode: /** @type {'seed'} */ ('seed'), minimum: 0, maximum: 0xffffffff },
      ],
    },
    {
      generatorId: 'math-arithmetic-inline',
      types: Object.entries(mathArithmeticExerciseDefinitions).map(([typeId, definition]) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: definition.count - 1,
      })),
    },
    {
      generatorId: 'math-powers-roots-inline',
      types: Object.entries(mathPowersRootsExerciseDefinitions).map(([typeId, definition]) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: definition.count - 1,
      })),
    },
    {
      generatorId: 'math-algebra-sigma-inline',
      types: Object.entries(mathAlgebraSigmaExerciseDefinitions).map(([typeId, definition]) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: definition.count - 1,
      })),
    },
    {
      generatorId: 'math-ratios-percentages-independent',
      types: ratiosPercentagesIndependentGeneratorTypes.map((type) => ({ ...type })),
    },
    {
      generatorId: 'probability-foundations-independent',
      types: probabilityFoundationsGeneratorTypes.map((type) => ({ ...type })),
    },
    {
      generatorId: 'random-variables-independent',
      types: randomVariablesGeneratorTypes.map((type) => ({ ...type })),
    },
    { generatorId: 'poisson-independent', types: poissonTypes.map((type) => ({ ...type, mode: /** @type {'index' | 'seed'} */ (type.mode) })) },
    { generatorId: 'normal-independent', types: normalTypes },
    { generatorId: 'lln-independent', types: llnTypes },
    { generatorId: 'sampling-distributions-independent', types: samplingDistributionTypes },
    { generatorId: 'binomial-independent', types: binomialTypes.map((type) => ({
      ...type, mode: /** @type {'index' | 'seed'} */ (type.mode),
    })) },
    {
      generatorId: 'descriptive-statistics-inline',
      types: Object.entries(previewExerciseDefinitions).map(([typeId, definition]) => ({
        typeId,
        mode: /** @type {'index'} */ ('index'),
        minimum: 0,
        maximum: definition.count - 1,
      })),
    },
    {
      generatorId: 'descriptive-statistics-independent',
      types: descriptiveStatisticsExerciseCategories.flatMap(({ typeIds }) => typeIds.map((typeId) => ({
        typeId,
        mode: /** @type {'seed'} */ ('seed'),
        minimum: 0,
        maximum: 0xffffffff,
      }))),
    },
  ],
  definitions: [
    {
      lessonId: 'data-types',
      exerciseId: 'identify-observation-unit',
      revision: 6,
      placement: { kind: 'section', sectionId: 'observation-unit' },
      generation: {
        kind: 'fixed',
        question: {
          display: {
            prompt: '一覧には検査した製品をすべて載せ、明細には基準を超えた傷をすべて載せています。2つの表を読み、明細の1行が表すもの、製品番号が重複する理由、明細にない製品、検査総数について正しいものを選んでください。',
            table: [
              {
                caption: '検査対象の製品一覧（1行＝製品1個）',
                rowHeaderLabel: '製品番号',
                columnLabels: ['見つかった傷（件）'],
                rows: [
                  { label: 'P-01', values: [2] }, { label: 'P-02', values: [1] }, { label: 'P-03', values: [1] },
                  { label: 'P-04', values: [0] }, { label: 'P-05', values: [1] },
                ],
              },
              {
                caption: '基準を超えた傷の明細',
                rowHeaderLabel: '傷番号',
                columnLabels: ['製品番号'],
                rows: [
                  { label: '傷1', values: ['P-01'] }, { label: '傷2', values: ['P-01'] }, { label: '傷3', values: ['P-03'] },
                ],
              },
            ],
            response: { type: 'choice', choices: [
              { id: 'choice-0', text: '明細の1行は検査した製品1個。P-01の2行は同じ製品を2回検査した記録。明細にないP-02・P-05の傷は基準内で、P-04には傷がない。検査総数は一覧の5個。' },
              { id: 'choice-1', text: '明細の1行は基準を超えた傷1件。P-01の2行は該当する傷2件の記録。明細にないP-02・P-05の傷は基準内で、P-04には傷がない。検査総数は一覧の5個。' },
              { id: 'choice-2', text: '明細の1行は基準を超えた傷1件。P-01の2行は該当する傷2件の記録。明細にないP-02・P-04・P-05は検査していない。検査総数は明細に現れる2個。' },
              { id: 'choice-3', text: '明細の1行は基準を超えた傷1件。P-01の2行は該当する傷2件の記録。明細にないP-02・P-04・P-05は検査したが、どれも傷がなかった。検査総数は一覧の5個。' },
            ] },
            reviewSectionRefs: ['data-types#observation-unit'],
          },
          evaluation: { type: 'choice', correctChoiceId: 'choice-1' },
          solution: {
            steps: [
              '検査対象一覧から、検査した製品は5個です。',
              '明細は基準を超えた傷だけを1件1行で載せるので、P-01は2行、P-03は1行です。',
              '一覧と比べると、P-02とP-05の傷は基準内、P-04には傷がありません。',
            ],
            explanation: '明細の行数は基準を超えた傷の件数を表し、検査した製品数は表しません。明細を読むときは、1行が何か、どの条件で行を選んだかを確かめます。',
            choiceFeedback: [
              { choiceId: 'choice-0', misconception: 'この選択肢は、明細の1行を製品と読んでいます。同じ製品番号が繰り返されるのは、1製品に基準を超えた傷が複数あるためです。', reviewSectionRefs: ['data-types#observation-unit'] },
              { choiceId: 'choice-2', misconception: 'この選択肢は、明細に行がないことを「検査していない」と読んでいます。明細は基準を超えた傷だけを載せるので、検査対象は一覧で確かめます。', reviewSectionRefs: ['data-types#observation-unit'] },
              { choiceId: 'choice-3', misconception: 'この選択肢は、明細に行がない理由をすべて同じとみなしています。一覧ではP-02とP-05にも傷が1件ずつあり、基準内のため明細に載っていません。', reviewSectionRefs: ['data-types#observation-unit'] },
            ],
          },
        },
      },
    },
    {
      lessonId: 'data-types',
      exerciseId: 'defect-aggregation',
      revision: 8,
      placement: { kind: 'section', sectionId: 'counting' },
      generation: {
        kind: 'index',
        generatorId: 'data-types-cases',
        typeId: 'defect-aggregation',
        minimum: 0,
        maximum: 2,
      },
    },
    {
      lessonId: 'data-types',
      exerciseId: 'classify-record',
      revision: 6,
      placement: { kind: 'section', sectionId: 'types' },
      generation: {
        kind: 'fixed',
        question: {
          display: {
            prompt: '検査した5個をすべて、1製品1行で記録しました。適合状態コードは0＝適合、1＝不適合です。この問題の検査記録から、長さ、基準を超えた傷の件数、適合状態コードの分類と、コードの合計の意味を正しく説明しているものを選んでください。',
            table: {
              caption: '分類を確認する検査記録（1行＝製品1個）',
              rowHeaderLabel: '製品番号',
              columnLabels: ['長さ（mm・整数記録）', '基準を超えた傷（件）', '適合状態コード（0／1）'],
              rows: [
                { label: 'Q-01', values: [14, 0, 0] }, { label: 'Q-02', values: [11, 2, 1] },
                { label: 'Q-03', values: [16, 1, 1] }, { label: 'Q-04', values: [15, 0, 0] },
                { label: 'Q-05', values: [11, 3, 1] },
              ],
            },
            response: { type: 'choice', choices: [
              { id: 'choice-0', text: '長さは整数で記録した計数値、基準を超えた傷の件数は計数値、適合状態コードはカテゴリ。コードの合計3は不適合品数（3個）。' },
              { id: 'choice-1', text: '長さは計量値、基準を超えた傷の件数は計数値、適合状態コードは数値なので計量値。コードの合計3は不適合品数（3個）。' },
              { id: 'choice-2', text: '長さは計量値、基準を超えた傷の件数は計数値、適合状態コードはカテゴリ。コードの合計3は不適合数（3件）。' },
              { id: 'choice-3', text: '長さは計量値、基準を超えた傷の件数は計数値、適合状態コードはカテゴリ。コードの合計3は不適合品数（3個）。' },
            ] },
            reviewSectionRefs: ['data-types#types'],
          },
          evaluation: { type: 'choice', correctChoiceId: 'choice-3' },
          solution: {
            steps: [
              '長さは測った値です。整数mmへの丸めは記録の細かさを変えるだけです。',
              '基準を超えた傷の件数は数えた値、適合状態コードは判定を表すカテゴリです。',
              '適合状態コードの合計は 0 + 1 + 1 + 0 + 1 = 3 です。この表の各不適合品は1回ずつ1として現れるので、不適合品数は3個です。',
            ],
            explanation: 'この表では検査した全製品を1製品1行で記録しています。不適合品のQ-02、Q-03、Q-05はそれぞれ1回ずつ1として現れるため、合計3は検査全体の不適合品数3個を表します。',
            choiceFeedback: [
              { choiceId: 'choice-0', misconception: 'この選択肢は、記録の細かさで長さを分類しています。整数に丸めても、長さは測った量です。', reviewSectionRefs: ['data-types#types'] },
              { choiceId: 'choice-1', misconception: 'この選択肢は、数字で書かれていることを量の根拠にしています。0/1は適合・不適合という判定を表すコードです。', reviewSectionRefs: ['data-types#types'] },
              { choiceId: 'choice-2', misconception: 'この選択肢は、コードの合計を傷の件数と読んでいます。この表では、コードの合計は不適合品数（3個）です。不適合数は基準を超えた傷の列を合計した6件です。', reviewSectionRefs: ['data-types#types'] },
            ],
          },
        },
      },
    },
    ...Object.entries(mathArithmeticExerciseDefinitions).map(([exerciseId, definition]) => ({
      lessonId: 'math-arithmetic',
      exerciseId,
      revision: 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: exerciseId },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-arithmetic-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: definition.count - 1,
      },
    })),
    ...Object.entries(mathPowersRootsExerciseDefinitions).map(([exerciseId, definition]) => ({
      lessonId: 'math-powers-roots',
      exerciseId,
      revision: exerciseId === 'square-roots-check' || exerciseId === 'units-review-check' ? 2 : 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: exerciseId === 'squares-check'
        ? 'powers-roots' : exerciseId === 'square-roots-check' ? 'square-roots'
          : exerciseId === 'sign-parens-check' ? 'sign-parens' : 'units' },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-powers-roots-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: definition.count - 1,
      },
    })),
    ...Object.entries(mathAlgebraSigmaExerciseDefinitions).map(([exerciseId, definition]) => ({
      lessonId: 'math-algebra-sigma',
      exerciseId,
      revision: exerciseId === 'summation-range' || exerciseId === 'square-order' ? 2 : 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: mathAlgebraSigmaSectionId(exerciseId) },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-algebra-sigma-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: definition.count - 1,
      },
    })),
    ...Object.entries(mathCountingInlineExerciseSectionIds).map(([exerciseId, sectionId]) => ({
      lessonId: 'math-counting',
      exerciseId,
      revision: 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-counting-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: 0,
      },
    })),
    ...Object.entries(ratiosPercentagesExerciseDefinitions).map(([exerciseId, definition]) => ({
      lessonId: 'math-ratios-percentages',
      exerciseId,
      revision: ratiosPercentagesExerciseRevisions.get(exerciseId) ?? 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: exerciseId },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-ratios-percentages-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: definition.count - 1,
      },
    })),
    ...Object.entries(previewExerciseDefinitions).map(([exerciseId, definition]) => ({
      lessonId: 'descriptive-statistics',
      exerciseId,
      revision: 3,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: exerciseId },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'descriptive-statistics-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: definition.count - 1,
      },
    })),
    ...descriptiveStatisticsExerciseCategories.flatMap(({ id: categoryId, typeIds }) => typeIds.map((exerciseId) => ({
      lessonId: 'descriptive-statistics',
      exerciseId,
      revision: statisticsExerciseRevisions.get(exerciseId) ?? 2,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId },
      generation: {
        kind: /** @type {'seed'} */ ('seed'),
        generatorId: 'descriptive-statistics-independent',
        typeId: exerciseId,
        minimum: 0,
        maximum: 0xffffffff,
      },
    }))),
    ...ratiosPercentagesIndependentCategories.flatMap(({ id: categoryId, numericId, choiceId, choiceCount }) => [
      {
        lessonId: 'math-ratios-percentages',
        exerciseId: numericId,
        revision: ratiosPercentagesExerciseRevisions.get(numericId) ?? 1,
        placement: { kind: /** @type {'category'} */ ('category'), categoryId },
        generation: {
          kind: /** @type {'seed'} */ ('seed'),
          generatorId: 'math-ratios-percentages-independent',
          typeId: numericId,
          minimum: 0,
          maximum: 0xffffffff,
        },
      },
      {
        lessonId: 'math-ratios-percentages',
        exerciseId: choiceId,
        revision: ratiosPercentagesExerciseRevisions.get(choiceId) ?? 1,
        placement: { kind: /** @type {'category'} */ ('category'), categoryId },
        generation: {
          kind: /** @type {'index'} */ ('index'),
          generatorId: 'math-ratios-percentages-independent',
          typeId: choiceId,
          minimum: 0,
          maximum: choiceCount - 1,
        },
      },
    ]),
    ...probabilityFoundationsFixedExerciseDefinitions,
    ...probabilityFoundationsGeneratorTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'probability-foundations',
      exerciseId: typeId,
      revision: typeId === 'probability-judgment' ? 1 : 2,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: typeId === 'probability-judgment'
        ? 'probability-judgment' : 'probability-calculation' },
      generation: {
        kind: /** @type {'index' | 'seed'} */ (mode),
        generatorId: 'probability-foundations-independent',
        typeId,
        minimum,
        maximum,
      },
    })),
    ...randomVariablesGeneratorTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'random-variables',
      exerciseId: typeId,
      revision: typeId === 'derive-variance' ? 3 : typeId === 'known-mean-variance' ? 2 : 1,
      placement: {
        kind: /** @type {'category'} */ ('category'),
        categoryId: typeId === 'distribution-judgment' ? 'distribution-judgment' : 'expectation-variance-calculation',
      },
      generation: {
        kind: /** @type {'index' | 'seed'} */ (mode),
        generatorId: 'random-variables-independent',
        typeId,
        minimum,
        maximum,
      },
    })),
    {
      lessonId: 'math-counting',
      exerciseId: 'counting-decision',
      revision: 1,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: 'counting-judgment' },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'math-counting-independent',
        typeId: 'counting-decision',
        minimum: 0,
        maximum: mathCountingDecisionCount - 1,
      },
    },
    {
      lessonId: 'math-counting',
      exerciseId: 'counting-calculation',
      revision: 1,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: 'counting-calculation' },
      generation: {
        kind: /** @type {'seed'} */ ('seed'),
        generatorId: 'math-counting-independent',
        typeId: 'counting-calculation',
        minimum: 0,
        maximum: 0xffffffff,
      },
    },
    ...populationSampleExerciseIds.map((exerciseId) => ({
      lessonId: 'population-sample',
      exerciseId,
      revision: 1,
      placement: exerciseId === 'role-identification'
        ? { kind: /** @type {'category'} */ ('category'), categoryId: 'role-identification' }
        : { kind: /** @type {'section'} */ ('section'), sectionId: exerciseId === 'identify-population'
          ? 'population'
          : exerciseId === 'identify-sampling-unit' ? 'sample-unit'
            : exerciseId === 'sample-mean' || exerciseId === 'parameter-or-statistic' ? 'parameter-statistic'
              : 'estimation-target' },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'population-sample-cases',
        typeId: exerciseId,
        minimum: 0,
        maximum: exerciseId === 'role-identification' ? 5 : 0,
      },
    })),
    ...samplingInlineExerciseIds.map((exerciseId) => ({
      lessonId: 'sampling',
      exerciseId,
      revision: 1,
      placement: { kind: /** @type {'section'} */ ('section'), sectionId: samplingExerciseSectionIds[exerciseId] },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'sampling-inline',
        typeId: exerciseId,
        minimum: 0,
        maximum: 0,
      },
    })),
    ...randomVariablesInlineExerciseDefinitions,
    ...poissonTypes.map(({ typeId, mode, minimum, maximum }) => ({ lessonId: 'poisson-distribution', exerciseId: typeId, revision: 1,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: typeId === 'poisson-judgment' ? 'poisson-judgment' : 'poisson-calculation' },
      generation: { kind: /** @type {'index' | 'seed'} */ (mode), generatorId: 'poisson-independent', typeId, minimum, maximum } })),
    ...binomialInlineDefinitions,
    ...poissonInlineDefinitions,
    ...normalInlineDefinitions,
    ...llnInlineDefinitions,
    ...samplingDistributionInlineDefinitions,
    ...samplingDistributionTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'sampling-distributions', exerciseId: typeId, revision: mode === 'seed' ? 5 : 3,
      ...(mode === 'seed' ? { answerEditPolicy: /** @type {'clear-feedback'} */ ('clear-feedback') } : {}),
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: samplingDistributionCategories.find(category => category.exerciseIds.includes(typeId))?.id ?? '' },
      generation: { kind: /** @type {'index' | 'seed'} */ (mode), generatorId: 'sampling-distributions-independent', typeId, minimum, maximum },
    })),
    ...llnTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'law-large-numbers-clt', exerciseId: typeId, revision: typeId === 'lln-judgment' ? 2 : 1,
      ...(typeId === 'lln-judgment' ? {} : { answerEditPolicy: /** @type {'clear-feedback'} */ ('clear-feedback') }),
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: typeId === 'lln-judgment' ? 'lln-judgment' : 'lln-calculation' },
      generation: { kind: /** @type {'index' | 'seed'} */ (mode), generatorId: 'lln-independent', typeId, minimum, maximum },
    })),
    ...normalTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'normal-distribution', exerciseId: typeId, revision: 1,
      ...(typeId === 'normal-judgment' ? {} : { answerEditPolicy: /** @type {'clear-feedback'} */ ('clear-feedback') }),
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: typeId === 'normal-judgment' ? 'normal-judgment' : 'normal-calculation' },
      generation: { kind: /** @type {'index' | 'seed'} */ (mode), generatorId: 'normal-independent', typeId, minimum, maximum },
    })),
    ...binomialTypes.map(({ typeId, mode, minimum, maximum }) => ({
      lessonId: 'binomial-distribution', exerciseId: typeId, revision: 1,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId: typeId === 'binomial-judgment' ? 'binomial-judgment' : 'binomial-calculation' },
      generation: {
        kind: /** @type {'index' | 'seed'} */ (mode), generatorId: 'binomial-independent',
        typeId, minimum, maximum,
      },
    })),
    ...samplingIndependentCategories.map(({ id: categoryId, exerciseIds, typeId }) => ({
      lessonId: 'sampling',
      exerciseId: exerciseIds[0],
      revision: 1,
      placement: { kind: /** @type {'category'} */ ('category'), categoryId },
      generation: {
        kind: /** @type {'index'} */ ('index'),
        generatorId: 'sampling-independent',
        typeId,
        minimum: 0,
        maximum: 2,
      },
    })),
  ],
}

/** @type {LessonRegistry} */
export const lessonRegistry = {
  curriculumRevision: 18,
  officialSourceItemIds: Array.from({ length: 64 }, (_, index) => `SRC-${String(index + 1).padStart(4, '0')}`),
  sources: sourceDocuments,
  lessons,
  exerciseCatalog,
}
