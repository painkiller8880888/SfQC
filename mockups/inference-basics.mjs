import { confidenceIntervals, questions, reviewNotes, reviewRefs, toExerciseQuestion } from './inference-basics-data.mjs'

/** @typedef {import('./inference-basics-data.mjs').Question} Question */
/** @typedef {'A' | 'B'} Candidate */

/** @param {string} id @returns {HTMLElement} */
function element(id) {
  const found = document.getElementById(id)
  if (!found) throw new Error('要素が見つかりません: ' + id)
  return found
}

const sections = [
  { id: 'estimation', title: '点推定と区間推定' },
  { id: 'testing', title: '仮説と検定' },
  { id: 'errors', title: '判断の誤り' },
  { id: 'practice', title: '演習' },
]

const content = element('content')
content.innerHTML = `
  <section id="estimation">
    <h2 tabindex="-1">点推定と区間推定</h2>
    <p>充填量の母平均を調べます。独立な正規標本を16個取り、母標準偏差は4 gと分かっているとします。標本平均が51.8 gなら、母平均の点推定は51.8 gです。</p>
    <p>標本平均の標準誤差は σ/√n = 4/√16 = 1 gです。両側95%信頼区間は標本平均 ± 1.96 × 標準誤差なので、49.84〜53.76 gです。</p>
    <div class="inference-figure">
      <h3>反復した信頼区間を見る</h3>
      <p>母平均を50 gに固定し、母標準偏差4 gの正規モデルから独立に抽出します。各回の標本から区間を作ります。</p>
      <div class="controls">
        <label>標本サイズ <select id="size"><option>4</option><option selected>16</option><option>64</option></select></label>
        <label>信頼水準 <select id="confidence"><option>90</option><option selected>95</option><option>99</option></select> %</label>
        <button id="reset-figure" type="button">初期状態に戻す</button>
      </div>
      <svg id="interval-plot" viewBox="0 0 520 378" role="img" aria-label="反復抽出した標本の信頼区間と固定母平均"></svg>
      <p id="plot-summary"></p>
      <p>縦の破線は固定した母平均、横線は各回の区間、点は標本平均です。破線の区間は母平均を含みません。端の矢印は表示範囲を超えた区間です。</p>
      <small>横軸は44〜56 g、縦方向は抽出回です。固定シードで20回を再現します。反復回数が有限なので被覆割合は信頼水準と一致しないことがあります。</small>
    </div>
    <p>95%信頼水準は、同じ抽出と区間作成を繰り返したとき、母平均を含む区間の割合が長期的に約95%になることを表します。得られた区間に固定した母平均が95%の確率で入るという意味ではありません。</p>
    <div class="inference-exercise" data-question="point-and-interval"></div>
    <div class="inference-exercise" data-question="interval"></div>
  </section>
  <section id="testing">
    <h2 tabindex="-1">仮説と検定</h2>
    <p>先の充填量の例では、既知の母標準偏差4 gの正規モデルから16個を独立に抽出し、標本平均は51.8 gでした。基準の50 gと食い違う証拠があるかを調べます。両側の帰無仮説 H₀ は μ = 50 g、対立仮説は μ ≠ 50 gです。上側なら H₀ は μ ≤ 50 g、対立仮説は μ &gt; 50 gです。調べたい方向と有意水準は観測前に決めます。</p>
    <p>標本平均51.8 g、標準誤差1 gなら z = (51.8 − 50)/1 = 1.8 です。p 値は H₀ の下で、観測した統計量と同程度以上に対立仮説に沿って極端な結果が出る確率です。</p>
    <p>この正規モデルの上側検定では、H₀ の範囲で μ が大きいほど標本平均が51.8 g以上になる確率は大きくなります。境界の μ = 50 g で計算します。</p>
    <div class="formula">上側 P(Z ≥ 1.8) ≈ 0.0359<br>両側 P(|Z| ≥ 1.8) ≈ 0.0719</div>
    <p>この例で有意水準を5%とすると、上側を事前に選んだ場合は0.0359 ≤ 0.05なので棄却し、超過の証拠があると判断します。両側を事前に選んだ場合は0.0719 &gt; 0.05なので非棄却とし、差の証拠は十分でないと判断します。判断規則は p ≤ α で棄却、p > α で非棄却です。p 値は H₀ が正しい確率や、今回の判断が誤っている確率ではありません。</p>
    <div class="inference-exercise" data-question="upper-example"></div>
    <div class="inference-exercise" data-question="two-sided-example"></div>
    <p>本文冒頭の標本平均51.8 gの例では、基準値50 gは両側95%信頼区間の内部にあるため、対応する両側検定では非棄却です。同じ方法で対応づけた区間では、基準値が端点または区間外なら p ≤ α となり棄却します。閉区間の被覆には端点も含みますが、この判断規則では等号で棄却します。丸めた端点だけで判断せず、丸める前の p 値を確認しましょう。</p>
    <div class="inference-exercise" data-question="p-value"></div>
    <div class="inference-exercise" data-question="boundary"></div>
  </section>
  <section id="errors">
    <h2 tabindex="-1">判断の誤り</h2>
    <p>第 I 種の誤りは H₀ が真なのに棄却することです。有意水準は H₀ の下で棄却する確率の上限を定めます。第 II 種の誤りは指定した対立値が真なのに H₀ を棄却しないことです。その確率は対立値や標本サイズに依存します。</p>
    <p>棄却できないときは、差を示す証拠が十分に得られなかったと判断します。同等性を示すには、実務上許容できる差の範囲を定め、それに対応した検証が必要です。</p>
    <div class="inference-exercise" data-question="non-rejection"></div>
    <div class="inference-exercise" data-question="error-type"></div>
  </section>
  <section id="practice">
    <h2 tabindex="-1">仮説と結論を別の品質場面で判断する</h2>
    <p>充填量と部品径の場面で、検定の方向と p 値をもとに結論を選びます。独立演習カテゴリの候補として試します。回答は保存しません。</p>
    <div class="controls">
      <button id="next-question" type="button">次の場面へ</button>
      <span id="practice-count"></span>
    </div>
    <div class="inference-exercise" id="independent-question"></div>
  </section>
`

/** @type {Candidate} */
let candidate = 'A'
let activeSection = 'estimation'
let practiceIndex = 0
/** @type {{ button: HTMLElement, card: HTMLElement } | null} */
let reviewOrigin = null

function drawFigure() {
  const size = Number(/** @type {HTMLSelectElement} */ (element('size')).value)
  const confidence = Number(/** @type {HTMLSelectElement} */ (element('confidence')).value)
  const { intervals, covered, standardError } = confidenceIntervals(size, confidence)
  const plot = element('interval-plot')
  const width = Math.max(250, Math.min(520, plot.clientWidth || 520))
  const leftEdge = 36
  const rightEdge = width - 18
  plot.setAttribute('viewBox', '0 0 ' + width + ' 378')
  const x = (/** @type {number} */ value) => leftEdge + (Math.max(44, Math.min(56, value)) - 44) / 12 * (rightEdge - leftEdge)
  const rows = intervals.map((interval, index) => {
    const y = 24 + index * 15
    const style = interval.covers ? 'interval' : 'interval miss'
    const left = interval.lower < 44 ? `<path class="interval" d="M ${leftEdge} ${y} l 6 -4 m -6 4 l 6 4"/>` : ''
    const right = interval.upper > 56 ? `<path class="interval" d="M ${rightEdge} ${y} l -6 -4 m 6 4 l -6 4"/>` : ''
    const point = interval.mean >= 44 && interval.mean <= 56
      ? `<circle cx="${x(interval.mean)}" cy="${y}" r="2.5" fill="currentColor"/>` : ''
    return `<text x="32" y="${y + 4}" text-anchor="end">${index + 1}</text>
      <line class="${style}" x1="${x(interval.lower)}" x2="${x(interval.upper)}" y1="${y}" y2="${y}"/>${left}${right}${point}`
  }).join('')
  const tickValues = width < 400 ? [44, 47, 50, 53, 56] : [44, 46, 48, 50, 52, 54, 56]
  const ticks = tickValues.map(value =>
    `<text x="${x(value)}" y="335" text-anchor="middle">${value}</text>`).join('')
  plot.innerHTML = `<text x="8" y="12">回</text>
    <line class="mean-line" x1="${x(50)}" x2="${x(50)}" y1="15" y2="315"/>
    ${rows}<path class="axis" d="M${leftEdge} 317 H${rightEdge}"/>${ticks}
    <text x="${(leftEdge + rightEdge) / 2}" y="357" text-anchor="middle">母平均の推定範囲 (g)</text>`
  element('plot-summary').textContent = `標準誤差 ${standardError.toFixed(2)} g。母平均を含む区間 ${covered}/${intervals.length} 回（${(100 * covered / intervals.length).toFixed(0)}%）。`
}

/** @param {string} ref @param {HTMLElement} origin @param {HTMLElement} card */
function openReview(ref, origin, card) {
  const key = Object.keys(reviewRefs).find(key => reviewRefs[/** @type {keyof typeof reviewRefs} */ (key)] === ref)
  if (!key) throw new Error('復習先が見つかりません')
  const note = reviewNotes[/** @type {keyof typeof reviewNotes} */ (key)]
  if (!note) throw new Error('復習先が見つかりません')
  reviewOrigin = { button: origin, card }
  element('review-title').textContent = note.title
  element('review-text').textContent = note.text
  const link = /** @type {HTMLAnchorElement} */ (element('review-link'))
  const [lessonId, sectionId] = ref.split('#')
  link.hidden = lessonId === 'inference-basics'
  if (!link.hidden) link.href = '../index.html#/lesson/' + lessonId + '/' + sectionId
  else link.removeAttribute('href')
  element('review').hidden = false
  element('review-title').focus()
  element('review').scrollIntoView?.({ block: 'start' })
}

/** @param {HTMLElement} card @param {Question} question */
function renderQuestion(card, question) {
  const definition = toExerciseQuestion(question)
  const response = definition.display.response
  if (response.type !== 'choice' || definition.evaluation.type !== 'choice') throw new Error('選択問題が必要です')
  const name = 'answer-' + question.id
  card.innerHTML = `<fieldset><legend>${definition.display.prompt}</legend>
    <div class="choices">${response.choices.map(choice =>
      `<label><input type="radio" name="${name}" value="${choice.id}"> ${choice.text}</label>`).join('')}</div>
    </fieldset>
    <button class="grade" type="button">回答を確認</button>
    <div class="feedback"></div>
    <button class="solution" type="button" hidden>解説を開く</button>
    <p class="explanation" hidden></p>
    <ol class="solution-steps" hidden></ol>`
  const grade = /** @type {HTMLButtonElement} */ (card.querySelector('.grade'))
  const solution = /** @type {HTMLButtonElement} */ (card.querySelector('.solution'))
  const explanation = /** @type {HTMLElement} */ (card.querySelector('.explanation'))
  const steps = /** @type {HTMLElement} */ (card.querySelector('.solution-steps'))
  const feedback = /** @type {HTMLElement} */ (card.querySelector('.feedback'))
  const correctChoiceId = definition.evaluation.correctChoiceId
  function clearSolution() {
    solution.hidden = true
    explanation.hidden = true
    explanation.textContent = ''
    steps.hidden = true
    steps.replaceChildren()
  }
  /** @param {HTMLElement} message */
  function focusResult(message) {
    message.focus({ preventScroll: true })
    message.scrollIntoView?.({ block: 'start' })
  }
  card.querySelectorAll('input').forEach(input => input.addEventListener('change', () => {
    feedback.replaceChildren()
    clearSolution()
  }))
  grade.onclick = () => {
    const selected = /** @type {HTMLInputElement | null} */ (card.querySelector('input:checked'))
    feedback.replaceChildren()
    clearSolution()
    const message = document.createElement('p')
    message.className = 'feedback-message'
    message.tabIndex = -1
    feedback.append(message)
    if (!selected) {
      message.textContent = '回答を選んでください。'
      focusResult(message)
      return
    }
    const correct = selected.value === correctChoiceId
    feedback.className = 'feedback ' + (correct ? 'correct' : 'incorrect')
    message.textContent = correct ? '正解です。' : '不正解です。関連する考え方を確認して再挑戦できます。'
    if (!correct) {
      const detail = definition.solution.choiceFeedback?.find(item => item.choiceId === selected.value)
      if (detail) {
        const hint = document.createElement('p')
        hint.textContent = detail.misconception
        feedback.append(hint)
        for (const ref of detail.reviewSectionRefs ?? []) {
          const key = Object.keys(reviewRefs).find(key => reviewRefs[/** @type {keyof typeof reviewRefs} */ (key)] === ref)
          if (!key) throw new Error('復習先が見つかりません')
          const note = reviewNotes[/** @type {keyof typeof reviewNotes} */ (key)]
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = note.title + ' を復習'
          button.onclick = () => openReview(ref, button, card)
          feedback.append(button)
        }
      }
    }
    solution.hidden = false
    focusResult(message)
  }
  solution.onclick = () => {
    explanation.textContent = definition.solution.explanation
    explanation.hidden = false
    steps.replaceChildren()
    for (const step of definition.solution.steps ?? []) {
      const item = document.createElement('li')
      item.textContent = step
      steps.append(item)
    }
    steps.hidden = !steps.childElementCount
  }
}

/** @param {string} id @returns {Question} */
function findQuestion(id) {
  const question = questions.find(item => item.id === id)
  if (!question) throw new Error('問題が見つかりません: ' + id)
  return question
}

function renderPractice() {
  const independent = questions.filter(question => question.category === 'hypothesis-conclusion')
  renderQuestion(element('independent-question'), independent[practiceIndex])
  element('practice-count').textContent = (practiceIndex + 1) + ' / ' + independent.length
}

/** @param {string} id */
function showSection(id) {
  activeSection = id
  for (const section of sections) element(section.id).hidden = section.id !== id
  element('review').hidden = true
  reviewOrigin = null
  if (id === 'estimation') drawFigure()
  renderNavigation()
  const heading = /** @type {HTMLElement} */ (element(id).querySelector('h2'))
  heading.focus()
  heading.scrollIntoView?.({ block: 'start' })
}

function renderNavigation() {
  const navigation = element('navigation')
  navigation.replaceChildren()
  for (const section of sections) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = candidate === 'B' && section.id === 'estimation' ? '母平均をどの範囲で見積もるか'
      : candidate === 'B' && section.id === 'testing' ? '基準値と矛盾する証拠があるか' : section.title
    button.setAttribute('aria-pressed', String(section.id === activeSection))
    button.onclick = () => showSection(section.id)
    navigation.append(button)
  }
  for (const [index, section] of sections.entries()) {
    let sequence = element(section.id).querySelector('.sequence')
    if (!sequence) {
      sequence = document.createElement('div')
      sequence.className = 'sequence controls'
      element(section.id).append(sequence)
    }
    sequence.replaceChildren()
    if (candidate === 'A' && index < sections.length - 1) {
      const next = document.createElement('button')
      next.type = 'button'
      next.className = 'next-section'
      next.textContent = '次へ · ' + sections[index + 1].title
      next.onclick = () => showSection(sections[index + 1].id)
      sequence.append(next)
    }
    const returnToNavigation = document.createElement('button')
    returnToNavigation.type = 'button'
    returnToNavigation.className = 'return-to-navigation'
    returnToNavigation.textContent = '候補・問いの選択へ戻る'
    returnToNavigation.onclick = () => {
      const selected = /** @type {HTMLElement | null} */ (element('candidates').querySelector('[aria-pressed="true"]'))
      selected?.focus({ preventScroll: true })
      selected?.scrollIntoView?.({ block: 'start' })
    }
    sequence.append(returnToNavigation)
  }
}

function renderCandidates() {
  const controls = element('candidates')
  controls.replaceChildren()
  for (const option of /** @type {const} */ (['A', 'B'])) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = option === 'A' ? '候補 A · 順次型' : '候補 B · 問い選択型'
    button.setAttribute('aria-pressed', String(candidate === option))
    button.onclick = () => {
      if (candidate === option) return
      candidate = option
      // Switching candidates starts a fresh comparison from the same initial state.
      practiceIndex = 0
      document.querySelectorAll('[data-question]').forEach(node => {
        const card = /** @type {HTMLElement} */ (node)
        renderQuestion(card, findQuestion(card.dataset.question ?? ''))
      })
      renderPractice()
      const size = /** @type {HTMLSelectElement} */ (element('size'))
      const confidence = /** @type {HTMLSelectElement} */ (element('confidence'))
      size.value = '16'
      confidence.value = '95'
      renderCandidates()
      showSection('estimation')
    }
    controls.append(button)
  }
}

document.querySelectorAll('[data-question]').forEach(node => {
  const card = /** @type {HTMLElement} */ (node)
  renderQuestion(card, findQuestion(card.dataset.question ?? ''))
})
element('theme').onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark'
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  element('theme').textContent = dark ? 'Light に切り替える' : 'Dark に切り替える'
}
element('size').onchange = drawFigure
element('confidence').onchange = drawFigure
element('reset-figure').onclick = () => {
  const size = /** @type {HTMLSelectElement} */ (element('size'))
  const confidence = /** @type {HTMLSelectElement} */ (element('confidence'))
  size.value = '16'
  confidence.value = '95'
  drawFigure()
}
element('back').onclick = () => {
  element('review').hidden = true
  if (reviewOrigin) {
    const { button, card } = reviewOrigin
    const target = /** @type {HTMLElement | null} */ (button.isConnected && !button.closest('[hidden]')
      ? button
      : card.querySelector('input:checked') ?? card.querySelector('.grade'))
    if (target && target.isConnected && !target.closest('[hidden]')) {
      target.focus({ preventScroll: true })
      target.scrollIntoView?.({ block: 'nearest' })
    }
  }
  reviewOrigin = null
}
element('next-question').onclick = () => {
  practiceIndex = (practiceIndex + 1) % questions.filter(question => question.category === 'hypothesis-conclusion').length
  element('review').hidden = true
  reviewOrigin = null
  renderPractice()
}
drawFigure()
document.defaultView?.addEventListener('resize', drawFigure)
renderPractice()
renderCandidates()
renderNavigation()
for (const section of sections) element(section.id).hidden = section.id !== activeSection
