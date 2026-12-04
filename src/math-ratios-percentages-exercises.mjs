// @ts-nocheck
// 「分数・比・割合」の演習。数値入力は seed、選択式は事例 index から決定的に生成する。
// 生成した問題は lesson-exercise-adapters.mjs の adaptQuestion が受け取る形で返す。

// 本文で答えまで示したデータ。生成する問題がこれらを出さない。
var BODY_WHOLES = [200, 50, 750, 300, 1000];
var BODY_RATIO_PAIRS = new Set(['6/200', '3/50', '15/750', '24/1000', '4/50', '16/750', '7/300', '5/100', '20/400']);
var BODY_REVERSE_CASES = new Set(['3|6|50', '2.6|2|130', '9|1.5|600']);
var BODY_ROUNDING_CASES = new Set(['7|300|12000', '11|450|9000']);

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
function shuffleCandidates(candidates, salt) {
  var shuffled = candidates.slice();
  var rng = makeRng(salt, 991);
  for (var i = shuffled.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var value = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = value;
  }
  return shuffled;
}
function candidateAt(candidates, index) {
  var candidate = candidates[index];
  if (!candidate) throw new RangeError('No unique exercise candidate for seed ' + index);
  return candidate;
}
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

function choiceDef(sec, prompt, options, correctId, steps, explanation, feedback, calculations, table) {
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
      .map(({ id, choiceIndex }) => ({ choiceIndex, misconception: feedback[id].text, reviewSectionRefs: feedback[id].reviewSectionRefs })),
    ...(calculations ? { calculation: calculations } : {}),
    ...(table ? { table } : {}),
  };
}

var RATIO_CANDIDATES = (function () {
  var candidates = [];
  var seen = new Set();
  var wholes = [16, 32, 40, 64, 80, 125, 160, 240, 320, 400, 450, 640, 800];
  var rates = [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.09, 0.11];
  var digits = [0, 1, 2];
  for (var w = 0; w < wholes.length; w++) for (var r = 0; r < rates.length; r++) {
    var whole = wholes[w];
    var part = Math.max(1, Math.round(whole * rates[r]));
    var key = whole + '|' + part;
    if (BODY_RATIO_PAIRS.has(part + '/' + whole) || seen.has(key)) continue;
    seen.add(key);
    candidates.push({ whole: whole, part: part, digits: digits[candidates.length % digits.length] });
  }
  return shuffleCandidates(candidates, 115);
})();

function genDenominator(seed) {
  return numericQuestion('ratio', seed, function () {
    var candidate = candidateAt(RATIO_CANDIDATES, seed);
    var whole = candidate.whole;
    var part = candidate.part;
    var d = candidate.digits;
    var scaled = roundScaled(part * 100, whole, d);
    var ans = formatScaled(scaled, d);
    return numericResult({
      prompt: 'ある日の受入検査で ' + whole + ' 個を検査したところ、不適合品が ' + part +
        ' 個ありました。不適合品率を百分率（%）で求めてください。' + roundingText(d),
      response: { type: 'numeric', digits: d, unit: '%' },
      reviewSectionRefs: ['ratio']
    }, scaled, d, [
      '全体（分母）は検査数の ' + whole + ' 個、部分（分子）は不適合品数の ' + part + ' 個です。',
      '割合 = ' + part + ' ÷ ' + whole + ' = ' + exactDecimal(part, whole, d + 4),
      '百分率 = 割合 × 100 = ' + exactDecimal(part * 100, whole, d + 3) + ' %',
      '四捨五入して ' + ans + ' %'
    ], '不適合品率は「不適合品数 ÷ 検査数」で求めます。丸めは、百分率にした最後に 1 回だけ行います。',
  );
  });
}

var PCT10 = [15, 20, 25, 40, 50, 60, 75, 80, 125]; // 0.1 % 単位の整数（1.5 % など）
function pctLabel(p10) { return (p10 % 10 === 0) ? String(p10 / 10) : (p10 / 10).toFixed(1); }

var REVERSE_PART_CANDIDATES = (function () {
  var candidates = [];
  var wholes = [80, 120, 160, 250, 400, 500, 600, 800, 1200, 1500];
  for (var w = 0; w < wholes.length; w++) for (var p = 0; p < PCT10.length; p++) {
    if ((wholes[w] * PCT10[p]) % 1000 !== 0) continue;
    var part = wholes[w] * PCT10[p] / 1000;
    if (BODY_REVERSE_CASES.has(part + '|' + pctLabel(PCT10[p]) + '|' + wholes[w])) continue;
    candidates.push({ whole: wholes[w], p10: PCT10[p], part: part });
  }
  return shuffleCandidates(candidates, 217);
})();

var REVERSE_WHOLE_CANDIDATES = (function () {
  var candidates = [];
  var parts = [3, 4, 5, 7, 9, 12, 18, 21, 27, 36, 45];
  for (var m = 0; m < parts.length; m++) for (var p = 0; p < PCT10.length; p++) {
    if ((parts[m] * 1000) % PCT10[p] !== 0) continue;
    var whole = parts[m] * 1000 / PCT10[p];
    if (whole < 20 || BODY_WHOLES.indexOf(whole) >= 0) continue;
    if (BODY_REVERSE_CASES.has(parts[m] + '|' + pctLabel(PCT10[p]) + '|' + whole)) continue;
    candidates.push({ whole: whole, p10: PCT10[p], part: parts[m] });
  }
  return shuffleCandidates(candidates, 219);
})();

function genReverse(seed) {
  return numericQuestion('reverse', seed, function () {
    var mode = seed % 2 === 0 ? 'part' : 'whole';
    var whole, part, p10;
    if (mode === 'part') {
      var c = candidateAt(REVERSE_PART_CANDIDATES, Math.floor(seed / 2));
      whole = c.whole; p10 = c.p10; part = c.part;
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
    );
    }
    var c2 = candidateAt(REVERSE_WHOLE_CANDIDATES, Math.floor(seed / 2));
    part = c2.part; p10 = c2.p10; whole = c2.whole;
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
  );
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
      prompt: k + ' つのロットは、対象製品が互いに重ならず、再検査を含めずに同じ基準ですべて検査しました。結果は下の表のとおりです。この ' + k +
        ' つのロットを合わせた全体の不適合品率を、百分率（%）で求めてください。' + roundingText(1),
      table: tableOf(k + ' つのロットの検査結果', 'ロット', ['検査数（個）', '不適合品数（個）'], rows),
      response: { type: 'numeric', digits: 1, unit: '%' },
      reviewSectionRefs: ['comparing']
    }, scaled, 1, [
      '不適合品数の合計 = ' + plus.join(' + ') + ' = ' + P + ' 個',
      '検査数の合計 = ' + wsum.join(' + ') + ' = ' + W + ' 個',
      '全体の不適合品率 = ' + P + ' ÷ ' + W + ' × 100 = ' + exactDecimal(P * 100, W, 4) + ' %',
      '四捨五入して ' + formatScaled(scaled, 1) + ' %'
    ], '全体率は、互いに重ならない群の不適合品数の合計を、検査数の合計で割って求めます。検査対象が重複したり再検査が混ざったりすると、分母は製品数でなく検査回数を数えることがあります。群別率の単純平均は一般に全体率と異なります。');
  });
}

var TIME_RATE_CANDIDATES = (function () {
  var candidates = [];
  var counts = [3, 5, 7, 9, 11, 13];
  var minutes = [20, 25, 40, 45, 50, 75, 80, 90];
  for (var k = 0; k < counts.length; k++) for (var t = 0; t < minutes.length; t++) {
    candidates.push({ count: counts[k], minutes: minutes[t] });
  }
  return shuffleCandidates(candidates, 323);
})();

var AREA_RATE_CANDIDATES = (function () {
  var candidates = [];
  var areas = [25000, 40000, 50000, 80000, 125000, 160000];
  var counts = [4, 6, 9, 12, 15];
  for (var a = 0; a < areas.length; a++) for (var k = 0; k < counts.length; k++) {
    candidates.push({ area: areas[a], count: counts[k] });
  }
  return shuffleCandidates(candidates, 327);
})();

var ROUNDING_CANDIDATES = (function () {
  var candidates = [];
  var wholes = [150, 240, 350, 450, 600, 900];
  var parts = [4, 7, 11, 13, 17, 19];
  var productionCounts = [5000, 8000, 12000, 15000, 20000];
  for (var n = 0; n < wholes.length; n++) for (var m = 0; m < parts.length; m++) for (var z = 0; z < productionCounts.length; z++) {
    var key = parts[m] + '|' + wholes[n] + '|' + productionCounts[z];
    if (BODY_ROUNDING_CASES.has(key)) continue;
    candidates.push({ whole: wholes[n], part: parts[m], production: productionCounts[z] });
  }
  return shuffleCandidates(candidates, 331);
})();

function genRateUnits(seed) {
  return numericQuestion('rate-units', seed, function () {
    if (seed % 2 === 0) {
      var c = candidateAt(TIME_RATE_CANDIDATES, Math.floor(seed / 2));
      var K = c.count;
      var T = c.minutes;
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
    );
    }
    var c2 = candidateAt(AREA_RATE_CANDIDATES, Math.floor(seed / 2));
    var A = c2.area;
    var K2 = c2.count;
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
  );
  });
}

function genRounding(seed) {
  return numericQuestion('rounding-zero', seed, function () {
    var candidate = candidateAt(ROUNDING_CANDIDATES, seed);
    var N = candidate.whole;
    var M = candidate.part;
    var Z = candidate.production;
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
      steps.push('参考：割合は小数第 4 位を四捨五入して小数第 3 位まで求めると ' + formatScaled(r3, 3) + ' になります。これを使うと、' +
        withComma(Z) + ' × ' + formatScaled(r3, 3) + ' = ' + early + ' 個となり、答えがずれます。');
    }
    return numericResult({
      prompt: 'あるロットでは ' + N + ' 個を検査して、不適合品が ' + M + ' 個でした。この不適合品率が続くとして、' +
        withComma(Z) + ' 個を生産したときの不適合品数の見込みを求めてください。途中で割合を丸めず、最後に小数第 2 位を四捨五入して、小数第 1 位まで答えてください。',
      response: { type: 'numeric', digits: 1, unit: '個' },
      reviewSectionRefs: ['rounding-zero']
    }, sc, 1, steps,
    '割合を途中で丸めると、掛け算のあとで差が広がります。丸めは、最後の答えにだけ行います。',
  );
  });
}

var CHOICES = {
  'ratio': [
    choiceDef('ratio',
      '部品 400 個を検査し、基準を超えた傷が 1 件以上ある部品を不適合品としました。不適合品は 20 個で、見つかった傷は合計 31 件でした。部品の不適合品率を求める式として正しいものを選んでください。',
      [opt('a', '分子は傷の件数（31 件）、分母は検査数（400 個）。'),
       opt('b', '分子は不適合品数（20 個）、分母は傷の件数（31 件）。'),
       opt('c', '分子は不適合品数（20 個）、分母は検査数（400 個）。'),
       opt('d', '分子は検査数（400 個）、分母は不適合品数（20 個）。')],
      'c',
      ['問われているのは、検査した部品のうち不適合品が占める割合です。', '全体は検査数の 400 個、部分は不適合品数の 20 個です。', '20 ÷ 400 = 0.05 = 5 %'],
      '割合は「部分 ÷ 全体」です。先に何を全体として数えたかを決め、そのうえで分子を選びます。',
      { a: fb('この選択肢は、傷の件数を分子にしています。傷は件、不適合品は個で数える量が違い、1 個の部品に傷が複数あると件数は個数より多くなります。不適合品率の分子は不適合品数です。', ['ratio']),
        b: fb('この選択肢は、分母を傷の件数にしています。不適合品率は、検査した部品のうち不適合品が占める割合なので、分母は検査数です。', ['ratio']),
        d: fb('この選択肢は、分子と分母を入れ替えています。全体に含まれる部分を分子に、全体を分母にします。', ['ratio']) }),
    choiceDef('ratio',
      'ある日の検査で、不適合品が 8 個、適合品が 192 個でした。不適合品数と適合品数の比（不適合品数 : 適合品数）を、最も簡単な整数の比で表したものを選んでください。',
      [opt('a', '1 : 25'), opt('b', '1 : 24'), opt('c', '24 : 1'), opt('d', '4 : 100')],
      'b',
      ['比は「不適合品数 : 適合品数」の順に、8 : 192 と書きます。', '8 と 192 の最大公約数は 8 です。8 ÷ 8 : 192 ÷ 8 = 1 : 24'],
      '比に置く後ろの量は、何と比べるかで決まります。検査数（200 個）と比べれば 1 : 25、適合品数と比べれば 1 : 24 です。',
      { a: fb('この選択肢は、不適合品数と検査数（8 + 192 = 200 個）の比 8 : 200 を約分した形です。問われているのは、適合品数との比です。', ['ratio']),
        c: fb('この選択肢は、前の量と後ろの量が入れ替わっています。比は「不適合品数 : 適合品数」の順に書くので、8 : 192 から始めます。', ['ratio']),
        d: fb('この選択肢の 4 : 100 は、8 : 200（不適合品数 : 検査数）を 2 で約分した比です。後ろの量が適合品数ではなく検査数で、最も簡単な形でもありません。', ['ratio']) }),
    choiceDef('ratio',
      '不適合品率が 2.5 % でした。これを既約分数で表したものを選んでください。',
      [opt('a', '1/4'), opt('b', '1/400'), opt('c', '5/2'), opt('d', '1/40')],
      'd',
      ['百分率を割合に直します。2.5 % = 2.5 ÷ 100 = 0.025', '0.025 = 25/1000 = 1/40'],
      '百分率を割合に直すときは 100 で割ります。分数にするときは、約分して既約分数にします。',
      { a: fb('1/4 は 25 % にあたる分数です。2.5 % = 0.025 で、小数点の位置が 1 桁ちがいます。', ['ratio']),
        b: fb('1/400 は 0.25 % にあたる分数です。2.5 % = 0.025 で、小数点の位置が 1 桁ちがいます。', ['ratio']),
        c: fb('5/2 は 2.5 そのものにあたる分数で、100 で割る手順が入っていません。百分率を割合に直すには 100 で割ります。', ['ratio']) }),
    choiceDef('ratio',
      '製品 80 個を検査したところ不適合品が 4 個あり、別の集計では対象製品 80 個から傷が 4 件見つかりました。この二つの計算（4 個 ÷ 80 個、4 件 ÷ 80 個）はどちらも数値部分が 0.05 になります。正しい説明を選んでください。',
      [opt('a', 'どちらも 0.05 なので、同じ単位の 5 % として比較できる。'),
       opt('b', '製品の割合は 5 %、傷の単位率は 0.05 件/個で、意味が異なる。'),
       opt('c', '製品 80 個を傷 4 件と比べ、製品割合を 0.05 件/個と表す。'),
       opt('d', '不適合品 4 個と不適合 4 件は同じ対象なので、値も同じ意味になる。')],
      'b',
      ['不適合品数の割合：4 個 ÷ 対象製品 80 個 = 0.05 = 5 %。', '不適合数の単位率：4 件 ÷ 対象製品 80 個 = 0.05 件/個。', '数値部分は同じでも、数えた対象と単位が異なります。'],
      '比べる量が製品数なら製品の割合、傷の件数なら製品 1 個あたりの不適合数です。単位と観測単位をそろえて読みます。',
      { a: fb('この選択肢は数値部分だけを見ています。4 個 ÷ 80 個は割合ですが、4 件 ÷ 80 個は件/個という単位率です。', ['ratio']),
        c: fb('4 件 ÷ 80 個は 0.05 件/個です。製品数の割合 4 個 ÷ 80 個と数値部分は同じでも、単位と意味が異なります。', ['ratio']),
        d: fb('不適合品は製品を数え、不適合は傷の件数を数えます。対象の違いは前単元の不適合品数・不適合数で確認できます。', ['ratio', 'data-types#counting']) }),
    choiceDef('ratio',
      '部分／全体の割合と、基準量に対する割合について正しい説明を選んでください。',
      [opt('a', '部分が全体に含まれる割合は 0〜100 % で、基準量との比較も同じ範囲。'),
       opt('b', '前月比 120 % は部分／全体を表し、前月を基準にした比較ではない。'),
       opt('c', '部分／全体は 0〜100 %、前月比は 100 % を超えることもある。')],
      'c',
      ['部分／全体なら、部分は全体以下なので割合は 0〜1、百分率では 0〜100 % です。', '前月の売上を基準にした今月の売上が 120 % なら、比較する量が基準量を超えています。'],
      '100 % を上限とするのは、比較する量が基準となる全体の一部である場合です。基準量との比較では、基準量より大きい値を表せます。',
      { a: fb('0〜100 % は部分／全体の割合の範囲です。基準量との比較では、比較する量が基準量を超えることがあります。', ['ratio']),
        b: fb('前月比は前月の値を基準量にした比較です。今月の値が前月の値を超えれば、120 % のように100 %超になります。', ['ratio']) }),
    choiceDef('ratio',
      '比 0 : 32 と 64 : 0 を書き、商として読めるかについて正しい説明を選んでください。',
      [opt('a', '0 : 32 は 0 : 1、64 : 0 は 1 : 0。64 ÷ 0 の商は定義できない。'),
       opt('b', '0 : 32 は 1 : 0、64 : 0 は 0 : 1。64 ÷ 0 の商は定義できない。'),
       opt('c', '0 : 32 は 0 : 1、64 : 0 も 0 : 1。64 ÷ 0 の商は 0 になる。'),
       opt('d', '0 : 32 は約分できず、64 : 0 は書けない。64 ÷ 0 の商は 1 になる。')],
      'a',
      ['0 : 32 は両方を 32 で割ると 0 : 1 です。', '64 : 0 は量を並べた比として書け、両方を 64 で割ると 1 : 0 です。', '商 64 ÷ 0 は分母が 0 なので定義できません。'],
      '比 a : b は二つの量の組として書けますが、b が 0 のとき商 a ÷ b は求められません。',
      { b: fb('0 : 32 は 0 : 1、64 : 0 は 1 : 0 に約分します。前の量と後ろの量の順序を逆にしています。', ['ratio']),
        c: fb('64 : 0 は 1 : 0 です。0 で割って約分したり、64 ÷ 0 の商を 0 と決めたりはできません。', ['ratio']),
        d: fb('0 : 32 と 64 : 0 は量の組として書けます。64 ÷ 0 の商は 1 ではなく定義できません。', ['ratio']) })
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
        c: fb('この選択肢は、部分に 1.5 を掛けています。全体を求めるときは割り算にします。また、1.5 % は 0.015 です。', ['reverse']) }),
    choiceDef('reverse',
      '不適合品が 0 個で不適合品率が 0 % の工程について、検査数を求める説明として正しいものを選んでください。',
      [opt('a', '0 個。0 % では分子が 0 なので、検査した個数も 0 個だと考える。'),
       opt('b', '不明。0 % は分子 0 の情報だけで、検査した個数は決められない。'),
       opt('c', '1 個。0 % の逆数を使って、検査した個数を求める。'),
       opt('d', '100 個。百分率の分母はいつも 100 個なので、検査総数も 100 個。')],
      'b',
      ['部分 = 0 個、割合 = 0 % = 0 なので、全体 = 部分 ÷ 割合は 0 ÷ 0 です。', '0 ÷ 0 は定義できません。割合が 0 % という情報だけでは全体を決められません。'],
      '検査数が 1 個以上なら、不適合品が 0 個のとき不適合品率は 0 % です。検査数が 0 個なら 0 ÷ 0 となり、率は定義できません。0 % という情報だけでは、検査数を逆算できません。',
      { a: fb('部分が 0 個でも、検査数が 0 個とは限りません。検査数が正でも不適合品が 0 個なら割合は 0 % です。', ['reverse', 'rounding-zero']),
        c: fb('0 % の逆数は定義できません。部分 ÷ 割合は 0 ÷ 0 になり、全体を求められません。', ['reverse']),
        d: fb('百分率は基準量に対する割合を100倍した表し方です。分母が100個と決まる意味ではありません。', ['reverse', 'ratio']) }),
    choiceDef('reverse',
      '検査数 90 個の 3 % は 2.7 個です。実績件数と見込み値について正しい説明を選んでください。',
      [opt('a', '実績件数は 2.7 個。小数でも不適合品数として数えられる。'),
       opt('b', '見込みは 2.7 個。実績は整数なので、正確な 3 % とは合わない。'),
       opt('c', '実績値は 3 個。2.7 個を四捨五入すれば正確な不適合品数になる。'),
       opt('d', '割合は 0.3。3 % を小数に直すときは 10 で割って使う。')],
      'b',
      ['90 × 0.03 = 2.7 は、率が続く場合の見込み・期待値です。', '実際に数えた製品数は整数です。正確な観測率とするなら 2.7 個という件数は条件と両立しません。', '報告率が丸め済みなら、丸めた率から直接計算しても正確な実績個数が得られるとは限りません。丸め方と検査数によっては、実績個数の候補を一つに絞れる場合もあります。'],
      '逆算で非整数が出たら、実績件数ではなく期待値なのか、丸めた報告率なのか、条件が正確に両立するのかを区別します。',
      { a: fb('実際に数えた不適合品数は整数です。2.7 個は見込みや期待値として扱います。', ['reverse']),
        c: fb('四捨五入して 3 個にすると、計算で出た期待値を実績値へ置き換えています。実績と見込みを分けてください。', ['reverse', 'rounding-zero']),
        d: fb('3 % = 3 ÷ 100 = 0.03 です。小数に直すときは 100 で割ります。', ['ratio']) })
  ],
  'comparing': [
    choiceDef('comparing',
      '工場 X は 300 個を検査して不適合品が 12 個、工場 Y は 800 個を検査して不適合品が 20 個でした。どちらも同じ基準ですべて検査しています。今回の検査で観測された不適合品率を比べた説明として正しいものを選んでください。',
      [opt('a', 'Y のほうが高い。不適合品の個数で比べ、Y は 20 個、X は 12 個である。'),
       opt('b', '今回の観測率は X が 4.0 %、Y が 2.5 % で、X が高い。'),
       opt('c', 'Y のほうが高い。検査した個数で比べ、Y は 800 個、X は 300 個である。')],
      'b',
      ['検査数が違うので、割合にそろえて比べます。', 'X：12 ÷ 300 = 0.04 = 4.0 %', 'Y：20 ÷ 800 = 0.025 = 2.5 %', '今回の検査で観測された不適合品率は、4.0 % > 2.5 % なので X のほうが高い。'],
      'これは今回の検査で観測された不適合品率の比較です。この結果だけから、工程で本来不適合品が起きやすいかは断定できません。',
      { a: fb('この選択肢は、不適合品数で比べています。検査数が X は 300 個、Y は 800 個と違うので、個数の大小は今回観測された不適合品率の大小を表すとは限りません。', ['comparing']),
        c: fb('この選択肢は、検査数で比べています。検査数は何個を調べたかを表す量で、今回観測された不適合品率ではありません。', ['comparing']) }),
    choiceDef('comparing',
      'ライン P は 100 個を検査して不適合品が 10 個（10 %）、ライン Q は 400 個を検査して不適合品が 8 個（2 %）でした。P と Q は同じ判定基準・方法で検査した、互いに重ならない対象製品の群で、各製品は一度だけ数え、再検査は含みません。P と Q を合わせた全体の不適合品率として、正しい式と結果を選んでください。',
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
        b: fb('この選択肢は、増えた分（1 ポイント）が 2 % の 0.5 倍であることを、変化後の倍率として書いています。3 % は 2 % の 3 ÷ 2 = 1.5 倍です。', ['comparing']) }),
    choiceDef('comparing',
      '手直し班の人数を決めるため、ライン P（80 個中 7 個）と Q（200 個中 10 個）を比べます。何を比べますか。',
      [opt('a', 'Q。手直し対象の実数を比べ、10 個と 7 個を比べる。'),
       opt('b', 'P。検査した個数を比べ、80 個と 200 個を比べる。'),
       opt('c', 'P。不適合品率を比べ、8.75 % と 5.0 % を比べる。'),
       opt('d', 'Q。検査数が多いので、手直し対象も多いと判断する。')],
      'a',
      ['目的は、手直し対象となる製品の実数を準備することです。', 'P は 7 個、Q は 10 個なので、Q の手直し対象が多くなります。', '割合は出やすさの比較に使いますが、実数の準備には件数を使います。'],
      '何を知りたいかで比べる量を決めます。実際に手直しする対象数なら個数、出やすさを比べるなら同じ基準の割合を使います。',
      { b: fb('検査した個数は、手直しの対象数ではありません。ここで知りたいのは実際に対象となる製品の個数です。', ['comparing']),
        c: fb('不適合品率は出やすさの比較に使います。手直し班の準備では、実際に対象となる個数を比べます。', ['comparing']),
        d: fb('検査数が多いと不適合品数も増えるとは限りません。表の不適合品数 7 個と 10 個を比べます。', ['comparing']) }),
    choiceDef('comparing',
      'ライン A は基準 S で 100 個中 3 個、ライン B は異なる基準 T で 100 個中 6 個が不適合でした。正しい説明を選んでください。',
      [opt('a', 'B の工程が本来悪い。観測割合が 6 % と高いので断定できる。'),
       opt('b', 'まだ比べられない。基準が違うため、同じ条件で確認する。'),
       opt('c', 'B は実数が多い。検査数が同じなので割合の比較は不要。'),
       opt('d', 'A の工程が本来悪い。観測割合が 3 % と低いので断定できる。')],
      'b',
      ['観測割合は A が 3 %、B が 6 % です。', 'ただし検査の判定基準 S と T が異なるので、同じ率として比べられるとは限りません。', '今回の観測だけから工程が本来不適合を起こしやすいかは結論できません。'],
      '率を比べる前に対象・期間・観測単位・判定基準と検査方法をそろえます。観測割合だけで工程の本来の品質を断定しません。',
      { a: fb('観測割合が高くても、判定基準が違えば同じ不適合を数えているとは限りません。工程品質を断定できません。', ['comparing']),
        c: fb('検査数が同じでも、判定基準が異なるため、件数をそのまま比較できるとは限りません。', ['comparing']),
        d: fb('観測割合が低くても、異なる判定基準から工程品質を断定できません。条件をそろえてから比較します。', ['comparing']) })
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
      [opt('a', '① まず 11 ÷ 450 を計算して、割合を求める段階'),
       opt('b', '② 小数第 3 位を四捨五入し、小数第 2 位まで求める段階'),
       opt('c', '③ 丸めた割合を使って、9000 × 0.02 を計算する段階')],
      'b',
      ['① 11 ÷ 450 = 0.02444… は、割り算として正しい値です。', '② 0.02444… の小数第 3 位を四捨五入し、小数第 2 位まで求めて 0.02 にした時点で、220 個を導く正確な割合から離れています。', '③ 9000 × 0.02 = 180 個は、丸めた割合を使った結果です。'],
      '丸めた値を使って後の計算を進めると、差が広がります。丸めは、最後の答えにだけ行います。',
      { a: fb('この選択肢は、割り算の段階を原因にしています。0.02444… は 11 ÷ 450 の正しい値（続く小数）で、ここではまだ丸めていません。', ['rounding-zero']),
        c: fb('この選択肢は、掛け算の段階を原因にしています。9000 × 0.02 = 180 は正しい計算で、使った 0.02 がすでに丸めた値です。', ['rounding-zero']) },
      ['① 11 ÷ 450 = 0.02444…', '② ①の値の小数第 3 位を四捨五入して小数第 2 位まで求め、0.02 にする', '③ 9000 × 0.02 = 180 個']),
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
  'ratio': genDenominator,
  'reverse': genReverse,
  'comparing': genComparing,
  'rate-units': genRateUnits,
  'rounding-zero': genRounding,
};

const QUESTION_COUNT = 50;

export const ratiosPercentagesExerciseDefinitions = Object.freeze(Object.fromEntries(
  Object.keys(NUMERIC).map((sectionId) => [sectionId, Object.freeze({
    choiceCount: CHOICES[sectionId].length,
    numericCount: QUESTION_COUNT - CHOICES[sectionId].length,
    count: QUESTION_COUNT,
  })]),
));

/** 選択式と数値入力を交互に置いた後、残りを決定的なseed順で出す。 */
export function generateRatiosPercentagesExercise(sectionId, index) {
  const definition = ratiosPercentagesExerciseDefinitions[sectionId];
  if (!definition) throw new RangeError(`Unknown ratios exercise: ${sectionId}`);
  if (!Number.isInteger(index) || index < 0 || index >= definition.count) {
    throw new RangeError(`Ratios exercise index must be an integer from 0 to ${definition.count - 1}`);
  }
  if (index < definition.choiceCount * 2) {
    if (index % 2 === 0) return CHOICES[sectionId][index / 2];
    return NUMERIC[sectionId](Math.floor(index / 2));
  }
  return NUMERIC[sectionId](index - definition.choiceCount);
}

export const ratiosPercentagesExerciseInternals = Object.freeze({ BODY_WHOLES, CHOICES, NUMERIC, roundScaled, formatScaled, exactDecimal });

const independentExerciseGroups = [
  {
    id: 'ratio',
    title: '分母と比の意味',
    numericId: 'ratio-calculation',
    choiceId: 'ratio-meaning',
    numericCandidates: [
      { kind: 'part-whole', whole: 84, part: 5, digits: 1 },
      { kind: 'part-whole', whole: 128, part: 7, digits: 2 },
      { kind: 'fraction-percent', numerator: 7, denominator: 16, digits: 1 },
      { kind: 'fraction-percent', numerator: 5, denominator: 24, digits: 2 },
      { kind: 'ratio-decimal', numerator: 5, denominator: 16, digits: 3 },
      { kind: 'ratio-decimal', numerator: 7, denominator: 20, digits: 2 },
    ],
    choices: [
      choiceDef('ratio',
        '一つのロットから製品 12 個を抽出して調べると、そのうち 3 個が不適合品でした。今回検査した 12 個における不適合品率の、部分と全体の組を選んでください。',
        [opt('a', '部分は 3 個、全体は抽出した 12 個。'),
          opt('b', '部分は適合した 9 個、全体は抽出した 12 個。'),
          opt('c', '部分は抽出した 12 個、全体は不適合品 3 個。'),
          opt('d', '部分は不適合品 3 個、全体は適合した 9 個。')],
        'a',
        ['求めるのは抽出した製品のうち不適合品が占める割合です。', '不適合品という部分は 3 個、基準となる全体は抽出した 12 個です。'],
        '割合は部分を基準となる全体で割ります。先に数える対象と分母を決めます。',
        { b: fb('この選択肢は、不適合品ではなく適合品を分子にしています。求める部分は不適合品 3 個です。', ['ratio']),
          c: fb('この選択肢は、部分と全体を逆にしています。分母には基準となる抽出数を置きます。', ['ratio']),
          d: fb('この選択肢は、不適合品ではなく適合品 9 個を分母にしています。基準となる全体は抽出した 12 個です。', ['ratio']) }),
      choiceDef('ratio',
        '2 種類の部品を同じ箱に入れました。A 部品は 6 個、B 部品は 10 個です。A の個数を B の個数と比べる表記として正しいものを選んでください。',
        [opt('a', 'A : B は 6 : 10、A ÷ B は 0.6。'),
          opt('b', 'A : B は 10 : 6、A ÷ B は 0.6。'),
          opt('c', 'A : B は 6 : 10、A ÷ B は 1.6。'),
          opt('d', 'A : B は 6 : 10、A ÷ B は 6.0。')],
        'a',
        ['比 A : B は、A の個数を先、B の個数を後に書きます。', '商 A ÷ B は 6 ÷ 10 = 0.6 です。'],
        '比は順序を保った 2 量の比較で、商は前の量を後の量で割った値です。',
        { b: fb('この選択肢は、比の順序だけを B : A に入れ替えています。', ['ratio']),
          c: fb('A + B は 6 + 10 = 16 です。1.6 はこの和ではなく、A ÷ B の商 0.6 とも一致しません。', ['ratio']),
          d: fb('この選択肢は、割り算をせず A の個数だけを答えています。', ['ratio']) }),
      choiceDef('ratio',
        '量の対 0 : 32 と 64 : 0 を、それぞれ商として読めるか選んでください。',
        [opt('a', '0 : 32 と 64 : 0 は比で書け、0 ÷ 32 = 0、64 ÷ 0 は計算できない。'),
          opt('b', 'どちらも量の対として比には書ける。商 0 ÷ 32 は定義できず、64 ÷ 0 は 0 になる。'),
          opt('c', '0 : 32 は比として書けるが、64 : 0 は書けず、商 64 ÷ 0 は定義できない。'),
          opt('d', '0 : 32 は書けず、64 : 0 は比として書ける。64 ÷ 0 の商を 1 とする。')],
        'a',
        ['比の表記 0 : 32 と 64 : 0 は、どちらも 2 量の組として書けます。', '商 0 ÷ 32 は 0 ですが、商 64 ÷ 0 は分母が 0 なので定義できません。'],
        '比は 2 量の組として書けます。商に直すときは分母が 0 でないことを確かめます。',
        { b: fb('0 ÷ 32 は分母が正なので 0 です。0 以外の数を 0 で割る 64 ÷ 0 は定義できません。', ['ratio']),
          c: fb('64 : 0 も 2 量の組として書けます。64 ÷ 0 は 0 ではなく定義できません。', ['ratio']),
          d: fb('0 : 32 は書け、0 ÷ 32 = 0 です。64 ÷ 0 を 1 とすることはできません。', ['ratio']) }),
      choiceDef('ratio',
        '前月の生産数を基準にすると、今月の生産数は 135 % でした。今月の生産数について正しい説明を選んでください。',
        [opt('a', '今月は前月の 1.35 倍で、基準量を超える場合もある。'),
          opt('b', '今月は前月の 0.35 倍で、基準量を超えない。'),
          opt('c', '今月は前月より 135 個多く、生産数の単位は個。'),
          opt('d', '今月の割合は全体の一部なので、100 % を超えない。')],
        'a',
        ['135 % = 135 ÷ 100 = 1.35 です。', '基準量を 1 とすると、今月の量は基準量の 1.35 倍です。'],
        '割合を基準量に対する比として使うと、基準量より多い量は 100 % を超えます。',
        { b: fb('135 % は 1.35 倍です。35 % 分だけを今月の量とみなすことはできません。', ['ratio']),
          c: fb('135 % は個数の差ではなく、前月の生産数に対する比です。', ['ratio']),
          d: fb('全体の一部を表す割合は 100 % 以下ですが、基準量に対する比は 100 % を超えることがあります。', ['ratio']) }),
      choiceDef('ratio',
        'A 部品と B 部品の個数の比は 5 : 8 です。A と B の個数を 3 倍したときの比の表し方を選んでください。',
        [opt('a', '15 : 24 は 5 : 8 と同じ比で、両方を 3 倍した表記。'),
          opt('b', '15 : 24 は 5 : 8 と別の比で、前の量だけが 3 倍。'),
          opt('c', '15 : 24 は 8 : 5 と同じ比で、順序を逆にした表記。'),
          opt('d', '15 : 24 は 3 : 8 と同じ比で、前の量だけを約分。')],
        'a',
        ['比 5 : 8 の前後を同じ数 3 倍すると 15 : 24 です。', '15 : 24 は両方を 3 で割ると 5 : 8 に戻り、同じ比です。'],
        '比は前後の量を同じ数で掛けても同じ割合を表します。約分すると元の比に戻せます。',
        { b: fb('前後の両方を 3 倍しているので、比の値は変わりません。', ['ratio']),
          c: fb('比は順序を保ちます。15 : 24 は 5 : 8 と同じ順序で、8 : 5 ではありません。', ['ratio']),
          d: fb('15 : 24 の両方を同じ数で割ると 5 : 8 です。前の量だけを割ることはできません。', ['ratio']) }),
      choiceDef('ratio',
        '検査した製品 40 個がすべて不適合品でした。このロットの製品不適合率として正しい説明を選んでください。',
        [opt('a', '0 %。不適合品が全体に含まれていない。'),
          opt('b', '40 %。全体の数を百分率として使う。'),
          opt('c', '100 %。不適合品数と全体が同じ。'),
          opt('d', '割合は定義できない。分母も分子も 40 個。')],
        'c',
        ['不適合品率 = 不適合品数 ÷ 検査数 = 40 ÷ 40 = 1 です。', '百分率は 1 × 100 = 100 % です。'],
        '部分と全体が同じ正の個数なら、部分／全体は 1、百分率は 100 % になります。',
        { a: fb('不適合品数が 0 個の場合と混同しています。今回は全体の 40 個すべてが不適合品です。', ['ratio', 'rounding-zero']),
          b: fb('40 個は個数です。百分率は不適合品数を検査数で割ってから 100 倍します。', ['ratio']),
          d: fb('検査数は正の 40 個なので 40 ÷ 40 を計算できます。答えは 1、すなわち 100 % です。', ['ratio', 'rounding-zero']) }),
    ],
  },
  {
    id: 'reverse',
    title: '割合からの逆算',
    numericId: 'reverse-calculation',
    choiceId: 'reverse-judgment',
    numericCandidates: [
      { kind: 'part', whole: 200, percent: 12.5 },
      { kind: 'part', whole: 145, percent: 2, expected: true },
      { kind: 'part', whole: 240, percent: 7.5 },
      { kind: 'whole', part: 14, percent: 3.5 },
      { kind: 'whole', part: 11, percent: 2.5 },
      { kind: 'whole', part: 13, percent: 2.5 },
    ],
    choices: [
      choiceDef('reverse',
        'ある検査では正の個数の製品を調べ、不適合品は 0 個でした。丸め前の正確な不適合品率は 0 % です。この割合と不適合品数だけから検査数を一つに決められるか選んでください。',
        [opt('a', '検査数は 0 個で、割合は定義できる。'),
          opt('b', '検査数は 1 個で、割合は 0 % になる。'),
          opt('c', '検査数は決められず、割合は 0 % になる。'),
          opt('d', '検査数は 100 個で、割合は 0 % になる。')],
        'c',
        ['0 % = 0 ÷ 検査数です。', '検査数が正なら不適合品数 0 個になりますが、検査数の値は一つに定まりません。'],
        '部分が 0 で割合も 0 なら、正の検査数のどれでも条件を満たします。',
        { a: fb('0 % は、検査数が 0 個であることを意味しません。正の検査数でも不適合品が 0 個なら 0 % です。', ['reverse', 'rounding-zero']),
          b: fb('検査数が 1 個とは限りません。正の検査数であれば同じ割合になります。', ['reverse']),
          d: fb('100 個とする条件は示されていません。0 % だけでは全体を逆算できません。', ['reverse']) }),
      choiceDef('reverse',
        '不適合品が 7 個で、割合が 3.5 % と報告されました。この割合は小数第 1 位までに丸めた値です。検査数を正確に逆算できるか選んでください。',
        [opt('a', '丸め前の割合と同じとみなして、200 個に決まる。'),
          opt('b', '丸め前の割合が不明なので、検査数は一つに決まらない。'),
          opt('c', '3.5 % は 3.5 個なので、検査数は 7 個に決まる。'),
          opt('d', '丸めた値なので、検査数は 100 個に決まる。')],
        'b',
        ['報告された 3.5 % は、丸め前の割合が 3.45 % 以上 3.55 % 未満だったことを示します。', '異なる検査数がこの範囲の割合を作るため、全体を一つに決められません。'],
        '丸め済みの割合から逆算するときは、丸めの前にあった値の範囲を考えます。',
        { a: fb('7 ÷ 200 × 100 は 3.5 % ですが、これが唯一の検査数とは限りません。', ['reverse', 'rounding-zero']),
          c: fb('3.5 % は個数ではありません。7 個を割合で割る前に、割合を小数に直します。', ['reverse']),
          d: fb('100 個は報告値だけから決まりません。検査数候補を割合の丸め範囲と照らします。', ['reverse']) }),
      choiceDef('reverse',
        '145 個に対する 3 % の計算結果は 4.35 個です。この値の説明として適切なものを選んでください。',
        [opt('a', '観測した個数として 4.35 個を記録できる。'),
          opt('b', '計算上は 4.35 個、実際の個数は整数で記録する。'),
          opt('c', '個数は整数なので、計算上の見込み値は使えない。'),
          opt('d', '4.35 個を 4 個に丸めれば、観測した個数が分かる。')],
        'b',
        ['割合を小数に直すと 0.03 です。', '145 × 0.03 = 4.35 個は、この割合を基準量に当てはめた計算上の見込みです。', '小数第 1 位までの見込みは 4.4 個です。実際に数えた個数は整数になります。'],
        '逆算結果の意味を、計算上の見込みと実際に観測した個数に分けます。',
        { a: fb('4.35 個は計算上の見込みで、実際に観測した個数の記録ではありません。', ['reverse', 'data-types#counting']),
          c: fb('計算上の見込みは整数でなくても割合を使った計算結果として読めます。', ['reverse']),
          d: fb('計算上の見込みを丸めても、実際に観測した個数を特定したことにはなりません。', ['reverse', 'rounding-zero']) }),
    ],
  },
  {
    id: 'comparing',
    title: '件数と率の比較',
    numericId: 'comparison-calculation',
    choiceId: 'comparison-judgment',
    numericCandidates: [
      { kind: 'overall', groups: [['A', 20, 1], ['B', 400, 32]], digits: 1 },
      { kind: 'overall', groups: [['A', 80, 6], ['B', 240, 24], ['C', 60, 3]], digits: 1 },
      { kind: 'difference', groups: [['A', 100, 5], ['B', 80, 6]], digits: 1 },
      { kind: 'difference', groups: [['A', 120, 9], ['B', 200, 12]], digits: 1 },
      { kind: 'multiple', groups: [['A', 100, 2], ['B', 150, 9]], digits: 1 },
      { kind: 'multiple', groups: [['A', 80, 4], ['B', 120, 12]], digits: 1 },
    ],
    choices: [
      choiceDef('comparing',
        '手直しに必要な不適合品の個数を知りたい場合、優先して比較する量を選んでください。',
        [opt('a', '各群の不適合品数を数える。'),
          opt('b', '各群の不適合品率だけを並べる。'),
          opt('c', '検査数の差だけを比較する。'),
          opt('d', '群別率の単純平均を求める。')],
        'a',
        ['問いは手直しする対象の個数です。', '不適合品数は個数で数えます。'],
        '何を決めるために比べるかを先に確かめると、件数と率を選び分けられます。',
        { b: fb('率は検査数の違いをならして比較するときに使います。手直し対象の実際の個数を求める問いには件数が必要です。', ['comparing']),
          c: fb('検査数は分母の情報で、手直しする不適合品数ではありません。', ['comparing']),
          d: fb('群別率の平均は、手直し対象の個数を表しません。', ['comparing']) }),
      choiceDef('comparing',
        'A 群は 7 / 90 個、B 群は 14 / 180 個が不適合でした。両群で同じ判定基準・方法を使っています。率を比べる説明として正しいものを選んでください。',
        [opt('a', '分母が異なるため、率を比べることはできない。'),
          opt('b', '不適合品の件数だけなら、率の比較と同じ結論になる。'),
          opt('c', '率を計算すれば比べられ、分母の値が違ってもよい。'),
          opt('d', '分母を同じ数に直さないと、率は計算できない。')],
        'c',
        ['A 群は 7 ÷ 90 です。', 'B 群は 14 ÷ 180 です。', 'どちらも 7.78 % で、分母の大きさが違っても同じ率として比較できます。'],
        '率の比較では、分母の定義や観測条件をそろえます。分母の数値そのものを同じにする必要はありません。',
        { a: fb('分母の数値が異なっても、同じ対象・判定基準の率なら比較できます。', ['comparing']),
          b: fb('件数は分母の大きさに影響されます。率の比較と同じ結論になるとは限りません。', ['comparing']),
          d: fb('各群の割合は、それぞれの群の分母で計算します。分母を同じ個数に直す必要はありません。', ['comparing']) }),
      choiceDef('comparing',
        '互いに重ならない A 群と B 群を、同じ判定基準・方法で各製品一度だけ検査し、再検査は含めません。A 群は 50 個中 1 個、B 群は 500 個中 30 個が不適合でした。群を合わせた率の説明を選んでください。',
        [opt('a', '2 % と 6 % の単純平均 4 % が全体率になる。'),
          opt('b', '不適合品の合計を検査数の合計で割る。'),
          opt('c', '分母が違うため、全体率を求めることはできない。'),
          opt('d', '大きい群だけを使い、全体率を 6 % とする。')],
        'b',
        ['不適合品数は 1 + 30 = 31 個です。', '検査数は 50 + 500 = 550 個です。', '全体率 = 31 ÷ 550 × 100 ≈ 5.6 % です。'],
        '全体率は、互いに重ならない群の件数と分母をそれぞれ合計して求めます。',
        { a: fb('分母が異なる群では、率の単純平均が全体率と一致するとは限りません。', ['comparing']),
          c: fb('同じ条件の重ならない群なら、件数と分母を合計して全体率を求められます。', ['comparing']),
          d: fb('一方の群だけでは、もう一方の群を含む全体率になりません。', ['comparing']) }),
      choiceDef('comparing',
        '今回の検査で A 群の不適合品率が B 群より高くなりました。ここから言えることとして適切なものを選んでください。',
        [opt('a', '今回の観測率は高いが、原因までは決められない。'),
          opt('b', 'A 群の工程は、今後も不適合を多く発生させる。'),
          opt('c', 'A 群の検査方法が正しく、B 群は誤っている。'),
          opt('d', '今回の差だけで、A 群の不適合品数も多いと分かる。')],
        'a',
        ['率の差は、今回観測した検査結果の比較です。', '検査条件や変動を調べず、今回の値だけから工程の性質を断定できません。'],
        '観測した結果と、工程に本来ある性質についての結論は分けて扱います。',
        { b: fb('今回の観測率だけでは、今後の工程品質を断定できません。', ['comparing']),
          c: fb('観測率の差は、検査方法の正しさを示すものではありません。条件を確認します。', ['comparing']),
          d: fb('分母の大きさによって件数は変わります。率の差から個数の大小は決まりません。', ['comparing']) }),
      choiceDef('comparing',
        '不適合品 6 個 / 製品 120 個と、不適合 6 件 / 製品 120 個を比べました。数値部分はどちらも 0.05 です。正しい説明を選んでください。',
        [opt('a', '同じ数値部分なので、どちらも製品不適合率 5 %。'),
          opt('b', '個と件は同じ対象なので、割合の意味も同じ。'),
          opt('c', '単位が違うため、どちらも割合は計算できない。'),
          opt('d', '数値部分が同じでも、分子の対象と単位は異なる。')],
        'd',
        ['6 個 ÷ 120 個は、不適合品の割合 0.05 です。', '6 件 ÷ 120 個は、製品あたりの傷の件数 0.05 件/個です。'],
        '同じ数値でも、数える対象と単位が違えば表している量は異なります。',
        { a: fb('傷の件数を製品の個数と置き換えて、どちらも製品不適合率として扱っています。', ['comparing', 'data-types#counting']),
          b: fb('不適合品は個、不適合は件で数えます。単位の違いは数える対象の違いを表します。', ['comparing', 'data-types#counting']),
          c: fb('6 件 ÷ 120 個は 0.05 件/個という率で表せます。製品不適合率とは意味が異なります。', ['comparing', 'data-types#counting']) }),
      choiceDef('comparing',
        'A 群の率は 0 %、B 群の率は 4 % でした。A 群を基準にした B 群の倍率を求められるか選んでください。',
        [opt('a', 'B 群の率は A 群の率の 4 倍になる。'),
          opt('b', 'B 群の率は A 群の率の 0 倍になる。'),
          opt('c', 'A 群の率が 0 % なので、倍率は定義できない。'),
          opt('d', 'A 群との差が 4 ポイントなので、倍率も 4 倍になる。')],
        'c',
        ['倍率は B 群の率を A 群の率で割ります。', '4 % ÷ 0 % は分母が 0 なので定義できません。'],
        'ポイント差は引き算、倍率は基準率での割り算です。基準率が 0 なら倍率は定義できません。',
        { a: fb('B 群の率を A 群の率で割ると分母が 0 になります。', ['comparing', 'rounding-zero']),
          b: fb('基準率が 0 % でも、4 % の率が 0 %になるわけではありません。', ['comparing']),
          d: fb('4 ポイントは率の差です。倍率を求める計算とは異なります。', ['comparing']) }),
      choiceDef('comparing',
        'A 群は基準 S で 100 個中 4 個、B 群は異なる基準 T で 100 個中 6 個が不適合でした。両群を比較する前に必要な判断を選んでください。',
        [opt('a', 'B の観測率が高いので、B の工程品質が低いと結論する。'),
          opt('b', '同じ検査数なので、率ではなく不適合品数だけを比べる。'),
          opt('c', '判定基準が異なるため、同じ率としては比較できない。'),
          opt('d', 'A の観測率が低いので、基準 S のほうが正しいと結論する。')],
        'c',
        ['A の観測割合は 4 %、B は 6 % です。', 'ただし判定基準 S と T が違うので、同じ対象を数えた率とは限りません。', '比較には、先に判定基準と観測条件をそろえます。'],
        '率の比較では、分母の数値だけでなく対象・判定基準・観測方法がそろっているかを確認します。',
        { a: fb('判定基準が違うため、観測率だけで工程の本来の品質を決められません。', ['comparing']),
          b: fb('検査数が同じでも、異なる基準で数えた件数は同じ不適合を表すとは限りません。', ['comparing']),
          d: fb('観測率の差だけでは、どちらの判定基準が正しいか判断できません。', ['comparing']) }),
      choiceDef('comparing',
        '互いに重ならない A 群と B 群を、同じ判定基準・検査方法で各製品一度だけ検査し、再検査は含めません。A 群は 80 個中 4 個、B 群は 80 個中 8 個が不適合でした。全体率と群別率の単純平均の関係を選んでください。',
        [opt('a', '同じ分母なら、単純平均 7.5 % は全体率と一致する。'),
          opt('b', '群別率の単純平均は、どの分母でも全体率と必ず一致する。'),
          opt('c', '全体率は群別率を足した 15 % で、単純平均より大きい。'),
          opt('d', '全体率は A 群の率だけを使った 5 % になる。')],
        'a',
        ['A 群は 4 ÷ 80 = 5 %、B 群は 8 ÷ 80 = 10 % です。', '単純平均は (5 % + 10 %) ÷ 2 = 7.5 % です。', '全体率も (4 + 8) ÷ (80 + 80) × 100 = 7.5 % です。'],
        '分母が等しいときは、各群率の単純平均が全体率と一致します。分母が異なるときは、一般に一致するとは限りません。',
        { b: fb('群の分母が等しい場合は一致しますが、異なる場合は加重が変わり一致しないことがあります。', ['comparing']),
          c: fb('群別の率を足すのではなく、部分の合計を分母の合計で割ります。', ['comparing']),
          d: fb('A 群だけでなく B 群も含めた部分と分母の合計を使います。', ['comparing']) },
        undefined,
        tableOf('群ごとの検査結果', '群', ['検査数（個）', '不適合品数（個）'], [
          ['A', 80, 4],
          ['B', 80, 8],
        ])),
    ],
  },
  {
    id: 'rate-units',
    title: '単位率と換算',
    numericId: 'rate-unit-calculation',
    choiceId: 'rate-unit-judgment',
    numericCandidates: [
      { kind: 'time', count: 7, minutes: 32 },
      { kind: 'time', count: 11, minutes: 48 },
      { kind: 'time', count: 5, minutes: 18 },
      { kind: 'area', count: 5, squareCentimeters: 40000 },
      { kind: 'area', count: 11, squareCentimeters: 80000 },
      { kind: 'area', count: 9, squareCentimeters: 75000 },
    ],
    choices: [
      choiceDef('rate-units',
        '傷 9 件の検査に 30 分かかりました。件数を 1 時間あたりの率で表す式を選んでください。',
        [opt('a', '0.5 時間 ÷ 9 件で、0.056 時/件。'),
          opt('b', '9 件 ÷ 30 時間で、0.3 件/時。'),
          opt('c', '9 件 ÷ 0.5 時間で、18 件/時。'),
          opt('d', '30 分 ÷ 9 件で、3.3 分/件。')],
        'c',
        ['30 分 = 0.5 時間です。', '9 件 ÷ 0.5 時間 = 18 件/時です。'],
        '分母の時間を求める率の単位に合わせて、件数 ÷ 時間で計算します。',
        { a: fb('この式は時間を件数で割っており、単位は時/件です。求める件/時とは逆です。', ['rate-units']),
          b: fb('30 分を 30 時間として扱っています。時間へ換算してから割ります。', ['rate-units']),
          d: fb('この式は時間 ÷ 件数なので、求める率の向きと逆です。', ['rate-units']) }),
      choiceDef('rate-units',
        '板の面積 60,000 cm² で傷 9 件を記録しました。1 m² あたりの件数を求める式を選んでください。1 m² = 10,000 cm² です。',
        [opt('a', '9 件 ÷ 60,000 m² で、0.00015 件/m²。'),
          opt('b', '9 件 ÷ 6 m² で、1.5 件/m²。'),
          opt('c', '6 m² ÷ 9 件で、0.67 m²/件。'),
          opt('d', '60,000 cm² ÷ 9 件で、6,667 cm²/件。')],
        'b',
        ['60,000 cm² ÷ 10,000 = 6 m² です。', '9 件 ÷ 6 m² = 1.5 件/m² です.'],
        '面積を求める単位の m² にそろえてから、件数を面積で割ります。',
        { a: fb('60,000 の単位は cm² です。m² に換算せず、60,000 m² と読んでいます。', ['rate-units']),
          c: fb('この式は面積 ÷ 件数で、単位は m²/件です。', ['rate-units']),
          d: fb('この式は面積 ÷ 件数で、求める件/m²とは逆です。', ['rate-units']) }),
      choiceDef('rate-units',
        '同じ種類の傷を同じ範囲・方法で数えました。A は 6 件 / 3 時間、B は 8 件 / 4 時間です。率を正しく比べる説明を選んでください。',
        [opt('a', 'A は 0.5 時間/件、B は 2 件/時なので、B の率が大きい。'),
          opt('b', 'A は 6 件/時、B は 8 件/時で件数を比べる。'),
          opt('c', '時間の値が違うため、率は比べられない。'),
          opt('d', 'A は 2 件/時、B は 2 件/時で同じ率。')],
        'd',
        ['A は 6 件 ÷ 3 時間 = 2 件/時です。', 'B は 8 件 ÷ 4 時間 = 2 件/時です。'],
        '率の単位をそろえてから、それぞれの分子を分母で割って比べます。',
        { a: fb('A を件/時に直すと 1 ÷ 0.5 = 2 件/時です。B も 2 件/時なので同じ率です。時間/件と件/時の数値は、そのまま大小を比べられません。', ['rate-units']),
          b: fb('件数だけでは、観測した時間の違いが反映されません。', ['rate-units']),
          c: fb('時間を分母にした率へ換算すれば、観測時間が違っても比較できます。', ['rate-units']) }),
    ],
  },
  {
    id: 'rounding-zero',
    title: '計算条件と報告',
    numericId: 'rounding-calculation',
    choiceId: 'rounding-judgment',
    numericCandidates: [
      { kind: 'round-percent', part: 8, whole: 128, digits: 1 },
      { kind: 'round-percent', part: 11, whole: 128, digits: 2 },
      { kind: 'forecast', part: 13, whole: 240, production: 250, digits: 1 },
      { kind: 'forecast', part: 9, whole: 200, production: 360, digits: 2 },
      { kind: 'table-forecast', inspection: 180, part: 8, defectEvents: 11, production: 240, digits: 1 },
      { kind: 'zero-part', whole: 48 },
    ],
    choices: [
      choiceDef('rounding-zero',
        '分子と分母がそれぞれ 0 の割合 0 ÷ 0 について、正しい説明を選んでください。',
        [opt('a', '0 ÷ 0 は 0 で、割合は 0 %。'),
          opt('b', '0 ÷ 0 は 1 で、割合は 100 %。'),
          opt('c', '0 ÷ 0 は定義できず、割合も求められない。'),
          opt('d', '分子が 0 なので、分母の値にかかわらず 0 %。')],
        'c',
        ['割合は分子を分母で割って求めます。', '分母が 0 の 0 ÷ 0 は定義されないので、割合を求められません。'],
        '0 を分子に持つ割合が 0 になるのは、分母が正のときです。',
        { a: fb('0 ÷ 0 は 0 ではありません。分母が 0 の割り算は定義できません。', ['rounding-zero', 'ratio']),
          b: fb('分子と分母が同じでも、0 ÷ 0 を 1 とすることはできません。', ['rounding-zero', 'ratio']),
          d: fb('分母が 0 なら割合は求められません。0 ÷ 0 を 0 と扱えません。', ['rounding-zero', 'ratio']) }),
      choiceDef('rounding-zero',
        '割合が 7 ÷ 160 = 0.04375 のロットで 250 個を生産します。最終値だけを小数第 1 位まで丸めた見込み個数を選んでください。',
        [opt('a', '7 ÷ 160 を 0.04 に丸め、10.0 個。'),
          opt('b', '7 ÷ 160 を 0.0438 に丸め、11.0 個。'),
          opt('c', '250 × 7 ÷ 160 = 10.9375 を最後に丸め、10.9 個。'),
          opt('d', '250 × 7 ÷ 160 = 10.9375 を整数に丸め、11 個。')],
        'c',
        ['割合を途中で丸めずに使うと、250 × 7 ÷ 160 = 10.9375 個です。', '小数第 2 位を四捨五入し、小数第 1 位までにすると 10.9 個です。'],
        '途中で丸めると最終値が変わることがあるため、指示された最後の桁で丸めます。',
        { a: fb('割合を 0.04 に途中丸めすると、計算結果が 10.0 個に変わります。', ['rounding-zero']),
          b: fb('0.0438 に途中丸めすると、250 倍した値は 10.95 個となり、最終値は 11.0 個です。', ['rounding-zero']),
          d: fb('問題では整数ではなく、小数第 1 位までの見込み個数を求めています。', ['rounding-zero']) }),
      choiceDef('rounding-zero',
        'このロットの製品不適合率を百分率で報告します。小数第 2 位を四捨五入して小数第 1 位までにするため、表から使う量と計算方法を選んでください。',
        [opt('a', '5 個 ÷ 80 個 × 100 = 6.3 %。'),
          opt('b', '9 件 ÷ 80 個 = 0.1125 件/個で、これを不適合品率とする。'),
          opt('c', '5 個 ÷ 9 件 × 100 = 55.6 %。'),
          opt('d', '5 個 ÷ 80 個 × 100 = 6.25 % とし、丸めず報告する。')],
        'a',
        ['製品不適合率には、不適合品数 5 個を分子、検査した製品 80 個を分母に使います。', '5 ÷ 80 × 100 = 6.25 % です。', '小数第 1 位では小数第 2 位が 5 なので、6.3 % と報告します。'],
        '複数の記録から問いに合う対象を選び、単位と分母を確かめて最後に指定された精度へ丸めます。',
        { b: fb('9 件は傷の件数で、不適合品の個数ではありません。件/個の率も製品不適合率とは異なります。', ['rounding-zero', 'data-types#counting']),
          c: fb('分母には基準となる検査数 80 個を使います。傷の件数 9 件を分母にしても製品不適合率にはなりません。', ['rounding-zero', 'data-types#counting']),
          d: fb('選んだ量は正しいですが、小数第 1 位までという指示に合わせて 6.25 % を 6.3 % に丸めます。', ['rounding-zero']) },
        undefined,
        tableOf('ロット A の検査と傷の記録', '記録', ['数える対象', '値'], [
          ['製品検査', '検査した製品（個）', 80],
          ['判定結果', '不適合品（個）', 5],
          ['傷の明細', '傷（件）', 9],
        ])),
    ],
  },
]

export const ratiosPercentagesIndependentCategories = Object.freeze(independentExerciseGroups.map((group) => Object.freeze({
  id: group.id,
  title: group.title,
  exerciseIds: Object.freeze([group.numericId, group.choiceId]),
  numericId: group.numericId,
  choiceId: group.choiceId,
  choiceCount: group.choices.length,
})))

export const ratiosPercentagesIndependentGeneratorTypes = Object.freeze(independentExerciseGroups.flatMap((group) => [
  Object.freeze({ typeId: group.numericId, mode: 'seed', minimum: 0, maximum: 0xffffffff }),
  Object.freeze({ typeId: group.choiceId, mode: 'index', minimum: 0, maximum: group.choices.length - 1 }),
]))

function buildIndependentNumericQuestion(sectionId, candidate) {
  const rounding = candidate.digits ?? 1
  const response = (unit) => ({ response: { type: 'numeric', digits: rounding, unit }, reviewSectionRefs: [sectionId] })

  if (sectionId === 'ratio') {
    if (candidate.kind === 'ratio-decimal') {
      const { numerator, denominator, digits } = candidate
      const scaled = roundScaled(numerator, denominator, digits)
      return numericResult({
        prompt: `比 ${numerator} : ${denominator} を商 ${numerator} ÷ ${denominator} に直し、小数第 ${digits + 1} 位を四捨五入して小数第 ${digits} 位まで答えてください。`,
        ...response('小数'),
      }, scaled, digits, [
        `商は比の前の数を後ろの数で割ります。${numerator} ÷ ${denominator} = ${exactDecimal(numerator, denominator, digits + 3)} です。`,
        `小数第 ${digits + 1} 位を四捨五入すると ${formatScaled(scaled, digits)} です。`,
      ], '比の順序を保って割り算をし、最後に指定された桁で丸めます。')
    }
    const { whole, part, digits } = candidate
    const isFraction = candidate.kind === 'fraction-percent'
    const numerator = isFraction ? candidate.numerator : part
    const denominator = isFraction ? candidate.denominator : whole
    const scaled = roundScaled(numerator * 100, denominator, digits)
    const prompt = isFraction
      ? `比 ${numerator} : ${denominator} を分数 ${numerator}/${denominator} と見て、百分率を小数第 ${digits + 1} 位を四捨五入して小数第 ${digits} 位まで求めてください。`
      : `ある日の検査で全体 ${whole} 個のうち不適合品が ${part} 個でした。不適合品の割合を百分率で、小数第 ${digits + 1} 位を四捨五入して小数第 ${digits} 位まで求めてください。`
    return numericResult({ prompt, ...response('%') }, scaled, digits, [
      `割合 = ${numerator} ÷ ${denominator} = ${exactDecimal(numerator, denominator, digits + 4)} です。`,
      `百分率 = ${numerator} ÷ ${denominator} × 100 = ${exactDecimal(numerator * 100, denominator, digits + 3)} % です。`,
      `小数第 ${digits + 1} 位を四捨五入すると ${formatScaled(scaled, digits)} % です。`,
    ], '割合は分子を分母で割り、百分率はその値を 100 倍します。丸めは最後に行います。')
  }

  if (sectionId === 'reverse') {
    if (candidate.kind === 'part') {
      const expected = candidate.whole * candidate.percent / 100
      const digits = candidate.expected ? 1 : 0
      const scaled = roundScaled(candidate.whole * candidate.percent, 100, digits)
      const prompt = candidate.expected
        ? `全体 ${candidate.whole} 個に ${candidate.percent} % を当てはめた計算上の見込みを、小数第 2 位を四捨五入して小数第 1 位まで求めてください。実際に観測した個数ではありません。`
        : `全体 ${candidate.whole} 個の ${candidate.percent} % にあたる部分は何個ですか。整数で答えてください。`
      return numericResult({ prompt, ...response('個') }, scaled, digits, [
        `${candidate.percent} % = ${candidate.percent} ÷ 100 = ${exactDecimal(candidate.percent, 100, 4)} です。`,
        `部分 = 全体 × 割合 = ${candidate.whole} × ${exactDecimal(candidate.percent, 100, 4)} = ${formatScaled(Math.round(expected * 10), 1)} 個です。${candidate.expected ? '小数第 2 位を四捨五入して小数第 1 位まで求めました。' : ''}`,
      ...(candidate.expected ? [`${exactDecimal(candidate.whole * candidate.percent, 100, 2)} 個は計算上の見込みです。実際に観測した個数とは区別します。`] : []),
      ], candidate.expected
        ? '割合から計算した非整数の値は、実績個数ではなく計算上の見込みとして読みます。'
        : '求めたい部分は、全体に百分率を小数へ直した割合を掛けて求めます。')
    }
    const whole = candidate.part * 100 / candidate.percent
    return numericResult({
      prompt: `不適合品 ${candidate.part} 個は全体の ${candidate.percent} % でした。この割合は丸め前の正確な値です。全体は何個ですか。整数で答えてください。`,
      ...response('個'),
    }, whole, 0, [
      `${candidate.percent} % = ${candidate.percent} ÷ 100 = ${exactDecimal(candidate.percent, 100, 4)} です。`,
      `全体 = 部分 ÷ 割合 = ${candidate.part} ÷ ${exactDecimal(candidate.percent, 100, 4)} = ${whole} 個です。`,
      `確かめ：${candidate.part} ÷ ${whole} × 100 = ${candidate.percent} % です。`,
    ], '全体は、部分を割合で割って求めます。答えを元の式に戻して確かめます。')
  }

  if (sectionId === 'comparing') {
    const rows = candidate.groups.map(([label, whole, part]) => [label, whole, part])
    const totalWhole = rows.reduce((sum, [, whole]) => sum + whole, 0)
    const totalPart = rows.reduce((sum, [, , part]) => sum + part, 0)
    let expected
    let unit
    let steps
    let explanation
    let target
    if (candidate.kind === 'overall') {
      expected = roundScaled(totalPart * 100, totalWhole, rounding)
      unit = '%'
      target = '群を合わせた全体の不適合品率'
      steps = [
        `不適合品数の合計 = ${rows.map(([, , part]) => part).join(' + ')} = ${totalPart} 個です。`,
        `検査数の合計 = ${rows.map(([, whole]) => whole).join(' + ')} = ${totalWhole} 個です。`,
        `全体率 = ${totalPart} ÷ ${totalWhole} × 100 = ${exactDecimal(totalPart * 100, totalWhole, rounding + 3)} % です。`,
        `丸めた全体率は ${formatScaled(expected, rounding)} % です。`,
      ]
      explanation = '全体率は、互いに重ならない群の不適合品数と検査数をそれぞれ合計して求めます。'
    } else {
      const [[, firstWhole, firstPart], [, secondWhole, secondPart]] = rows
      if (candidate.kind === 'difference') {
        expected = roundScaled(Math.abs(secondPart * firstWhole - firstPart * secondWhole) * 100,
          firstWhole * secondWhole, rounding)
        unit = 'ポイント'
        target = 'A 群と B 群の不適合品率の差'
        const firstDisplayedRate = formatScaled(roundScaled(firstPart * 100, firstWhole, rounding), rounding)
        const secondDisplayedRate = formatScaled(roundScaled(secondPart * 100, secondWhole, rounding), rounding)
        steps = [
          `A 群の率 = ${firstPart} ÷ ${firstWhole} × 100 = ${firstDisplayedRate} % です。`,
          `B 群の率 = ${secondPart} ÷ ${secondWhole} × 100 = ${secondDisplayedRate} % です。`,
          `差 = |${secondDisplayedRate} − ${firstDisplayedRate}| = ${formatScaled(expected, rounding)} ポイントです。`,
        ]
        explanation = '百分率の差は、ポイント（百分点）で表します。'
      } else {
        expected = roundScaled(secondPart * firstWhole, firstPart * secondWhole, rounding)
        unit = '倍'
        target = 'B 群の率が A 群の率の何倍か'
        steps = [
          `A 群の率 = ${firstPart} ÷ ${firstWhole} × 100 = ${formatScaled(roundScaled(firstPart * 100, firstWhole, rounding + 2), rounding + 2)} % です。`,
          `B 群の率 = ${secondPart} ÷ ${secondWhole} × 100 = ${formatScaled(roundScaled(secondPart * 100, secondWhole, rounding + 2), rounding + 2)} % です。`,
          `倍率 = B 群の率 ÷ A 群の率 = ${exactDecimal(secondPart * firstWhole, secondWhole * firstPart, rounding + 3)} 倍です。`,
          `丸めた倍率は ${formatScaled(expected, rounding)} 倍です。`,
        ]
        explanation = '倍率は、比べる率を基準となる率で割って求めます。'
      }
    }
    const precision = rounding
    const compareText = candidate.kind === 'overall'
      ? 'A、B などの群は互いに重ならず、同じ判定基準・方法で検査しました。'
      : 'A 群と B 群は同じ判定基準・観測条件で検査しました。'
    return numericResult({
      prompt: `${compareText}下の表から${target}を求め、小数第 ${precision + 1} 位を四捨五入して小数第 ${precision} 位まで答えてください。`,
      table: tableOf('群ごとの検査結果', '群', ['検査数（個）', '不適合品数（個）'], rows),
      ...response(unit),
    }, expected, precision, steps, explanation)
  }

  if (sectionId === 'rate-units') {
    if (candidate.kind === 'time') {
      const scaled = roundScaled(candidate.count * 60, candidate.minutes, 1)
      return numericResult({
        prompt: '同じ対象を一定時間観測し、基準を超えた傷の件数を記録しました。1 時間あたりの件数を小数第 2 位を四捨五入して小数第 1 位まで求めてください。',
        table: tableOf('観測した時間と傷の件数', '観測', ['時間（分）', '傷の件数（件）'], [['A', candidate.minutes, candidate.count]]),
        response: { type: 'numeric', digits: 1, unit: '件/時' }, reviewSectionRefs: ['rate-units'],
      }, scaled, 1, [
        `時間 = ${candidate.minutes} ÷ 60 = ${exactDecimal(candidate.minutes, 60, 4)} 時間です。`,
        `率 = ${candidate.count} 件 ÷ ${exactDecimal(candidate.minutes, 60, 4)} 時間 = ${exactDecimal(candidate.count * 60, candidate.minutes, 4)} 件/時です。`,
        `小数第 2 位を四捨五入すると ${formatScaled(scaled, 1)} 件/時です。`,
      ], '分母の時間を時にそろえ、件数を時間で割ります。単位も件/時になることを確かめます。')
    }
    const squareMeters = candidate.squareCentimeters / 10000
    const scaled = roundScaled(candidate.count * 10000, candidate.squareCentimeters, 1)
    return numericResult({
      prompt: '面積 1 m² あたりの傷の件数を小数第 2 位を四捨五入して小数第 1 位まで求めてください。1 m² = 10,000 cm² です。',
      table: tableOf('検査した面積と傷の件数', '範囲', ['面積（cm²）', '傷の件数（件）'], [['A', candidate.squareCentimeters, candidate.count]]),
      response: { type: 'numeric', digits: 1, unit: '件/m²' }, reviewSectionRefs: ['rate-units'],
    }, scaled, 1, [
      `${candidate.squareCentimeters.toLocaleString('en-US')} cm² ÷ 10,000 = ${squareMeters} m²です。`,
      `率 = ${candidate.count} 件 ÷ ${squareMeters} m² = ${exactDecimal(candidate.count * 10000, candidate.squareCentimeters, 4)} 件/m²です。`,
      `小数第 2 位を四捨五入すると ${formatScaled(scaled, 1)} 件/m²です。`,
    ], '面積を m² にそろえてから件数を割り、単位が件/m²になることを確かめます。')
  }

  if (candidate.kind === 'zero-part') {
    return numericResult({
      prompt: `正の検査数 ${candidate.whole} 個で不適合品は 0 個でした。丸め前の正確な不適合品率を百分率で、整数で答えてください。`,
      ...response('%'),
    }, 0, 0, [
      `割合 = 0 ÷ ${candidate.whole} = 0 です。`,
      '百分率 = 0 × 100 = 0 % です。',
    ], '分母が正なら、分子が 0 の割合と百分率は 0 です。')
  }
  if (candidate.kind === 'round-percent') {
    const scaled = roundScaled(candidate.part * 100, candidate.whole, candidate.digits)
    return numericResult({
      prompt: `検査した ${candidate.whole} 個のうち不適合品は ${candidate.part} 個でした。不適合品率を百分率で報告するため、小数第 ${candidate.digits + 1} 位を四捨五入して小数第 ${candidate.digits} 位まで求めてください。`,
      ...response('%'),
    }, scaled, candidate.digits, [
      `割合 = ${candidate.part} ÷ ${candidate.whole} = ${exactDecimal(candidate.part, candidate.whole, 6)} です。`,
      `百分率 = ${candidate.part} ÷ ${candidate.whole} × 100 = ${exactDecimal(candidate.part * 100, candidate.whole, 5)} % です。`,
      `小数第 ${candidate.digits + 1} 位を四捨五入すると ${formatScaled(scaled, candidate.digits)} %です。`,
    ], '指示された精度で、百分率の最終値を丸めます。')
  }
  if (candidate.kind === 'table-forecast') {
    const scaled = roundScaled(candidate.part * candidate.production, candidate.inspection, candidate.digits)
    const rows = [
      ['製品検査', '検査した製品（個）', candidate.inspection],
      ['判定結果', '不適合品（個）', candidate.part],
      ['傷の集計', '傷（件）', candidate.defectEvents],
      ['次回生産計画', '生産予定（個）', candidate.production],
    ]
    return numericResult({
      prompt: `表には製品検査・不適合品・傷の件数・次回の生産予定を記録しています。不適合品率が続くと仮定し、次回生産分の計算上の不適合品見込み個数は何個ですか。途中で割合を丸めず、小数第 ${candidate.digits + 1} 位を四捨五入して小数第 ${candidate.digits} 位まで答えてください。`,
      table: tableOf('検査結果と次回生産の記録', '記録', ['数える対象', '値'], rows),
      ...response('個'),
    }, scaled, candidate.digits, [
      `不適合品率 = 不適合品数 ÷ 検査した製品数 = ${candidate.part} ÷ ${candidate.inspection} = ${exactDecimal(candidate.part, candidate.inspection, 6)} です。傷の件数は製品数ではないので使いません。`,
      `見込み不適合品数 = 生産予定数 × 不適合品数 ÷ 検査数 = ${candidate.production} × ${candidate.part} ÷ ${candidate.inspection} = ${exactDecimal(candidate.production * candidate.part, candidate.inspection, candidate.digits + 4)} 個です。`,
      `小数第 ${candidate.digits + 1} 位を四捨五入すると ${formatScaled(scaled, candidate.digits)} 個です。これは計算上の見込みで、実際に観測した個数ではありません。`,
    ], '表から不適合品率に必要な製品数と不適合品数を選び、生産予定数に当てはめます。傷の件数は製品不適合率の分子には使いません。')
  }
  const scaled = roundScaled(candidate.part * candidate.production, candidate.whole, candidate.digits)
  return numericResult({
    prompt: `あるロットでは ${candidate.whole} 個を検査し、不適合品が ${candidate.part} 個でした。この割合が続くとして ${candidate.production} 個を生産するときの見込み個数を、途中で割合を丸めず、小数第 ${candidate.digits + 1} 位を四捨五入して小数第 ${candidate.digits} 位まで求めてください。`,
    ...response('個'),
  }, scaled, candidate.digits, [
    `割合 = ${candidate.part} ÷ ${candidate.whole} = ${exactDecimal(candidate.part, candidate.whole, 6)} です。途中では丸めません。`,
    `見込み = ${candidate.production} × ${candidate.part} ÷ ${candidate.whole} = ${exactDecimal(candidate.production * candidate.part, candidate.whole, candidate.digits + 4)} 個です。`,
    `最後に小数第 ${candidate.digits + 1} 位を四捨五入すると ${formatScaled(scaled, candidate.digits)} 個です。`,
  ], '割合を途中で丸めると、見込み個数が変わることがあります。最後に指定された桁で丸めます。')
}

export const ratiosPercentagesIndependentInternals = Object.freeze({
  groups: Object.freeze(independentExerciseGroups.map((group) => Object.freeze({
    id: group.id,
    numericId: group.numericId,
    choiceId: group.choiceId,
    numericCandidates: Object.freeze(group.numericCandidates.map((candidate) => Object.freeze({ ...candidate }))),
    choices: Object.freeze(group.choices),
  }))),
})

export function generateRatiosPercentagesIndependentExercise(definition, input) {
  const group = independentExerciseGroups.find(({ numericId, choiceId }) =>
    definition.generation.typeId === numericId || definition.generation.typeId === choiceId)
  if (!group) throw new RangeError(`Unknown independent ratios exercise: ${definition.generation.typeId}`)
  if (definition.generation.kind === 'seed') {
    if (!Number.isInteger(input) || input < 0 || input > 0xffffffff) {
      throw new RangeError('Independent ratios exercise seed must be an unsigned 32-bit integer')
    }
    return buildIndependentNumericQuestion(group.id, group.numericCandidates[input % group.numericCandidates.length])
  }
  if (!Number.isInteger(input) || input < 0 || input >= group.choices.length) {
    throw new RangeError(`Independent ratios choice index must be an integer from 0 to ${group.choices.length - 1}`)
  }
  return structuredClone(group.choices[input])
}
