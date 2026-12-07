/** @typedef {{ text: string, misconception: string | null }} ChoiceOption */
/** @typedef {{ type: 'choice', prompt: string, sections: string[], choices: string[], answer: number, steps: string[], solution: string, choiceFeedback: Array<{ choiceIndex: number, misconception: string }> }} ChoiceQuestionSource */
/** @typedef {{ type: 'numeric', prompt: string, sections: string[], fields: Array<{ label: string, unit: string, roundingDigits: number }>, answers: string[], steps: string[], solution: string }} NumericQuestionSource */
/** @typedef {ChoiceQuestionSource | NumericQuestionSource} QuestionSource */
/** @typedef {{ typeId: string, build: (variant: number) => QuestionSource }} ExerciseType */

/** @param {string | number} value @returns {{numerator: number, denominator: number}} */
function decimalParts(value) {
  const text = String(value).replace('−', '-')
  const negative = text.startsWith('-')
  const [whole, digits = ''] = text.replace('-', '').split('.')
  return { numerator: (negative ? -1 : 1) * Number(`${whole}${digits}`), denominator: 10 ** digits.length }
}

/** @param {number} a @param {number} b */
function greatestCommonDivisor(a, b) {
  while (b !== 0) [a, b] = [b, a % b]
  return Math.abs(a)
}

/** Format a rational exactly, using a fraction when its decimal expansion repeats. */
/** @param {number} numerator @param {number} denominator */
function exactRational(numerator, denominator) {
  if (denominator === 0) throw new RangeError('Cannot divide by zero')
  if (denominator < 0) { numerator = -numerator; denominator = -denominator }
  const divisor = greatestCommonDivisor(Math.abs(numerator), denominator)
  numerator /= divisor
  denominator /= divisor
  const sign = numerator < 0 ? '−' : ''
  const absolute = Math.abs(numerator)
  const whole = Math.floor(absolute / denominator)
  let remainder = absolute % denominator
  if (remainder === 0) return `${sign}${whole}`
  let digits = ''
  while (remainder !== 0 && digits.length < 6) {
    remainder *= 10
    digits += String(Math.floor(remainder / denominator))
    remainder %= denominator
  }
  if (remainder === 0) return `${sign}${whole}.${digits}`
  return `${sign}${absolute}/${denominator}`
}

/** @param {string | number} value */
function decimalPlaces(value) {
  const text = String(value).replace('−', '-')
  return text.includes('.') ? text.length - text.indexOf('.') - 1 : 0
}

/** @param {string | number} value @param {number} [places] */
function decimalUnits(value, places = decimalPlaces(value)) {
  const { numerator, denominator } = decimalParts(value)
  const scale = 10 ** places
  if (scale % denominator !== 0) throw new RangeError(`Cannot scale ${value} to ${places} decimal places`)
  return numerator * (scale / denominator)
}

/** @param {number} units @param {number} places */
function fixedDecimal(units, places) {
  const scale = 10 ** places
  const sign = units < 0 ? '−' : ''
  const absolute = Math.abs(units)
  if (places === 0) return `${sign}${absolute}`
  return `${sign}${Math.floor(absolute / scale)}.${String(absolute % scale).padStart(places, '0')}`
}

/** @param {string | number} a @param {string | number} b */
function decimalSum(a, b) {
  const left = decimalParts(a)
  const right = decimalParts(b)
  return exactRational(left.numerator * right.denominator + right.numerator * left.denominator, left.denominator * right.denominator)
}

/** @param {string | number} a @param {string | number} b */
function decimalProduct(a, b) {
  const left = decimalParts(a)
  const right = decimalParts(b)
  return exactRational(left.numerator * right.numerator, left.denominator * right.denominator)
}

/** @param {string | number} a @param {string | number} b */
function decimalQuotient(a, b) {
  const left = decimalParts(a)
  const right = decimalParts(b)
  return exactRational(left.numerator * right.denominator, left.denominator * right.numerator)
}

/** @param {number} numerator @param {number} denominator */
function roundPositiveRatio(numerator, denominator) {
  return Math.floor((2 * numerator + denominator) / (2 * denominator))
}

/** @type {ExerciseType[]} */
const operationTypes = [
  {
    typeId: 'parentheses-first',
    build(variant) {
      const cases = [
        { a: 8, b: 3, c: 2, d: 5 }, { a: 12, b: 4, c: 3, d: 2 },
        { a: 15, b: 7, c: 2, d: 5 }, { a: 18, b: 9, c: 4, d: 3 },
      ]
      const { a, b, c, d } = cases[variant]
      return choiceQuestion('operations', variant,
        `式 (${a} − ${b}) × ${c} + ${d} で、最初に計算する部分を選んでください。`,
        `${a} − ${b}`,
        [
          { text: `(${a} − ${b}) × ${c}`, misconception: '括弧の中を計算する前に、その括弧を含む掛け算を行っています。' },
          { text: `${c} + ${d}`, misconception: '足し算を、括弧内の計算より先に行っています。' },
          { text: `${a} × ${c}`, misconception: '括弧内の引き算を飛ばして、外側の数を掛けています。' },
        ],
        [`括弧内の ${a} − ${b} を先に計算します。`, 'その後、掛け算を行い、最後に足します。'],
        '括弧内を計算してから、累乗、乗除、加減の順に進めます。',
      )
    },
  },
  {
    typeId: 'negative-power',
    build(variant) {
      const n = [2, 4, 5, 6][variant]
      const square = n * n
      return choiceQuestion('operations', variant,
        `(−${n})² と −${n}² の値の組み合わせを選んでください。`,
        `${square}, −${square}`,
        [
          { text: `−${square}, −${square}`, misconception: '括弧で囲まれた負の数を二乗しても、負のままとしています。' },
          { text: `${square}, ${square}`, misconception: '後の式でも負号を二乗の中に含めています。' },
          { text: `−${square}, ${square}`, misconception: '2つの式で負号がかかる範囲を逆にしています。' },
        ],
        [`(−${n})² は負の数全体の二乗なので ${square} です。`, `−${n}² は −(${n}²) なので −${square} です。`],
        '累乗の前後で、括弧が負号を含むかを確認します。',
      )
    },
  },
  {
    typeId: 'multiplication-division-left-to-right',
    build(variant) {
      const cases = [
        { a: 24, b: 3, c: 4 }, { a: 32, b: 4, c: 3 },
        { a: 45, b: 5, c: 3 }, { a: 18, b: 3, c: 4 },
      ]
      const { a, b, c } = cases[variant]
      return choiceQuestion('operations', variant,
        `式 ${a} ÷ ${b} × ${c} で、乗除を左から行うとき、最初に計算する部分を選んでください。`,
        `${a} ÷ ${b}`,
        [
          { text: `${b} × ${c}`, misconception: '掛け算を割り算より先に行っています。乗除は同じ優先順位です。' },
          { text: `${a} ÷ (${b} × ${c})`, misconception: '後ろの掛け算を先にまとめています。式にはその括弧がありません。' },
          { text: `${a} × ${b}`, misconception: '式にある割り算を掛け算として読んでいます。' },
        ],
        [`掛け算と割り算は同じ優先順位です。`, `左端の ${a} ÷ ${b} を先に行います。`],
        '同じ優先順位の乗除が連なるときは、式の左から順に計算します。',
      )
    },
  },
  {
    typeId: 'addition-subtraction-left-to-right',
    build(variant) {
      const cases = [
        { a: 18, b: 7, c: 3 }, { a: 25, b: 9, c: 4 },
        { a: 16, b: 6, c: 5 }, { a: 31, b: 12, c: 8 },
      ]
      const { a, b, c } = cases[variant]
      return choiceQuestion('operations', variant,
        `式 ${a} − ${b} + ${c} で、加減を左から行うとき、最初に計算する部分を選んでください。`,
        `${a} − ${b}`,
        [
          { text: `${b} + ${c}`, misconception: '先に書かれた引き算を飛ばして、後ろの足し算を行っています。' },
          { text: `${a} − (${b} + ${c})`, misconception: '式にない括弧を加え、後ろの足し算を先にしています。' },
          { text: `${a} + ${c}`, misconception: '引き算を飛ばし、最初と最後の数を足しています。' },
        ],
        ['足し算と引き算は同じ優先順位です。', `${a} − ${b} を先に行い、その結果に ${c} を足します。`],
        '同じ優先順位の加減が連なるときは、式の左から順に計算します。',
      )
    },
  },
  {
    typeId: 'subtract-negative',
    build(variant) {
      const cases = [
        { a: 5, magnitude: 3 }, { a: -4, magnitude: 7 },
        { a: 6, magnitude: 2 }, { a: -7, magnitude: 5 },
      ]
      const { a, magnitude } = cases[variant]
      const signedA = a < 0 ? `−${Math.abs(a)}` : String(a)
      const correct = a + magnitude
      /** @param {number} value */
      const integerText = (value) => value < 0 ? `−${Math.abs(value)}` : String(value)
      return choiceQuestion('operations', variant,
        `計算 ${signedA} − (−${magnitude}) の答えを選んでください。`,
        integerText(correct),
        [
          { text: integerText(a - magnitude), misconception: '負の数を引く操作を、正の数を引く形にしています。' },
          { text: integerText(-a + magnitude), misconception: '最初の数の符号まで反転させています。' },
          { text: integerText(-a - magnitude), misconception: '最初の数と引く数の両方の符号を変えています。' },
        ],
        [`−(−${magnitude}) は +${magnitude} なので、${signedA} + ${magnitude} になります。`, `${signedA} + ${magnitude} = ${integerText(correct)} です。`],
        '負数を引くときは、引く数の符号が反転して足し算になることを確認します。',
      )
    },
  },
  {
    typeId: 'decimal-addition',
    build(variant) {
      const cases = [
        { a: '1.3', b: '0.9', answer: '2.2' },
        { a: '2.3', b: '0.7', answer: '3.0' },
        { a: '0.9', b: '0.6', answer: '1.5' },
        { a: '3.4', b: '0.8', answer: '4.2' },
      ]
      const { a, b, answer } = cases[variant]
      const places = Math.max(decimalPlaces(a), decimalPlaces(b))
      const aUnits = decimalUnits(a, places)
      const bUnits = decimalUnits(b, places)
      const wrong = [
        { text: fixedDecimal(aUnits - bUnits, places), misconception: '加算ではなく、2つの数の差を求めています。' },
        { text: a, misconception: '一方の数だけを答えにしています。' },
        { text: `${aUnits + bUnits}.0`, misconception: '小数点を戻さず、整数として足した値を答えています。' },
      ]
      return choiceQuestion('operations', variant,
        `小数の足し算 ${a} + ${b} の正確な答えを選んでください。`,
        answer,
        wrong,
        [`小数点の位置をそろえて足します。`, `${a} + ${b} = ${answer} です。`],
        '小数点の位置をそろえて加算し、指定された桁を保ちます。',
      )
    },
  },
  {
    typeId: 'decimal-subtraction',
    build(variant) {
      const cases = [
        { a: '1.4', b: '0.6', answer: '0.8' },
        { a: '0.9', b: '1.2', answer: '−0.3' },
        { a: '2.5', b: '2.5', answer: '0.0' },
        { a: '3.1', b: '0.4', answer: '2.7' },
      ]
      const { a, b, answer } = cases[variant]
      const places = Math.max(decimalPlaces(a), decimalPlaces(b))
      const aUnits = decimalUnits(a, places)
      const bUnits = decimalUnits(b, places)
      const reversed = aUnits === bUnits
        ? { text: fixedDecimal(-aUnits - bUnits, places), misconception: '2つの数にどちらも負号を付けてから加えています。' }
        : { text: fixedDecimal(bUnits - aUnits, places), misconception: '引く順序を逆にしています。' }
      const wrong = [
        reversed,
        { text: fixedDecimal(aUnits + bUnits, places), misconception: '引き算を足し算として計算しています。' },
        { text: a, misconception: '一方の数だけを答えにしています。' },
      ]
      return choiceQuestion('operations', variant,
        `小数の引き算 ${a} − ${b} の正確な答えを選んでください。`,
        answer,
        wrong,
        [`小数点の位置をそろえて ${a} − ${b} を計算します。`, `正確な差は ${answer} です。`],
        '引く順序を保ち、小数点の位置をそろえて減算します。',
      )
    },
  },
  {
    typeId: 'decimal-multiplication',
    build(variant) {
      const cases = [
        { a: '1.2', b: '0.3', answer: '0.36' },
        { a: '0.4', b: '0.5', answer: '0.20' },
        { a: '2.5', b: '0.2', answer: '0.50' },
        { a: '0.6', b: '1.5', answer: '0.90' },
      ]
      const { a, b, answer } = cases[variant]
      const product = decimalProduct(a, b)
      const wrong = [
        { text: decimalProduct(product, '10'), misconception: '積の小数点を1桁分だけ右へ移しています。' },
        { text: decimalProduct(product, '0.1'), misconception: '積の小数点を必要以上に左へ移しています。' },
        { text: decimalSum(a, b), misconception: '掛け算を足し算として計算しています。' },
      ]
      const aInteger = decimalUnits(a)
      const bInteger = decimalUnits(b)
      return choiceQuestion('operations', variant,
        `小数の掛け算 ${a} × ${b} の正確な答えを選んでください。`,
        answer,
        wrong,
        [`整数として掛けると ${aInteger} × ${bInteger} = ${aInteger * bInteger} です。`, `元の数の小数桁数に合わせると ${answer} になります。`],
        '整数どうしで掛けてから、元の2つの数の小数桁数を合わせて小数点を戻します。',
      )
    },
  },
  {
    typeId: 'decimal-division',
    build(variant) {
      const cases = [
        { a: '1.2', b: '0.3', answer: '4' },
        { a: '0.8', b: '0.2', answer: '4' },
        { a: '1.5', b: '0.3', answer: '5' },
        { a: '0.6', b: '0.3', answer: '2' },
      ]
      const { a, b, answer } = cases[variant]
      const wrong = [
        { text: decimalQuotient(b, a), misconception: '割る数と割られる数の順序を逆にしています。' },
        { text: decimalProduct(answer, '10'), misconception: '小数点を必要以上に移動しています。' },
        { text: decimalProduct(a, b), misconception: '割り算を掛け算として計算しています。' },
      ]
      return choiceQuestion('operations', variant,
        `小数の割り算 ${a} ÷ ${b} の正確な答えを選んでください。`,
        answer,
        wrong,
        [`割る数 ${b} と割られる数 ${a} の小数点を同じ桁数だけ右へ移します。`, `${a} ÷ ${b} = ${answer} です。`],
        '割る数を整数にするときは、割られる数の小数点も同じ桁数だけ動かします。',
      )
    },
  },
  {
    typeId: 'zero-division',
    build(variant) {
      const a = [2, -3, 4, -5][variant]
      const signedA = a < 0 ? `−${Math.abs(a)}` : String(a)
      return choiceQuestion('operations', variant,
        `3つの式 0 ÷ ${signedA}、${signedA} ÷ 0、0 ÷ 0 の成立条件をすべて正しく説明しているものを選んでください。`,
        `0 ÷ ${signedA} は0、${signedA} ÷ 0 は計算できず、0 ÷ 0 も計算できません。`,
        [
          { text: `0 ÷ ${signedA} は計算できず、${signedA} ÷ 0 も計算できず、0 ÷ 0 も計算できません。`, misconception: '0を0でない数で割る場合も、0で割る場合と同じだとしています。' },
          { text: `0 ÷ ${signedA} は0、${signedA} ÷ 0 は0、0 ÷ 0 は計算できません。`, misconception: '分母が0の式にも0を答えています。' },
          { text: `0 ÷ ${signedA} は0、${signedA} ÷ 0 は計算できず、0 ÷ 0 は1です。`, misconception: '0 ÷ 0 を1と定めていますが、0で割る計算は定義されません。' },
        ],
        [`0 ÷ ${signedA} は分母が0でないため0です。`, '残りの2つは分母が0なので計算できません。'],
        '0 を 0 以外の数で割る場合と、分母が0の場合を分けて考えます。',
      )
    },
  },
]

/** @type {ExerciseType[]} */
const additiveTypes = [
  {
    typeId: 'same-unit-addition',
    build(variant) {
      const cases = [
        { a: '1.5', b: '0.7', answer: '2.2' },
        { a: '2.4', b: '0.9', answer: '3.3' },
        { a: '0.6', b: '1.1', answer: '1.7' },
        { a: '3.8', b: '0.4', answer: '4.2' },
      ]
      const { a, b, answer } = cases[variant]
      const aUnits = decimalUnits(a, 1)
      const bUnits = decimalUnits(b, 1)
      return choiceQuestion('units-additive', variant,
        `厚さ ${a} mm と ${b} mm を合わせます。正しい合計を選んでください。`,
        `${answer} mm`,
        [
          { text: `${fixedDecimal(aUnits - bUnits, 1)} mm`, misconception: '足し算ではなく2つの値の差を求めています。' },
          { text: `${a} mm`, misconception: '一方の測定値だけを答えています。' },
          { text: `${aUnits + bUnits}.0 mm`, misconception: '小数点を戻さず、整数として足した値を答えています。' },
        ],
        [`同じ種類の量で単位も mm なので、そのまま加算できます。`, `${a} + ${b} = ${answer} です。`],
        '同じ単位の長さを足し、答えにも mm を付けます。',
      )
    },
  },
  {
    typeId: 'ordered-difference',
    build(variant) {
      const cases = [
        { first: '1.6', second: '1.0', answer: '−0.6' },
        { first: '0.9', second: '1.4', answer: '0.5' },
        { first: '1.1', second: '1.1', answer: '0.0' },
        { first: '1.5', second: '0.7', answer: '−0.8' },
      ]
      const { first, second } = cases[variant]
      const firstUnits = decimalUnits(first, 1)
      const secondUnits = decimalUnits(second, 1)
      const answer = fixedDecimal(secondUnits - firstUnits, 1)
      const reversed = firstUnits === secondUnits
        ? { text: `${fixedDecimal(-firstUnits - secondUnits, 1)} mm`, misconception: '2つの厚さにどちらも負号を付けてから足しています。' }
        : { text: `${fixedDecimal(firstUnits - secondUnits, 1)} mm`, misconception: '引く順序を逆にしています。2枚目から1枚目を引く指定を保ちます。' }
      return choiceQuestion('units-additive', variant,
        `1枚目が ${first} mm、2枚目が ${second} mm です。「2枚目 − 1枚目」の差を選んでください。`,
        `${answer} mm`,
        [
          reversed,
          { text: `${fixedDecimal(firstUnits + secondUnits, 1)} mm`, misconception: '差ではなく2枚の厚さの合計を求めています。' },
          { text: `${first} mm`, misconception: '1枚目の厚さだけを答えており、2枚目との差を計算していません。' },
        ],
        [`指定された順序で ${second} − ${first} を計算します。`, `差は ${answer} mm です。負なら2枚目の方が薄く、0なら厚さは同じです。`],
        '差が0でない場合、引く順序を逆にすると符号が反転します。差が0なら変わりません。問題に書かれた順序を保ちます。',
      )
    },
  },
  {
    typeId: 'centimeter-to-millimeter-sum',
    build(variant) {
      const cases = [
        { cm: '0.24', mm: '1.1', asMm: '2.4', answer: '3.5' },
        { cm: '0.06', mm: '0.9', asMm: '0.6', answer: '1.5' },
        { cm: '0.35', mm: '0.4', asMm: '3.5', answer: '3.9' },
        { cm: '0.18', mm: '2.2', asMm: '1.8', answer: '4.0' },
      ]
      const { cm, mm, asMm, answer } = cases[variant]
      const overConverted = decimalProduct(cm, '100')
      const wrong = [
        {
          text: `${cm} cm = ${cm} mm; ${cm} mm + ${mm} mm = ${decimalSum(cm, mm)} mm`,
          misconception: 'cmとmmの数値を足す前に、同じ長さの単位へそろえる必要があります。',
        },
        {
          text: `${cm} cm = ${overConverted} mm; ${overConverted} mm + ${mm} mm = ${decimalSum(overConverted, mm)} mm`,
          misconception: '1 cmは10 mmです。cmからmmへは10倍して換算します。',
        },
        {
          text: `${cm} cm = ${asMm} mm; ${asMm} mm + ${mm} mm = ${answer} cm`,
          misconception: 'mmにそろえて求めた和の単位もmmです。cmで答えるなら、もう一度換算します。',
        },
      ]
      return choiceQuestion('units-additive', variant,
        `${cm} cm と ${mm} mm の長さを、先に mm にそろえて合計します。正しい式を選んでください。`,
        `${cm} cm = ${asMm} mm; ${asMm} mm + ${mm} mm = ${answer} mm`,
        wrong,
        [`1 cm = 10 mm なので、${cm} cm = ${asMm} mm です。`, `${asMm} mm と ${mm} mm を足すと ${answer} mm です。`],
        '同じ種類の量でも単位が異なるため、指定された mm に換算してから加えます。',
      )
    },
  },
  {
    typeId: 'millimeter-to-centimeter-difference',
    build(variant) {
      const cases = [
        { first: '2.2', second: '3.7' },
        { first: '5.0', second: '4.6' },
        { first: '7.4', second: '2.4' },
        { first: '8.4', second: '2.1' },
      ]
      const { first, second } = cases[variant]
      const firstUnits = decimalUnits(first, 1)
      const secondUnits = decimalUnits(second, 1)
      const differenceUnits = firstUnits - secondUnits
      const differenceMm = fixedDecimal(differenceUnits, 1)
      const answer = fixedDecimal(differenceUnits, 2)
      const reversedUnits = secondUnits - firstUnits
      const reversedMm = fixedDecimal(reversedUnits, 1)
      const reversedCm = fixedDecimal(reversedUnits, 2)
      const wrong = [
        {
          text: `${second} mm − ${first} mm = ${reversedMm} mm = ${reversedCm} cm`,
          misconception: '引く順序を逆にしています。1枚目から2枚目を引く指定を保ちます。',
        },
        {
          text: `${first} mm − ${second} mm = ${differenceMm} mm = ${differenceMm} cm`,
          misconception: 'mmで求めた差をcmで表すには、10で割る必要があります。',
        },
        {
          text: `${first} mm − ${second} mm = ${differenceMm} mm = ${fixedDecimal(differenceUnits * 10, 1)} cm`,
          misconception: 'mmからcmへは10倍ではなく、10で割って換算します。',
        },
      ]
      return choiceQuestion('units-additive', variant,
        `「1枚目 − 2枚目」を cm で答えます。1枚目は ${first} mm、2枚目は ${second} mm です。正しい式を選んでください。`,
        `${first} mm − ${second} mm = ${differenceMm} mm = ${answer} cm`,
        wrong,
        [`指定された順で ${first} − ${second} = ${differenceMm} mm です。`, `${10} mm = 1 cm なので、${differenceMm} mm = ${answer} cm です。`],
        '差の順序を保って mm で計算し、求める単位の cm に換算します。',
      )
    },
  },
  {
    typeId: 'mixed-units-conversion-needed',
    build(variant) {
      const cases = [
        { mm: '2.3', cm: '0.14', asMm: '1.4' }, { mm: '1.7', cm: '0.09', asMm: '0.9' },
        { mm: '3.2', cm: '0.25', asMm: '2.5' }, { mm: '0.8', cm: '0.32', asMm: '3.2' },
      ]
      const { mm, cm, asMm } = cases[variant]
      return choiceQuestion('units-additive', variant,
        `長さ ${mm} mm と ${cm} cm を加えるとき、計算前に確認することを選んでください。`,
        `${cm} cm = ${asMm} mm と換算するか、両方を cm にそろえてから加えます。`,
        [
          { text: `${cm} cm = ${cm} mm と置き、${mm} mm と加えます。`, misconception: 'cmとmmは同じ長さですが、単位の異なる数値をそのまま足せません。' },
          { text: `${cm} cm と ${mm} mm は異なる種類の量として扱い、加えません。`, misconception: 'cmとmmはどちらも長さなので、互いに換算できます。' },
          { text: `${cm} cm を ${mm} mm で割り、その商を長さとして答えます。`, misconception: '問題は長さの和を求めています。先に単位をそろえてから加えます。' },
        ],
        [`mm と cm はどちらも長さですが、数値に付く単位が異なります。`, '片方を換算して共通単位にしてから加算します。'],
        '同じ種類の量なら換算できますが、加減算の前には単位をそろえます。',
      )
    },
  },
  {
    typeId: 'different-quantity-addition',
    build(variant) {
      const cases = [
        { mm: 3, seconds: 1 }, { mm: 2, seconds: 3 },
        { mm: 4, seconds: 2 }, { mm: 5, seconds: 6 },
      ]
      const { mm, seconds } = cases[variant]
      return choiceQuestion('units-additive', variant,
        `長さ ${mm} mm と時間 ${seconds} s を足す式 ${mm} mm + ${seconds} s について、正しい判断を選んでください。`,
        'mmで表す長さとsで表す時間は異なる種類の量なので、互いに換算して加えることはできません。',
        [
          { text: 'mmで表す長さとsで表す時間は同じ種類の量なので、換算して加えられます。', misconception: 'mmは長さ、sは時間を表すため、同じ種類の量ではありません。' },
          { text: 'mmで表す長さとsで表す時間は、数値を足してmmで答えられます。', misconception: '異なる種類の量の数値だけを足しても、長さの合計にはなりません。' },
          { text: `${mm} mm を ${seconds} s で割り、${quotientDecimal(mm, seconds)} mm/s の速度を求めます。`, misconception: 'mm/sは長さを時間で割る率です。ここで示された演算は足し算です。' },
        ],
        ['mm は長さ、s は時間を表します。', 'この2つの量を同じ単位にそろえる換算はできません。'],
        '加減できるのは同じ種類の量です。mm と s は換算できないため、加えられません。',
      )
    },
  },
]

/** @type {ExerciseType[]} */
const multiplicativeTypes = [
  {
    typeId: 'count-multiple',
    build(variant) {
      const cases = [
        { thickness: '0.6', count: 3, answer: '1.8' }, { thickness: '0.4', count: 3, answer: '1.2' },
        { thickness: '1.2', count: 2, answer: '2.4' }, { thickness: '0.7', count: 4, answer: '2.8' },
      ]
      const { thickness, count, answer } = cases[variant]
      const wrongNumber = decimalSum(thickness, String(count))
      return choiceQuestion('units-multiplicative', variant,
        `厚さ ${thickness} mm の板を ${count} 枚重ねます。合計の厚さと単位を選んでください。`,
        `${answer} mm`,
        [
          { text: `${thickness} mm`, misconception: '1枚分の厚さだけを答えています。' },
          { text: `${answer} mm²`, misconception: '単位のない個数を掛けても、長さの単位は二乗になりません。' },
          { text: `${wrongNumber} mm`, misconception: '枚数を掛けず、厚さの数値に枚数を足しています。' },
        ],
        [`厚さは ${thickness} mm で、枚数 ${count} は単位のない数です。`, `${thickness} mm × ${count} = ${answer} mm です。`],
        '単位のない個数を長さに掛けるので、答えの単位は mm のままです。',
      )
    },
  },
  {
    typeId: 'mean-report',
    build(variant) {
      const cases = [
        { values: [30, 40, 40] },
        { values: [14, 18, 22] },
        { values: [24, 27, 33] },
        { values: [52, 55, 58] },
      ]
      const { values } = cases[variant]
      const mm = values.map(formatTenths)
      const sumTenths = values.reduce((sum, value) => sum + value, 0)
      const exact = exactRational(sumTenths, values.length * 10)
      const roundedTenths = roundPositiveRatio(sumTenths, values.length)
      const answer = formatTenths(roundedTenths)
      return {
        type: 'numeric',
        prompt: `測定した厚さは ${mm.join(' mm、')} mm です。平均を小数第2位を四捨五入して小数第1位まで報告してください。判定も小数第1位までの値で行います。`,
        sections: ['units-multiplicative'],
        fields: [{ label: '平均', unit: 'mm', roundingDigits: 1 }],
        answers: [formatTenths(roundedTenths)],
        steps: [
          `測定値は ${values.length} 件なので、平均は合計を ${values.length} で割ります。`,
          `平均 = (${mm.join(' + ')}) ÷ ${values.length} = ${formatTenths(sumTenths)} ÷ ${values.length} = ${exact} mm です。`,
          `小数第2位を四捨五入すると ${answer} mm です。`,
        ],
        solution: '測定値の合計を測定件数で割ります。単位のない件数で割るため、平均の単位は測定値と同じ mm です。最後に指定された桁まで丸めて報告します。',
      }
    },
  },
  {
    typeId: 'mean-formula',
    build(variant) {
      const cases = [
        { values: ['2.2', '2.5', '2.9'] }, { values: ['4.1', '4.4', '4.6'] },
        { values: ['1.6', '2.1', '2.4'] }, { values: ['6.2', '6.4', '6.9'] },
      ]
      const { values } = cases[variant]
      const total = decimalSum(decimalSum(values[0], values[1]), values[2])
      const joined = values.join(' + ')
      return choiceQuestion('units-multiplicative', variant,
        `測定値 ${values.join(' mm、')} mm の平均の式と単位を選んでください。`,
        `(${joined}) ÷ 3 で求め、答えの単位は mm です。`,
        [
          { text: `(${joined}) ÷ 2 で求め、答えの単位は mm です。`, misconception: '測定値は3件なので、合計は3で割ります。' },
          { text: `(${joined}) ÷ ${total} で求め、答えの単位はありません。`, misconception: '合計ではなく、測定値の件数で割ります。件数は3です。' },
          { text: `(${joined}) × 3 で求め、答えの単位は mm です。`, misconception: '平均は合計に件数を掛けず、件数で割ります。' },
        ],
        [`平均は3件の測定値を合計して、件数3で割ります。`, '件数は単位のない数なので、答えの単位は mm です。'],
        '平均の分母は測定件数です。個数は単位を持たないため、平均には測定値の単位が残ります。',
      )
    },
  },
  {
    typeId: 'speed-report',
    build(variant) {
      const cases = [
        { length: 7, seconds: 3 }, { length: 8, seconds: 3 },
        { length: 3, seconds: 8 }, { length: 5, seconds: 3 },
      ]
      const { length, seconds } = cases[variant]
      const answer = formatTenths(roundPositiveRatio(length * 10, seconds))
      const exact = quotientDecimal(length, seconds)
      return {
        type: 'numeric',
        prompt: `測定距離 ${length} mm、かかった時間 ${seconds} s から速度を求めます。小数第2位を四捨五入して小数第1位まで報告してください。判定も小数第1位までの値で行います。`,
        sections: ['units-multiplicative'],
        fields: [{ label: '速度', unit: 'mm/s', roundingDigits: 1 }],
        answers: [answer],
        steps: [
          `速度 = 距離 ÷ 時間 = ${length} mm ÷ ${seconds} s = ${exact} mm/s です。`,
          `小数第2位を四捨五入すると ${answer} mm/s です。`,
        ],
        solution: '距離を時間で割ります。時間が分母に残るため単位は mm/s です。指定された桁で最後に丸めて報告します。',
      }
    },
  },
  {
    typeId: 'speed-equation-unit',
    build(variant) {
      const cases = [
        { length: 4, seconds: 2 }, { length: 8, seconds: 5 },
        { length: 10, seconds: 4 }, { length: 16, seconds: 5 },
      ]
      const { length, seconds } = cases[variant]
      const speed = quotientDecimal(length, seconds)
      const reversed = quotientDecimal(seconds, length)
      return choiceQuestion('units-multiplicative', variant,
        `${length} mm 進むのに ${seconds} s かかりました。速度の式と単位が正しいものを選んでください。`,
        `${length} mm ÷ ${seconds} s = ${speed} mm/s`,
        [
          { text: `${seconds} s ÷ ${length} mm = ${reversed} s/mm`, misconception: '時間を距離で割り、逆向きの率を求めています。' },
          { text: `${length} mm ÷ ${seconds} s = ${speed} mm`, misconception: '時間で割った結果に、分母の s を残していません。' },
          { text: `${length} mm × ${seconds} s = ${length * seconds} mm·s`, misconception: '速度は距離を時間で割ります。距離と時間を掛ける計算ではありません。' },
        ],
        [`速度は距離を時間で割ります。`, `分母の時間が単位に残るので、${speed} mm/s です。`],
        '速度では距離を時間で割り、分母の時間の単位を答えに残します。',
      )
    },
  },
  {
    typeId: 'area-product-unit',
    build(variant) {
      const cases = [
        { a: '8', b: '7', answer: '56' }, { a: '3', b: '6', answer: '18' },
        { a: '4.5', b: '2', answer: '9' }, { a: '2.4', b: '3', answer: '7.2' },
      ]
      const { a, b, answer } = cases[variant]
      const sum = decimalSum(a, b)
      return choiceQuestion('units-multiplicative', variant,
        `縦 ${a} mm、横 ${b} mm の長方形の面積を求めます。正しい計算と単位を選んでください。`,
        `${a} mm × ${b} mm = ${answer} mm²`,
        [
          { text: `${a} mm + ${b} mm = ${sum} mm`, misconception: '面積ではなく、辺の長さを足しています。' },
          { text: `${a} mm × ${b} mm = ${answer} mm`, misconception: '数値は正しいですが、長さどうしの積なので単位は mm² です。' },
          { text: `${a} mm × ${b} mm = ${answer} mm³`, misconception: '長さ2つの積なので単位は2乗です。3乗にはなりません。' },
        ],
        [`面積は縦と横の長さを掛けます。`, 'mm を2つ掛けると、単位は mm² になります。'],
        '長さどうしの積は面積で、単位も2乗になります。',
      )
    },
  },
  {
    typeId: 'same-unit-ratio',
    build(variant) {
      const cases = [
        { a: 8, b: 4 }, { a: 15, b: 6 },
        { a: 16, b: 10 }, { a: 16, b: 5 },
      ]
      const { a, b } = cases[variant]
      const answer = quotientDecimal(a, b)
      const reverse = quotientDecimal(b, a)
      return choiceQuestion('units-multiplicative', variant,
        `同じ単位の長さ ${a} mm と ${b} mm の比を、${a} mm ÷ ${b} mm で求めます。正しい値と単位を選んでください。`,
        `${a} mm ÷ ${b} mm = ${answer}（単位なし）`,
        [
          { text: `${b} mm ÷ ${a} mm = ${reverse}（単位なし）`, misconception: '比の分子と分母の順序を逆にしています。' },
          { text: `${a} mm ÷ ${b} mm = ${answer} mm`, misconception: '同じ mm が分子と分母で約分されるため、答えに mm は残りません。' },
          { text: `${a} mm − ${b} mm = ${a - b} mm`, misconception: '比を求める割り算ではなく、長さの差を求めています。' },
        ],
        [`比の指定された順で ${a} ÷ ${b} = ${answer} です。`, '分子と分母の mm が消えるので、比に単位はありません。分母は0ではありません。'],
        '同じ種類の量を同じ単位で割ると、単位が消えて比は無次元になります。',
      )
    },
  },
]

/** @param {string} sectionId @param {number} variant @param {string} prompt @param {string} correctText @param {Array<{text: string, misconception: string}>} distractors @param {string[]} steps @param {string} solution @returns {ChoiceQuestionSource} */
function choiceQuestion(sectionId, variant, prompt, correctText, distractors, steps, solution) {
  const options = [{ text: correctText, misconception: null }, ...distractors]
  if (options.length !== 4 || new Set(options.map(({ text }) => text)).size !== 4) {
    throw new TypeError(`Invalid choices for ${sectionId} index ${variant}`)
  }
  const ordered = /** @type {ChoiceOption[]} */ (Array(4))
  options.forEach((option, index) => { ordered[(index + variant) % 4] = option })
  return {
    type: 'choice',
    prompt,
    sections: [sectionId],
    choices: ordered.map(({ text }) => text),
    answer: variant,
    steps,
    solution,
    choiceFeedback: ordered.flatMap(({ misconception }, choiceIndex) => misconception
      ? [{ choiceIndex, misconception }]
      : []),
  }
}

/** @param {number} value */
function formatTenths(value) {
  const sign = value < 0 ? '−' : ''
  const absolute = Math.abs(value)
  return `${sign}${Math.floor(absolute / 10)}.${absolute % 10}`
}

/** @param {number} numerator @param {number} denominator */
function quotientDecimal(numerator, denominator) {
  return exactRational(numerator, denominator)
}

/** @type {Record<string, ExerciseType[]>} */
const typesBySection = {
  operations: operationTypes,
  'units-additive': additiveTypes,
  'units-multiplicative': multiplicativeTypes,
}

/** @type {Readonly<Record<string, {typeIds: readonly string[], typeCount: number, count: number}>>} */
export const mathArithmeticExerciseDefinitions = Object.freeze(Object.fromEntries(
  Object.entries(typesBySection).map(([sectionId, types]) => [sectionId, Object.freeze({
    typeIds: Object.freeze(types.map(({ typeId }) => typeId)),
    typeCount: types.length,
    count: types.length * 4,
  })]),
))

/** @param {string} sectionId @param {number} index @returns {QuestionSource} */
export function generateMathArithmeticExercise(sectionId, index) {
  const types = typesBySection[sectionId]
  if (!types) throw new RangeError(`Unknown math arithmetic exercise section: ${sectionId}`)
  if (!Number.isInteger(index) || index < 0 || index >= types.length * 4) {
    throw new RangeError(`${sectionId} exercise index must be an integer from 0 to ${types.length * 4 - 1}`)
  }
  const type = types[index % types.length]
  return type.build(Math.floor(index / types.length))
}
