// @ts-nocheck
// 「分数・比・割合」の演習。数値入力は seed、選択式は事例 index から決定的に生成する。
// 生成した問題は lesson-exercise-adapters.mjs の adaptQuestion が受け取る形で返す。

// 本文で答えまで示したデータ。生成する問題がこれらを出さない。
var BODY_WHOLES = [200, 50, 750, 300, 1000];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed, salt) {
  var r = mulberry32((Math.imul(seed, 0x9e3779b1) + Math.imul(salt, 40503)) | 0);
  r(); r(); r();
  return r;
}
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

// 四捨五入（0.5 は切り上げ）。num/den を小数第 digits 位まで。結果は 10^digits 倍した整数。
function roundScaled(num, den, digits) {
  var p = Math.pow(10, digits);
  return Math.floor((2 * num * p + den) / (2 * den));
}
function formatScaled(q, digits) {
  var s = String(q);
  if (digits === 0) return s;
  while (s.length <= digits) s = '0' + s;
  return s.slice(0, s.length - digits) + '.' + s.slice(s.length - digits);
}
function roundedString(num, den, digits) {
  return formatScaled(roundScaled(num, den, digits), digits);
}
// 割り算の結果を小数第 digits 位まで書く（切り捨て）。割り切れないときは「…」を付ける。
function exactDecimal(num, den, digits) {
  var ip = Math.floor(num / den);
  var rem = num % den;
  var out = String(ip);
  if (rem === 0) return out;
  var frac = '';
  var i = 0;
  while (rem !== 0 && i < digits) {
    rem *= 10;
    frac += String(Math.floor(rem / den));
    rem = rem % den;
    i++;
  }
  out += '.' + frac;
  out = out.replace(/0+$/, '');
  if (rem !== 0) out += '…';
  return out;
}
function withComma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function roundingText(d) {
  return d === 0
    ? '小数第 1 位を四捨五入して、整数で答えてください。'
    : '小数第 ' + (d + 1) + ' 位を四捨五入して、小数第 ' + d + ' 位まで答えてください。';
}

function tableOf(caption, rowHeaderLabel, columnLabels, rows) {
  return {
    caption, rowHeaderLabel, columnLabels,
    rows: rows.map((row) => ({ label: String(row[0]), values: row.slice(1) })),
  };
}

function numericQuestion(sec, seed, build) {
  return build(makeRng(seed, sec.length * 131 + 7));
}

function numericResult(display, scaled, digits, steps, explanation) {
  return {
    type: 'numeric',
    prompt: display.prompt,
    ...(display.table ? { table: display.table } : {}),
    sections: display.reviewSectionRefs,
    fields: [{ label: '答え', unit: display.response.unit, roundingDigits: digits }],
    answers: [formatScaled(scaled, digits)],
    steps,
    solution: explanation,
  };
}

function opt(id, text) { return { id, text }; }
function fb(text, refs) { return { text, reviewSectionRefs: refs }; }

function choiceDef(sec, prompt, options, correctId, steps, explanation, feedback, calculations) {
  const ids = options.map((o) => o.id);
  return {
    type: 'choice',
    prompt,
    sections: [sec],
    choices: options.map((o) => o.text),
    answer: ids.indexOf(correctId),
    steps,
    solution: explanation,
    choiceFeedback: ids.map((id, choiceIndex) => ({ id, choiceIndex }))
      .filter(({ id }) => id !== correctId)
      .map(({ id, choiceIndex }) => ({ choiceIndex, misconception: feedback[id].text, sections: feedback[id].reviewSectionRefs })),
    ...(calculations ? { calculation: calculations } : {}),
  };
}

function genDenominator(seed) {
  return numericQuestion('denominator', seed, function (rng) {
    var whole = pick(rng, [16, 32, 40, 64, 80, 125, 160, 240, 320, 400, 450, 640, 800]);
    var pct = pick(rng, [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.09, 0.11]);
    var part = Math.max(1, Math.round(whole * pct));
    var d = pick(rng, [0, 1, 2]);
    var scaled = roundScaled(part * 100, whole, d);
    var ans = formatScaled(scaled, d);
    return numericResult({
      prompt: 'ある日の受入検査で ' + whole + ' 個を検査したところ、不適合品が ' + part +
        ' 個ありました。不適合品率を百分率（%）で求めてください。' + roundingText(d),
      response: { type: 'numeric', digits: d, unit: '%' },
      reviewSectionRefs: ['denominator']
    }, scaled, d, [
      '全体（分母）は検査数の ' + whole + ' 個、部分（分子）は不適合品数の ' + part + ' 個です。',
      '割合 = ' + part + ' ÷ ' + whole + ' = ' + exactDecimal(part, whole, d + 4),
      '百分率 = 割合 × 100 = ' + exactDecimal(part * 100, whole, d + 3) + ' %',
      '四捨五入して ' + ans + ' %'
    ], '不適合品率は「不適合品数 ÷ 検査数」で求めます。丸めは、百分率にした最後に 1 回だけ行います。',
    { whole: whole, part: part, digits: d });
  });
}

var PCT10 = [15, 20, 25, 40, 50, 60, 75, 80, 125]; // 0.1 % 単位の整数（1.5 % など）
function pctLabel(p10) { return (p10 % 10 === 0) ? String(p10 / 10) : (p10 / 10).toFixed(1); }

function genReverse(seed) {
  return numericQuestion('reverse', seed, function (rng) {
    var mode = rng() < 0.5 ? 'part' : 'whole';
    var cands = [], w, p, m, whole, part, p10;
    if (mode === 'part') {
      var wholes = [80, 120, 160, 250, 400, 500, 600, 800, 1200, 1500];
      for (w = 0; w < wholes.length; w++) for (p = 0; p < PCT10.length; p++) {
        if ((wholes[w] * PCT10[p]) % 1000 === 0) cands.push([wholes[w], PCT10[p]]);
      }
      var c = pick(rng, cands);
      whole = c[0]; p10 = c[1]; part = whole * p10 / 1000;
      var pd = exactDecimal(p10, 1000, 6);
      return numericResult({
        prompt: 'ある工程の不適合品率は ' + pctLabel(p10) + ' % です。この工程の製品を ' + whole +
          ' 個検査すると、不適合品は何個になりますか。不適合品率のとおりに出るものとして、整数で答えてください。',
        response: { type: 'numeric', digits: 0, unit: '個' },
        reviewSectionRefs: ['reverse']
      }, part, 0, [
        pctLabel(p10) + ' % = ' + pctLabel(p10) + ' ÷ 100 = ' + pd,
        '部分 = 全体 × 割合 = ' + whole + ' × ' + pd + ' = ' + part + ' 個',
        '確かめ：' + part + ' ÷ ' + whole + ' × 100 = ' + pctLabel(p10) + ' %'
      ], '求めたいのが部分（不適合品数）のときは、全体（検査数）に割合を掛けます。百分率は、先に 100 で割って使います。',
      { mode: mode, whole: whole, part: part, p10: p10 });
    }
    var parts = [3, 4, 5, 7, 9, 12, 18, 21, 27, 36, 45];
    for (m = 0; m < parts.length; m++) for (p = 0; p < PCT10.length; p++) {
      if ((parts[m] * 1000) % PCT10[p] === 0) {
        var wh = parts[m] * 1000 / PCT10[p];
        if (wh >= 20 && BODY_WHOLES.indexOf(wh) < 0) cands.push([parts[m], PCT10[p], wh]);
      }
    }
    var c2 = pick(rng, cands);
    part = c2[0]; p10 = c2[1]; whole = c2[2];
    var pd2 = exactDecimal(p10, 1000, 6);
    return numericResult({
      prompt: 'ある工程の検査で不適合品が ' + part + ' 個あり、これは検査数の ' + pctLabel(p10) +
        ' % にあたります。検査数は何個ですか。整数で答えてください。',
      response: { type: 'numeric', digits: 0, unit: '個' },
      reviewSectionRefs: ['reverse']
    }, whole, 0, [
      pctLabel(p10) + ' % = ' + pctLabel(p10) + ' ÷ 100 = ' + pd2,
      '全体 = 部分 ÷ 割合 = ' + part + ' ÷ ' + pd2 + ' = ' + whole + ' 個',
      '確かめ：' + part + ' ÷ ' + whole + ' × 100 = ' + pctLabel(p10) + ' %'
    ], '求めたいのが全体（検査数）のときは、部分（不適合品数）を割合で割ります。答えを元の式に戻して確かめます。',
    { mode: mode, whole: whole, part: part, p10: p10 });
  });
}

function genComparing(seed) {
  return numericQuestion('comparing', seed, function (rng) {
    var k = pick(rng, [2, 3]);
    var wholePool = [40, 60, 80, 100, 120, 150, 250, 400, 500, 600, 800];
    var wholes, parts, tries = 0, ok = false, i;
    while (!ok && tries < 200) {
      tries++;
      wholes = []; parts = [];
      var guard = 0;
      while (wholes.length < k && guard < 50) {
        guard++;
        var w = pick(rng, wholePool);
        if (wholes.indexOf(w) < 0) wholes.push(w);
      }
      var sumP = 0, sumW = 0, sumRate = 0;
      for (i = 0; i < k; i++) {
        var r = pick(rng, [1, 2, 3, 4, 5, 6, 8, 10]);
        var pt = Math.max(1, Math.round(wholes[i] * r / 100));
        parts.push(pt); sumP += pt; sumW += wholes[i]; sumRate += pt / wholes[i];
      }
      ok = Math.abs(100 * sumP / sumW - 100 * sumRate / k) >= 0.5;
    }
    var P = 0, W = 0, rows = [], plus = [], wsum = [];
    for (i = 0; i < k; i++) {
      P += parts[i]; W += wholes[i];
      rows.push(['ロット ' + (i + 1), wholes[i], parts[i]]);
      plus.push(String(parts[i])); wsum.push(String(wholes[i]));
    }
    var scaled = roundScaled(P * 100, W, 1);
    return numericResult({
      prompt: k + ' つのロットを、同じ基準ですべて検査しました。結果は下の表のとおりです。この ' + k +
        ' つのロットを合わせた全体の不適合品率を、百分率（%）で求めてください。' + roundingText(1),
      table: tableOf(k + ' つのロットの検査結果', 'ロット', ['検査数（個）', '不適合品数（個）'], rows),
      response: { type: 'numeric', digits: 1, unit: '%' },
      reviewSectionRefs: ['comparing']
    }, scaled, 1, [
      '不適合品数の合計 = ' + plus.join(' + ') + ' = ' + P + ' 個',
      '検査数の合計 = ' + wsum.join(' + ') + ' = ' + W + ' 個',
      '全体の不適合品率 = ' + P + ' ÷ ' + W + ' × 100 = ' + exactDecimal(P * 100, W, 4) + ' %',
      '四捨五入して ' + formatScaled(scaled, 1) + ' %'
    ], '全体の割合は「部分の合計 ÷ 全体の合計」で求めます。ロットごとの割合を平均すると、検査数のちがいが無視されるので、一般には合いません。',
    { wholes: wholes, parts: parts, P: P, W: W });
  });
}

function genRateUnits(seed) {
  return numericQuestion('rate-units', seed, function (rng) {
    if (rng() < 0.5) {
      var K = pick(rng, [3, 5, 7, 9, 11, 13]);
      var T = pick(rng, [20, 25, 40, 45, 50, 75, 80, 90]);
      var sc = roundScaled(K * 60, T, 1);
      return numericResult({
        prompt: 'ある検査工程で、基準を超えた傷が合計 ' + K + ' 件見つかりました。この検査にかかった時間は ' + T +
          ' 分です。傷が見つかる件数を 1 時間あたりに直すと、何件/時になりますか。' + roundingText(1),
        response: { type: 'numeric', digits: 1, unit: '件/時' },
        reviewSectionRefs: ['rate-units']
      }, sc, 1, [
        T + ' 分 = ' + T + ' ÷ 60 時間 = ' + exactDecimal(T, 60, 4) + ' 時間',
        '件/時 = ' + K + ' 件 ÷ (' + T + ' ÷ 60) 時間 = ' + K + ' × 60 ÷ ' + T + ' = ' + exactDecimal(K * 60, T, 4) + ' 件/時',
        '四捨五入して ' + formatScaled(sc, 1) + ' 件/時'
      ], '分母の量（時間）を、求めたい単位（時）にそろえてから割ります。単位も一緒に計算して、件 ÷ 時 = 件/時 と確かめます。',
      { variant: 'time', K: K, T: T });
    }
    var A = pick(rng, [25000, 40000, 50000, 80000, 125000, 160000]);
    var K2 = pick(rng, [4, 6, 9, 12, 15]);
    var sc2 = roundScaled(K2 * 10000, A, 1);
    return numericResult({
      prompt: '検査した板の面積は ' + withComma(A) + ' cm² で、基準を超えた傷が ' + K2 +
        ' 件見つかりました（1 m² = 10,000 cm² です）。傷の件数を 1 m² あたりに直すと、何件/m² になりますか。' + roundingText(1),
      response: { type: 'numeric', digits: 1, unit: '件/m²' },
      reviewSectionRefs: ['rate-units']
    }, sc2, 1, [
      withComma(A) + ' cm² = ' + withComma(A) + ' ÷ 10,000 m² = ' + exactDecimal(A, 10000, 4) + ' m²',
      '件/m² = ' + K2 + ' 件 ÷ ' + exactDecimal(A, 10000, 4) + ' m² = ' + exactDecimal(K2 * 10000, A, 4) + ' 件/m²',
      '四捨五入して ' + formatScaled(sc2, 1) + ' 件/m²'
    ], '面積の単位を m² にそろえてから、件数を面積で割ります。',
    { variant: 'area', K: K2, A: A });
  });
}

function genRounding(seed) {
  return numericQuestion('rounding-zero', seed, function (rng) {
    var N, M, Z, guard = 0;
    do {
      N = pick(rng, [150, 240, 350, 450, 600, 900]);
      M = pick(rng, [4, 7, 11, 13, 17, 19]);
      Z = pick(rng, [5000, 8000, 12000, 15000, 20000]);
      guard++;
    } while (BODY_WHOLES.indexOf(N) >= 0 && guard < 100);
    var sc = roundScaled(M * Z, N, 1);
    var ans = formatScaled(sc, 1);
    var r3 = roundScaled(M, N, 3);
    var early = exactDecimal(Z * r3, 1000, 2);
    var steps = [
      '割合 ' + M + ' ÷ ' + N + ' = ' + exactDecimal(M, N, 6) + '（ここでは丸めません）',
      '見込み = ' + withComma(Z) + ' × (' + M + ' ÷ ' + N + ') = ' + withComma(M * Z) + ' ÷ ' + N + ' = ' + exactDecimal(M * Z, N, 4) + ' 個',
      '最後に四捨五入して ' + ans + ' 個'
    ];
    if (roundedString(Z * r3, 1000, 1) !== ans) {
      steps.push('参考：割合を先に小数第 3 位で丸めて ' + formatScaled(r3, 3) + ' にすると、' +
        withComma(Z) + ' × ' + formatScaled(r3, 3) + ' = ' + early + ' 個となり、答えがずれます。');
    }
    return numericResult({
      prompt: 'あるロットでは ' + N + ' 個を検査して、不適合品が ' + M + ' 個でした。この不適合品率が続くとして、' +
        withComma(Z) + ' 個を生産したときの不適合品数の見込みを求めてください。途中で割合を丸めず、最後に小数第 2 位を四捨五入して、小数第 1 位まで答えてください。',
      response: { type: 'numeric', digits: 1, unit: '個' },
      reviewSectionRefs: ['rounding-zero']
    }, sc, 1, steps,
    '割合を途中で丸めると、掛け算のあとで差が広がります。丸めは、最後の答えにだけ行います。',
    { N: N, M: M, Z: Z });
  });
}

var CHOICES = {
  'denominator': [
    choiceDef('denominator',
      '部品 400 個を検査し、基準を超えた傷が 1 件以上ある部品を不適合品としました。不適合品は 20 個で、見つかった傷は合計 31 件でした。部品の不適合品率を求める式として正しいものを選んでください。',
      [opt('a', '分子は傷の件数（31 件）、分母は検査数（400 個）。'),
       opt('b', '分子は不適合品数（20 個）、分母は傷の件数（31 件）。'),
       opt('c', '分子は不適合品数（20 個）、分母は検査数（400 個）。'),
       opt('d', '分子は検査数（400 個）、分母は不適合品数（20 個）。')],
      'c',
      ['問われているのは、検査した部品のうち不適合品が占める割合です。', '全体は検査数の 400 個、部分は不適合品数の 20 個です。', '20 ÷ 400 = 0.05 = 5 %'],
      '割合は「部分 ÷ 全体」です。先に何を全体として数えたかを決め、そのうえで分子を選びます。',
      { a: fb('この選択肢は、傷の件数を分子にしています。傷は件、不適合品は個で数える量が違い、1 個の部品に傷が複数あると件数は個数より多くなります。不適合品率の分子は不適合品数です。', ['denominator']),
        b: fb('この選択肢は、分母を傷の件数にしています。不適合品率は、検査した部品のうち不適合品が占める割合なので、分母は検査数です。', ['denominator']),
        d: fb('この選択肢は、分子と分母を入れ替えています。全体に含まれる部分を分子に、全体を分母にします。', ['denominator']) }),
    choiceDef('denominator',
      'ある日の検査で、不適合品が 8 個、適合品が 192 個でした。不適合品数と適合品数の比（不適合品数 : 適合品数）を、最も簡単な整数の比で表したものを選んでください。',
      [opt('a', '1 : 25'), opt('b', '1 : 24'), opt('c', '24 : 1'), opt('d', '4 : 100')],
      'b',
      ['比は「不適合品数 : 適合品数」の順に、8 : 192 と書きます。', '8 と 192 の最大公約数は 8 です。8 ÷ 8 : 192 ÷ 8 = 1 : 24'],
      '比に置く後ろの量は、何と比べるかで決まります。検査数（200 個）と比べれば 1 : 25、適合品数と比べれば 1 : 24 です。',
      { a: fb('この選択肢は、不適合品数と検査数（8 + 192 = 200 個）の比 8 : 200 を約分した形です。問われているのは、適合品数との比です。', ['denominator']),
        c: fb('この選択肢は、前の量と後ろの量が入れ替わっています。比は「不適合品数 : 適合品数」の順に書くので、8 : 192 から始めます。', ['denominator']),
        d: fb('この選択肢の 4 : 100 は、8 : 200（不適合品数 : 検査数）を 2 で約分した比です。後ろの量が適合品数ではなく検査数で、最も簡単な形でもありません。', ['denominator']) }),
    choiceDef('denominator',
      '不適合品率が 2.5 % でした。これを既約分数で表したものを選んでください。',
      [opt('a', '1/4'), opt('b', '1/400'), opt('c', '5/2'), opt('d', '1/40')],
      'd',
      ['百分率を割合に直します。2.5 % = 2.5 ÷ 100 = 0.025', '0.025 = 25/1000 = 1/40'],
      '百分率を割合に直すときは 100 で割ります。分数にするときは、約分して既約分数にします。',
      { a: fb('1/4 は 25 % にあたる分数です。2.5 % = 0.025 で、小数点の位置が 1 桁ちがいます。', ['denominator']),
        b: fb('1/400 は 0.25 % にあたる分数です。2.5 % = 0.025 で、小数点の位置が 1 桁ちがいます。', ['denominator']),
        c: fb('5/2 は 2.5 そのものにあたる分数で、100 で割る手順が入っていません。百分率を割合に直すには 100 で割ります。', ['denominator']) })
  ],
  'reverse': [
    choiceDef('reverse',
      '不適合品率が 4 % の工程で、250 個を検査しました。不適合品数の見込みを求める計算として正しいものを選んでください。',
      [opt('a', '250 × 4 = 1000 個'), opt('b', '250 × 0.4 = 100 個'), opt('c', '250 × 0.04 = 10 個'), opt('d', '250 ÷ 0.04 = 6250 個')],
      'c',
      ['4 % = 4 ÷ 100 = 0.04', '部分 = 全体 × 割合 = 250 × 0.04 = 10 個'],
      '部分を求めるときは、全体に割合を掛けます。百分率は 100 で割って割合にしてから使います。',
      { a: fb('この選択肢は、4 % を 4 のまま掛けています。百分率は 100 で割って 0.04 にしてから使います。', ['reverse']),
        b: fb('この選択肢は、4 % を 0.4 と直しています。4 % = 4 ÷ 100 = 0.04 で、小数点の位置が 1 桁ちがいます。', ['reverse']),
        d: fb('この選択肢は、全体に割合を掛ける代わりに割っています。部分 = 全体 × 割合 です。', ['reverse']) }),
    choiceDef('reverse',
      '不適合品が 9 個あり、これは検査数の 1.5 % にあたります。検査数を求める計算として正しいものを選んでください。',
      [opt('a', '9 ÷ 1.5 = 6 個'), opt('b', '9 × 0.015 = 0.135 個'), opt('c', '9 × 1.5 = 13.5 個'), opt('d', '9 ÷ 0.015 = 600 個')],
      'd',
      ['1.5 % = 1.5 ÷ 100 = 0.015', '全体 = 部分 ÷ 割合 = 9 ÷ 0.015 = 600 個'],
      '全体を求めるときは、部分を割合で割ります。答えを元の式に戻して、9 ÷ 600 × 100 = 1.5 % と確かめます。',
      { a: fb('この選択肢は、1.5 % を 1.5 のまま割っています。百分率は 100 で割って 0.015 にしてから使います。', ['reverse']),
        b: fb('この選択肢は、部分（9 個）に割合を掛けています。9 個は検査数の一部なので、求める検査数（全体）は 9 個より大きくなります。全体 = 部分 ÷ 割合 です。', ['reverse']),
        c: fb('この選択肢は、部分に 1.5 を掛けています。全体を求めるときは割り算にします。また、1.5 % は 0.015 です。', ['reverse']) })
  ],
  'comparing': [
    choiceDef('comparing',
      '工場 X は 300 個を検査して不適合品が 12 個、工場 Y は 800 個を検査して不適合品が 20 個でした。どちらも同じ基準ですべて検査しています。不適合品の出やすさを比べたものとして正しいものを選んでください。',
      [opt('a', 'Y のほうが高い。不適合品の個数で比べ、Y は 20 個、X は 12 個である。'),
       opt('b', 'X のほうが高い。不適合品率で比べ、X は 4.0 %、Y は 2.5 % である。'),
       opt('c', 'Y のほうが高い。検査した個数で比べ、Y は 800 個、X は 300 個である。')],
      'b',
      ['検査数が違うので、割合にそろえて比べます。', 'X：12 ÷ 300 = 0.04 = 4.0 %', 'Y：20 ÷ 800 = 0.025 = 2.5 %', '4.0 % > 2.5 % なので、X のほうが高い。'],
      '検査数が違うとき、個数の大小は出やすさの大小を表すとは限りません。同じ土台（検査数）に対する割合にそろえて比べます。',
      { a: fb('この選択肢は、不適合品数で比べています。検査数が X は 300 個、Y は 800 個と違うので、個数の大小は出やすさの大小を表すとは限りません。', ['comparing']),
        c: fb('この選択肢は、検査数で比べています。検査数は何個を調べたかを表す量で、不適合品の出やすさを表しません。', ['comparing']) }),
    choiceDef('comparing',
      'ライン P は 100 個を検査して不適合品が 10 個（10 %）、ライン Q は 400 個を検査して不適合品が 8 個（2 %）でした。P と Q を合わせた全体の不適合品率として、正しい式と結果を選んでください。',
      [opt('a', '不適合品数の合計 ÷ Q の検査数 = 18 個 ÷ 400 個 = 4.5 %'),
       opt('b', '不適合品数の合計 ÷ 検査数の合計 = 18 個 ÷ 500 個 = 3.6 %'),
       opt('c', 'ラインごとの割合の平均 = (10 % + 2 %) ÷ 2 = 6 %')],
      'b',
      ['不適合品数の合計 = 10 + 8 = 18 個', '検査数の合計 = 100 + 400 = 500 個', '18 ÷ 500 = 0.036 = 3.6 %'],
      '全体の割合は「部分の合計 ÷ 全体の合計」で求めます。検査数が違うので、割合の平均（6 %）にはなりません。',
      { a: fb('この選択肢は、分母に Q の検査数だけを使っています。全体の割合の分母は、P と Q の検査数の合計（500 個）です。', ['comparing']),
        c: fb('この選択肢は、ラインごとの割合を平均しています。P と Q は検査数が違うので、割合の平均は全体の不適合品率になりません。', ['comparing']) }),
    choiceDef('comparing',
      'ある月の不適合品率は 2 % で、次の月は 3 % でした。この変化の説明として正しいものを選んでください。',
      [opt('a', '差は 50 ポイントで、2 % に対して 1.5 倍になった。'),
       opt('b', '差は 1 ポイントで、2 % に対して 0.5 倍になった。'),
       opt('c', '差は 1 ポイントで、2 % に対して 1.5 倍になった。')],
      'c',
      ['差：3 % − 2 % = 1 ポイント', '倍率：3 ÷ 2 = 1.5 倍'],
      '百分率どうしの差は「ポイント」で表します。何倍になったかは、変化後を変化前で割って求めます。',
      { a: fb('この選択肢は、1.5 倍になったという変化を「50 ポイント」と書いています。ポイントは百分率どうしの差で、3 % − 2 % = 1 ポイントです。', ['comparing']),
        b: fb('この選択肢は、増えた分（1 ポイント）が 2 % の 0.5 倍であることを、変化後の倍率として書いています。3 % は 2 % の 3 ÷ 2 = 1.5 倍です。', ['comparing']) })
  ],
  'rate-units': [
    choiceDef('rate-units',
      '検査工程 X は 1 時間あたり 18 件の傷を見つけました。検査工程 Y は 30 分で 8 件の傷を見つけました。Y を 1 時間あたりの件数に直して比べるとき、換算の式と結論の両方が正しいものを選んでください。',
      [opt('a', '8 件 × 2 = 16 件/時 で、X のほうが多い。'),
       opt('b', '8 件 ÷ 2 = 4 件/時 で、X のほうが多い。'),
       opt('c', '8 件 × 60 = 480 件/時 で、Y のほうが多い。'),
       opt('d', '8 件はそのまま 8 件/時 で、X のほうが多い。')],
      'a',
      ['30 分は 1 時間の半分なので、1 時間は 30 分の 2 倍です。', 'Y：8 件 × 2 = 16 件/時', '18 件/時 > 16 件/時 なので、X のほうが多い。'],
      '率は、分母の単位をそろえてから比べます。30 分あたりの件数を 1 時間あたりに直すには、2 倍します。',
      { b: fb('この選択肢は、8 件を 2 で割っています。2 で割ると 15 分あたりの件数になり、1 時間あたりの件数ではありません。結論が同じでも換算は合いません。', ['rate-units']),
        c: fb('この選択肢は、1 時間 = 60 分から 60 を掛けています。30 分あたりを 1 時間あたりに直すには、1 時間が 30 分の何倍か（2 倍）を掛けます。', ['rate-units']),
        d: fb('この選択肢は、30 分あたりの 8 件をそのまま 1 時間あたりとして扱っています。単位（件/30 分と件/時）がそろっていません。', ['rate-units']) }),
    choiceDef('rate-units',
      '検査した板の面積は 4 m² で、基準を超えた傷が 8 件見つかりました。1 m² あたりの傷の件数を求める計算として正しいものを選んでください。',
      [opt('a', '4 m² ÷ 8 件 = 0.5 m²/件'),
       opt('b', '8 件 ÷ 4 m² = 2 件/m²'),
       opt('c', '8 件 × 4 = 32 件/m²'),
       opt('d', '8 件 ÷ 40,000 cm² = 0.0002 件/cm²')],
      'b',
      ['求めたいのは 1 m² あたりの件数なので、件数 ÷ 面積 の形にします。', '8 件 ÷ 4 m² = 2 件/m²'],
      '1 あたりの量は、求めたい量を分母の量で割って求めます。単位も一緒に計算して、件 ÷ m² = 件/m² と確かめます。',
      { a: fb('この選択肢は、割り算の上下が入れ替わっています。0.5 m²/件 は傷 1 件あたりの面積で、問われている 1 m² あたりの件数ではありません。', ['rate-units']),
        c: fb('この選択肢は、傷の件数に面積を掛けています。1 m² あたりの件数は、件数を面積で割って求めます。', ['rate-units']),
        d: fb('この選択肢は、面積を cm² に直して割っています。0.0002 件/cm² は 1 cm² あたりの件数で、1 m² あたりではありません。', ['rate-units']) })
  ],
  'rounding-zero': [
    choiceDef('rounding-zero',
      'ある日、設備の点検のため検査を行わず、検査数は 0 個、不適合品数も 0 個でした。この日の不適合品率について、正しいものを選んでください。',
      [opt('a', '0 %。不適合品数が 0 個なので、割合も 0 になる。'),
       opt('b', '定義できない。分母の検査数が 0 個で、割り算ができない。'),
       opt('c', '100 %。分子と分母が同じ 0 個で、全体と同じ割合になる。')],
      'b',
      ['不適合品率 = 不適合品数 ÷ 検査数 = 0 ÷ 0', '分母が 0 の割り算は値が決まらないので、この日の不適合品率は定義できません。'],
      '0 % になるのは、検査をしたうえで不適合品が 0 個だった場合です。検査数が 0 個の日は、割合そのものが定義できません。',
      { a: fb('この選択肢は、分子が 0 であることだけを見ています。分母が 0 の割り算は値が決まりません。0 % になるのは、検査をしたうえで不適合品が 0 個だった場合です。', ['rounding-zero']),
        c: fb('この選択肢は、分子と分母が等しいので 1 になるとしています。分母が 0 のときは、分子と分母が等しくても割り算ができません。', ['rounding-zero']) },
      null),
    choiceDef('rounding-zero',
      '不適合品率 11 ÷ 450 を使って、9000 個を生産したときの不適合品数の見込みを、次の手順で求めました。丸めずに計算した値は 220 個です。220 個からずれた原因になった、最初の段階を選んでください。',
      [opt('a', '① 11 ÷ 450 を計算する段階'),
       opt('b', '② 割合を小数第 2 位で四捨五入する段階'),
       opt('c', '③ 9000 × 0.02 を計算する段階')],
      'b',
      ['① 11 ÷ 450 = 0.02444… は、割り算として正しい値です。', '② 0.02444… を 0.02 にした時点で、220 個を導く正確な割合から離れています。', '③ 9000 × 0.02 = 180 個は、丸めた割合を使った結果です。'],
      '丸めた値を使って後の計算を進めると、差が広がります。丸めは、最後の答えにだけ行います。',
      { a: fb('この選択肢は、割り算の段階を原因にしています。0.02444… は 11 ÷ 450 の正しい値（続く小数）で、ここではまだ丸めていません。', ['rounding-zero']),
        c: fb('この選択肢は、掛け算の段階を原因にしています。9000 × 0.02 = 180 は正しい計算で、使った 0.02 がすでに丸めた値です。', ['rounding-zero']) },
      ['① 11 ÷ 450 = 0.02444…', '② ①を小数第 2 位で四捨五入して 0.02 にする', '③ 9000 × 0.02 = 180 個']),
    choiceDef('rounding-zero',
      '不適合品率が 6.25 % でした。これを四捨五入して、小数第 1 位まで求めたものを選んでください。',
      [opt('a', '6.2 %'), opt('b', '6.0 %'), opt('c', '6.25 %'), opt('d', '6.3 %')],
      'd',
      ['小数第 1 位まで求めるので、小数第 2 位の数字を見ます。', '6.25 の小数第 2 位は 5 です。5 以上なので切り上げて 6.3 %'],
      '四捨五入では、求める桁の 1 つ下の数字が 5 以上なら切り上げます。ちょうど 5 のときも切り上げです。',
      { a: fb('この選択肢は、小数第 2 位の 5 を切り捨てています。四捨五入では、5 以上は切り上げます。', ['rounding-zero']),
        b: fb('この選択肢は、小数第 1 位を 0 にしています。小数第 1 位は、小数第 2 位の数字を見て決めます。', ['rounding-zero']),
        c: fb('この選択肢は、丸めていません。問題では小数第 1 位までで答えます。', ['rounding-zero']) })
  ]
};

const NUMERIC = {
  'denominator': genDenominator,
  'reverse': genReverse,
  'comparing': genComparing,
  'rate-units': genRateUnits,
  'rounding-zero': genRounding,
};

const NUMERIC_COUNT = 50;

export const ratiosPercentagesExerciseDefinitions = Object.freeze(Object.fromEntries(
  Object.keys(NUMERIC).map((sectionId) => [sectionId, Object.freeze({
    choiceCount: CHOICES[sectionId].length,
    count: CHOICES[sectionId].length + NUMERIC_COUNT,
  })]),
));

/** index 0〜choiceCount−1 は選択式の事例、それ以降は数値入力（seed = index − choiceCount）。 */
export function generateRatiosPercentagesExercise(sectionId, index) {
  const definition = ratiosPercentagesExerciseDefinitions[sectionId];
  if (!definition) throw new RangeError(`Unknown ratios exercise: ${sectionId}`);
  if (!Number.isInteger(index) || index < 0 || index >= definition.count) {
    throw new RangeError(`Ratios exercise index must be an integer from 0 to ${definition.count - 1}`);
  }
  if (index < definition.choiceCount) return CHOICES[sectionId][index];
  return NUMERIC[sectionId](index - definition.choiceCount);
}

export const ratiosPercentagesExerciseInternals = Object.freeze({ BODY_WHOLES, CHOICES, NUMERIC, roundScaled, formatScaled, exactDecimal });
