import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { deriveCourseProgress } from '../src/course-progress.mjs'
import { parseLearningBackup, serializeLearningBackup } from '../src/backup.mjs'
import {
  appendPracticeResult,
  getPracticeCategories,
  PRACTICE_RESULTS_KEY,
  readPracticeResults,
} from '../src/practice-results.mjs'
import {
  ratiosPercentagesIndependentCategories,
  ratiosPercentagesIndependentInternals,
  ratiosPercentagesExerciseDefinitions as definitions,
  ratiosPercentagesExerciseInternals,
} from '../src/math-ratios-percentages-exercises.mjs'

const LESSON = 'math-ratios-percentages'
const SECTIONS = ['ratio', 'reverse', 'comparing', 'rate-units', 'rounding-zero']
const bodyPairs = new Set(['3/50', '6/200', '15/750', '24/1000', '7/300', '4/50', '16/750', '5/100', '20/400'])
const bodyReverseCases = new Set(['3|6|50', '2.6|2|130'])
const bodyComparingRows = new Set(['15:750|3:50|6:200'])
const bodyRoundingCases = new Set(['7|300|12000'])

const independentChoiceOracle = {
  ratio: [
    {
      semanticCase: 'ratio.part-whole-from-context',
      prompt: /ロットから製品 12 個.*今回検査した 12 個における不適合品率/u, correctIndex: 0,
      correct: /部分は 3 個、全体は抽出した 12 個/u,
      numericCase: { quantity: 'defect-rate', unit: '%', inputSignature: '3|12' },
      optionChecks: [/部分は 3 個.*抽出した 12 個/u, /適合した 9 個.*抽出した 12 個/u,
        /部分は抽出した 12 個.*不適合品 3 個/u, /不適合品 3 個.*適合した 9 個/u],
      steps: [/不適合品が占める割合/u, /部分は 3 個.*全体は抽出した 12 個/u],
      explanation: /部分を基準となる全体/u,
      feedback: { 1: /不適合品ではなく適合品を分子/u, 2: /部分と全体を逆/u, 3: /適合品 9 個.*分母/u },
    },
    {
      semanticCase: 'ratio.ordered-pair-and-quotient',
      prompt: /A 部品は 6 個、B 部品は 10 個/u, correctIndex: 0,
      correct: /A : B は 6 : 10、A ÷ B は 0\.6/u,
      numericCase: { quantity: 'ratio-quotient', unit: '小数', inputSignature: '6|10' },
      optionChecks: [/6 : 10.*0\.6/u, /10 : 6.*0\.6/u, /6 : 10.*1\.6/u, /6 : 10.*6\.0/u],
      steps: [/比 A : B/u, /6 ÷ 10 = 0\.6/u],
      explanation: /比は順序を保/u,
      feedback: { 1: /比の順序/u, 2: /6 \+ 10 = 16.*1\.6.*商 0\.6/u, 3: /割り算をせず/u },
    },
    {
      semanticCase: 'ratio.zero-numerator-and-denominator',
      prompt: /0 : 32 と 64 : 0/u, correctIndex: 0,
      correct: /0 ÷ 32 = 0.*64 ÷ 0 は計算できない/u,
      numericCase: { quantity: 'quotient-definedness', unit: '小数', inputSignature: '0|32|64|0' },
      optionChecks: [/0 ÷ 32 = 0.*64 ÷ 0 は計算できない/u, /0 ÷ 32 は定義できず、64 ÷ 0 は 0/u,
        /0 : 32 は.*64 : 0 は書けず.*64 ÷ 0 は定義できない/u, /0 : 32 は書けず.*64 : 0.*64 ÷ 0.*1/u],
      steps: [/2 量の組として書け/u, /0 ÷ 32 は 0.*64 ÷ 0/u],
      explanation: /分母が 0 でない/u,
      feedback: { 1: /0 ÷ 32 は分母が正.*64 ÷ 0/u, 2: /64 : 0 も.*書け/u, 3: /0 : 32 は書け.*64 ÷ 0/u },
    },
    {
      semanticCase: 'ratio.base-rate-over-100',
      prompt: /生産数は 135 %/u, correctIndex: 0,
      correct: /1\.35 倍/u,
      numericCase: { quantity: 'base-quantity-multiple', unit: '倍', inputSignature: '135|100' },
      optionChecks: [/今月は前月の 1\.35 倍.*基準量を超える/u, /今月は前月の 0\.35 倍.*超えない/u,
        /135 個多く.*単位は個/u, /全体の一部.*100 % を超えない/u],
      steps: [/135 % = 135 ÷ 100 = 1\.35/u, /基準量の 1\.35 倍/u],
      explanation: /基準量に対する比/u,
      feedback: { 1: /35 % 分だけ/u, 2: /個数の差/u, 3: /全体の一部.*100 % 以下/u },
    },
    {
      semanticCase: 'ratio.equivalent-ratio-scaling',
      prompt: /比は 5 : 8.*個数を 3 倍/u, correctIndex: 0,
      correct: /15 : 24 は 5 : 8 と同じ比/u,
      numericCase: { quantity: 'equivalent-ratio', unit: '比', inputSignature: '5|8|3' },
      optionChecks: [/15 : 24.*5 : 8.*両方を 3 倍/u, /15 : 24.*別の比.*前の量だけ/u,
        /15 : 24.*8 : 5.*順序を逆/u, /15 : 24.*3 : 8.*前の量だけ/u],
      steps: [/5 : 8.*3 倍.*15 : 24/u, /両方を 3 で割ると 5 : 8/u],
      explanation: /前後の量を同じ数/u,
      feedback: { 1: /前後の両方を 3 倍/u, 2: /順序を保ちます/u, 3: /両方を同じ数で割/u },
    },
    {
      semanticCase: 'ratio.whole-is-100-percent',
      prompt: /製品 40 個がすべて不適合/u, correctIndex: 2,
      correct: /100 %.*不適合品数と全体が同じ/u,
      numericCase: { quantity: 'defect-rate', unit: '%', inputSignature: '40|40' },
      optionChecks: [/0 %.*全体に含まれていない/u, /40 %.*全体の数/u,
        /100 %.*不適合品数と全体が同じ/u, /定義できない.*分母も分子も 40 個/u],
      steps: [/40 ÷ 40 = 1/u, /1 × 100 = 100 %/u],
      explanation: /部分と全体が同じ正の個数/u,
      feedback: { 0: /0 個の場合/u, 1: /40 個は個数/u, 3: /正の 40 個/u },
    },
  ],
  reverse: [
    {
      semanticCase: 'reverse.exact-zero-rate-no-total',
      prompt: /正の個数.*不適合品は 0 個.*丸め前の正確な.*0 %/u, correctIndex: 2,
      correct: /検査数は決められず/u,
      numericCase: { quantity: 'inspection-count-identifiability', unit: '個', inputSignature: '0|0|positive-whole' },
      optionChecks: [/検査数は 0 個.*定義できる/u, /検査数は 1 個.*0 %/u,
        /検査数は決められず.*0 %/u, /検査数は 100 個.*0 %/u],
      steps: [/0 % = 0 ÷ 検査数/u, /正なら.*値は一つに定まりません/u],
      explanation: /正の検査数のどれ/u,
      feedback: { 0: /正の検査数でも不適合品が 0 個/u, 1: /1 個とは限りません/u, 3: /100 個とする条件/u },
    },
    {
      semanticCase: 'reverse.rounded-rate-ambiguous-total',
      prompt: /7 個.*3\.5 %.*小数第 1 位までに丸め/u, correctIndex: 1,
      correct: /丸め前の割合が不明/u,
      numericCase: { quantity: 'inspection-count-identifiability', unit: '個', inputSignature: '7|3.5|rounded-1-digit' },
      optionChecks: [/丸め前の割合と同じ.*200 個/u, /丸め前の割合が不明/u,
        /3\.5 % は 3\.5 個.*7 個/u, /丸めた値.*100 個/u],
      steps: [/3\.45 % 以上 3\.55 % 未満/u, /一つに決められません/u],
      explanation: /丸めの前にあった値の範囲/u,
      feedback: { 0: /唯一の検査数とは限りません/u, 2: /3\.5 % は個数/u, 3: /100 個は.*決まりません/u },
    },
    {
      semanticCase: 'reverse.expected-count-is-not-observed-count',
      prompt: /145 個に対する 3 %.*4\.35 個/u, correctIndex: 1,
      correct: /計算上は 4\.35 個、実際の個数は整数/u,
      numericCase: { quantity: 'expected-defect-count', unit: '個', inputSignature: '4.35|3|145' },
      optionChecks: [/観測した個数として 4\.35 個/u,
        /4\.35 個.*実際の個数は整数/u, /見込み値は使えない/u,
        /4\.35 個を 4 個に丸め.*観測した個数/u],
      steps: [/割合を小数に直すと 0\.03/u, /145 × 0\.03 = 4\.35 個.*計算上の見込み/u, /4\.4 個.*実際に数えた個数は整数/u],
      explanation: /計算上の見込みと実際に観測した個数/u,
      feedback: { 0: /実際に観測した個数/u, 2: /計算上の見込みは整数/u, 3: /実際に観測した個数を特定/u },
    },
  ],
  comparing: [
    {
      semanticCase: 'comparing.choose-count-for-rework',
      prompt: /手直しに必要な不適合品の個数/u, correctIndex: 0,
      correct: /各群の不適合品数を数/u,
      steps: [/問いは手直しする対象の個数/u, /不適合品数は個数/u],
      explanation: /何を決めるため/u,
      feedback: { 1: /率は検査数の違い/u, 2: /検査数は分母/u, 3: /群別率の平均/u },
    },
    {
      semanticCase: 'comparing.compare-rates-with-different-denominators',
      prompt: /7 \/ 90.*14 \/ 180.*同じ判定基準/u, correctIndex: 2,
      correct: /分母の値が違っても/u,
      numericCase: { quantity: 'defect-rate-comparison', unit: '%', inputSignature: '7:90|14:180' },
      optionChecks: [/分母が異なるため、率を比べることはできない/u,
        /不適合品の件数だけなら、率の比較と同じ結論/u, /分母の値が違ってもよい/u,
        /分母を同じ数に直さないと、率は計算できない/u],
      steps: [/7 ÷ 90/u, /14 ÷ 180/u, /7\.78 %/u],
      explanation: /分母の数値そのものを同じ/u,
      feedback: { 0: /分母の数値が異なっても/u, 1: /件数は分母/u, 3: /分母を同じ個数/u },
    },
    {
      semanticCase: 'comparing.weighted-rate-for-overlapping-free-groups',
      prompt: /互いに重ならない.*一度だけ.*再検査は含めません.*50 個中 1 個.*500 個中 30 個/u, correctIndex: 1,
      correct: /不適合品の合計を検査数の合計/u,
      numericCase: { quantity: 'combined-defect-rate', unit: '%', inputSignature: '1:50|30:500' },
      optionChecks: [/2 % と 6 %.*単純平均 4 %/u, /不適合品の合計を検査数の合計/u,
        /分母が違うため.*求めることはできない/u, /大きい群だけ.*6 %/u],
      steps: [/1 \+ 30 = 31 個/u, /50 \+ 500 = 550 個/u, /31 ÷ 550 × 100.*5\.6 %/u],
      explanation: /互いに重ならない群/u,
      feedback: { 0: /単純平均/u, 2: /同じ条件の重ならない群/u, 3: /一方の群だけ/u },
    },
    {
      semanticCase: 'comparing.observed-rate-does-not-prove-process-quality',
      prompt: /今回の検査で.*率.*高くなりました/u, correctIndex: 0,
      correct: /観測率は高いが、原因までは決められない/u,
      steps: [/今回観測した検査結果/u, /工程の性質を断定/u],
      explanation: /観測した結果.*工程/u,
      feedback: { 1: /今後の工程品質/u, 2: /検査方法の正しさ/u, 3: /分母の大きさ/u },
    },
    {
      semanticCase: 'comparing.unit-of-products-versus-events',
      prompt: /不適合品 6 個 \/ 製品 120 個.*不適合 6 件 \/ 製品 120 個/u, correctIndex: 3,
      correct: /分子の対象と単位は異なる/u,
      numericCase: { quantity: 'product-and-event-rates', unit: 'mixed', inputSignature: '6:120|6:120' },
      optionChecks: [/どちらも製品不適合率 5 %/u, /割合の意味も同じ/u,
        /どちらも割合は計算できない/u, /分子の対象と単位は異なる/u],
      steps: [/6 個 ÷ 120 個.*0\.05/u, /6 件 ÷ 120 個.*0\.05 件\/個/u],
      explanation: /数える対象と単位/u,
      feedback: { 0: /傷の件数.*製品不適合率/u, 1: /不適合品は個/u, 2: /0\.05 件\/個/u },
      countingLinks: [0, 1, 2],
    },
    {
      semanticCase: 'comparing.multiple-with-zero-reference',
      prompt: /A 群の率は 0 %、B 群の率は 4 %.*倍率/u, correctIndex: 2,
      correct: /倍率は定義できない/u,
      numericCase: { quantity: 'defect-rate-multiple', unit: '倍', inputSignature: '4|0' },
      optionChecks: [/A 群の率の 4 倍/u, /A 群の率の 0 倍/u,
        /A 群の率が 0 %.*倍率は定義できない/u, /4 ポイント.*倍率も 4 倍/u],
      steps: [/倍率は B 群の率/u, /4 % ÷ 0 %.*分母が 0/u],
      explanation: /基準率が 0/u,
      feedback: { 0: /分母が 0/u, 1: /4 % の率が 0 %/u, 3: /4 ポイントは率の差/u },
    },
    {
      semanticCase: 'comparing.different-inspection-criteria',
      prompt: /基準 S.*100 個中 4 個.*基準 T.*100 個中 6 個/u, correctIndex: 2,
      correct: /判定基準が異なるため、同じ率としては比較できない/u,
      numericCase: { quantity: 'defect-rate-comparison-different-criteria', unit: '%', inputSignature: '4:100|6:100' },
      optionChecks: [/B の観測率が高い.*工程品質が低い.*結論/u,
        /同じ検査数.*率ではなく不適合品数だけ/u, /判定基準が異なる.*同じ率としては比較できない/u,
        /A の観測率が低い.*基準 S.*正しい/u],
      steps: [/A の観測割合は 4 %、B は 6 %/u, /判定基準 S と T/u, /先に判定基準と観測条件/u],
      explanation: /対象・判定基準・観測方法/u,
      feedback: { 0: /工程の本来の品質/u, 1: /同じ不適合を表す/u, 3: /どちらの判定基準/u },
    },
    {
      semanticCase: 'comparing.simple-average-when-denominators-match',
      prompt: /互いに重ならない A 群と B 群.*同じ判定基準・検査方法で各製品一度だけ.*再検査は含めません.*A 群は 80 個中 4 個、B 群は 80 個中 8 個/u, correctIndex: 0,
      correct: /同じ分母なら、単純平均 7\.5 % は全体率と一致/u,
      numericCase: { quantity: 'combined-defect-rate', unit: '%', inputSignature: '4:80|8:80' },
      optionChecks: [/同じ分母.*単純平均 7\.5 %.*全体率と一致/u,
        /どの分母でも.*必ず一致/u, /群別率を足した 15 %.*単純平均より大きい/u,
        /A 群の率だけ.*5 %/u],
      steps: [/4 ÷ 80 = 5 %.*8 ÷ 80 = 10 %/u, /\(5 % \+ 10 %\) ÷ 2 = 7\.5 %/u, /\(4 \+ 8\) ÷ \(80 \+ 80\).*7\.5 %/u],
      explanation: /分母が等しいとき.*分母が異なる/u,
      table: {
        caption: '群ごとの検査結果', rowHeaderLabel: '群', columnLabels: ['検査数（個）', '不適合品数（個）'],
        rows: [{ label: 'A', values: [80, 4] }, { label: 'B', values: [80, 8] }],
      },
      feedback: { 1: /分母が等しい場合は一致/u, 2: /率を足すのではなく/u, 3: /B 群も含めた/u },
    },
  ],
  'rate-units': [
    {
      semanticCase: 'rate.convert-count-per-time',
      prompt: /9 件.*30 分.*1 時間あたり/u, correctIndex: 2,
      correct: /9 件 ÷ 0\.5 時間で、18 件\/時/u,
      numericCase: { quantity: 'events-per-hour', unit: '件/時', inputSignature: '9|30|time' },
      optionChecks: [/0\.5 時間 ÷ 9 件.*0\.056 時\/件/u, /9 件 ÷ 30 時間.*0\.3 件\/時/u,
        /9 件 ÷ 0\.5 時間.*18 件\/時/u, /30 分 ÷ 9 件.*3\.3 分\/件/u],
      steps: [/30 分 = 0\.5 時間/u, /9 件 ÷ 0\.5 時間 = 18 件\/時/u],
      explanation: /分母の時間.*件数 ÷ 時間/u,
      feedback: { 0: /時\/件/u, 1: /30 分を 30 時間/u, 3: /時間 ÷ 件数/u },
    },
    {
      semanticCase: 'rate.convert-count-per-area',
      prompt: /60,000 cm².*9 件.*1 m²/u, correctIndex: 1,
      correct: /9 件 ÷ 6 m².*1\.5 件\/m²/u,
      numericCase: { quantity: 'events-per-area', unit: '件/m²', inputSignature: '9|60000|area' },
      optionChecks: [/9 件 ÷ 60,000 m².*0\.00015 件\/m²/u, /9 件 ÷ 6 m².*1\.5 件\/m²/u,
        /6 m² ÷ 9 件.*0\.67 m²\/件/u, /60,000 cm² ÷ 9 件.*6,667 cm²\/件/u],
      steps: [/60,000 cm² ÷ 10,000 = 6 m²/u, /9 件 ÷ 6 m² = 1\.5 件\/m²/u],
      explanation: /m² にそろえて/u,
      feedback: { 0: /60,000 m²/u, 2: /m²\/件/u, 3: /面積 ÷ 件数/u },
    },
    {
      semanticCase: 'rate.compare-equal-rate',
      prompt: /A は 6 件 \/ 3 時間、B は 8 件 \/ 4 時間/u, correctIndex: 3,
      correct: /A は 2 件\/時、B は 2 件\/時/u,
      numericCase: { quantity: 'equal-rate-comparison', unit: '件/時', inputSignature: '6|3|8|4' },
      optionChecks: [/A は 0\.5 時間\/件、B は 2 件\/時なので、B の率が大きい/u,
        /A は 6 件\/時、B は 8 件\/時/u, /時間の値が違うため/u,
        /A は 2 件\/時、B は 2 件\/時/u],
      steps: [/6 件 ÷ 3 時間 = 2 件\/時/u, /8 件 ÷ 4 時間 = 2 件\/時/u],
      explanation: /率の単位をそろえ/u,
      feedback: { 0: /1 ÷ 0\.5 = 2 件\/時.*B も 2 件\/時/u, 1: /件数だけ/u, 2: /率へ換算/u },
    },
  ],
  'rounding-zero': [
    {
      semanticCase: 'rounding.avoid-zero-over-zero',
      prompt: /0 ÷ 0/u, correctIndex: 2,
      correct: /0 ÷ 0 は定義できず/u,
      numericCase: { quantity: 'defect-rate-definedness', unit: '%', inputSignature: '0|0' },
      optionChecks: [/0 ÷ 0 は 0.*割合は 0 %/u, /0 ÷ 0 は 1.*割合は 100 %/u,
        /0 ÷ 0 は定義できず.*割合も求められない/u, /分子が 0.*分母の値にかかわらず 0 %/u],
      steps: [/分子を分母で割/u, /分母が 0.*定義されない/u],
      explanation: /分母が正/u,
      feedback: { 0: /0 ÷ 0 は 0 ではありません/u, 1: /0 ÷ 0 を 1/u, 3: /0 ÷ 0 を 0/u },
    },
    {
      semanticCase: 'rounding.delay-rounding-until-final-result',
      prompt: /7 ÷ 160 = 0\.04375.*250 個/u, correctIndex: 2,
      correct: /10\.9375 を最後に丸め、10\.9 個/u,
      numericCase: { quantity: 'expected-defect-count', unit: '個', inputSignature: '7|160|250' },
      optionChecks: [/7 ÷ 160.*0\.04.*10\.0 個/u, /7 ÷ 160.*0\.0438.*11\.0 個/u,
        /250 × 7 ÷ 160 = 10\.9375.*10\.9 個/u, /250 × 7 ÷ 160 = 10\.9375.*整数.*11 個/u],
      steps: [/250 × 7 ÷ 160 = 10\.9375/u, /小数第 2 位.*10\.9 個/u],
      explanation: /指示された最後の桁で丸め/u,
      feedback: { 0: /0\.04/u, 1: /0\.0438/u, 3: /整数ではなく/u },
    },
    {
      semanticCase: 'rounding.select-units-from-table-and-round',
      prompt: /このロットの製品不適合率.*小数第 2 位を四捨五入して小数第 1 位/u, correctIndex: 0,
      correct: /5 個 ÷ 80 個 × 100 = 6\.3 %/u,
      numericCase: { quantity: 'defect-rate', unit: '%', inputSignature: '5|80' },
      optionChecks: [/5 個 ÷ 80 個 × 100 = 6\.3 %/u,
        /9 件 ÷ 80 個 = 0\.1125 件\/個.*不適合品率/u,
        /5 個 ÷ 9 件 × 100 = 55\.6 %/u,
        /5 個 ÷ 80 個 × 100 = 6\.25 %.*丸めず/u],
      steps: [/不適合品数 5 個.*検査した製品 80 個/u, /5 ÷ 80 × 100 = 6\.25 %/u, /小数第 2 位が 5.*6\.3 %/u],
      explanation: /問いに合う対象.*単位と分母.*指定された精度/u,
      table: {
        caption: 'ロット A の検査と傷の記録', rowHeaderLabel: '記録', columnLabels: ['数える対象', '値'],
        rows: [
          { label: '製品検査', values: ['検査した製品（個）', 80] },
          { label: '判定結果', values: ['不適合品（個）', 5] },
          { label: '傷の明細', values: ['傷（件）', 9] },
        ],
      },
      feedback: { 1: /傷の件数.*不適合品の個数.*件\/個/u, 2: /検査数 80 個.*傷の件数 9 件/u, 3: /6\.25 % を 6\.3 %/u },
      countingLinks: [1, 2],
    },
  ],
}

function integer(value) {
  return Number(String(value).replaceAll(',', ''))
}

function decimalFraction(value) {
  const [whole, fraction = ''] = String(value).split('.')
  return { numerator: BigInt(`${whole}${fraction}`), denominator: 10n ** BigInt(fraction.length) }
}

function formatScaled(value, digits) {
  const text = value.toString().padStart(digits + 1, '0')
  return digits === 0 ? text : `${text.slice(0, -digits)}.${text.slice(-digits)}`
}

function exactDecimalText(numerator, denominator, digits) {
  const whole = numerator / denominator
  let remainder = numerator % denominator
  if (remainder === 0n) return String(whole)
  let fractional = ''
  for (let index = 0; index < digits && remainder !== 0n; index += 1) {
    remainder *= 10n
    fractional += String(remainder / denominator)
    remainder %= denominator
  }
  fractional = fractional.replace(/0+$/u, '')
  return `${whole}.${fractional}${remainder === 0n ? '' : '…'}`
}

function roundHalfUp(numerator, denominator, digits) {
  const scale = 10n ** BigInt(digits)
  const scaled = BigInt(numerator) * scale
  const divisor = BigInt(denominator)
  const quotient = scaled / divisor
  const remainder = scaled % divisor
  return formatScaled(quotient + (remainder * 2n >= divisor ? 1n : 0n), digits)
}

function requestedDigits(prompt) {
  const match = prompt.match(/小数第\s*(\d+)\s*位まで/u)
  if (match) return Number(match[1])
  assert.match(prompt, /整数で答えてください/u)
  return 0
}

function requestedUnit(sectionId, prompt) {
  if (sectionId === 'ratio') {
    if (/百分率/u.test(prompt)) return '%'
    assert.match(prompt, /商/u)
    return '小数'
  }
  if (sectionId === 'reverse') {
    assert.match(prompt, /個/u)
    return '個'
  }
  if (sectionId === 'comparing') {
    if (/率の差/u.test(prompt)) return 'ポイント'
    if (/何倍/u.test(prompt)) return '倍'
    if (/不適合品率/u.test(prompt)) return '%'
    assert.fail(`comparison prompt states the requested quantity: ${prompt}`)
  }
  if (sectionId === 'rate-units') {
    if (/1 時間あたり|何件\/時/u.test(prompt)) return '件/時'
    assert.match(prompt, /1 m² あたり|何件\/m²/u)
    return '件/m²'
  }
  if (/百分率/u.test(prompt)) return '%'
  assert.match(prompt, /個/u)
  return '個'
}

function requestedQuantity(sectionId, prompt) {
  if (sectionId === 'ratio') return /百分率/u.test(prompt) ? 'defect-rate' : 'ratio-quotient'
  if (sectionId === 'reverse') return /検査数は何個|全体は何個/u.test(prompt) ? 'inspection-count' : 'expected-defect-count'
  if (sectionId === 'comparing') {
    if (/合わせた全体|全体率/u.test(prompt)) return 'combined-defect-rate'
    if (/率の差/u.test(prompt)) return 'defect-rate-difference'
    assert.match(prompt, /何倍/u)
    return 'defect-rate-multiple'
  }
  if (sectionId === 'rate-units') return /時間あたり|件\/時/u.test(prompt) ? 'events-per-hour' : 'events-per-area'
  return /百分率/u.test(prompt) ? 'defect-rate' : 'expected-defect-count'
}

function normalizedNumericSignature(sectionId, prompt, unit, inputSignature) {
  return numericScenarioSignature(requestedQuantity(sectionId, prompt), unit, inputSignature)
}

function numericScenarioSignature(quantity, unit, inputSignature) {
  return JSON.stringify([quantity, unit, inputSignature.replaceAll('/', '|').replaceAll(',', '')])
}

function tableValue(display, label) {
  const row = display.table?.rows.find(({ values }) => values[0] === label)
  assert.ok(row, `table includes ${label}`)
  return BigInt(row.values[1])
}

const bodyNumericSemanticSignatures = new Set([
  ...[...bodyPairs].map((pair) => JSON.stringify(['defect-rate', '%', pair.replace('/', '|')])),
  ...['3|6|50', '2.6|2|130'].map((signature) => JSON.stringify(['expected-defect-count', '個', signature])),
  JSON.stringify(['inspection-count', '個', '9|1.5|600']),
  JSON.stringify(['combined-defect-rate', '%', '15:750|3:50|6:200']),
  ...['7|300|12000', '11|450|9000'].map((signature) => JSON.stringify(['expected-defect-count', '個', signature])),
])

function numericQuestion(sectionId, index, display, grading) {
  assert.equal(display.response.type, 'numeric', `${sectionId} index ${index}`)
  assert.equal(grading.evaluation.type, 'numeric', `${sectionId} index ${index}`)
  assert.equal(display.response.fields.length, 1, `${sectionId} index ${index}`)
  assert.equal(grading.evaluation.answers.length, 1, `${sectionId} index ${index}`)
  const field = display.response.fields[0]
  const answer = grading.evaluation.answers[0]
  const digits = requestedDigits(display.prompt)
  assert.equal(field.unit, requestedUnit(sectionId, display.prompt), `${sectionId} index ${index}: unit is requested in the prompt`)
  if (digits > 0) {
    const roundingRule = display.prompt.match(/小数第\s*(\d+)\s*位を四捨五入して、?小数第\s*(\d+)\s*位まで/u)
    assert.ok(roundingRule, `${sectionId} index ${index}: prompt states the rounded digit explicitly`)
    assert.equal(Number(roundingRule[1]), digits + 1, `${sectionId} index ${index}: rounds the next digit`)
    assert.equal(Number(roundingRule[2]), digits, `${sectionId} index ${index}: reports the requested digit`)
  }
  assert.equal(field.roundingDigits, digits, `${sectionId} index ${index}: displayed rounding rule`)
  assert.equal(answer.roundingDigits, digits, `${sectionId} index ${index}: grading rounding rule`)
  assert.equal(answer.fieldId, field.id, `${sectionId} index ${index}: answer field`)
  assert.ok(field.unit.length > 0, `${sectionId} index ${index}: unit`)
  assert.ok(grading.solution.steps?.length, `${sectionId} index ${index}: steps`)
  assert.ok(grading.solution.steps.some((step) => step.includes(answer.expected)), `${sectionId} index ${index}: answer appears in steps`)
  assert.ok(grading.solution.steps.some((step) => step.includes(field.unit)), `${sectionId} index ${index}: unit appears in steps`)
  return { field, answer, digits }
}

function inspectNumericProblem(sectionId, index, display, grading, branches) {
  const { field, answer, digits } = numericQuestion(sectionId, index, display, grading)
  const prompt = display.prompt
  let expected
  let inputSignature

  if (sectionId === 'ratio') {
    const [, wholeText, partText] = prompt.match(/(\d+) 個を検査したところ、不適合品が (\d+) 個/u) ?? []
    assert.ok(wholeText && partText, `ratio question values in prompt: ${prompt}`)
    const whole = BigInt(wholeText)
    const part = BigInt(partText)
    assert.ok(part <= whole && whole > 0n)
    expected = roundHalfUp(part * 100n, whole, digits)
    inputSignature = `${part}/${whole}`
    assert.ok(!bodyPairs.has(inputSignature), `${sectionId} repeats a worked-example data pair: ${inputSignature}`)
    assert.match(grading.solution.steps[0], new RegExp(`${whole} 個.*${part} 個`, 'u'))
    assert.match(grading.solution.steps.at(-1), /%/u)
  } else if (sectionId === 'reverse') {
    const partCase = prompt.match(/率は ([\d.]+) % です。この工程の製品を (\d+) 個検査すると/u)
    const wholeCase = prompt.match(/不適合品が (\d+) 個あり、これは検査数の ([\d.]+) %/u)
    assert.ok(partCase || wholeCase, `reverse question values in prompt: ${prompt}`)
    if (partCase) {
      const [, percentageText, wholeText] = partCase
      const percentage = decimalFraction(percentageText)
      const numerator = BigInt(wholeText) * percentage.numerator
      const denominator = 100n * percentage.denominator
      assert.equal(numerator % denominator, 0n, 'the generated product count must be an integer')
      expected = String(numerator / denominator)
      inputSignature = `${expected}|${percentageText}|${wholeText}`
      branches.reverse.add('part')
    } else {
      const [, partText, percentageText] = wholeCase
      const percentage = decimalFraction(percentageText)
      const numerator = BigInt(partText) * 100n * percentage.denominator
      assert.equal(numerator % percentage.numerator, 0n, 'the generated inspection count must be an integer')
      const whole = numerator / percentage.numerator
      expected = String(whole)
      inputSignature = `${partText}|${percentageText}|${whole}`
      branches.reverse.add('whole')
    }
    assert.ok(!bodyReverseCases.has(inputSignature), `${sectionId} repeats a worked-example data set: ${inputSignature}`)
    assert.equal(digits, 0)
    assert.match(grading.solution.steps.join(' '), /個/u)
  } else if (sectionId === 'comparing') {
    const rows = display.table.rows.map(({ values }) => values.map(Number))
    assert.ok(rows.length === 2 || rows.length === 3)
    assert.ok(rows.every(([whole, part]) => Number.isInteger(whole) && Number.isInteger(part) && part > 0 && part <= whole))
    assert.equal(new Set(rows.map(([whole]) => whole)).size, rows.length, 'generated group denominators are distinct')
    assert.match(prompt, /対象製品が互いに重ならず、再検査を含めず/u)
    const totalWhole = rows.reduce((sum, [whole]) => sum + whole, 0)
    const totalPart = rows.reduce((sum, [, part]) => sum + part, 0)
    expected = roundHalfUp(BigInt(totalPart) * 100n, BigInt(totalWhole), digits)
    inputSignature = rows.map(([whole, part]) => `${part}:${whole}`).sort().join('|')
    assert.ok(!bodyComparingRows.has(inputSignature), `${sectionId} repeats a worked-example table: ${inputSignature}`)
    const simpleMean = rows.reduce((sum, [whole, part]) => sum + part / whole, 0) / rows.length
    assert.ok(Math.abs(simpleMean - totalPart / totalWhole) >= 0.005, 'the generated table must expose why a simple mean can differ')
    assert.match(grading.solution.steps[0], /合計/u)
    assert.match(grading.solution.steps[1], /合計/u)
    assert.match(grading.solution.steps[2], /× 100/u)
    branches.comparing.add(rows.length)
    assert.equal(field.unit, '%')
  } else if (sectionId === 'rate-units') {
    const timeCase = prompt.match(/傷が合計 (\d+) 件.*時間は (\d+) 分/u)
    const areaCase = prompt.match(/面積は ([\d,]+) cm² で.*傷が (\d+) 件/u)
    assert.ok(timeCase || areaCase, `rate-units values in prompt: ${prompt}`)
    if (timeCase) {
      const [, countText, minutesText] = timeCase
      const count = BigInt(countText)
      const minutes = BigInt(minutesText)
      expected = roundHalfUp(count * 60n, minutes, digits)
      inputSignature = `${count}|${minutes}|time`
      branches.rateUnits.add('time')
      assert.match(grading.solution.steps[0], /分.*÷ 60 時間/u)
      assert.match(grading.solution.steps[1], /件\/時/u)
      assert.equal(field.unit, '件/時')
    } else {
      const [, areaText, countText] = areaCase
      const area = BigInt(integer(areaText))
      const count = BigInt(countText)
      expected = roundHalfUp(count * 10000n, area, digits)
      inputSignature = `${count}|${area}|area`
      branches.rateUnits.add('area')
      assert.match(prompt, /1 m² = 10,000 cm²/u)
      assert.match(grading.solution.steps[0], /cm².*m²/u)
      assert.match(grading.solution.steps[1], /件\/m²/u)
      assert.equal(field.unit, '件/m²')
    }
    assert.equal(digits, 1)
  } else {
    const match = prompt.match(/では (\d+) 個を検査して、不適合品が (\d+) 個でした.*?([\d,]+) 個を生産/u)
    assert.ok(match, `rounding-zero values in prompt: ${prompt}`)
    const [, wholeText, partText, productionText] = match
    const whole = BigInt(wholeText)
    const part = BigInt(partText)
    const production = BigInt(integer(productionText))
    expected = roundHalfUp(part * production, whole, digits)
    inputSignature = `${part}|${whole}|${production}`
    assert.ok(!bodyRoundingCases.has(inputSignature), `${sectionId} repeats a worked-example data set: ${inputSignature}`)
    assert.match(grading.solution.steps[0], /÷.*ここでは丸めません/u)
    assert.match(grading.solution.steps[1], /見込み/u)
    assert.equal(field.unit, '個')
    assert.equal(digits, 1)
  }

  assert.equal(answer.expected, expected, `${sectionId} index ${index}: independently calculated answer`)
  const accepted = gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { [field.id]: answer.expected })
  assert.deepEqual(accepted, { status: 'graded', isCorrect: true })
  return inputSignature
}

function collectInlineInputSignatures() {
  const signatures = new Set()
  const inlineBranches = { reverse: new Set(), rateUnits: new Set(), comparing: new Set() }
  for (const sectionId of SECTIONS) {
    const definition = definitions[sectionId]
    for (let index = 0; index < definition.count; index += 1) {
      const instance = generateLessonExercise(LESSON, sectionId, index)
      const display = getExerciseQuestionDisplay(instance)
      if (display.response.type !== 'numeric') continue
      const grading = getExerciseGradingData(instance)
      const inputSignature = inspectNumericProblem(sectionId, index, display, grading, inlineBranches)
      signatures.add(normalizedNumericSignature(sectionId, display.prompt, display.response.fields[0].unit, inputSignature))
    }
  }
  return signatures
}

function independentlyCalculateIndependentAnswer(sectionId, display, digits) {
  const prompt = display.prompt
  if (sectionId === 'ratio') {
    const inspection = prompt.match(/全体 (\d+) 個のうち不適合品が (\d+) 個/u)
    const pair = prompt.match(/比 (\d+) : (\d+)/u)
    assert.ok(inspection || pair, `independent ratio values in prompt: ${prompt}`)
    const [, numeratorText, denominatorText] = inspection
      ? ['', inspection[2], inspection[1]]
      : ['', pair[1], pair[2]]
    const multiplier = requestedUnit(sectionId, prompt) === '%' ? 100n : 1n
    return roundHalfUp(BigInt(numeratorText) * multiplier, BigInt(denominatorText), digits)
  }

  if (sectionId === 'reverse') {
    const partCase = prompt.match(/全体 (\d+) 個(?:の|に) ([\d.]+) %/u)
    const wholeCase = prompt.match(/不適合品 (\d+) 個は全体の ([\d.]+) %/u)
    assert.ok(partCase || wholeCase, `independent reverse values in prompt: ${prompt}`)
    if (partCase) {
      const [, wholeText, percentText] = partCase
      const percent = decimalFraction(percentText)
      return roundHalfUp(BigInt(wholeText) * percent.numerator, 100n * percent.denominator, digits)
    }
    const [, partText, percentText] = wholeCase
    const percent = decimalFraction(percentText)
    const denominator = percent.numerator
    const numerator = BigInt(partText) * 100n * percent.denominator
    assert.equal(numerator % denominator, 0n, 'independent whole-count reverse calculation is exact')
    return String(numerator / denominator)
  }

  if (sectionId === 'comparing') {
    const rows = display.table.rows.map(({ values }) => values.map((value) => BigInt(value)))
    if (prompt.includes('群を合わせた全体')) {
      const whole = rows.reduce((sum, [count]) => sum + count, 0n)
      const part = rows.reduce((sum, [, count]) => sum + count, 0n)
      return roundHalfUp(part * 100n, whole, digits)
    }
    const [[firstWhole, firstPart], [secondWhole, secondPart]] = rows
    if (prompt.includes('率の差')) {
      const difference = secondPart * firstWhole - firstPart * secondWhole
      return roundHalfUp((difference < 0n ? -difference : difference) * 100n,
        firstWhole * secondWhole, digits)
    }
    assert.match(prompt, /何倍/u)
    return roundHalfUp(secondPart * firstWhole, secondWhole * firstPart, digits)
  }

  if (sectionId === 'rate-units') {
    const [firstValue, countValue] = display.table.rows[0].values.map((value) => BigInt(value))
    if (requestedUnit(sectionId, prompt) === '件/時') {
      assert.match(display.table.columnLabels[0], /分/u)
      return roundHalfUp(countValue * 60n, firstValue, digits)
    }
    assert.equal(requestedUnit(sectionId, prompt), '件/m²')
    assert.match(display.table.columnLabels[0], /cm²/u)
    return roundHalfUp(countValue * 10000n, firstValue, digits)
  }

  const zeroPart = prompt.match(/正の検査数 (\d+) 個で不適合品は 0 個/u)
  if (zeroPart) {
    assert.ok(Number(zeroPart[1]) > 0, 'zero-part percentage has a positive denominator')
    assert.match(prompt, /丸め前の正確な不適合品率/u)
    return '0'
  }
  const rateCase = prompt.match(/検査した (\d+) 個のうち不適合品は (\d+) 個/u)
  if (rateCase) {
    const [, wholeText, partText] = rateCase
    return roundHalfUp(BigInt(partText) * 100n, BigInt(wholeText), digits)
  }
  if (display.table?.rows.some(({ values }) => values.includes('生産予定（個）'))) {
    const inspection = tableValue(display, '検査した製品（個）')
    const part = tableValue(display, '不適合品（個）')
    const production = tableValue(display, '生産予定（個）')
    assert.ok(tableValue(display, '傷（件）') > 0n)
    assert.match(prompt, /見込み/u)
    return roundHalfUp(part * production, inspection, digits)
  }
  const forecast = prompt.match(/あるロットでは (\d+) 個を検査し、不適合品が (\d+) 個でした.*?([\d,]+) 個を生産/u)
  assert.ok(forecast, `independent rounding values in prompt: ${prompt}`)
  const [, wholeText, partText, productionText] = forecast
  return roundHalfUp(BigInt(partText) * BigInt(integer(productionText)), BigInt(wholeText), digits)
}

function independentNumericInputSignature(sectionId, display) {
  const prompt = display.prompt
  if (sectionId === 'ratio') {
    const inspection = prompt.match(/全体 (\d+) 個のうち不適合品が (\d+) 個/u)
    const pair = prompt.match(/比 (\d+) : (\d+)/u)
    assert.ok(inspection || pair)
    return inspection ? `${inspection[2]}/${inspection[1]}` : `${pair[1]}/${pair[2]}`
  }
  if (sectionId === 'reverse') {
    const partCase = prompt.match(/全体 (\d+) 個(?:の|に) ([\d.]+) %/u)
    if (partCase) {
      const [, wholeText, percentText] = partCase
      const percent = decimalFraction(percentText)
      const numerator = BigInt(wholeText) * percent.numerator
      const denominator = 100n * percent.denominator
      const part = roundHalfUp(numerator, denominator, display.response.fields[0].roundingDigits)
      return `${part}|${percentText}|${wholeText}`
    }
    const [, partText, percentText] = prompt.match(/不適合品 (\d+) 個は全体の ([\d.]+) %/u) ?? []
    assert.ok(partText && percentText)
    const percent = decimalFraction(percentText)
    const whole = BigInt(partText) * 100n * percent.denominator / percent.numerator
    return `${partText}|${percentText}|${whole}`
  }
  if (sectionId === 'comparing') {
    return display.table.rows.map(({ values }) => `${values[1]}:${values[0]}`).sort().join('|')
  }
  if (sectionId === 'rate-units') {
    const [denominator, count] = display.table.rows[0].values
    return display.table.columnLabels[0].includes('分')
      ? `${count}|${denominator}|time`
      : `${count}|${denominator}|area`
  }
  if (display.table?.rows.some(({ values }) => values.includes('生産予定（個）'))) {
    return `${tableValue(display, '不適合品（個）')}|${tableValue(display, '検査した製品（個）')}|${tableValue(display, '生産予定（個）')}`
  }
  const forecast = prompt.match(/あるロットでは (\d+) 個を検査し、不適合品が (\d+) 個でした.*?([\d,]+) 個を生産/u)
  if (forecast) return `${forecast[2]}|${forecast[1]}|${integer(forecast[3])}`
  const rateCase = prompt.match(/検査した (\d+) 個のうち不適合品は (\d+) 個/u)
  if (rateCase) return `${rateCase[2]}|${rateCase[1]}`
  const zeroPart = prompt.match(/正の検査数 (\d+) 個で不適合品は 0 個/u)
  assert.ok(zeroPart)
  return `0|${zeroPart[1]}`
}

function assertIndependentCalculationSteps(sectionId, display, grading, digits, expected, unit) {
  const { prompt, table } = display
  const steps = grading.solution.steps
  const includes = (index, ...values) => values.forEach((value) =>
    assert.ok(steps[index]?.includes(value), `${sectionId}: step ${index} includes ${value}`))
  const rounding = () => {
    const formatted = formatScaled(BigInt(expected.replace('.', '')), digits)
    const unitText = unit === '小数' ? formatted : `${formatted} ${unit}`
    assert.ok(steps.some((step) => step.includes(`小数第 ${digits + 1} 位を四捨五入`)
      && step.includes(unitText)),
    `${sectionId}: a solution step shows the requested rounding and independently calculated answer`)
  }

  if (sectionId === 'ratio') {
    const inspection = prompt.match(/全体 (\d+) 個のうち不適合品が (\d+) 個/u)
    const pair = prompt.match(/比 (\d+) : (\d+)/u)
    if (pair && unit === '小数') {
      const numerator = BigInt(pair[1])
      const denominator = BigInt(pair[2])
      includes(0, `${numerator} ÷ ${denominator} = ${exactDecimalText(numerator, denominator, digits + 3)}`)
    } else {
      assert.ok(inspection || pair, `ratio values are present in prompt: ${prompt}`)
      const whole = BigInt(inspection ? inspection[1] : pair[2])
      const part = BigInt(inspection ? inspection[2] : pair[1])
      includes(0, `${part} ÷ ${whole} = ${exactDecimalText(part, whole, digits + (inspection ? 4 : 4))}`)
      includes(1, `${part} ÷ ${whole} × 100 = ${exactDecimalText(part * 100n, whole, digits + 3)} %`)
    }
    rounding()
    return
  }

  if (sectionId === 'reverse') {
    const partCase = prompt.match(/全体 (\d+) 個(?:の|に) ([\d.]+) %/u)
    if (partCase) {
      const whole = BigInt(partCase[1])
      const percent = decimalFraction(partCase[2])
      const rate = exactDecimalText(percent.numerator, 100n * percent.denominator, 4)
      includes(0, `${partCase[2]} ÷ 100 = ${rate}`)
      if (digits === 0) {
        includes(1, `${whole} × ${rate} = ${formatScaled(BigInt(expected) * 10n, 1)} 個`)
      } else {
        includes(1, `${whole} × ${rate}`, '個')
        includes(2, `${exactDecimalText(whole * percent.numerator, 100n * percent.denominator, 2)} 個`)
        rounding()
      }
    } else {
      const wholeCase = prompt.match(/不適合品 (\d+) 個は全体の ([\d.]+) %/u)
      assert.ok(wholeCase, `reverse values are present in prompt: ${prompt}`)
      const part = BigInt(wholeCase[1])
      const percent = decimalFraction(wholeCase[2])
      const whole = part * 100n * percent.denominator / percent.numerator
      const rate = exactDecimalText(percent.numerator, 100n * percent.denominator, 4)
      includes(0, `${wholeCase[2]} ÷ 100 = ${rate}`)
      includes(1, `${part} ÷ ${rate} = ${whole} 個`)
      includes(2, `${part} ÷ ${whole} × 100 = ${wholeCase[2]} %`)
    }
    return
  }

  if (sectionId === 'comparing') {
    const rows = table.rows.map(({ values }) => values.map((value) => BigInt(value)))
    if (/群を合わせた全体/u.test(prompt)) {
      const totalPart = rows.reduce((sum, [, part]) => sum + part, 0n)
      const totalWhole = rows.reduce((sum, [whole]) => sum + whole, 0n)
      includes(0, `${rows.map(([, part]) => part).join(' + ')} = ${totalPart} 個`)
      includes(1, `${rows.map(([whole]) => whole).join(' + ')} = ${totalWhole} 個`)
      includes(2, `${totalPart} ÷ ${totalWhole} × 100 = ${exactDecimalText(totalPart * 100n, totalWhole, digits + 3)} %`)
      includes(3, `${expected} %`)
    } else {
      const [[firstWhole, firstPart], [secondWhole, secondPart]] = rows
      const rateDigits = /何倍/u.test(prompt) ? digits + 2 : digits
      const firstRate = roundHalfUp(firstPart * 100n, firstWhole, rateDigits)
      const secondRate = roundHalfUp(secondPart * 100n, secondWhole, rateDigits)
      includes(0, `${firstPart} ÷ ${firstWhole} × 100 = ${firstRate} %`)
      includes(1, `${secondPart} ÷ ${secondWhole} × 100 = ${secondRate} %`)
      if (/率の差/u.test(prompt)) {
        includes(2, `${secondRate} − ${firstRate}`, `${expected} ポイント`)
      } else {
        const exactRatio = exactDecimalText(secondPart * firstWhole, secondWhole * firstPart, digits + 3)
        includes(2, 'B 群の率 ÷ A 群の率', `${exactRatio} 倍`)
        includes(3, `${expected} 倍`)
      }
    }
    return
  }

  if (sectionId === 'rate-units') {
    const [baseValue, countValue] = table.rows[0].values.map((value) => BigInt(value))
    if (unit === '件/時') {
      const hours = exactDecimalText(baseValue, 60n, 4)
      includes(0, `${baseValue} ÷ 60 = ${hours} 時間`)
      includes(1, `${countValue} 件 ÷ ${hours} 時間`, `${exactDecimalText(countValue * 60n, baseValue, 4)} 件/時`)
    } else {
      const squareMeters = exactDecimalText(baseValue, 10000n, 4)
      includes(0, `${baseValue.toLocaleString('en-US')} cm² ÷ 10,000 = ${squareMeters} m²`)
      includes(1, `${countValue} 件 ÷ ${squareMeters} m²`, `${exactDecimalText(countValue * 10000n, baseValue, 4)} 件/m²`)
    }
    rounding()
    return
  }

  const zeroPart = prompt.match(/正の検査数 (\d+) 個で不適合品は 0 個/u)
  if (zeroPart) {
    includes(0, `0 ÷ ${zeroPart[1]} = 0`)
    includes(1, '0 × 100 = 0 %')
    return
  }
  if (table?.rows.some(({ values }) => values.includes('生産予定（個）'))) {
    const inspection = tableValue(display, '検査した製品（個）')
    const part = tableValue(display, '不適合品（個）')
    const production = tableValue(display, '生産予定（個）')
    includes(0, `${part} ÷ ${inspection} = ${exactDecimalText(part, inspection, 6)}`, '傷の件数')
    includes(1, `${production} × ${part} ÷ ${inspection} = ${exactDecimalText(production * part, inspection, digits + 4)} 個`)
    rounding()
    return
  }
  const rateCase = prompt.match(/検査した (\d+) 個のうち不適合品は (\d+) 個/u)
  if (rateCase) {
    const whole = BigInt(rateCase[1])
    const part = BigInt(rateCase[2])
    includes(0, `${part} ÷ ${whole} = ${exactDecimalText(part, whole, 6)}`)
    includes(1, `${part} ÷ ${whole} × 100 = ${exactDecimalText(part * 100n, whole, 5)} %`)
    rounding()
    return
  }
  const forecast = prompt.match(/あるロットでは (\d+) 個を検査し、不適合品が (\d+) 個でした.*?([\d,]+) 個を生産/u)
  assert.ok(forecast, `rounding values are present in prompt: ${prompt}`)
  const whole = BigInt(forecast[1])
  const part = BigInt(forecast[2])
  const production = BigInt(integer(forecast[3]))
  includes(0, `${part} ÷ ${whole} = ${exactDecimalText(part, whole, 6)}`)
  includes(1, `${production} × ${part} ÷ ${whole} = ${exactDecimalText(production * part, whole, digits + 4)} 個`)
  rounding()
}

test('the lesson explains general percentages, observation units, non-overlapping groups, and exceptions', () => {
  const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
  const content = JSON.stringify({ objectives: lesson.learningObjectives, overview: lesson.overview, sections: lesson.sections })
  assert.match(content, /割合\s*＝\s*比較する量\s*÷\s*基準となる量/u)
  assert.match(content, /部分.*0〜100 %/u)
  assert.match(content, /前月.*120 %/u)
  assert.match(content, /同じ 0\.05/u)
  assert.match(content, /0\.05 件\/個/u)
  assert.match(content, /50 : 0.*50 ÷ 0/u)
  assert.match(content, /互いに重ならず/u)
  assert.match(content, /再検査/u)
  assert.match(content, /検査回数/u)
  assert.match(content, /data-types#observation-unit/u)
  assert.match(content, /分母が違っても.*率が同じ/u)
  assert.match(content, /同じ判定基準・方法/u)
  assert.match(content, /小数第 5 位を四捨五入し、第 4 位まで/u)
  assert.match(content, /小数第 3 位を四捨五入し、第 2 位まで/u)
})

test('all five sections have exactly 50 unique, deterministic questions with mixed opening order', () => {
  const questionSignatures = new Set()
  const ratioRoundingDigits = new Set()
  for (const sectionId of SECTIONS) {
    const definition = definitions[sectionId]
    assert.ok(definition)
    assert.equal(definition.count, 50, `${sectionId} must have 50 questions`)
    assert.equal(definition.numericCount + definition.choiceCount, 50)
    assert.ok(definition.choiceCount >= 2)
    const inputSignatures = new Set()
    let choiceCount = 0
    let numericCount = 0

    for (let index = 0; index < definition.count; index += 1) {
      const first = generateLessonExercise(LESSON, sectionId, index)
      const second = generateLessonExercise(LESSON, sectionId, index)
      const display = getExerciseQuestionDisplay(first)
      const repeatedDisplay = getExerciseQuestionDisplay(second)
      const grading = getExerciseGradingData(first)
      assert.deepEqual(repeatedDisplay, display, `${sectionId} index ${index} display`)
      assert.deepEqual(getExerciseGradingData(second), grading, `${sectionId} index ${index} grading`)
      assert.deepEqual(display.reviewSectionRefs, [`${LESSON}#${sectionId}`])
      assert.equal(Object.hasOwn(display, 'evaluation'), false)
      assert.equal(Object.hasOwn(display, 'solution'), false)

      const signature = `${sectionId}|${display.prompt}|${JSON.stringify(display.table ?? null)}|${JSON.stringify(display.response)}`
      assert.ok(!questionSignatures.has(signature), `${sectionId} repeats a displayed question at index ${index}`)
      questionSignatures.add(signature)

      if (display.response.type === 'choice') {
        choiceCount += 1
        assert.equal(grading.evaluation.type, 'choice')
        const choiceIds = display.response.choices.map(({ id }) => id)
        assert.equal(new Set(choiceIds).size, choiceIds.length)
        assert.ok(choiceIds.includes(grading.evaluation.correctChoiceId))
        assert.ok(grading.solution.explanation.length > 0)
        assert.ok(grading.solution.steps.length > 0)
        const wrongIds = choiceIds.filter((id) => id !== grading.evaluation.correctChoiceId).sort()
        assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), wrongIds)
        assert.ok(grading.solution.choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
          misconception.length > 0 && reviewSectionRefs?.length > 0
          && reviewSectionRefs.every((reference) => reference.includes('#'))))
        const correctText = display.response.choices.find(({ id }) => id === grading.evaluation.correctChoiceId).text.length
        const longestWrong = Math.max(...display.response.choices
          .filter(({ id }) => id !== grading.evaluation.correctChoiceId).map(({ text }) => text.length))
        assert.ok(correctText <= longestWrong + 2, `${sectionId} index ${index}: correct answer is uniquely longest`)
      } else {
        numericCount += 1
        const inputSignature = inspectNumericProblem(sectionId, index, display, grading, branches)
        if (sectionId === 'ratio') ratioRoundingDigits.add(display.response.fields[0].roundingDigits)
        assert.ok(!inputSignatures.has(inputSignature), `${sectionId} repeats numeric input data: ${inputSignature}`)
        inputSignatures.add(inputSignature)
      }

      const inOpeningMix = index < definition.choiceCount * 2
      assert.equal(display.response.type === 'choice', inOpeningMix && index % 2 === 0,
        `${sectionId} index ${index}: fixed choices and numeric problems are interleaved first`)
    }
    assert.equal(choiceCount, definition.choiceCount, `${sectionId} choice count`)
    assert.equal(numericCount, definition.numericCount, `${sectionId} numeric count`)
  }
  assert.deepEqual([...branches.reverse].sort(), ['part', 'whole'])
  assert.deepEqual([...branches.rateUnits].sort(), ['area', 'time'])
  assert.deepEqual([...branches.comparing].sort(), [2, 3])
  assert.deepEqual([...ratioRoundingDigits].sort(), [0, 1, 2])
})

test('all fixed choices keep their reviewed answer, rationale, and distinct option text', () => {
  const expectedAnswers = {
    ratio: ['choice-2', 'choice-1', 'choice-3', 'choice-1', 'choice-2', 'choice-0'],
    reverse: ['choice-2', 'choice-3', 'choice-1', 'choice-1'],
    comparing: ['choice-1', 'choice-1', 'choice-2', 'choice-0', 'choice-1'],
    'rate-units': ['choice-0', 'choice-1'],
    'rounding-zero': ['choice-1', 'choice-1', 'choice-3'],
  }

  for (const sectionId of SECTIONS) {
    const expectedSectionAnswers = expectedAnswers[sectionId]
    assert.equal(expectedSectionAnswers.length, definitions[sectionId].choiceCount)
    for (let choiceIndex = 0; choiceIndex < expectedSectionAnswers.length; choiceIndex += 1) {
      const instance = generateLessonExercise(LESSON, sectionId, choiceIndex * 2)
      const display = getExerciseQuestionDisplay(instance)
      const grading = getExerciseGradingData(instance)
      assert.equal(display.response.type, 'choice')
      assert.equal(grading.evaluation.correctChoiceId, expectedSectionAnswers[choiceIndex],
        `${sectionId} fixed choice ${choiceIndex}: reviewed answer`)
      const optionTexts = display.response.choices.map(({ text }) => text)
      assert.equal(new Set(optionTexts).size, optionTexts.length, `${sectionId} fixed choice ${choiceIndex}: distinct answers`)
      assert.ok(grading.solution.steps.length > 0, `${sectionId} fixed choice ${choiceIndex}: correct-answer rationale`)
      assert.ok(grading.solution.explanation.length > 0, `${sectionId} fixed choice ${choiceIndex}: summary explanation`)
    }
  }
})

test('the count confusion question links to the prior data-types lesson', () => {
  const definition = definitions.ratio
  const instance = generateLessonExercise(LESSON, 'ratio', 6)
  const display = getExerciseQuestionDisplay(instance)
  const grading = getExerciseGradingData(instance)
  assert.match(display.prompt, /製品 80 個.*不適合品が 4 個/u)
  assert.match(display.prompt, /対象製品 80 個から傷が 4 件/u)
  assert.match(display.prompt, /どちらも数値部分が 0\.05/u)
  const countingFeedback = grading.solution.choiceFeedback.find(({ choiceId }) => choiceId === 'choice-3')
  assert.ok(countingFeedback)
  assert.deepEqual(countingFeedback.reviewSectionRefs, [
    `${LESSON}#ratio`,
    'data-types#counting',
  ])
  assert.ok(definition.count > 6)
})

test('fixed questions spell out positive denominators, observed scope, aggregation conditions, and rounding', () => {
  const zeroReverse = getExerciseGradingData(generateLessonExercise(LESSON, 'reverse', 4))
  assert.match(zeroReverse.solution.explanation, /検査数が 1 個以上/u)
  assert.match(zeroReverse.solution.explanation, /検査数が 0 個なら 0 ÷ 0/u)

  const roundedRateGrading = getExerciseGradingData(generateLessonExercise(LESSON, 'reverse', 6))
  const integerCountFeedback = roundedRateGrading.solution.choiceFeedback
    .find(({ choiceId }) => choiceId === 'choice-0')
  assert.match(integerCountFeedback.misconception, /2\.7 個/u)
  assert.doesNotMatch(integerCountFeedback.misconception, /2\.6/u)
  assert.match(roundedRateGrading.solution.steps[2], /丸めた率から直接計算しても正確な実績個数が得られるとは限りません/u)
  assert.match(roundedRateGrading.solution.steps[2], /丸め方と検査数によっては、実績個数の候補を一つに絞れる場合もあります/u)

  const reverseSectionText = JSON.stringify(lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
    .sections.find(({ sectionId }) => sectionId === 'reverse').blocks)
  assert.match(reverseSectionText, /丸めた率から直接計算しても正確な実績個数が得られるとは限りません/u)
  assert.match(reverseSectionText, /丸め方と検査数によっては、実績個数の候補を一つに絞れる場合もあります/u)

  const observedComparison = generateLessonExercise(LESSON, 'comparing', 0)
  const observedPrompt = getExerciseQuestionDisplay(observedComparison).prompt
  const observedExplanation = getExerciseGradingData(observedComparison).solution.explanation
  assert.match(observedPrompt, /今回の検査で観測された不適合品率/u)
  assert.match(observedExplanation, /工程で本来.*断定できません/u)

  const aggregatePrompt = getExerciseQuestionDisplay(generateLessonExercise(LESSON, 'comparing', 2)).prompt
  assert.match(aggregatePrompt, /同じ判定基準・方法/u)
  assert.match(aggregatePrompt, /互いに重ならない/u)
  assert.match(aggregatePrompt, /再検査は含みません/u)

  const earlyRounding = generateLessonExercise(LESSON, 'rounding-zero', 2)
  const earlyRoundingDisplay = getExerciseQuestionDisplay(earlyRounding)
  const earlyRoundingGrading = getExerciseGradingData(earlyRounding)
  assert.match(earlyRoundingDisplay.response.choices[1].text, /小数第 3 位を四捨五入し、小数第 2 位まで/u)
  assert.match(earlyRoundingDisplay.calculations[1], /①の値の小数第 3 位を四捨五入して/u)

  const referenceSteps = Array.from({ length: 180 }, (_, seed) =>
    ratiosPercentagesExerciseInternals.NUMERIC['rounding-zero'](seed).steps)
    .flat()
    .filter((step) => step.startsWith('参考：割合は'))
  assert.ok(referenceSteps.length > 0, 'at least one generated problem shows early rounding')
  assert.ok(referenceSteps.every((step) => /小数第 4 位を四捨五入して小数第 3 位まで/u.test(step)))
})

test('6.25 percent rounds to 6.3, while the shared grader keeps its approved rounding tolerance', () => {
  const roundingChoice = getExerciseQuestionDisplay(generateLessonExercise(LESSON, 'rounding-zero', 4))
  const roundingGrading = getExerciseGradingData(generateLessonExercise(LESSON, 'rounding-zero', 4))
  assert.match(roundingChoice.prompt, /6\.25 %/u)
  assert.match(roundingChoice.response.choices.find(({ id }) => id === roundingGrading.evaluation.correctChoiceId).text, /6\.3 %/u)

  const fields = [{ id: 'answer' }]
  const oneDecimal = [{ fieldId: 'answer', expected: '6.3', roundingDigits: 1 }]
  assert.equal(gradeNumericExerciseAnswers(fields, oneDecimal, { answer: '6.25' }).isCorrect, true)
  assert.equal(gradeNumericExerciseAnswers(fields, oneDecimal, { answer: '6.34' }).isCorrect, true)
  assert.equal(gradeNumericExerciseAnswers(fields, oneDecimal, { answer: '6.35' }).isCorrect, false)

  const integer = [{ fieldId: 'answer', expected: '3', roundingDigits: 0 }]
  assert.equal(gradeNumericExerciseAnswers(fields, integer, { answer: '2.6' }).isCorrect, true)
  assert.equal(gradeNumericExerciseAnswers(fields, integer, { answer: '2.4' }).isCorrect, false)
})

const branches = { reverse: new Set(), rateUnits: new Set(), comparing: new Set() }

test('five registered independent categories cover every numeric candidate and indexed choice', () => {
  const categories = getPracticeCategories(LESSON)
  assert.deepEqual(categories.map(({ categoryId }) => categoryId), SECTIONS)
  assert.deepEqual(ratiosPercentagesIndependentCategories.map(({ id }) => id), SECTIONS)
  assert.deepEqual(Object.keys(independentChoiceOracle), SECTIONS)
  const inlineSignatures = collectInlineInputSignatures()
  const inlineChoiceSignatures = new Set(SECTIONS.flatMap((sectionId) =>
    ratiosPercentagesExerciseInternals.CHOICES[sectionId].map((question) => JSON.stringify([
      question.prompt, question.table ?? null, question.choices,
    ]))))
  const choicePositions = new Map()
  const choiceQuestionSignatures = new Set()
  const semanticCases = new Set()
  const numericSignatures = new Set()
  const reviewedChoiceNumericScenarios = []

  for (const category of ratiosPercentagesIndependentCategories) {
    const { id, numericId, choiceId, choiceCount } = category
    const group = ratiosPercentagesIndependentInternals.groups.find((item) => item.id === id)
    assert.ok(group)
    assert.ok(group.numericCandidates.length >= 5)
    assert.equal(choiceCount, group.choices.length)
    assert.equal(choiceCount, independentChoiceOracle[id].length, `${id} has a reviewed expectation for every choice index`)
    const numericDefinition = lessonRegistry.exerciseCatalog.definitions.find((item) =>
      item.lessonId === LESSON && item.exerciseId === numericId)
    const choiceDefinition = lessonRegistry.exerciseCatalog.definitions.find((item) =>
      item.lessonId === LESSON && item.exerciseId === choiceId)
    assert.equal(numericDefinition.generation.kind, 'seed')
    assert.equal(numericDefinition.revision, ['comparison-calculation', 'rate-unit-calculation'].includes(numericId) ? 2 : 1)
    assert.equal(choiceDefinition.generation.kind, 'index')
    assert.equal(choiceDefinition.revision, ['comparison-judgment', 'rounding-judgment'].includes(choiceId) ? 2 : 1)

    for (let seed = 0; seed < group.numericCandidates.length; seed += 1) {
      const exercise = generateLessonExercise(LESSON, numericId, seed)
      const repeated = generateLessonExercise(LESSON, numericId, seed)
      const display = getExerciseQuestionDisplay(exercise)
      const grading = getExerciseGradingData(exercise)
      assert.deepEqual(getExerciseQuestionDisplay(repeated), display, `${id} numeric seed ${seed} display`)
      assert.deepEqual(getExerciseGradingData(repeated), grading, `${id} numeric seed ${seed} grading`)
      assert.equal(display.response.type, 'numeric')
      assert.equal(grading.evaluation.type, 'numeric')
      assert.deepEqual(display.reviewSectionRefs, [`${LESSON}#${id}`])
      const { answer, digits } = numericQuestion(id, seed, display, grading)
      const expected = independentlyCalculateIndependentAnswer(id, display, digits)
      assert.equal(answer.expected, expected, `${id} numeric seed ${seed}: independently calculated answer`)
      assert.deepEqual(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers,
        { [display.response.fields[0].id]: expected }), { status: 'graded', isCorrect: true })
      const inputSignature = independentNumericInputSignature(id, display)
      const signature = normalizedNumericSignature(id, display.prompt, display.response.fields[0].unit, inputSignature)
      assert.ok(!numericSignatures.has(signature), `${id} repeats numeric candidate inputs: ${signature}`)
      numericSignatures.add(signature)
      assert.ok(!inlineSignatures.has(signature), `${id} overlaps inline numeric inputs: ${signature}`)
      assert.ok(!bodyNumericSemanticSignatures.has(signature), `${id} repeats a worked example: ${signature}`)
      assertIndependentCalculationSteps(id, display, grading, digits, expected, display.response.fields[0].unit)
    }

    const maxSeedExercise = generateLessonExercise(LESSON, numericId, 0xffffffff)
    const wrappedExercise = generateLessonExercise(LESSON, numericId, 0xffffffff % group.numericCandidates.length)
    assert.deepEqual(getExerciseQuestionDisplay(maxSeedExercise), getExerciseQuestionDisplay(wrappedExercise),
      `${id} uint32 max seed wraps by candidate count`)
    assert.throws(() => generateLessonExercise(LESSON, numericId, 0x100000000), RangeError,
      `${id} rejects a seed outside uint32`)

    const answerPositions = new Set()
    for (let index = 0; index < choiceCount; index += 1) {
      const exercise = generateLessonExercise(LESSON, choiceId, index)
      const repeated = generateLessonExercise(LESSON, choiceId, index)
      const display = getExerciseQuestionDisplay(exercise)
      const grading = getExerciseGradingData(exercise)
      const oracle = independentChoiceOracle[id][index]
      assert.deepEqual(getExerciseQuestionDisplay(repeated), display, `${id} choice index ${index} display`)
      assert.deepEqual(getExerciseGradingData(repeated), grading, `${id} choice index ${index} grading`)
      assert.ok(oracle.semanticCase)
      assert.ok(!semanticCases.has(oracle.semanticCase), `${id} choice ${index} duplicates semantic case ${oracle.semanticCase}`)
      semanticCases.add(oracle.semanticCase)
      assert.match(display.prompt, oracle.prompt, `${id} choice ${index}: expected scenario and premises`)
      if (oracle.numericCase) {
        const { quantity, unit, inputSignature } = oracle.numericCase
        reviewedChoiceNumericScenarios.push({
          label: `${id} choice ${index}`,
          signature: numericScenarioSignature(quantity, unit, inputSignature),
        })
      }
      assert.equal(display.response.type, 'choice')
      assert.equal(grading.evaluation.type, 'choice')
      assert.deepEqual(display.reviewSectionRefs, [`${LESSON}#${id}`])
      assert.match(display.response.choices[oracle.correctIndex].text, oracle.correct,
        `${id} choice ${index}: independent expected correct answer`)
      if (oracle.optionChecks) {
        assert.equal(oracle.optionChecks.length, display.response.choices.length,
          `${id} choice ${index}: option math oracle covers every choice`)
        oracle.optionChecks.forEach((pattern, optionIndex) => assert.match(display.response.choices[optionIndex].text, pattern,
          `${id} choice ${index} option ${optionIndex}: reviewed procedure and stated value`))
      }
      assert.equal(grading.evaluation.correctChoiceId, `choice-${oracle.correctIndex}`,
        `${id} choice ${index}: independently expected correct answer ID`)
      assert.equal(grading.solution.steps.length, oracle.steps.length, `${id} choice ${index}: solution steps`)
      oracle.steps.forEach((pattern, stepIndex) => assert.match(grading.solution.steps[stepIndex], pattern,
        `${id} choice ${index}: step ${stepIndex} is grounded in the expected calculation`))
      assert.match(grading.solution.explanation, oracle.explanation,
        `${id} choice ${index}: expected rule or condition`)
      if (oracle.table) assert.deepEqual(display.table, oracle.table, `${id} choice ${index}: table values and units`)
      else assert.equal(display.table, undefined, `${id} choice ${index}: no unexpected table`)
      const feedbackByIndex = new Map(grading.solution.choiceFeedback.map(({ choiceId: feedbackId, misconception, reviewSectionRefs }) =>
        [Number(feedbackId.slice('choice-'.length)), { misconception, reviewSectionRefs }]))
      const wrongIndexes = display.response.choices.map((_, choiceIndex) => choiceIndex)
        .filter((choiceIndex) => choiceIndex !== oracle.correctIndex)
      assert.deepEqual([...feedbackByIndex.keys()].sort((a, b) => a - b), wrongIndexes,
        `${id} choice ${index}: every wrong option has feedback`)
      for (const [wrongIndex, pattern] of Object.entries(oracle.feedback)) {
        const feedback = feedbackByIndex.get(Number(wrongIndex))
        assert.ok(feedback, `${id} choice ${index} option ${wrongIndex} has feedback`)
        assert.match(feedback.misconception, pattern,
          `${id} choice ${index} option ${wrongIndex}: independent expected misconception`)
        assert.ok(feedback.reviewSectionRefs.includes(`${LESSON}#${id}`),
          `${id} choice ${index} option ${wrongIndex}: returns to its lesson section`)
      }
      for (const wrongIndex of oracle.countingLinks ?? []) {
        assert.ok(feedbackByIndex.get(wrongIndex).reviewSectionRefs.includes('data-types#counting'),
          `${id} choice ${index} option ${wrongIndex}: counting confusion links to data-types`)
      }
      const ids = display.response.choices.map(({ id: choiceOptionId }) => choiceOptionId)
      const text = display.response.choices.map(({ text: choiceText }) => choiceText)
      assert.equal(new Set(ids).size, 4, `${id} choice ${index}: unique answer ids`)
      assert.equal(new Set(text).size, 4, `${id} choice ${index}: distinct answer text`)
      const correctIndex = ids.indexOf(grading.evaluation.correctChoiceId)
      assert.notEqual(correctIndex, -1)
      answerPositions.add(correctIndex)
      const wrongIds = ids.filter((choiceOptionId) => choiceOptionId !== grading.evaluation.correctChoiceId).sort()
      assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId: feedbackId }) => feedbackId).sort(), wrongIds)
      assert.ok(grading.solution.choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
        misconception.length > 0 && reviewSectionRefs?.length > 0
          && reviewSectionRefs.every((reference) => reference.includes('#'))))
      const correctLength = text[correctIndex].length
      const longestWrongLength = Math.max(...text.filter((_, optionIndex) => optionIndex !== correctIndex).map((item) => item.length))
      assert.ok(correctLength <= longestWrongLength + 2, `${id} choice ${index}: correct option is uniquely longest`)
      const signature = JSON.stringify([display.prompt, display.table ?? null,
        display.response.choices.map(({ text: choiceText }) => choiceText)])
      assert.ok(!choiceQuestionSignatures.has(signature), `${id} repeats an indexed choice`)
      assert.ok(!inlineChoiceSignatures.has(signature), `${id} choice ${index} duplicates an inline choice`)
      choiceQuestionSignatures.add(signature)
    }
    assert.ok(answerPositions.size >= 2, `${id} varies the correct answer position`)
    choicePositions.set(id, answerPositions)
    assert.throws(() => generateLessonExercise(LESSON, choiceId, choiceCount), RangeError,
      `${id} rejects a choice index beyond its fixed cases`)
  }

  assert.ok(choicePositions.size === SECTIONS.length)
  assert.equal(semanticCases.size, SECTIONS.reduce((count, sectionId) => count + independentChoiceOracle[sectionId].length, 0))
  const choiceNumericSignatures = new Set()
  for (const { label, signature } of reviewedChoiceNumericScenarios) {
    assert.ok(!choiceNumericSignatures.has(signature), `${label} repeats another reviewed numeric choice scenario: ${signature}`)
    assert.ok(!numericSignatures.has(signature), `${label} duplicates an independent numeric candidate: ${signature}`)
    assert.ok(!inlineSignatures.has(signature), `${label} duplicates an inline numeric question: ${signature}`)
    assert.ok(!bodyNumericSemanticSignatures.has(signature), `${label} duplicates a worked example: ${signature}`)
    choiceNumericSignatures.add(signature)
  }
  assert.equal(reviewedChoiceNumericScenarios.length, 21, 'every calculation-based independent choice has a reviewed numeric signature')
  const allChoiceFeedback = ratiosPercentagesIndependentInternals.groups.flatMap(({ choices }) =>
    choices.flatMap(({ choiceFeedback }) => choiceFeedback))
  assert.ok(allChoiceFeedback.some(({ reviewSectionRefs }) => reviewSectionRefs.includes('data-types#counting')),
    'at least one counting misconception links to the prior data-types lesson')
})

test('ratio and descriptive-statistics practice records stay separate through course progress and backup', () => {
  const ratioCategories = getPracticeCategories(LESSON)
  const statisticsCategories = getPracticeCategories('descriptive-statistics')
  assert.equal(ratioCategories.length, 5)
  assert.ok(statisticsCategories.length >= 2)

  const storageValues = new Map()
  const getStorage = () => ({
    getItem(key) { return storageValues.get(key) ?? null },
    setItem(key, value) { storageValues.set(key, value) },
  })
  const attempts = [
    { judgementId: '00000000-0000-4000-8000-000000000101', lessonId: LESSON, categoryId: 'ratio', isCorrect: true, attemptedAt: '2026-12-01T10:00:00.000Z' },
    { judgementId: '00000000-0000-4000-8000-000000000102', lessonId: LESSON, categoryId: 'reverse', isCorrect: false, attemptedAt: '2026-12-01T10:01:00.000Z' },
    { judgementId: '00000000-0000-4000-8000-000000000103', lessonId: LESSON, categoryId: 'rate-units', isCorrect: true, attemptedAt: '2026-12-01T10:02:00.000Z' },
    { judgementId: '00000000-0000-4000-8000-000000000104', lessonId: 'descriptive-statistics', categoryId: statisticsCategories[0].categoryId, isCorrect: true, attemptedAt: '2026-12-02T10:00:00.000Z' },
    { judgementId: '00000000-0000-4000-8000-000000000105', lessonId: 'descriptive-statistics', categoryId: statisticsCategories[1].categoryId, isCorrect: false, attemptedAt: '2026-12-02T10:01:00.000Z' },
  ]

  let expectedRaw = null
  for (const attempt of attempts) {
    const result = appendPracticeResult(attempt, expectedRaw, getStorage)
    assert.equal(result.status, 'saved')
    expectedRaw = result.candidateRaw
    assert.equal(storageValues.get(PRACTICE_RESULTS_KEY), expectedRaw)
  }
  const persisted = readPracticeResults(getStorage)
  assert.equal(persisted.status, 'ok')
  assert.equal(persisted.results.attempts.length, attempts.length)

  const backupText = serializeLearningBackup({ schemaVersion: 2, lessons: {} }, persisted.results)
  const restored = parseLearningBackup(backupText)
  assert.deepEqual(restored.practiceResults, persisted.results)
  const progress = deriveCourseProgress(restored.learningState, restored.practiceResults)
  const ratioProgress = progress.lessons.find(({ lessonId }) => lessonId === LESSON)
  const statisticsProgress = progress.lessons.find(({ lessonId }) => lessonId === 'descriptive-statistics')
  assert.equal(ratioProgress.attemptCount, 3)
  assert.equal(ratioProgress.correctCount, 2)
  assert.equal(statisticsProgress.attemptCount, 2)
  assert.equal(statisticsProgress.correctCount, 1)
  assert.deepEqual(ratioProgress.categories.map(({ categoryId, attemptCount }) => ({ categoryId, attemptCount })), [
    { categoryId: 'ratio', attemptCount: 1 },
    { categoryId: 'reverse', attemptCount: 1 },
    { categoryId: 'comparing', attemptCount: 0 },
    { categoryId: 'rate-units', attemptCount: 1 },
    { categoryId: 'rounding-zero', attemptCount: 0 },
  ])
  assert.deepEqual(statisticsProgress.categories.map(({ categoryId, attemptCount }) => ({ categoryId, attemptCount })), [
    { categoryId: statisticsCategories[0].categoryId, attemptCount: 1 },
    { categoryId: statisticsCategories[1].categoryId, attemptCount: 1 },
    ...statisticsCategories.slice(2).map(({ categoryId }) => ({ categoryId, attemptCount: 0 })),
  ])
})
