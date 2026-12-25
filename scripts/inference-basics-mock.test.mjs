import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { confidenceIntervals, drawSampleMeans, questions, reviewNotes, reviewRefs, toExerciseQuestion } from '../mockups/inference-basics-data.mjs'
import { getExerciseCatalogErrors } from '../src/lesson-contract.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'

test('the always-visible comparison describes the decisions without revealing independent answers', async () => {
  const html = await readFile(new URL('../mockups/inference-basics.html', import.meta.url), 'utf8')
  const document = new JSDOM(html).window.document
  const comparison = [...document.querySelectorAll('section')].find(section => section.querySelector('h2')?.textContent === '候補の比較と引継ぎ')
  assert.ok(comparison)
  assert.match(comparison.textContent, /充填量と部品径/u)
  assert.match(comparison.textContent, /目的から検定の方向を定め/u)
  assert.doesNotMatch(comparison.textContent, /上側|下側|両側|片側|0\.1003|0\.0278|μ\s*[>≠≤]/u)
})

test('review notes include the rules needed for estimation and test decisions', () => {
  assert.match(reviewNotes.estimation.text, /母標準偏差 σ が既知の正規母集団から独立に n 個を抽出したとき/u)
  assert.match(reviewNotes.estimation.text, /標準誤差は σ\/√n/u)
  assert.match(reviewNotes.estimation.text, /この条件で、母平均の両側95%信頼区間は標本平均 ± 1.96 × 標準誤差で近似/u)
  for (const note of [reviewNotes.testing, reviewNotes.errors]) {
    assert.match(note.text, /p ≤ α なら(?:帰無仮説を)?棄却し、p > α なら非棄却/u)
  }
})

test('independent normal samples and confidence intervals are reproducible', () => {
  assert.deepEqual(drawSampleMeans(16), drawSampleMeans(16))
  assert.notDeepEqual(drawSampleMeans(16, 20, 190), drawSampleMeans(16))
  assert.throws(() => drawSampleMeans(0), RangeError)
  assert.throws(() => confidenceIntervals(16, 80), RangeError)
  for (const size of [4, 16, 64]) {
    for (const [confidence, critical] of [[90, 1.644853627], [95, 1.959963985], [99, 2.575829304]]) {
      const result = confidenceIntervals(size, confidence)
      assert.equal(result.intervals.length, 20)
      assert.equal(result.standardError, 4 / Math.sqrt(size))
      assert.equal(result.covered, result.intervals.filter(i => i.lower <= 50 && i.upper >= 50).length)
      for (const interval of result.intervals) {
        assert.ok(Math.abs(interval.upper - interval.mean - critical * result.standardError) < 1e-12)
        assert.ok(Math.abs(interval.mean - interval.lower - critical * result.standardError) < 1e-12)
        assert.equal(interval.covers, interval.lower <= 50 && interval.upper >= 50)
      }
    }
  }
  const outside = confidenceIntervals(4, 99).intervals.filter(i => i.lower < 44 || i.upper > 56)
  assert.ok(outside.length > 0)
})

test('normal tails, interval and test agree for the worked example', () => {
  // Independently integrate the standard normal density from 0 to z.
  const z = (51.8 - 50) / (4 / Math.sqrt(16))
  let area = 0
  const steps = 10000
  for (let i = 0; i < steps; i++) {
    const x = z * (i + 0.5) / steps
    area += Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * z / steps
  }
  assert.ok(Math.abs((0.5 - area) - 0.03593) < 0.00001)
  assert.ok(Math.abs(2 * (0.5 - area) - 0.07186) < 0.00001)
  assert.ok(0.5 - area < 0.05 && 2 * (0.5 - area) > 0.05)
  assert.ok(51.8 - 1.96 < 50 && 51.8 + 1.96 > 50)
})

test('point and interval estimates use the sample mean and its standard error', () => {
  const question = questions.find(item => item.id === 'point-and-interval')
  const mean = 12.30
  const standardError = 0.5 / Math.sqrt(25)
  const interval = [mean - 1.96 * standardError, mean + 1.96 * standardError]
  assert.equal(standardError, 0.1)
  assert.deepEqual(interval.map(value => value.toFixed(2)), ['12.10', '12.50'])
  assert.equal(question.choices[question.correct].text, '点推定 12.30 mm、両側95%信頼区間 12.10〜12.50 mm')
  assert.ok(question.choices.every(choice => /^点推定 \d+\.\d{2} mm、両側95%信頼区間 \d+\.\d{2}〜\d+\.\d{2} mm$/u.test(choice.text)))
  assert.match(question.choices[0].hint, /端点.*点推定/u)
  assert.match(question.choices[1].hint, /母標準偏差.*標準誤差/u)
  assert.match(question.choices[3].hint, /信頼水準.*係数/u)
  assert.equal(question.steps.length, 2)
})

test('confidence interval exercise distinguishes one fixed interval from long-run coverage', () => {
  const interval = questions.find(question => question.id === 'interval')
  assert.match(reviewNotes.estimation.text, /一つの区間が母数を含むかどうかは位置関係/u)
  assert.match(reviewNotes.estimation.text, /手続きが長期的に母数を含む区間を作る割合が信頼水準/u)
  const means = drawSampleMeans(16, 100, 4)
  const run = means.map(mean => ({ lower: mean - 1.96, upper: mean + 1.96 }))
  assert.equal(run.filter(value => value.lower <= 50 && 50 <= value.upper).length, 92)
  assert.deepEqual([run[6].lower.toFixed(2), run[6].upper.toFixed(2)], ['50.17', '54.09'])
  assert.ok(run[6].lower > 50)
  assert.equal(interval.correct, 1)
  assert.match(interval.prompt, /母平均を50 gに固定.*母標準偏差4 g.*16個.*第7回.*50\.17〜54\.09 g.*100回/u)
  assert.match(interval.prompt, /図とは別の充填量のシミュレーション/u)
  assert.doesNotMatch(interval.prompt, /92区間/u)
  assert.ok(interval.choices.every(choice =>
    /^第7回の区間は.+。母平均は(?:固定です|各回で変わります)。長期被覆割合は約95%で、100回(?:では必ず95区間が母平均を含みます|で含む区間の本数は変わりえます)。$/u.test(choice.text)))
  const lengths = interval.choices.map(choice => choice.text.length)
  assert.ok(Math.max(...lengths) - Math.min(...lengths) <= 15)
  assert.match(interval.choices[0].hint, /長期.*有限回/u)
  assert.match(interval.choices[2].hint, /一つの区間/u)
  assert.match(interval.choices[3].hint, /母平均/u)
  assert.equal(interval.steps?.length, 2)
})

test('quality scenarios distinguish a false rejection from a missed difference', () => {
  const question = questions.find(item => item.id === 'error-type')
  const cases = [
    { mean: 51.1, truth: 50, p: 0.0278, rejected: true, type: '第 I 種' },
    { mean: 50.8, truth: 51, p: 0.1096, rejected: false, type: '第 II 種' },
  ]
  for (const example of cases) {
    const z = Math.abs(example.mean - 50) / (4 / Math.sqrt(64))
    let area = 0
    const steps = 100000
    for (let i = 0; i < steps; i++) {
      const x = z * (i + 0.5) / steps
      area += Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * z / steps
    }
    const p = 1 - 2 * area
    assert.ok(Math.abs(p - example.p) < 0.00005)
    assert.equal(p <= 0.05, example.rejected)
    assert.equal(example.truth === 50 ? (example.rejected ? '第 I 種' : '正しい判断')
      : (example.rejected ? '正しい判断' : '第 II 種'), example.type)
  }
  assert.equal(question.choices[question.correct].text, 'P：第 I 種（50 gで棄却）。Q：第 II 種（51 gで非棄却）')
  assert.ok(question.choices.every(choice => /^P：(第 I 種|第 II 種|正しい判断)（50 gで棄却）。Q：(第 I 種|第 II 種|正しい判断)（51 gで非棄却）$/u.test(choice.text)))
  for (const choice of question.choices.filter((_, index) => index !== question.correct)) {
    assert.match(choice.hint, /母平均と H₀ の関係.*p と α/u)
    assert.doesNotMatch(choice.hint, /逆|第 I 種|第 II 種/u)
  }
  assert.equal(question.steps.length, 2)
})

test('closed coverage and the rejection rule differ at the matching critical endpoint', () => {
  // Use the same two-sided normal critical value for both procedures.
  const mean = 52
  const standardError = 1
  const critical = 2
  const lower = mean - critical * standardError
  const upper = mean + critical * standardError
  const alpha = 0.0455002638963584 // P(|Z| >= 2)
  for (const [nullMean, covered, rejected] of [[51, true, false], [50, true, true], [49, false, true]]) {
    const z = Math.abs(mean - nullMean) / standardError
    let area = 0
    const steps = 100000
    for (let i = 0; i < steps; i++) {
      const x = z * (i + 0.5) / steps
      area += Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * z / steps
    }
    // Numerical integration can move an exact boundary by a few floating-point units.
    const p = Math.abs(z - critical) < 1e-12 ? alpha : 1 - 2 * area
    assert.equal(lower <= nullMean && nullMean <= upper, covered)
    assert.equal(p <= alpha, rejected)
  }
})

test('each choice has a unique answer and each distractor has review guidance', () => {
  for (const question of questions) {
    const definition = toExerciseQuestion(question)
    assert.equal(definition.evaluation.type, 'choice')
    assert.ok(definition.display.response.type === 'choice')
    assert.ok(definition.display.response.choices.every(choice => choice.id.startsWith('inference-basics-mock-data-choice-')))
    assert.ok(question.correct >= 0 && question.correct < question.choices.length)
    for (const [index, choice] of question.choices.entries()) {
      if (index === question.correct) continue
      assert.ok(choice.hint)
      assert.ok(choice.refs.length)
      for (const ref of choice.refs) assert.ok(reviewNotes[ref])
    }
  }
  assert.equal(questions.filter(q => q.category === 'hypothesis-conclusion').length, 2)
})

test('p-value and non-rejection exercises use their provided data to determine the conclusion', () => {
  const pValue = questions.find(question => question.id === 'p-value')
  const nonRejection = questions.find(question => question.id === 'non-rejection')
  assert.match(pValue.prompt, /上側検定.*7\.12秒.*正規標本25個.*62秒.*H₀: μ ≤ 60.*H₁: μ > 60.*p ≈ 0\.0801.*5%/u)
  assert.equal(pValue.correct, 1)
  assert.match(pValue.choices[pValue.correct].text, /境界 μ = 60 の下で.*62秒以上.*5%を超える/u)
  assert.equal(pValue.steps?.length, 2)

  const alpha = 0.05
  const rejects = p => p <= alpha
  assert.equal(rejects(0.08), false)
  assert.equal(rejects(0.02), true)
  assert.equal(rejects(0.12), false)
  assert.equal(rejects(0.03), true)
  assert.notEqual(rejects(0.12), rejects(0.03))
  assert.deepEqual([rejects(0.12), rejects(0.03)], [false, true])
  assert.deepEqual([rejects(0.03), rejects(0.12)], [true, false])
  assert.equal(nonRejection.correct, 0)
  assert.match(nonRejection.prompt, /母標準偏差は既知の4 g.*正規標本は64個.*30\.59 g.*0\.12.*30\.94 g.*0\.03/u)
  assert.match(nonRejection.choices[nonRejection.correct].text, /Pは超過の証拠が不足し、Qは超過の証拠がある/u)
  assert.match(nonRejection.choices[2].hint, /非棄却.*同等性/u)
  assert.match(nonRejection.explanation, /非棄却.*同等性の証明ではありません/u)
  assert.equal(nonRejection.steps?.length, 2)
})

test('upper-tail and equality-boundary exercises pair each judgement with an equally detailed reason', () => {
  const upper = questions.find(question => question.id === 'upper-example')
  const boundary = questions.find(question => question.id === 'boundary')
  assert.equal(upper.correct, 1)
  assert.match(upper.prompt, /母標準偏差は既知の4 g.*正規標本64個の平均は51\.2 g.*p ≈ 0\.0082.*判定と根拠/u)
  assert.ok(upper.choices.every(choice =>
    /境界 μ = 50 で(?:標本平均|母平均)が51\.2 g以上(?:となる|になる)確率。0\.0082 (?:≤|>) 0\.05なので(?:棄却|非棄却)/u.test(choice.text)))
  const upperLengths = upper.choices.map(choice => choice.text.length)
  assert.ok(Math.max(...upperLengths) - Math.min(...upperLengths) <= 15)
  assert.match(upper.choices[0].hint, /母平均/u)
  assert.match(upper.choices[2].hint, /0\.0082/u)
  assert.equal(boundary.correct, 1)
  assert.match(boundary.prompt, /p ≤ α.*p = 0\.05、α = 0\.05.*判定と根拠/u)
  assert.ok(boundary.choices.every(choice =>
    /^p = 0\.05とα = 0\.05が等しいので(?:棄却|非棄却).+、.+/u.test(choice.text)))
  const boundaryLengths = boundary.choices.map(choice => choice.text.length)
  assert.ok(Math.max(...boundaryLengths) - Math.min(...boundaryLengths) <= 10)
  assert.match(boundary.choices[0].hint, /p値/u)
  assert.match(boundary.choices[2].hint, /等号/u)
})

test('each numerical example uses its own normal model and rounded tail probability', () => {
  // Integrate the normal density independently of the displayed p values.
  const upperTail = z => {
    let area = 0
    const steps = 100000
    for (let i = 0; i < steps; i++) {
      const x = z * (i + 0.5) / steps
      area += Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * z / steps
    }
    return 0.5 - area
  }
  const z = (mean, nullMean, sigma, n) => (mean - nullMean) / (sigma / Math.sqrt(n))
  const examples = [
    ['p-value', upperTail(z(62, 60, 7.12, 25)), '0.0801'],
    ['upper-example', upperTail(z(51.2, 50, 4, 64)), '0.0082'],
    ['two-sided-example', 2 * upperTail(z(51.2, 50, 4, 64)), '0.0164'],
    ['upper-test', upperTail(z(80.64, 80, 4, 64)), '0.1003'],
    ['two-sided', 2 * upperTail(z(10.22, 10, 0.5, 25)), '0.0278'],
  ]
  for (const [id, p, displayed] of examples) {
    const question = questions.find(item => item.id === id)
    assert.equal(p.toFixed(4), displayed)
    assert.ok(question.prompt.includes(displayed))
    assert.match(question.prompt, /母標準偏差[はが]既知.*独立な正規標本/u)
    assert.match(question.prompt, /z 検定/u)
    assert.equal(p <= 0.05, ['upper-example', 'two-sided-example', 'two-sided'].includes(id))
  }
  const p = upperTail(z(30.59, 30, 4, 64))
  const q = upperTail(z(30.94, 30, 4, 64))
  assert.deepEqual([p.toFixed(2), q.toFixed(2)], ['0.12', '0.03'])
  assert.ok(p > 0.05 && q <= 0.05)
  assert.ok(51.2 - 1.96 * 0.5 > 50)

  const twoSided = questions.find(item => item.id === 'two-sided-example')
  assert.equal(twoSided.correct, 0)
  assert.ok(twoSided.choices.every(choice => /^(両側のまま|上側のまま)。\d\.\d{4} (≤|>) 0\.05なので(棄却|非棄却)/u.test(choice.text)))
  assert.match(twoSided.choices[1].hint, /0\.0164と0\.05/u)
  assert.match(twoSided.choices[2].hint, /方向を決める時点.*事前/u)

  const independent = questions.find(item => item.id === 'two-sided')
  assert.equal(independent.correct, 1)
  assert.match(independent.choices[1].text, /μ ≠ 10 mm.*H₀ の下の両側裾確率.*0\.0278 ≤ 0\.05.*差の証拠がある/u)
  assert.match(independent.choices[3].text, /μ ≠ 10 mm.*H₀ が正しい確率/u)
  assert.match(independent.choices[3].hint, /条件.*事象/u)
  assert.equal(independent.steps.length, 2)
})

test('independent decisions require the direction and comparison for each scenario', () => {
  const upper = questions.find(question => question.id === 'upper-test')
  const twoSided = questions.find(question => question.id === 'two-sided')
  assert.match(upper.prompt, /80 gより多いか.*既知の4 g.*独立な正規標本64個の平均は80\.64 g.*0\.1003.*5%/u)
  assert.match(twoSided.prompt, /10 mmと異なるか.*既知の0\.5 mm.*独立な正規標本25個の平均は10\.22 mm.*0\.0278.*5%/u)
  assert.deepEqual(upper.choices.map(choice => choice.text), [
    'μ > 80 g。0.1003 > 0.05なので非棄却し、増加の証拠は不足',
    'μ ≠ 80 g。0.1003 > 0.05なので非棄却し、差の証拠は不足',
    'μ > 80 g。0.1003 ≤ 0.05なので棄却し、増加の証拠がある',
    'μ > 80 g。0.1003 > 0.05なので非棄却し、基準との同等性を確認',
    'μ > 80 g。0.1003 > 0.05なので非棄却し、H₀ が正しいと確認',
  ])
  assert.match(upper.choices[1].hint, /方向と裾/u)
  assert.match(upper.choices[2].hint, /大小と判断規則/u)
  assert.match(upper.choices[3].hint, /同等性.*非棄却|非棄却.*同等性/u)
  assert.match(upper.choices[4].hint, /H₀ が正しい.*検定/u)
  for (const choice of twoSided.choices) {
    assert.match(choice.text, /^μ [>≠] 10 mm。p は H₀.*。0\.0278 [≤>] 0\.05なので(?:非棄却|棄却)し、/u)
  }
  const evidence = choice => /証拠がある/u.test(choice.text)
  assert.equal(evidence(upper.choices[upper.correct]), false)
  assert.equal(evidence(twoSided.choices[twoSided.correct]), true)
  for (const fixedAnswer of [true, false]) {
    const candidates = [upper, twoSided].map(question => question.choices
      .map((choice, index) => ({ index, evidence: evidence(choice) }))
      .filter(choice => choice.evidence === fixedAnswer))
    assert.ok(candidates.some((choices, index) => !choices.some(choice => choice.index === [upper, twoSided][index].correct)))
  }
  assert.equal(upper.steps.length, 2)
  assert.equal(twoSided.steps.length, 2)
})

test('the existing exercise validator resolves mock sections and actual prerequisite sections', () => {
  const sectionIds = ['estimation', 'testing', 'errors']
  const planned = lessonRegistry.lessons.find(lesson => lesson.lessonId === 'inference-basics')
  const mockLesson = {
    ...planned,
    availability: 'included',
    declaredSectionIds: sectionIds,
    sections: sectionIds.map(sectionId => ({
      sectionId, title: sectionId,
      blocks: [{ kind: 'paragraph', parts: [{ kind: 'text', text: '隔離モックの説明' }] }],
    })),
    figures: [],
  }
  const lessons = lessonRegistry.lessons.map(lesson => lesson === planned ? mockLesson : lesson)
  const independent = questions.filter(question => question.category === 'hypothesis-conclusion')
  const catalog = {
    categories: [{ lessonId: 'inference-basics', categoryId: 'hypothesis-conclusion', title: '仮説と結論',
      exerciseIds: independent.map(question => question.id) }],
    generators: [],
    definitions: questions.map(question => ({
      lessonId: 'inference-basics', exerciseId: question.id, revision: 1,
      placement: question.category === 'hypothesis-conclusion'
        ? { kind: 'category', categoryId: 'hypothesis-conclusion' }
        : { kind: 'section', sectionId: 'estimation' },
      generation: { kind: 'fixed', question: toExerciseQuestion(question) },
    })),
  }
  assert.deepEqual(getExerciseCatalogErrors(catalog, lessons), [])
  const broken = structuredClone(catalog)
  broken.definitions[0].generation.question.display.reviewSectionRefs = ['inference-basics#missing']
  broken.definitions[0].generation.question.solution.choiceFeedback[0].reviewSectionRefs = ['population-sample#missing']
  const errors = getExerciseCatalogErrors(broken, lessons)
  assert.ok(errors.some(error => error.includes('display.reviewSectionRefs')))
  assert.ok(errors.some(error => error.includes('solution.choiceFeedback')))
  assert.equal(reviewRefs['population-sample'], 'population-sample#parameter-statistic')
})

test('both candidates, figure, all answers, review and retry use temporary state', async () => {
  const html = await readFile(new URL('../mockups/inference-basics.html', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost/SfQC/mockups/inference-basics.html' })
  globalThis.document = dom.window.document
  try {
    await import('../mockups/inference-basics.mjs')
    const d = dom.window.document
    assert.match(d.body.textContent, /母平均を50 gに固定し/u)
    assert.match(d.body.textContent, /反復回数が有限なので被覆割合は信頼水準と一致しない/u)
    assert.match(d.body.textContent, /得られた区間に固定した母平均が95%の確率で入るという意味ではありません/u)
    assert.equal(d.getElementById('estimation').hidden, false)
    assert.equal(d.getElementById('testing').hidden, true)
    assert.match(d.getElementById('plot-summary').textContent, /母平均を含む区間 19\/20 回/u)
    d.querySelector('#estimation .sequence button').click()
    assert.equal(d.getElementById('testing').hidden, false)
    d.querySelectorAll('#candidates button')[1].click()
    assert.match(d.querySelector('#navigation button').textContent, /どの範囲/)
    assert.equal(d.querySelector('#estimation .sequence .next-section'), null)
    d.querySelector('#estimation .return-to-navigation').click()
    assert.equal(d.activeElement, d.querySelector('#candidates [aria-pressed="true"]'))
    d.querySelectorAll('#navigation button')[2].click()
    const size = d.getElementById('size')
    const confidence = d.getElementById('confidence')
    const original = d.getElementById('interval-plot').innerHTML
    size.value = '4'
    confidence.value = '90'
    size.dispatchEvent(new dom.window.Event('change'))
    assert.notEqual(d.getElementById('interval-plot').innerHTML, original)
    assert.ok(d.querySelector('#interval-plot .miss'))
    assert.ok(d.querySelector('#interval-plot .interval'))
    assert.match(d.getElementById('plot-summary').textContent, /2.00 g/)
    d.getElementById('reset-figure').click()
    assert.equal(d.getElementById('interval-plot').innerHTML, original)
    for (const question of questions) {
      const sectionIndex = question.category === 'hypothesis-conclusion' ? 3
        : ['point-and-interval', 'interval'].includes(question.id) ? 0 : ['p-value', 'upper-example', 'two-sided-example', 'boundary'].includes(question.id) ? 1 : 2
      d.querySelectorAll('#navigation button')[sectionIndex].click()
      const card = question.category === 'section'
        ? d.querySelector('[data-question="' + question.id + '"]')
        : d.getElementById('independent-question')
      if (question.category === 'hypothesis-conclusion' && question.id === 'two-sided') {
        d.getElementById('next-question').click()
      }
      const inputs = [...card.querySelectorAll('input')]
      const grade = card.querySelector('.grade')
      const solution = card.querySelector('.solution')
      const explanation = card.querySelector('.explanation')
      const steps = card.querySelector('.solution-steps')
      assert.equal(solution.hidden, true)
      assert.equal(steps.hidden, true)
      assert.equal(steps.textContent, '')
      for (const [index, input] of inputs.entries()) {
        input.checked = true
        grade.click()
        assert.equal(d.activeElement, card.querySelector('.feedback-message'))
        if (index === question.correct) {
          assert.match(card.querySelector('.feedback').textContent, /正解です/)
        } else {
          assert.match(card.querySelector('.feedback').textContent, /不正解です/)
          assert.equal(explanation.hidden, true)
          assert.equal(explanation.textContent, '')
          assert.equal(steps.hidden, true)
          assert.equal(steps.textContent, '')
          const review = card.querySelector('.feedback button')
          assert.ok(review)
          review.focus()
          review.click()
          assert.equal(d.getElementById('review').hidden, false)
          const link = d.getElementById('review-link')
          if (!link.hidden) assert.match(link.getAttribute('href'), /\.\.\/index\.html#\/lesson\/(population-sample|probability-foundations)\/[a-z-]+/)
          d.getElementById('back').click()
          assert.equal(d.getElementById('review').hidden, true)
          assert.equal(d.activeElement, review)
          assert.equal(input.checked, true)
        }
        assert.equal(solution.hidden, false)
      }
      solution.click()
      assert.equal(explanation.hidden, false)
      assert.equal(explanation.textContent, question.explanation)
      assert.deepEqual([...steps.children].map(item => item.textContent), question.steps ?? [])
      assert.equal(steps.hidden, !question.steps)
      inputs[0].dispatchEvent(new dom.window.Event('change'))
      assert.equal(explanation.hidden, true)
      assert.equal(solution.hidden, true)
      assert.equal(steps.hidden, true)
      assert.equal(steps.textContent, '')
    }
    // Changing an answer during review removes the original review button.
    // Return to the selected answer and keep it available for another attempt.
    d.querySelectorAll('#navigation button')[0].click()
    const card = d.querySelector('[data-question="interval"]')
    const inputs = card.querySelectorAll('input')
    inputs[0].click()
    card.querySelector('.grade').click()
    const originalReview = card.querySelector('.feedback button')
    originalReview.click()
    inputs[1].click()
    assert.equal(originalReview.isConnected, false)
    let scrolled = false
    inputs[1].scrollIntoView = () => { scrolled = true }
    d.getElementById('back').click()
    assert.equal(d.activeElement, inputs[1])
    assert.equal(inputs[1].checked, true)
    assert.equal(scrolled, true)
    card.querySelector('.grade').click()
    assert.match(card.querySelector('.feedback').textContent, /正解です/u)

    // A switch starts the same comparison from a clean state in either direction.
    for (const target of [0, 1, 0]) {
      const candidates = () => d.querySelectorAll('#candidates button')
      candidates()[target].click()
      const card = d.querySelector('[data-question="interval"]')
      const inputs = card.querySelectorAll('input')
      assert.equal(d.getElementById('review').hidden, true)
      assert.equal(d.activeElement, d.querySelector('#estimation h2'))
      assert.equal(card.querySelector('input:checked'), null)
      assert.equal(card.querySelector('.explanation').textContent, '')
      assert.equal(card.querySelector('.solution').hidden, true)
      inputs[(questions.find(question => question.id === 'interval').correct + 1) % inputs.length].click()
      card.querySelector('.grade').click()
      card.querySelector('.solution').click()
      assert.equal(card.querySelector('.explanation').hidden, false)
      const review = card.querySelector('.feedback button')
      review.focus()
      review.click()
      assert.equal(d.getElementById('review').hidden, false)
    }
    for (const target of [1, 0]) {
      d.querySelectorAll('#candidates button')[target].click()
      d.querySelectorAll('#navigation button')[3].click()
      d.getElementById('next-question').click()
      const card = d.getElementById('independent-question')
      card.querySelectorAll('input')[2].click()
      card.querySelector('.grade').click()
      assert.equal(card.querySelector('.solution-steps').textContent, '')
      const review = card.querySelector('.feedback button')
      review.focus()
      review.click()
      d.getElementById('back').click()
      assert.equal(d.activeElement, review)
      assert.equal(card.querySelectorAll('input')[2].checked, true)
      card.querySelector('.solution').click()
      assert.deepEqual([...card.querySelectorAll('.solution-steps li')].map(item => item.textContent),
        questions.find(question => question.id === 'two-sided').steps)
      // Switching resets the independent question and its opened solution too.
      d.querySelectorAll('#candidates button')[1 - target].click()
      d.querySelectorAll('#navigation button')[3].click()
      assert.match(d.getElementById('practice-count').textContent, /1 \/ 2/)
      assert.equal(card.querySelector('input:checked'), null)
      assert.equal(card.querySelector('.solution-steps').textContent, '')
      assert.equal(card.querySelector('.explanation').hidden, true)
    }
    d.getElementById('theme').click()
    assert.equal(d.documentElement.dataset.theme, 'dark')
    assert.equal(dom.window.localStorage.length, 0)
  } finally {
    delete globalThis.document
    dom.window.close()
  }
})
