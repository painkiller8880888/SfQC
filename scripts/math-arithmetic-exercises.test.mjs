import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { mathArithmeticExerciseDefinitions } from '../src/math-arithmetic-exercises.mjs'

const LESSON = 'math-arithmetic'
function collectLessonBodyFragments(lesson) {
  const fragments = []
  const visit = (blocks) => {
    for (const block of blocks) {
      if (block.kind === 'paragraph' || block.kind === 'formula') {
        fragments.push(block.parts.map(({ text }) => text).join(' '))
      }
      if (block.kind === 'table') fragments.push(...block.rows.map((row) => row.join(' ')))
      if (block.blocks) visit(block.blocks)
    }
  }
  visit(lesson.overview)
  lesson.sections.forEach(({ blocks }) => visit(blocks))
  return fragments
}

function unlikeQuantityAdditionSignature(text) {
  const normalized = text.normalize('NFKC')
  if (!/(?:\+|足|加減|加え|加算)/u.test(normalized)) return null
  const quantities = Array.from(normalized.matchAll(/([−-]?\d+(?:\.\d+)?)\s*(mm|cm|s)/gu),
    ([, value, unit]) => ({ value: Number(value.replace('−', '-')), unit }))
  const length = quantities.find(({ unit }) => unit === 'mm' || unit === 'cm')
  const seconds = quantities.find(({ unit }) => unit === 's')
  if (!length || !seconds) return null
  const lengthMm = length.value * (length.unit === 'cm' ? 10 : 1)
  const normalizeNumber = (value) => String(Object.is(value, -0) ? 0 : value)
  return 'unlike-quantity-addition|' + normalizeNumber(lengthMm) + ' mm|' + normalizeNumber(seconds.value) + ' s'
}

const arithmeticLesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
const bodyUnlikeQuantityAdditionSignatures = new Set(
  collectLessonBodyFragments(arithmeticLesson).map(unlikeQuantityAdditionSignature).filter(Boolean),
)

const sectionOracles = {
  operations: [
    { typeId: 'parentheses-first', answers: ['8 − 3', '12 − 4', '15 − 7', '18 − 9'] },
    { typeId: 'negative-power', answers: ['4, −4', '16, −16', '25, −25', '36, −36'] },
    { typeId: 'multiplication-division-left-to-right', answers: ['24 ÷ 3', '32 ÷ 4', '45 ÷ 5', '18 ÷ 3'] },
    { typeId: 'addition-subtraction-left-to-right', answers: ['18 − 7', '25 − 9', '16 − 6', '31 − 12'] },
    { typeId: 'subtract-negative', answers: ['8', '3', '8', '−2'] },
    { typeId: 'decimal-addition', answers: ['2.2', '3.0', '1.5', '4.2'] },
    { typeId: 'decimal-subtraction', answers: ['0.8', '−0.3', '0.0', '2.7'] },
    { typeId: 'decimal-multiplication', answers: ['0.36', '0.20', '0.50', '0.90'] },
    { typeId: 'decimal-division', answers: ['4', '4', '5', '2'] },
    { typeId: 'zero-division', answers: [
      '0 ÷ 2 は0、2 ÷ 0 は計算できず、0 ÷ 0 も計算できません。',
      '0 ÷ −3 は0、−3 ÷ 0 は計算できず、0 ÷ 0 も計算できません。',
      '0 ÷ 4 は0、4 ÷ 0 は計算できず、0 ÷ 0 も計算できません。',
      '0 ÷ −5 は0、−5 ÷ 0 は計算できず、0 ÷ 0 も計算できません。',
    ] },
  ],
  'units-additive': [
    { typeId: 'same-unit-addition', answers: ['2.2 mm', '3.3 mm', '1.7 mm', '4.2 mm'] },
    { typeId: 'ordered-difference', answers: ['−0.6 mm', '0.5 mm', '0.0 mm', '−0.8 mm'] },
    { typeId: 'centimeter-to-millimeter-sum', answers: [
      '0.24 cm = 2.4 mm; 2.4 mm + 1.1 mm = 3.5 mm',
      '0.06 cm = 0.6 mm; 0.6 mm + 0.9 mm = 1.5 mm',
      '0.35 cm = 3.5 mm; 3.5 mm + 0.4 mm = 3.9 mm',
      '0.18 cm = 1.8 mm; 1.8 mm + 2.2 mm = 4.0 mm',
    ] },
    { typeId: 'millimeter-to-centimeter-difference', answers: [
      '2.2 mm − 3.7 mm = −1.5 mm = −0.15 cm',
      '5.0 mm − 4.6 mm = 0.4 mm = 0.04 cm',
      '7.4 mm − 2.4 mm = 5.0 mm = 0.50 cm',
      '8.4 mm − 2.1 mm = 6.3 mm = 0.63 cm',
    ] },
    { typeId: 'mixed-units-conversion-needed', answers: [
      '0.14 cm = 1.4 mm と換算するか、両方を cm にそろえてから加えます。',
      '0.09 cm = 0.9 mm と換算するか、両方を cm にそろえてから加えます。',
      '0.25 cm = 2.5 mm と換算するか、両方を cm にそろえてから加えます。',
      '0.32 cm = 3.2 mm と換算するか、両方を cm にそろえてから加えます。',
    ] },
    { typeId: 'different-quantity-addition', answers: Array(4).fill(
      'mmで表す長さとsで表す時間は異なる種類の量なので、互いに換算して加えることはできません。',
    ) },
  ],
  'units-multiplicative': [
    { typeId: 'count-multiple', answers: ['1.8 mm', '1.2 mm', '2.4 mm', '2.8 mm'] },
    { typeId: 'mean-report', answers: ['3.7', '1.8', '2.8', '5.5'], numeric: true },
    { typeId: 'mean-formula', answers: [
      '(2.2 + 2.5 + 2.9) ÷ 3 で求め、答えの単位は mm です。',
      '(4.1 + 4.4 + 4.6) ÷ 3 で求め、答えの単位は mm です。',
      '(1.6 + 2.1 + 2.4) ÷ 3 で求め、答えの単位は mm です。',
      '(6.2 + 6.4 + 6.9) ÷ 3 で求め、答えの単位は mm です。',
    ] },
    { typeId: 'speed-report', answers: ['2.3', '2.7', '0.4', '1.7'], numeric: true },
    { typeId: 'speed-equation-unit', answers: [
      '4 mm ÷ 2 s = 2 mm/s', '8 mm ÷ 5 s = 1.6 mm/s',
      '10 mm ÷ 4 s = 2.5 mm/s', '16 mm ÷ 5 s = 3.2 mm/s',
    ] },
    { typeId: 'area-product-unit', answers: [
      '8 mm × 7 mm = 56 mm²', '3 mm × 6 mm = 18 mm²',
      '4.5 mm × 2 mm = 9 mm²', '2.4 mm × 3 mm = 7.2 mm²',
    ] },
    { typeId: 'same-unit-ratio', answers: [
      '8 mm ÷ 4 mm = 2（単位なし）', '15 mm ÷ 6 mm = 2.5（単位なし）',
      '16 mm ÷ 10 mm = 1.6（単位なし）', '16 mm ÷ 5 mm = 3.2（単位なし）',
    ] },
  ],
}

const choiceValueOracles = {
  'subtract-negative': [
    ['8', '2', '−2', '−8'], ['3', '−11', '11', '−3'],
    ['8', '4', '−4', '−8'], ['−2', '−12', '12', '2'],
  ],
  'decimal-addition': [
    ['2.2', '0.4', '1.3', '22.0'], ['3.0', '1.6', '2.3', '30.0'],
    ['1.5', '0.3', '0.9', '15.0'], ['4.2', '2.6', '3.4', '42.0'],
  ],
  'decimal-subtraction': [
    ['0.8', '−0.8', '2.0', '1.4'], ['−0.3', '0.3', '2.1', '0.9'],
    ['0.0', '−5.0', '5.0', '2.5'], ['2.7', '−2.7', '3.5', '3.1'],
  ],
  'decimal-multiplication': [
    ['0.36', '3.6', '0.036', '1.5'], ['0.20', '2', '0.02', '0.9'],
    ['0.50', '5', '0.05', '2.7'], ['0.90', '9', '0.09', '2.1'],
  ],
  'decimal-division': [
    ['4', '0.25', '40', '0.36'], ['4', '0.25', '40', '0.16'],
    ['5', '0.2', '50', '0.45'], ['2', '0.5', '20', '0.18'],
  ],
  'same-unit-addition': [
    ['2.2 mm', '0.8 mm', '1.5 mm', '22.0 mm'],
    ['3.3 mm', '1.5 mm', '2.4 mm', '33.0 mm'],
    ['1.7 mm', '−0.5 mm', '0.6 mm', '17.0 mm'],
    ['4.2 mm', '3.4 mm', '3.8 mm', '42.0 mm'],
  ],
  'ordered-difference': [
    ['−0.6 mm', '0.6 mm', '2.6 mm', '1.6 mm'],
    ['0.5 mm', '−0.5 mm', '2.3 mm', '0.9 mm'],
    ['0.0 mm', '−2.2 mm', '2.2 mm', '1.1 mm'],
    ['−0.8 mm', '0.8 mm', '2.2 mm', '1.5 mm'],
  ],
  'count-multiple': [
    ['1.8 mm', '0.6 mm', '1.8 mm²', '3.6 mm'],
    ['1.2 mm', '0.4 mm', '1.2 mm²', '3.4 mm'],
    ['2.4 mm', '1.2 mm', '2.4 mm²', '3.2 mm'],
    ['2.8 mm', '0.7 mm', '2.8 mm²', '4.7 mm'],
  ],
}

function feedbackByText(display, grading) {
  const feedback = new Map(grading.solution.choiceFeedback.map(({ choiceId, misconception }) =>
    [choiceId, misconception]))
  return new Map(display.response.choices.map(({ id, text }) => [text, feedback.get(id)]))
}


const choiceMisconceptionOracles = {
  'parentheses-first': [
    '括弧の中を計算する前に、その括弧を含む掛け算を行っています。',
    '足し算を、括弧内の計算より先に行っています。',
    '括弧内の引き算を飛ばして、外側の数を掛けています。',
  ],
  'negative-power': [
    '括弧で囲まれた負の数を二乗しても、負のままとしています。',
    '後の式でも負号を二乗の中に含めています。',
    '2つの式で負号がかかる範囲を逆にしています。',
  ],
  'multiplication-division-left-to-right': [
    '掛け算を割り算より先に行っています。乗除は同じ優先順位です。',
    '後ろの掛け算を先にまとめています。式にはその括弧がありません。',
    '式にある割り算を掛け算として読んでいます。',
  ],
  'addition-subtraction-left-to-right': [
    '先に書かれた引き算を飛ばして、後ろの足し算を行っています。',
    '式にない括弧を加え、後ろの足し算を先にしています。',
    '引き算を飛ばし、最初と最後の数を足しています。',
  ],
  'subtract-negative': [
    '負の数を引く操作を、正の数を引く形にしています。',
    '最初の数の符号まで反転させています。',
    '最初の数と引く数の両方の符号を変えています。',
  ],
  'decimal-addition': [
    '加算ではなく、2つの数の差を求めています。',
    '一方の数だけを答えにしています。',
    '小数点を戻さず、整数として足した値を答えています。',
  ],
  'decimal-subtraction': [
    '引く順序を逆にしています。',
    '引き算を足し算として計算しています。',
    '一方の数だけを答えにしています。',
  ],
  'decimal-multiplication': [
    '積の小数点を1桁分だけ右へ移しています。',
    '積の小数点を必要以上に左へ移しています。',
    '掛け算を足し算として計算しています。',
  ],
  'decimal-division': [
    '割る数と割られる数の順序を逆にしています。',
    '小数点を必要以上に移動しています。',
    '割り算を掛け算として計算しています。',
  ],
  'zero-division': [
    '0を0でない数で割る場合も、0で割る場合と同じだとしています。',
    '分母が0の式にも0を答えています。',
    '0 ÷ 0 を1と定めていますが、0で割る計算は定義されません。',
  ],
  'same-unit-addition': [
    '足し算ではなく2つの値の差を求めています。',
    '一方の測定値だけを答えています。',
    '小数点を戻さず、整数として足した値を答えています。',
  ],
  'ordered-difference': [
    '引く順序を逆にしています。2枚目から1枚目を引く指定を保ちます。',
    '差ではなく2枚の厚さの合計を求めています。',
    '1枚目の厚さだけを答えており、2枚目との差を計算していません。',
  ],
  'centimeter-to-millimeter-sum': [
    'cmとmmの数値を足す前に、同じ長さの単位へそろえる必要があります。',
    '1 cmは10 mmです。cmからmmへは10倍して換算します。',
    'mmにそろえて求めた和の単位もmmです。cmで答えるなら、もう一度換算します。',
  ],
  'millimeter-to-centimeter-difference': [
    '引く順序を逆にしています。1枚目から2枚目を引く指定を保ちます。',
    'mmで求めた差をcmで表すには、10で割る必要があります。',
    'mmからcmへは10倍ではなく、10で割って換算します。',
  ],
  'mixed-units-conversion-needed': [
    'cmとmmは同じ長さですが、単位の異なる数値をそのまま足せません。',
    'cmとmmはどちらも長さなので、互いに換算できます。',
    '問題は長さの和を求めています。先に単位をそろえてから加えます。',
  ],
  'different-quantity-addition': [
    'mmは長さ、sは時間を表すため、同じ種類の量ではありません。',
    '異なる種類の量の数値だけを足しても、長さの合計にはなりません。',
    'mm/sは長さを時間で割る率です。ここで示された演算は足し算です。',
  ],
  'count-multiple': [
    '1枚分の厚さだけを答えています。',
    '単位のない個数を掛けても、長さの単位は二乗になりません。',
    '枚数を掛けず、厚さの数値に枚数を足しています。',
  ],
  'mean-formula': [
    '測定値は3件なので、合計は3で割ります。',
    '合計ではなく、測定値の件数で割ります。件数は3です。',
    '平均は合計に件数を掛けず、件数で割ります。',
  ],
  'speed-equation-unit': [
    '時間を距離で割り、逆向きの率を求めています。',
    '時間で割った結果に、分母の s を残していません。',
    '速度は距離を時間で割ります。距離と時間を掛ける計算ではありません。',
  ],
  'area-product-unit': [
    '面積ではなく、辺の長さを足しています。',
    '数値は正しいですが、長さどうしの積なので単位は mm² です。',
    '長さ2つの積なので単位は2乗です。3乗にはなりません。',
  ],
  'same-unit-ratio': [
    '比の分子と分母の順序を逆にしています。',
    '同じ mm が分子と分母で約分されるため、答えに mm は残りません。',
    '比を求める割り算ではなく、長さの差を求めています。',
  ],
}

function expectedChoiceTexts(typeId, variant) {
  if (choiceValueOracles[typeId]) return choiceValueOracles[typeId][variant]
  if (typeId === 'parentheses-first') {
    const cases = [[8, 3, 2, 5], [12, 4, 3, 2], [15, 7, 2, 5], [18, 9, 4, 3]]
    const [a, b, c, d] = cases[variant]
    return [a + ' − ' + b, '(' + a + ' − ' + b + ') × ' + c, c + ' + ' + d, a + ' × ' + c]
  }
  if (typeId === 'negative-power') {
    const square = [2, 4, 5, 6][variant] ** 2
    return [square + ', −' + square, '−' + square + ', −' + square, square + ', ' + square, '−' + square + ', ' + square]
  }
  if (typeId === 'multiplication-division-left-to-right') {
    const cases = [[24, 3, 4], [32, 4, 3], [45, 5, 3], [18, 3, 4]]
    const [a, b, c] = cases[variant]
    return [a + ' ÷ ' + b, b + ' × ' + c, a + ' ÷ (' + b + ' × ' + c + ')', a + ' × ' + b]
  }
  if (typeId === 'addition-subtraction-left-to-right') {
    const cases = [[18, 7, 3], [25, 9, 4], [16, 6, 5], [31, 12, 8]]
    const [a, b, c] = cases[variant]
    return [a + ' − ' + b, b + ' + ' + c, a + ' − (' + b + ' + ' + c + ')', a + ' + ' + c]
  }
  if (typeId === 'zero-division') {
    const raw = [2, -3, 4, -5][variant]
    const value = raw < 0 ? '−' + Math.abs(raw) : String(raw)
    return [
      '0 ÷ ' + value + ' は0、' + value + ' ÷ 0 は計算できず、0 ÷ 0 も計算できません。',
      '0 ÷ ' + value + ' は計算できず、' + value + ' ÷ 0 も計算できず、0 ÷ 0 も計算できません。',
      '0 ÷ ' + value + ' は0、' + value + ' ÷ 0 は0、0 ÷ 0 は計算できません。',
      '0 ÷ ' + value + ' は0、' + value + ' ÷ 0 は計算できず、0 ÷ 0 は1です。',
    ]
  }
  if (typeId === 'centimeter-to-millimeter-sum') {
    const cases = [
      ['0.24', '1.1', '2.4', '3.5', '1.34', '24', '25.1'],
      ['0.06', '0.9', '0.6', '1.5', '0.96', '6', '6.9'],
      ['0.35', '0.4', '3.5', '3.9', '0.75', '35', '35.4'],
      ['0.18', '2.2', '1.8', '4.0', '2.38', '18', '20.2'],
    ]
    const [cm, mm, asMm, answer, unconvertedSum, overConverted, overConvertedSum] = cases[variant]
    return [
      cm + ' cm = ' + asMm + ' mm; ' + asMm + ' mm + ' + mm + ' mm = ' + answer + ' mm',
      cm + ' cm = ' + cm + ' mm; ' + cm + ' mm + ' + mm + ' mm = ' + unconvertedSum + ' mm',
      cm + ' cm = ' + overConverted + ' mm; ' + overConverted + ' mm + ' + mm + ' mm = ' + overConvertedSum + ' mm',
      cm + ' cm = ' + asMm + ' mm; ' + asMm + ' mm + ' + mm + ' mm = ' + answer + ' cm',
    ]
  }
  if (typeId === 'millimeter-to-centimeter-difference') {
    const cases = [
      ['2.2', '3.7', '−1.5', '−0.15', '1.5', '0.15', '−15.0'],
      ['5.0', '4.6', '0.4', '0.04', '−0.4', '−0.04', '4.0'],
      ['7.4', '2.4', '5.0', '0.50', '−5.0', '−0.50', '50.0'],
      ['8.4', '2.1', '6.3', '0.63', '−6.3', '−0.63', '63.0'],
    ]
    const [first, second, diffMm, answer, reversedMm, reversedCm, wrongCm] = cases[variant]
    return [
      first + ' mm − ' + second + ' mm = ' + diffMm + ' mm = ' + answer + ' cm',
      second + ' mm − ' + first + ' mm = ' + reversedMm + ' mm = ' + reversedCm + ' cm',
      first + ' mm − ' + second + ' mm = ' + diffMm + ' mm = ' + diffMm + ' cm',
      first + ' mm − ' + second + ' mm = ' + diffMm + ' mm = ' + wrongCm + ' cm',
    ]
  }
  if (typeId === 'mixed-units-conversion-needed') {
    const cases = [['2.3', '0.14', '1.4'], ['1.7', '0.09', '0.9'], ['3.2', '0.25', '2.5'], ['0.8', '0.32', '3.2']]
    const [mm, cm, asMm] = cases[variant]
    return [
      cm + ' cm = ' + asMm + ' mm と換算するか、両方を cm にそろえてから加えます。',
      cm + ' cm = ' + cm + ' mm と置き、' + mm + ' mm と加えます。',
      cm + ' cm と ' + mm + ' mm は異なる種類の量として扱い、加えません。',
      cm + ' cm を ' + mm + ' mm で割り、その商を長さとして答えます。',
    ]
  }
  if (typeId === 'different-quantity-addition') {
    const cases = [[3, 1, '3'], [2, 3, '2/3'], [4, 2, '2'], [5, 6, '5/6']]
    const [mm, seconds, quotient] = cases[variant]
    return [
      'mmで表す長さとsで表す時間は異なる種類の量なので、互いに換算して加えることはできません。',
      'mmで表す長さとsで表す時間は同じ種類の量なので、換算して加えられます。',
      'mmで表す長さとsで表す時間は、数値を足してmmで答えられます。',
      mm + ' mm を ' + seconds + ' s で割り、' + quotient + ' mm/s の速度を求めます。',
    ]
  }
  if (typeId === 'mean-formula') {
    const cases = [
      ['2.2 + 2.5 + 2.9', '7.6'], ['4.1 + 4.4 + 4.6', '13.1'],
      ['1.6 + 2.1 + 2.4', '6.1'], ['6.2 + 6.4 + 6.9', '19.5'],
    ]
    const [joined, sum] = cases[variant]
    return [
      '(' + joined + ') ÷ 3 で求め、答えの単位は mm です。',
      '(' + joined + ') ÷ 2 で求め、答えの単位は mm です。',
      '(' + joined + ') ÷ ' + sum + ' で求め、答えの単位はありません。',
      '(' + joined + ') × 3 で求め、答えの単位は mm です。',
    ]
  }
  if (typeId === 'speed-equation-unit') {
    const cases = [[4, 2, '2', '0.5'], [8, 5, '1.6', '0.625'], [10, 4, '2.5', '0.4'], [16, 5, '3.2', '0.3125']]
    const [length, seconds, speed, reverse] = cases[variant]
    return [
      length + ' mm ÷ ' + seconds + ' s = ' + speed + ' mm/s',
      seconds + ' s ÷ ' + length + ' mm = ' + reverse + ' s/mm',
      length + ' mm ÷ ' + seconds + ' s = ' + speed + ' mm',
      length + ' mm × ' + seconds + ' s = ' + length * seconds + ' mm·s',
    ]
  }
  if (typeId === 'area-product-unit') {
    const cases = [['8', '7', '56', '15'], ['3', '6', '18', '9'], ['4.5', '2', '9', '6.5'], ['2.4', '3', '7.2', '5.4']]
    const [a, b, product, sum] = cases[variant]
    return [
      a + ' mm × ' + b + ' mm = ' + product + ' mm²',
      a + ' mm + ' + b + ' mm = ' + sum + ' mm',
      a + ' mm × ' + b + ' mm = ' + product + ' mm',
      a + ' mm × ' + b + ' mm = ' + product + ' mm³',
    ]
  }
  if (typeId === 'same-unit-ratio') {
    const cases = [['8', '4', '2', '0.5', '4'], ['15', '6', '2.5', '0.4', '9'], ['16', '10', '1.6', '0.625', '6'], ['16', '5', '3.2', '0.3125', '11']]
    const [a, b, ratio, reverse, difference] = cases[variant]
    return [
      a + ' mm ÷ ' + b + ' mm = ' + ratio + '（単位なし）',
      b + ' mm ÷ ' + a + ' mm = ' + reverse + '（単位なし）',
      a + ' mm ÷ ' + b + ' mm = ' + ratio + ' mm',
      a + ' mm − ' + b + ' mm = ' + difference + ' mm',
    ]
  }
  throw new Error('No independent choice oracle for ' + typeId)
}


function expectedQuestionSteps(typeId, variant, answer) {
  if (typeId === 'parentheses-first') {
    const [a, b] = [[8, 3], [12, 4], [15, 7], [18, 9]][variant]
    return ['括弧内の ' + a + ' − ' + b + ' を先に計算します。', 'その後、掛け算を行い、最後に足します。']
  }
  if (typeId === 'negative-power') {
    const n = [2, 4, 5, 6][variant]
    const square = n * n
    return ['(−' + n + ')² は負の数全体の二乗なので ' + square + ' です。', '−' + n + '² は −(' + n + '²) なので −' + square + ' です。']
  }
  if (typeId === 'multiplication-division-left-to-right') {
    const [a, b] = [[24, 3], [32, 4], [45, 5], [18, 3]][variant]
    return ['掛け算と割り算は同じ優先順位です。', '左端の ' + a + ' ÷ ' + b + ' を先に行います。']
  }
  if (typeId === 'addition-subtraction-left-to-right') {
    const [a, b, c] = [[18, 7, 3], [25, 9, 4], [16, 6, 5], [31, 12, 8]][variant]
    return ['足し算と引き算は同じ優先順位です。', a + ' − ' + b + ' を先に行い、その結果に ' + c + ' を足します。']
  }
  if (typeId === 'subtract-negative') {
    const [a, magnitude] = [[5, 3], [-4, 7], [6, 2], [-7, 5]][variant]
    const signedA = a < 0 ? '−' + Math.abs(a) : String(a)
    const integerText = (value) => value < 0 ? '−' + Math.abs(value) : String(value)
    const signedMagnitude = '−' + magnitude
    const result = a + magnitude
    return ['−(' + signedMagnitude + ') は +' + magnitude + ' なので、' + signedA + ' + ' + magnitude + ' になります。', signedA + ' + ' + magnitude + ' = ' + integerText(result) + ' です。']
  }
  if (typeId === 'decimal-addition') {
    const [a, b] = [['1.3', '0.9'], ['2.3', '0.7'], ['0.9', '0.6'], ['3.4', '0.8']][variant]
    return ['小数点の位置をそろえて足します。', a + ' + ' + b + ' = ' + answer + ' です。']
  }
  if (typeId === 'decimal-subtraction') {
    const [a, b] = [['1.4', '0.6'], ['0.9', '1.2'], ['2.5', '2.5'], ['3.1', '0.4']][variant]
    return ['小数点の位置をそろえて ' + a + ' − ' + b + ' を計算します。', '正確な差は ' + answer + ' です。']
  }
  if (typeId === 'decimal-multiplication') {
    const [a, b] = [['1.2', '0.3'], ['0.4', '0.5'], ['2.5', '0.2'], ['0.6', '1.5']][variant]
    const left = Number(a.replace('.', ''))
    const right = Number(b.replace('.', ''))
    return ['整数として掛けると ' + left + ' × ' + right + ' = ' + left * right + ' です。', '元の数の小数桁数に合わせると ' + answer + ' になります。']
  }
  if (typeId === 'decimal-division') {
    const [a, b] = [['1.2', '0.3'], ['0.8', '0.2'], ['1.5', '0.3'], ['0.6', '0.3']][variant]
    return ['割る数 ' + b + ' と割られる数 ' + a + ' の小数点を同じ桁数だけ右へ移します。', a + ' ÷ ' + b + ' = ' + answer + ' です。']
  }
  if (typeId === 'zero-division') {
    const raw = [2, -3, 4, -5][variant]
    const value = raw < 0 ? '−' + Math.abs(raw) : String(raw)
    return ['0 ÷ ' + value + ' は分母が0でないため0です。', '残りの2つは分母が0なので計算できません。']
  }
  if (typeId === 'same-unit-addition') {
    const [a, b] = [['1.5', '0.7'], ['2.4', '0.9'], ['0.6', '1.1'], ['3.8', '0.4']][variant]
    return ['同じ種類の量で単位も mm なので、そのまま加算できます。', a + ' + ' + b + ' = ' + answer.replace(' mm', '') + ' です。']
  }
  if (typeId === 'ordered-difference') {
    const [first, second] = [['1.6', '1.0'], ['0.9', '1.4'], ['1.1', '1.1'], ['1.5', '0.7']][variant]
    return ['指定された順序で ' + second + ' − ' + first + ' を計算します。', '差は ' + answer.replace(' mm', '') + ' mm です。負なら2枚目の方が薄く、0なら厚さは同じです。']
  }
  if (typeId === 'centimeter-to-millimeter-sum') {
    const [cm, asMm] = [['0.24', '2.4'], ['0.06', '0.6'], ['0.35', '3.5'], ['0.18', '1.8']][variant]
    const mm = ['1.1', '0.9', '0.4', '2.2'][variant]
    const result = ['3.5', '1.5', '3.9', '4.0'][variant]
    return ['1 cm = 10 mm なので、' + cm + ' cm = ' + asMm + ' mm です。', asMm + ' mm と ' + mm + ' mm を足すと ' + result + ' mm です。']
  }
  if (typeId === 'millimeter-to-centimeter-difference') {
    const [first, second, difference, converted] = [['2.2', '3.7', '−1.5', '−0.15'], ['5.0', '4.6', '0.4', '0.04'], ['7.4', '2.4', '5.0', '0.50'], ['8.4', '2.1', '6.3', '0.63']][variant]
    return ['指定された順で ' + first + ' − ' + second + ' = ' + difference + ' mm です。', '10 mm = 1 cm なので、' + difference + ' mm = ' + converted + ' cm です。']
  }
  if (typeId === 'mixed-units-conversion-needed') return ['mm と cm はどちらも長さですが、数値に付く単位が異なります。', '片方を換算して共通単位にしてから加算します。']
  if (typeId === 'different-quantity-addition') return ['mm は長さ、s は時間を表します。', 'この2つの量を同じ単位にそろえる換算はできません。']
  if (typeId === 'count-multiple') {
    const [thickness, count] = [['0.6', 3], ['0.4', 3], ['1.2', 2], ['0.7', 4]][variant]
    return ['厚さは ' + thickness + ' mm で、枚数 ' + count + ' は単位のない数です。', thickness + ' mm × ' + count + ' = ' + answer.replace(' mm', '') + ' mm です。']
  }
  if (typeId === 'mean-report') {
    const cases = [
      ['3.0', '4.0', '4.0', '11.0', '11/3'],
      ['1.4', '1.8', '2.2', '5.4', '1.8'],
      ['2.4', '2.7', '3.3', '8.4', '2.8'],
      ['5.2', '5.5', '5.8', '16.5', '5.5'],
    ]
    const [a, b, c, sum, exact] = cases[variant]
    return ['測定値は 3 件なので、平均は合計を 3 で割ります。', '平均 = (' + a + ' + ' + b + ' + ' + c + ') ÷ 3 = ' + sum + ' ÷ 3 = ' + exact + ' mm です。', '小数第2位を四捨五入すると ' + answer + ' mm です。']
  }
  if (typeId === 'mean-formula') return ['平均は3件の測定値を合計して、件数3で割ります。', '件数は単位のない数なので、答えの単位は mm です。']
  if (typeId === 'speed-report') {
    const [length, seconds, exact] = [[7, 3, '7/3'], [8, 3, '8/3'], [3, 8, '0.375'], [5, 3, '5/3']][variant]
    return ['速度 = 距離 ÷ 時間 = ' + length + ' mm ÷ ' + seconds + ' s = ' + exact + ' mm/s です。', '小数第2位を四捨五入すると ' + answer + ' mm/s です。']
  }
  if (typeId === 'speed-equation-unit') {
    const [length, seconds, speed] = [[4, 2, '2'], [8, 5, '1.6'], [10, 4, '2.5'], [16, 5, '3.2']][variant]
    return ['速度は距離を時間で割ります。', '分母の時間が単位に残るので、' + speed + ' mm/s です。']
  }
  if (typeId === 'area-product-unit') return ['面積は縦と横の長さを掛けます。', 'mm を2つ掛けると、単位は mm² になります。']
  if (typeId === 'same-unit-ratio') {
    const [a, b, ratio] = [['8', '4', '2'], ['15', '6', '2.5'], ['16', '10', '1.6'], ['16', '5', '3.2']][variant]
    return ['比の指定された順で ' + a + ' ÷ ' + b + ' = ' + ratio + ' です。', '分子と分母の mm が消えるので、比に単位はありません。分母は0ではありません。']
  }
  throw new Error('No independent step oracle for ' + typeId)
}


function expectedOperationResults(typeId, variant) {
  if (typeId === 'parentheses-first') {
    const [a, b, c, d] = [[8, 3, 2, 5], [12, 4, 3, 2], [15, 7, 2, 5], [18, 9, 4, 3]][variant]
    return [a - b, (a - b) * c, c + d, a * c]
  }
  if (typeId === 'multiplication-division-left-to-right') {
    const [a, b, c] = [[24, 3, 4], [32, 4, 3], [45, 5, 3], [18, 3, 4]][variant]
    return [a / b, b * c, a / (b * c), a * b]
  }
  if (typeId === 'addition-subtraction-left-to-right') {
    const [a, b, c] = [[18, 7, 3], [25, 9, 4], [16, 6, 5], [31, 12, 8]][variant]
    return [a - b, b + c, a - (b + c), a + c]
  }
  return null
}

function expectedMisconceptionsFor(typeId, variant) {
  if (typeId === 'decimal-subtraction' && variant === 2) return [
    '2つの数にどちらも負号を付けてから加えています。',
    '引き算を足し算として計算しています。',
    '一方の数だけを答えにしています。',
  ]
  if (typeId === 'ordered-difference' && variant === 2) return [
    '2つの厚さにどちらも負号を付けてから足しています。',
    '差ではなく2枚の厚さの合計を求めています。',
    '1枚目の厚さだけを答えており、2枚目との差を計算していません。',
  ]
  const expected = choiceMisconceptionOracles[typeId]
  if (!expected) throw new Error('No misconception oracle for ' + typeId)
  return expected
}

function choiceText(display, grading) {
  assert.equal(display.response.type, 'choice')
  const answer = display.response.choices.find(({ id }) => id === grading.evaluation.correctChoiceId)
  assert.ok(answer)
  return answer.text
}

test('all 92 section questions are deterministic, unique, bounded, and independently checked', () => {
  const signatures = new Set()
  const generated = []
  let totalCount = 0

  for (const [sectionId, typeCases] of Object.entries(sectionOracles)) {
    const definition = mathArithmeticExerciseDefinitions[sectionId]
    assert.ok(definition)
    assert.equal(definition.typeCount, typeCases.length)
    assert.equal(definition.count, typeCases.length * 4)
    const first = generateLessonExercise(LESSON, sectionId, 0)
    const last = generateLessonExercise(LESSON, sectionId, definition.count - 1)
    assert.equal(first.input, 0)
    assert.equal(last.input, definition.count - 1)
    assert.throws(() => generateLessonExercise(LESSON, sectionId, -1), RangeError)
    assert.throws(() => generateLessonExercise(LESSON, sectionId, definition.count), RangeError)

    for (let index = 0; index < definition.count; index += 1) {
      const typeIndex = index % typeCases.length
      const variant = Math.floor(index / typeCases.length)
      assert.equal(definition.typeIds[typeIndex], typeCases[typeIndex].typeId)
      const instance = generateLessonExercise(LESSON, sectionId, index)
      const display = getExerciseQuestionDisplay(instance)
      const repeatedDisplay = getExerciseQuestionDisplay(generateLessonExercise(LESSON, sectionId, index))
      const grading = getExerciseGradingData(instance)
      assert.deepEqual(repeatedDisplay, display, `${sectionId} index ${index} display`)
      assert.deepEqual(getExerciseGradingData(generateLessonExercise(LESSON, sectionId, index)), grading,
        `${sectionId} index ${index} grading`)
      assert.deepEqual(display.reviewSectionRefs, [`${LESSON}#${sectionId}`])
      assert.ok(display.prompt.length > 0)
      const signature = `${sectionId}|${display.prompt}|${JSON.stringify(display.response)}`
      assert.ok(!signatures.has(signature), `${sectionId} repeats a displayed question at index ${index}`)
      signatures.add(signature)
      generated.push(JSON.stringify({ prompt: display.prompt, response: display.response }))
      if (typeCases[typeIndex].typeId === 'different-quantity-addition') {
        const dataSignature = unlikeQuantityAdditionSignature(display.prompt)
        assert.ok(dataSignature, sectionId + ' different-quantity-addition index ' + index + ' has a semantic data signature')
        assert.equal(bodyUnlikeQuantityAdditionSignatures.has(dataSignature), false,
          sectionId + ' different-quantity-addition index ' + index + ' repeats a body example')
      }

      if (typeCases[typeIndex].numeric) {
        assert.equal(display.response.type, 'numeric')
        assert.equal(grading.evaluation.type, 'numeric')
        assert.equal(display.response.fields[0].roundingDigits, 1)
        assert.ok(display.prompt.includes('小数第2位を四捨五入して小数第1位まで'))
        assert.ok(display.prompt.includes('小数第1位までの値で行います'))
        assert.equal(grading.evaluation.answers[0].expected, typeCases[typeIndex].answers[variant])
        assert.equal(grading.evaluation.answers[0].roundingDigits, 1)
        assert.ok(display.response.fields[0].unit === 'mm' || display.response.fields[0].unit === 'mm/s')
      } else {
        assert.equal(display.response.type, 'choice')
        const answer = choiceText(display, grading)
        assert.equal(answer, typeCases[typeIndex].answers[variant],
          sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': ' + answer)
        const optionTexts = display.response.choices.map(({ text }) => text)
        assert.equal(new Set(optionTexts).size, 4, sectionId + ' index ' + index + ': distinct options')
        const expectedOptions = expectedChoiceTexts(typeCases[typeIndex].typeId, variant)
        assert.deepEqual([...optionTexts].sort(), [...expectedOptions].sort(),
          sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': every option text')
        const operationResults = expectedOperationResults(typeCases[typeIndex].typeId, variant)
        if (operationResults) assert.equal(new Set(operationResults).size, 4,
          sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': distinct subexpression results')
        const feedbackByOption = feedbackByText(display, grading)
        assert.equal(feedbackByOption.get(expectedOptions[0]), undefined,
          sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': correct option has no misconception')
        const expectedMisconceptions = expectedMisconceptionsFor(typeCases[typeIndex].typeId, variant)
        expectedOptions.slice(1).forEach((text, distractorIndex) => {
          assert.equal(feedbackByOption.get(text), expectedMisconceptions[distractorIndex],
            sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': distractor ' + distractorIndex + ' explanation')
        })
        const correctIndex = display.response.choices.findIndex(({ id }) => id === grading.evaluation.correctChoiceId)
        assert.equal(correctIndex, variant, `${sectionId} ${typeCases[typeIndex].typeId} case ${variant}: answer rotation`)
        const wrongIds = display.response.choices.map(({ id }) => id).filter((id) => id !== grading.evaluation.correctChoiceId).sort()
        assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), wrongIds)
        assert.ok(grading.solution.choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
          misconception.length > 0 && reviewSectionRefs?.length === 1
          && reviewSectionRefs[0] === `${LESSON}#${sectionId}`))
      }

      assert.ok(grading.solution.steps?.length > 0)
      assert.deepEqual(grading.solution.steps,
        expectedQuestionSteps(typeCases[typeIndex].typeId, variant, typeCases[typeIndex].answers[variant]),
        sectionId + ' ' + typeCases[typeIndex].typeId + ' case ' + variant + ': worked steps')
      assert.ok(grading.solution.explanation.length > 0)
      if (typeCases[typeIndex].typeId === 'ordered-difference') {
        assert.equal(grading.solution.explanation,
          '差が0でない場合、引く順序を逆にすると符号が反転します。差が0なら変わりません。問題に書かれた順序を保ちます。',
          sectionId + ' ordered-difference case ' + variant + ': zero and non-zero explanation')
      }
      assert.doesNotMatch(JSON.stringify({ prompt: display.prompt, response: display.response, solution: grading.solution }),
        /\d+\.\d{8,}|Infinity|NaN|undefined/u, sectionId + ' index ' + index + ': finite exact content')
      totalCount += 1
    }
  }

  assert.equal(totalCount, 92)
  const publicQuestions = generated.join('\n')
  for (const bodyExample of [
    '1.2 mm + 0.8 mm', '(1.2 mm + 0.8 mm) ÷ 2', '0.5 mm × 2',
    '5 mm ÷ 2 s', '12 mm × 5 mm', '6 mm ÷ 3 mm',
    '2 − 3²', '(−3)²', '−5 − (−8)',
  ]) assert.equal(publicQuestions.includes(bodyExample), false, 'exercise repeats body example: ' + bodyExample)
  const normalizedQuestions = publicQuestions.replace(/\s/gu, '')
  const normalizeOperand = (value) => value.includes('.')
    ? value.replace(/0+$/u, '').replace(/\.$/u, '')
    : value
  for (const [operator, left, right] of [
    ['+', '1.24', '0.30'], ['−', '2.47', '0.80'],
    ['×', '1.26', '0.35'], ['÷', '0.84', '0.07'],
  ]) {
    const expression = normalizeOperand(left) + operator + normalizeOperand(right)
    assert.equal(normalizedQuestions.includes(expression), false, 'exercise repeats ordered body expression ' + expression)
  }
})

test('different-quantity addition does not repeat a semantically equivalent body example', () => {
  const bodySignature = unlikeQuantityAdditionSignature(
    '1 mm と 1 s は長さと時間なので、互いに換算できず、加減できない。',
  )
  assert.equal(bodySignature, 'unlike-quantity-addition|1 mm|1 s')
  assert.ok(bodyUnlikeQuantityAdditionSignatures.has(bodySignature))
  assert.equal(unlikeQuantityAdditionSignature('0.1 cm + 1.0 s を足す'), bodySignature)

  const display = getExerciseQuestionDisplay(
    generateLessonExercise(LESSON, 'units-additive', 5),
  )
  const exerciseSignature = unlikeQuantityAdditionSignature(display.prompt)
  assert.equal(exerciseSignature, 'unlike-quantity-addition|3 mm|1 s')
  assert.equal(bodyUnlikeQuantityAdditionSignatures.has(exerciseSignature), false)
})

test('review findings retain distinct results and aligned explanations', () => {
  const inspect = (sectionId, index) => {
    const instance = generateLessonExercise(LESSON, sectionId, index)
    const display = getExerciseQuestionDisplay(instance)
    const grading = getExerciseGradingData(instance)
    return { display, grading, feedback: feedbackByText(display, grading) }
  }

  const equalSubtraction = inspect('operations', 26)
  assert.equal(equalSubtraction.feedback.get('5.0'), '引き算を足し算として計算しています。')
  assert.equal(equalSubtraction.feedback.get('−5.0'), '2つの数にどちらも負号を付けてから加えています。')

  const decimalDivision = inspect('operations', 18)
  assert.deepEqual(
    ['0.25', '40', '0.16'].map((text) => decimalDivision.feedback.get(text)),
    [
      '割る数と割られる数の順序を逆にしています。',
      '小数点を必要以上に移動しています。',
      '割り算を掛け算として計算しています。',
    ],
  )

  const conversion = inspect('units-additive', 2)
  assert.equal(conversion.feedback.get('0.24 cm = 0.24 mm; 0.24 mm + 1.1 mm = 1.34 mm'),
    'cmとmmの数値を足す前に、同じ長さの単位へそろえる必要があります。')
  assert.equal(conversion.feedback.get('0.24 cm = 24 mm; 24 mm + 1.1 mm = 25.1 mm'),
    '1 cmは10 mmです。cmからmmへは10倍して換算します。')
  assert.equal(conversion.feedback.get('0.24 cm = 2.4 mm; 2.4 mm + 1.1 mm = 3.5 cm'),
    'mmにそろえて求めた和の単位もmmです。cmで答えるなら、もう一度換算します。')

  const difference = inspect('units-additive', 3)
  assert.equal(difference.feedback.get('3.7 mm − 2.2 mm = 1.5 mm = 0.15 cm'),
    '引く順序を逆にしています。1枚目から2枚目を引く指定を保ちます。')
  assert.equal(difference.feedback.get('2.2 mm − 3.7 mm = −1.5 mm = −1.5 cm'),
    'mmで求めた差をcmで表すには、10で割る必要があります。')
  assert.equal(difference.feedback.get('2.2 mm − 3.7 mm = −1.5 mm = −15.0 cm'),
    'mmからcmへは10倍ではなく、10で割って換算します。')

  const multiplication = inspect('operations', 37)
  assert.deepEqual(multiplication.grading.solution.steps, [
    '整数として掛けると 6 × 15 = 90 です。',
    '元の数の小数桁数に合わせると 0.90 になります。',
  ])
})

test('equal lengths keep the zero difference as the sole zero-valued choice', () => {
  const instance = generateLessonExercise(LESSON, 'units-additive', 13)
  const display = getExerciseQuestionDisplay(instance)
  const grading = getExerciseGradingData(instance)
  const values = display.response.choices.map(({ text }) =>
    Number(text.replace(' mm', '').replace('−', '-')))
  assert.deepEqual([...values].sort((a, b) => a - b), [-2.2, 0, 1.1, 2.2])
  assert.equal(values.filter((value) => value === 0).length, 1)
  assert.equal(choiceText(display, grading), '0.0 mm')
})

test('numeric reports use the shared grader with the stated precision and reject malformed input', () => {
  const instance = generateLessonExercise(LESSON, 'units-multiplicative', 1)
  const display = getExerciseQuestionDisplay(instance)
  const grading = getExerciseGradingData(instance)
  const field = display.response.fields[0]
  const expected = grading.evaluation.answers[0]
  assert.equal(expected.expected, '3.7')
  assert.deepEqual(gradeDecimalAnswer('3.7', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.74', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.65', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: true })
  assert.deepEqual(gradeDecimalAnswer('3.64', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('3.75', expected.expected, field.roundingDigits), { status: 'graded', isCorrect: false })
  assert.deepEqual(gradeDecimalAnswer('3.7 mm', expected.expected, field.roundingDigits), {
    status: 'invalid', reason: 'invalid-answer-format',
  })
  assert.deepEqual(gradeDecimalAnswer('3e0', expected.expected, field.roundingDigits), {
    status: 'invalid', reason: 'invalid-answer-format',
  })

  const speed = generateLessonExercise(LESSON, 'units-multiplicative', 3)
  const speedDisplay = getExerciseQuestionDisplay(speed)
  const speedExpected = getExerciseGradingData(speed).evaluation.answers[0]
  assert.equal(speedDisplay.response.fields[0].unit, 'mm/s')
  assert.equal(speedExpected.expected, '2.3')
  assert.deepEqual(gradeDecimalAnswer('2.7', speedExpected.expected, 1), { status: 'graded', isCorrect: false })
})

test('three inline slots register as section checks without independent-practice categories', () => {
  const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === LESSON)
  assert.deepEqual(lesson.declaredSectionIds, ['operations', 'units-additive', 'units-multiplicative'])
  assert.deepEqual(lesson.sections.map(({ sectionId }) => sectionId), lesson.declaredSectionIds)
  const definitions = lessonRegistry.exerciseCatalog.definitions.filter(({ lessonId }) => lessonId === LESSON)
  assert.equal(definitions.length, 3)
  assert.ok(definitions.every(({ placement, generation }) =>
    placement.kind === 'section' && generation.kind === 'index' && generation.minimum === 0))
  assert.equal(lessonRegistry.exerciseCatalog.categories.some(({ lessonId }) => lessonId === LESSON), false)
  assert.equal(lessonRegistry.curriculumRevision, 11)
  assert.equal(lesson.revision, 4)
})
