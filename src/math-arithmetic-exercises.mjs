/** @typedef {{ text: string, misconception: string | null }} ChoiceOption */
/** @typedef {{ type: 'choice', prompt: string, sections: string[], choices: string[], answer: number, steps: string[], solution: string, choiceFeedback: Array<{ choiceIndex: number, misconception: string }> }} ChoiceQuestionSource */
/** @typedef {{ type: 'numeric', prompt: string, sections: string[], fields: Array<{ label: string, unit: string, roundingDigits: number }>, answers: string[], steps: string[], solution: string }} NumericQuestionSource */
/** @typedef {ChoiceQuestionSource | NumericQuestionSource} QuestionSource */
/** @typedef {{ typeId: string, build: (variant: number) => QuestionSource }} ExerciseType */

/** @type {ExerciseType[]} */
const operationTypes = [
  {
    typeId: 'parentheses-first',
    build(variant) {
      const cases = [
        { a: 8, b: 3, c: 2, d: 5 }, { a: 12, b: 4, c: 3, d: 2 },
        { a: 15, b: 7, c: 2, d: 6 }, { a: 18, b: 9, c: 4, d: 3 },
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
        { a: 24, b: 3, c: 4 }, { a: 32, b: 4, c: 2 },
        { a: 45, b: 5, c: 3 }, { a: 18, b: 3, c: 2 },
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
        { a: '1.3', b: '0.9', answer: '2.2', wrong: ['0.4', '1.3', '22.0'] },
        { a: '2.3', b: '0.7', answer: '3.0', wrong: ['1.6', '2.3', '30.0'] },
        { a: '0.9', b: '0.6', answer: '1.5', wrong: ['0.3', '0.9', '15.0'] },
        { a: '3.4', b: '0.8', answer: '4.2', wrong: ['2.6', '3.4', '42.0'] },
      ]
      const { a, b, answer, wrong } = cases[variant]
      return choiceQuestion('operations', variant,
        `小数の足し算 ${a} + ${b} の正確な答えを選んでください。`,
        answer,
        wrong.map((text, index) => ({
          text,
          misconception: [
            '加算ではなく、2つの数の差を求めています。',
            '一方の数だけを答えにしています。',
            '小数点の位置をそろえず、桁をずらしています。',
          ][index],
        })),
        [`小数点の位置をそろえて足します。`, `${a} + ${b} = ${answer} です。`],
        '小数点の位置をそろえて加算し、指定された桁を保ちます。',
      )
    },
  },
  {
    typeId: 'decimal-subtraction',
    build(variant) {
      const cases = [
        { a: '1.4', b: '0.6', answer: '0.8', wrong: ['−0.8', '2.0', '8.0'] },
        { a: '0.9', b: '1.2', answer: '−0.3', wrong: ['0.3', '2.1', '−3.0'] },
        { a: '2.5', b: '2.5', answer: '0.0', wrong: ['5.0', '2.5', '−2.5'] },
        { a: '3.1', b: '0.4', answer: '2.7', wrong: ['−2.7', '3.5', '27.0'] },
      ]
      const { a, b, answer, wrong } = cases[variant]
      return choiceQuestion('operations', variant,
        `小数の引き算 ${a} − ${b} の正確な答えを選んでください。`,
        answer,
        wrong.map((text, index) => ({
          text,
          misconception: [
            '引く順序を逆にしています。',
            '引き算を足し算として計算しています。',
            '小数点の位置をそろえず、桁をずらしています。',
          ][index],
        })),
        [`小数点の位置をそろえて ${a} − ${b} を計算します。`, `正確な差は ${answer} です。`],
        '引く順序を保ち、小数点の位置をそろえて減算します。',
      )
    },
  },
  {
    typeId: 'decimal-multiplication',
    build(variant) {
      const cases = [
        { a: '1.2', b: '0.3', answer: '0.36', wrong: ['3.6', '0.036', '1.5'] },
        { a: '0.4', b: '0.5', answer: '0.20', wrong: ['2.0', '0.02', '0.9'] },
        { a: '2.5', b: '0.2', answer: '0.50', wrong: ['5.0', '0.05', '2.7'] },
        { a: '0.6', b: '1.5', answer: '0.90', wrong: ['9.0', '0.09', '2.1'] },
      ]
      const { a, b, answer, wrong } = cases[variant]
      return choiceQuestion('operations', variant,
        `小数の掛け算 ${a} × ${b} の正確な答えを選んでください。`,
        answer,
        wrong.map((text, index) => ({
          text,
          misconception: [
            '積の小数点を1桁分だけ左へ戻しています。',
            '積の小数点を必要以上に左へ移しています。',
            '掛け算を足し算として計算しています。',
          ][index],
        })),
        [`整数として掛けると ${Number(a) * 10} × ${Number(b) * 10} = ${Number(a) * Number(b) * 100} です。`, `元の数の小数桁数に合わせると ${answer} になります。`],
        '整数どうしで掛けてから、元の2つの数の小数桁数を合わせて小数点を戻します。',
      )
    },
  },
  {
    typeId: 'decimal-division',
    build(variant) {
      const cases = [
        { a: '1.2', b: '0.4', answer: '3', wrong: ['0.3', '30', '0.48'] },
        { a: '0.8', b: '0.2', answer: '4', wrong: ['0.4', '40', '0.16'] },
        { a: '1.5', b: '0.3', answer: '5', wrong: ['0.5', '50', '0.45'] },
        { a: '0.6', b: '0.4', answer: '1.5', wrong: ['0.15', '15', '0.24'] },
      ]
      const { a, b, answer, wrong } = cases[variant]
      return choiceQuestion('operations', variant,
        `小数の割り算 ${a} ÷ ${b} の正確な答えを選んでください。`,
        answer,
        wrong.map((text, index) => ({
          text,
          misconception: [
            '割る数と割られる数の順序を逆にしています。',
            '小数点を必要以上に移動しています。',
            '割り算を掛け算として計算しています。',
          ][index],
        })),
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
        `0 ÷ ${signedA} = 0 です。${signedA} ÷ 0 と 0 ÷ 0 は計算できません。`,
        [
          { text: `3つとも計算できず、答えはありません。`, misconception: '0を0でない数で割る場合も、0で割る場合と同じだとしています。' },
          { text: `0 ÷ ${signedA} = 0、${signedA} ÷ 0 = 0、0 ÷ 0 は計算できません。`, misconception: '0で割る式にも0を答えています。' },
          { text: `0 ÷ ${signedA} = 0、${signedA} ÷ 0 は計算できず、0 ÷ 0 = 1 です。`, misconception: '0 ÷ 0 を1と定めていますが、0で割る計算は定義されません。' },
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
        { a: '1.5', b: '0.7', answer: '2.2', wrong: ['0.8', '1.5', '22'] },
        { a: '2.4', b: '0.9', answer: '3.3', wrong: ['1.5', '2.4', '33'] },
        { a: '0.6', b: '1.1', answer: '1.7', wrong: ['0.5', '0.6', '17'] },
        { a: '3.8', b: '0.4', answer: '4.2', wrong: ['3.4', '3.8', '42'] },
      ]
      const { a, b, answer, wrong } = cases[variant]
      return choiceQuestion('units-additive', variant,
        `厚さ ${a} mm と ${b} mm を合わせます。正しい合計を選んでください。`,
        `${a} mm + ${b} mm = ${answer} mm`,
        wrong.map((value, index) => ({
          text: [`差を答えにする ${value} mm`, `一方の厚さだけを答える ${value} mm`, `小数点の位置をずらす ${value} mm`][index],
          misconception: ['足し算ではなく2つの値の差を求めています。', '一方の測定値だけを答えています。', '小数点の位置をそろえずに計算しています。'][index],
        })),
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
      const { first, second, answer } = cases[variant]
      const reversed = (Number(first) - Number(second)).toFixed(1)
      const total = (Number(first) + Number(second)).toFixed(1)
      return choiceQuestion('units-additive', variant,
        `1枚目が ${first} mm、2枚目が ${second} mm です。「2枚目 − 1枚目」の差を選んでください。`,
        `${second} mm − ${first} mm = ${answer} mm`,
        [
          { text: `逆の順なら ${first} mm − ${second} mm = ${reversed} mm`, misconception: '引く順序を逆にしています。問題では2枚目から1枚目を引きます。' },
          { text: `合計なら ${first} mm + ${second} mm = ${total} mm`, misconception: '差ではなく2枚の厚さの合計を求めています。' },
          { text: `1枚目だけなら ${first} mm`, misconception: '1枚目の厚さだけを答えており、2枚目との差を計算していません。' },
        ],
        [`指定された順序で ${second} − ${first} を計算します。`, `差は ${answer} mm です。負なら2枚目の方が薄く、0なら厚さは同じです。`],
        '引く順序が変わると符号も変わるため、問題に書かれた順序を保ちます。',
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
      const wrong = [
        { text: `換算せず ${cm} + ${mm} = ${(Number(cm) + Number(mm)).toFixed(2)} mm`, misconception: 'cm と mm を換算せず、数値だけを足しています。' },
        { text: `10倍して ${cm} cm = ${Number(cm) * 100} mm、合計 ${Number(mm) + Number(cm) * 100} mm`, misconception: 'cm から mm へは10倍します。100倍すると値が変わります。' },
        { text: `換算後の和 ${asMm} + ${mm} = ${answer} cm`, misconception: '計算後の単位を cm としています。mm にそろえた値の和は mm です。' },
      ]
      return choiceQuestion('units-additive', variant,
        `${cm} cm と ${mm} mm の長さを、先に mm にそろえて合計します。正しい式を選んでください。`,
        `${cm} cm = ${asMm} mm、${asMm} + ${mm} = ${answer} mm`,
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
        { first: '2.2', second: '3.7', differenceMm: '−1.5', answer: '−0.15' },
        { first: '5.0', second: '4.6', differenceMm: '0.4', answer: '0.04' },
        { first: '7.4', second: '2.4', differenceMm: '5.0', answer: '0.50' },
        { first: '8.4', second: '2.1', differenceMm: '6.3', answer: '0.63' },
      ]
      const { first, second, differenceMm, answer } = cases[variant]
      const wrong = [
        { text: `逆の順にすると ${second} − ${first} = ${differenceMm.startsWith('−') ? differenceMm.slice(1) : `−${differenceMm}`} cm`, misconception: '引く順序を逆にして差の符号を変えています。' },
        { text: `${first} − ${second} = ${differenceMm} cm`, misconception: 'mm で求めた差を cm に換算せず、そのまま cm としています。' },
        { text: `${first} − ${second} = ${(Number(first) - Number(second)) * 10} cm`, misconception: 'mm から cm への換算で10倍しています。10で割ります。' },
      ]
      return choiceQuestion('units-additive', variant,
        `「1枚目 − 2枚目」を cm で答えます。1枚目は ${first} mm、2枚目は ${second} mm です。正しい式を選んでください。`,
        `${first} − ${second} = ${differenceMm} mm = ${answer} cm`,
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
          { text: `単位は同じなので、${mm} と ${cm} をそのまま加えます。`, misconception: 'mm と cm は同じ長さの単位でも、数値のままでは単位がそろっていません。' },
          { text: 'mm は長さ、cm は別の種類の量なので、換算も加算もできません。', misconception: 'mm と cm はどちらも長さなので、換算できます。' },
          { text: `${mm} mm ÷ ${cm} cm の商を求めてから、2つの長さを足します。`, misconception: '加算の問題で商を求める必要はありません。先に長さの単位をそろえます。' },
        ],
        [`mm と cm はどちらも長さですが、数値の前に付く単位が異なります。`, '片方を換算して共通単位にしてから加算します。'],
        '同じ種類の量なら換算できますが、加減算の前には単位をそろえます。',
      )
    },
  },
  {
    typeId: 'different-quantity-addition',
    build(variant) {
      const cases = [
        { mm: 1, seconds: 1 }, { mm: 2, seconds: 3 },
        { mm: 4, seconds: 2 }, { mm: 5, seconds: 6 },
      ]
      const { mm, seconds } = cases[variant]
      return choiceQuestion('units-additive', variant,
        `長さ ${mm} mm と時間 ${seconds} s を足す式 ${mm} mm + ${seconds} s について、正しい判断を選んでください。`,
        '長さと時間は異なる種類の量なので、互いに換算できず、加えることもできません。',
        [
          { text: `秒を mm に換算し、合計 ${mm + seconds} mm とします。`, misconception: '秒を長さへ換算することはできません。' },
          { text: `数値だけを足して ${mm + seconds} mm とし、s は省きます。`, misconception: '単位の異なる量を数値だけで足し、時間の単位を消しています。' },
          { text: `長さを時間で割る計算なので、答えは ${mm / seconds} mm/s です。`, misconception: 'mm/s は長さを時間で割る率です。ここで示された演算は足し算です。' },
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
      const wrongNumber = (Number(thickness) + count).toFixed(1)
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
        { values: [30, 40, 40], answer: '3.7' },
        { values: [14, 18, 22], answer: '1.8' },
        { values: [24, 27, 33], answer: '2.8' },
        { values: [52, 55, 58], answer: '5.5' },
      ]
      const { values, answer } = cases[variant]
      const mm = values.map(formatTenths)
      const sumTenths = values.reduce((sum, value) => sum + value, 0)
      const exact = quotientTenths(sumTenths, values.length)
      const numericAnswer = Number(answer.replace('−', '-'))
      const roundedTenths = Math.round(numericAnswer * 10)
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
      const total = values.reduce((sum, value) => sum + Number(value), 0).toFixed(1)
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
        { length: 7, seconds: 3, answerTenths: 23 }, { length: 8, seconds: 3, answerTenths: 27 },
        { length: 3, seconds: 8, answerTenths: 4 }, { length: 5, seconds: 3, answerTenths: 17 },
      ]
      const { length, seconds, answerTenths } = cases[variant]
      const answer = formatTenths(answerTenths)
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
        { length: 4, seconds: 2 }, { length: 6, seconds: 5 },
        { length: 7, seconds: 2 }, { length: 9, seconds: 4 },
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
      const sum = (Number(a) + Number(b)).toFixed(Number.isInteger(Number(a)) && Number.isInteger(Number(b)) ? 0 : 1)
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
        { a: 8, b: 4, answer: '2' }, { a: 15, b: 5, answer: '3' },
        { a: 9, b: 6, answer: '1.5' }, { a: 14, b: 4, answer: '3.5' },
      ]
      const { a, b, answer } = cases[variant]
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
  const integer = Math.floor(numerator / denominator)
  let remainder = numerator % denominator
  if (remainder === 0) return String(integer)
  let decimal = ''
  while (remainder !== 0 && decimal.length < 6) {
    remainder *= 10
    decimal += String(Math.floor(remainder / denominator))
    remainder %= denominator
  }
  return `${integer}.${decimal}${remainder === 0 ? '' : '…'}`
}

/** @param {number} sumTenths @param {number} count */
function quotientTenths(sumTenths, count) {
  if (sumTenths % count === 0) return formatTenths(sumTenths / count)
  return `${(sumTenths / (count * 10)).toFixed(4).replace(/0+$/u, '')}…`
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
