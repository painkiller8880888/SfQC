import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { getExerciseGradingData, getExerciseQuestionDisplay } from '../src/lesson-contract.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import {
  ratiosPercentagesExerciseDefinitions as definitions,
  ratiosPercentagesExerciseInternals,
} from '../src/math-ratios-percentages-exercises.mjs'

const LESSON = 'math-ratios-percentages'
const SECTIONS = ['ratio', 'reverse', 'comparing', 'rate-units', 'rounding-zero']
const bodyPairs = new Set(['3/50', '6/200', '15/750', '24/1000', '7/300', '4/50', '16/750', '5/100', '20/400'])
const bodyReverseCases = new Set(['3|6|50', '2.6|2|130'])
const bodyComparingRows = new Set(['15:750|3:50|6:200'])
const bodyRoundingCases = new Set(['7|300|12000'])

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

function numericQuestion(sectionId, index, display, grading) {
  assert.equal(display.response.type, 'numeric', `${sectionId} index ${index}`)
  assert.equal(grading.evaluation.type, 'numeric', `${sectionId} index ${index}`)
  assert.equal(display.response.fields.length, 1, `${sectionId} index ${index}`)
  assert.equal(grading.evaluation.answers.length, 1, `${sectionId} index ${index}`)
  const field = display.response.fields[0]
  const answer = grading.evaluation.answers[0]
  const digits = requestedDigits(display.prompt)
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
