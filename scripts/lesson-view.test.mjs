import assert from 'node:assert/strict'
import test from 'node:test'
import { act, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { generateExerciseInstance, getExerciseCatalogErrors, validateLessonRegistry } from '../src/lesson-contract.mjs'
import { deriveCourseProgress } from '../src/course-progress.mjs'
import { deriveLessonGraph } from '../src/lesson-graph.mjs'

function createManualProgress() {
  return Object.fromEntries(lessonRegistry.lessons.map((lesson) => [lesson.lessonId, { completedAt: null }]))
}

function practiceResults(attempts = []) {
  return { schemaVersion: 2, attempts: attempts.map((attempt, index) => ({
    judgementId: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    lessonId: 'descriptive-statistics',
    ...attempt,
  })) }
}

test('registry-driven map, references, lesson blocks, and app routes render only available lessons', async () => {
  const server = await createServer({
    configFile: 'vite.config.ts',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  const previousWindow = globalThis.window
  try {
    const { getLessonAccuracyDisplay, ExerciseQuestionCard, LessonDetailCard, LessonMap, LessonReference, LessonRouteContent, resolveLessonRef } = await server.ssrLoadModule('/src/lesson-view.tsx')
    const render = (component, props = {}) => renderToStaticMarkup(createElement(component, props))
    const emptyProgress = deriveCourseProgress(null, practiceResults(), lessonRegistry)
    const manualProgress = createManualProgress()
    const map = render(LessonMap, { progress: emptyProgress, manualProgress, manualProgressConfirmed: true })
    const included = lessonRegistry.lessons.filter((lesson) => lesson.availability === 'included')
    const expectedSectionRoutes = new Set(included.flatMap((lesson) => lesson.sections
      .map((section) => lesson.lessonId === 'descriptive-statistics'
        ? `#/course/${lesson.lessonId}/lesson/${section.sectionId}`
        : `#/lesson/${lesson.lessonId}/${section.sectionId}`)))
    const mapSectionRoutes = new Set([...map.matchAll(/href="(#\/(?:course|lesson)\/[^"]+)"/gu)]
      .map((match) => match[1])
      .filter((href) => href.startsWith('#/course/') || href.split('/').length === 4))

    for (const lesson of included) {
      if (lessonRegistry.exerciseCatalog.categories.some((category) => category.lessonId === lesson.lessonId)) {
        expectedSectionRoutes.add(`#/course/${lesson.lessonId}/practice`)
      }
    }
    assert.deepEqual([...mapSectionRoutes].sort(), [...expectedSectionRoutes].sort())
    assert.match(map, /収録済みの単元/u)
    assert.match(map, /未収録の単元/u)
    assert.match(map, /学習目標/u)
    assert.match(map, /共通必須前提/u)
    assert.match(map, /方法条件付き必須/u)
    assert.match(map, /任意復習/u)
    assert.match(map, /未収録の節ID/u)
    assert.doesNotMatch(map, /href="#\/lesson\/mean-inference/u)
    assert.equal(resolveLessonRef('math-algebra-sigma#sigma').kind, 'lesson-id')
    assert.equal(resolveLessonRef('math-algebra-sigma#missing'), null)
    assert.equal(resolveLessonRef('mean-inference#z'), null)
    assert.equal(resolveLessonRef('future-lesson'), null)
    assert.deepEqual(resolveLessonRef('descriptive-statistics#variance'), {
      kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'variance',
    })
    assert.deepEqual(resolveLessonRef('descriptive-statistics'), {
      kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'mean',
    })
    assert.equal(resolveLessonRef('math-algebra-sigma').sectionId, null)

    const otherLesson = {
      availability: 'included', lessonId: 'math-powers-roots', title: '指数と平方根', domain: 'math-foundations',
      learningObjectives: ['平方根を確認する。'], declaredSectionIds: ['variance'], commonPrerequisites: [],
      conditionalPrerequisites: [], optionalReviews: [], sourceItemIds: [], sourceRefs: [], revision: 1,
      sections: [{ sectionId: 'variance', title: '範囲と分散', blocks: [{ kind: 'paragraph', parts: [{ kind: 'text', text: '平方根' }] }] }],
      figures: [],
    }
    const sourceLesson = {
      availability: 'included', lessonId: 'descriptive-statistics', title: '基本統計量', domain: 'data-description',
      learningObjectives: ['回答の復習先を確認する。'], declaredSectionIds: ['mean'], commonPrerequisites: [],
      conditionalPrerequisites: [], optionalReviews: [], sourceItemIds: [], sourceRefs: [], revision: 1,
      sections: [{ sectionId: 'mean', title: '平均', blocks: [{ kind: 'exerciseSlot', exerciseId: 'mean' }] }],
      figures: [],
    }
    const reviewRegistry = {
      curriculumRevision: 1, officialSourceItemIds: [], sources: [], lessons: [sourceLesson, otherLesson],
      exerciseCatalog: {
        categories: [], generators: [], definitions: [{
          lessonId: sourceLesson.lessonId,
          exerciseId: 'mean',
          revision: 1,
          placement: { kind: 'section', sectionId: 'mean' },
          generation: {
            kind: 'fixed',
            question: {
              display: {
                prompt: 'Σ_{i=1}^{3} x_i^2 の計算に使う 10^{-2} を小数で表してください。',
                calculations: ['10^{-2} = 0.01'],
                response: { type: 'numeric', fields: [{ id: 'answer', label: '10^{-2} の値', unit: '', roundingDigits: 2 }] },
                reviewSectionRefs: ['math-powers-roots#variance'],
              },
              evaluation: { type: 'numeric', answers: [{ fieldId: 'answer', expected: '0.01', roundingDigits: 2 }] },
              solution: { steps: ['Σ_{i=1}^{3} x_i^2 を使います。', '10^{-2} = 0.01 です。'], explanation: '負の指数も上付きで表示します。' },
            },
          },
        }],
      },
    }
    const { generateExerciseInstance } = await server.ssrLoadModule('/src/lesson-contract.mjs')
    const reviewInstance = generateExerciseInstance(reviewRegistry, 'descriptive-statistics', 'mean', undefined)
    const reviewCard = render(ExerciseQuestionCard, { instance: reviewInstance, title: '確認問題', registry: reviewRegistry })
    assert.match(reviewCard, /href="#\/lesson\/math-powers-roots\/variance"/u)
    assert.ok(reviewCard.includes(`>${otherLesson.title}：${otherLesson.sections[0].title}</a>`))
    assert.match(reviewCard, /Σ<sub>i=1<\/sub><sup>3<\/sup> x<sub>i<\/sub><sup>2<\/sup>/u)
    assert.match(reviewCard, /10<sup>-2<\/sup>/u)
    assert.match(reviewCard, /class="ds-practice-calculation"[^>]*><p>10<sup>-2<\/sup> = 0\.01/u)
    assert.doesNotMatch(reviewCard, /3 範囲と分散/u)

    const courseProgress = deriveCourseProgress(null, practiceResults([
      { categoryId: 'mean-deviation', isCorrect: false, attemptedAt: '2026-10-26T00:00:00.000Z' },
    ]), lessonRegistry)
    const descriptive = lessonRegistry.lessons.find((lesson) => lesson.lessonId === 'descriptive-statistics')
    const accuracyFor = (values) => getLessonAccuracyDisplay(descriptive, deriveCourseProgress(null,
      practiceResults(values.map((isCorrect, index) => ({
        categoryId: 'mean-deviation', isCorrect, attemptedAt: `2026-10-27T00:00:${String(index).padStart(2, '0')}.000Z`,
      }))), lessonRegistry))
    assert.deepEqual(getLessonAccuracyDisplay(descriptive, null), { label: '集計未確認', value: null })
    assert.deepEqual(getLessonAccuracyDisplay(descriptive, emptyProgress), { label: '未記録', value: null })
    assert.deepEqual(getLessonAccuracyDisplay(lessonRegistry.lessons.find((lesson) => lesson.lessonId === 'math-arithmetic'), null), {
      label: '演習なし', value: null,
    })
    assert.deepEqual(accuracyFor([false]), { label: '直近正答率（%）', value: 0 })
    assert.deepEqual(accuracyFor([true, true, true, false]), { label: '直近正答率（%）', value: 75 })
    assert.deepEqual(accuracyFor([true]), { label: '直近正答率（%）', value: 100 })
    const progressMap = render(LessonMap, { progress: courseProgress, manualProgress, manualProgressConfirmed: true })
    assert.match(progressMap, /演習成績：演習なし/u)
    assert.match(progressMap, /<p class="lesson-card-rate"><span>直近正答率（%）<\/span><strong aria-label="直近正答率 0 パーセント">0<\/strong><\/p>/u)
    assert.doesNotMatch(progressMap, /回答試行|試行数/u)

    const conditional = render(LessonReference, { targetRef: 'mean-inference#z' })
    assert.match(conditional, /未収録/u)
    assert.doesNotMatch(conditional, /<a\b/u)

    const descriptiveCard = render(LessonDetailCard, {
      lesson: descriptive,
      manualProgress: manualProgress[descriptive.lessonId],
      manualProgressConfirmed: true,
      progress: courseProgress,
      onManualProgressAction: () => {},
      onClose: () => {},
    })
    assert.match(descriptiveCard, /<h2[^>]*>基本統計量<\/h2>/u)
    assert.match(descriptiveCard, /収録済み：4 \/ 4 節/u)
    assert.ok(descriptiveCard.indexOf('演習問題一覧を開く') < descriptiveCard.indexOf('手動進捗'))
    assert.ok(descriptiveCard.indexOf('手動進捗') < descriptiveCard.indexOf('演習成績'))
    assert.ok(descriptiveCard.indexOf('演習成績') < descriptiveCard.indexOf('学習目標'))
    assert.match(descriptiveCard, /学習目標/u)
    assert.match(descriptiveCard, /手動進捗：未完了/u)
    assert.match(descriptiveCard, /手動完了はこのブラウザーに保存され、演習記録とは別に集計されます。バックアップに含まれます。/u)
    assert.equal((descriptiveCard.match(/type="checkbox"/gu) ?? []).length, 0)
    assert.doesNotMatch(descriptiveCard, />Start<\/button>/u)
    assert.match(descriptiveCard, />完了にする<\/button>/u)
    assert.match(descriptiveCard, />0<\/strong>/u)
    assert.doesNotMatch(descriptiveCard, /回答試行|試行数/u)
    assert.match(descriptiveCard, /href="#\/course\/descriptive-statistics\/lesson\/mean" data-nav-intent="normal">解説を読む/u)
    assert.match(descriptiveCard, /href="#\/course\/descriptive-statistics\/practice" data-nav-intent="normal">演習問題一覧を開く/u)
    assert.match(descriptiveCard, /href="#\/progress" data-nav-intent="normal">進捗を見る/u)
    assert.match(descriptiveCard, /共通必須前提/u)
    assert.match(descriptiveCard, /任意復習/u)
    assert.doesNotMatch(descriptiveCard, /方法条件付き必須/u)

    const planned = lessonRegistry.lessons.find((lesson) => lesson.lessonId === 'mean-inference')
    const plannedCard = render(LessonDetailCard, {
      lesson: planned,
      manualProgress: manualProgress[planned.lessonId],
      manualProgressConfirmed: true,
      progress: emptyProgress,
      onManualProgressAction: () => {},
      onClose: () => {},
    })
    assert.match(plannedCard, /母平均の区間推定・検定/u)
    assert.match(plannedCard, /未収録/u)
    assert.match(plannedCard, /<h3[^>]*>演習成績<\/h3><p>未収録<\/p>/u)
    assert.match(plannedCard, /方法条件付き必須/u)
    assert.match(plannedCard, /適用条件/u)
    assert.doesNotMatch(plannedCard, />完了にする<|>未完了に戻す</u)
    assert.doesNotMatch(plannedCard, /href="#\/lesson\/mean-inference/u)
    assert.doesNotMatch(plannedCard, /href="#\/practice"/u)

    const mapPrerequisiteControl = render(LessonReference, {
      targetRef: 'sampling-distributions#common', onClick: () => {},
    })
    assert.match(mapPrerequisiteControl, /^<button type="button" class="lesson-reference-button">/u)
    assert.doesNotMatch(mapPrerequisiteControl, /href=/u)
    assert.match(render(LessonReference, { targetRef: 'descriptive-statistics' }),
      /^<a href="#\/course\/descriptive-statistics\/lesson\/mean"/u)

    const arithmetic = lessonRegistry.lessons.find((lesson) => lesson.lessonId === 'math-arithmetic')
    const arithmeticCard = render(LessonDetailCard, {
      lesson: arithmetic,
      manualProgress: manualProgress[arithmetic.lessonId],
      manualProgressConfirmed: true,
      progress: emptyProgress,
      onManualProgressAction: () => {},
      onClose: () => {},
    })
    assert.doesNotMatch(arithmeticCard, /演習問題一覧を開く/u)

    const { DescriptiveStatisticsCourse } = await server.ssrLoadModule('/src/descriptive-statistics-course.tsx')
    const variance = render(DescriptiveStatisticsCourse, {
      lesson: descriptive,
      activeSectionId: 'variance',
      sectionHeadingRef: { current: null },
    })
    assert.match(variance, /id="course-section-variance"/u)
    assert.equal((variance.match(/class="course-section"/gu) ?? []).length, 4)
    assert.equal((variance.match(/class="interactive-variance-comparison/g) ?? []).length, 4)
    assert.equal((variance.match(/class="ds-practice-question course-inline-exercise"/gu) ?? []).length, 4)
    assert.match(variance, /href="#\/lesson\/math-algebra-sigma\/sigma" data-nav-intent="review"/u)
    assert.match(variance, /n − 1/u)
    assert.match(variance, /class="course-references"/u)
    const referencesStart = variance.indexOf('class="course-references"')
    const referencesEnd = variance.indexOf('</details>', referencesStart)
    const creditPosition = variance.indexOf('class="lesson-credit"')
    assert.ok(referencesEnd >= referencesStart && creditPosition > referencesEnd,
      'the credit stays visible after the collapsible reference details')
    assert.match(variance, /href="#\/course\/descriptive-statistics\/practice"/u)

    const mathBridge = lessonRegistry.lessons.find((lesson) => lesson.lessonId === 'math-powers-roots')
    assert.ok(mathBridge)
    const mathBridgeRoute = render(LessonRouteContent, {
      lesson: mathBridge,
      sectionId: mathBridge.sections[0].sectionId,
      sectionHeadingRef: { current: null },
    })
    assert.match(mathBridgeRoute, /この単元の独立演習は準備中です。/u)
    assert.match(mathBridgeRoute, /course-section-square-roots/u)
    assert.match(mathBridgeRoute, /course-section-sign-parens/u)
    assert.match(mathBridgeRoute, /course-section-units/u)
    assert.match(mathBridgeRoute, /power-roots-number-line/u)
    assert.match(mathBridgeRoute, /power-roots-square-area/u)
    assert.doesNotMatch(mathBridgeRoute, /href="#\/practice"/u)

    const formulaLesson = {
      availability: 'included',
      lessonId: 'formula-rendering-fixture',
      title: '式の表示',
      domain: 'math-foundations',
      learningObjectives: ['数式を表示する。'],
      declaredSectionIds: ['variance'],
      commonPrerequisites: [],
      conditionalPrerequisites: [],
      optionalReviews: [],
      sourceItemIds: [],
      sourceRefs: [],
      revision: 1,
      overview: [],
      sections: [{
        sectionId: 'variance',
        title: '式の表示',
        blocks: [
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'x_i + x_{mean} + y^2' }] },
          { kind: 'paragraph', parts: [{ kind: 'text', text: 'x_{unfinished' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'Σ_{i=1}^{n} x_i + x^2 + 10^{-2}' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'x_{i=1' }] },
          { kind: 'formula', parts: [{ kind: 'mathText', text: 'x_{a_{i}}' }] },
        ],
      }],
      figures: [],
      references: [],
    }
    const formulas = render(LessonRouteContent, {
      lesson: formulaLesson,
      sectionId: 'variance',
      sectionHeadingRef: { current: null },
    })
    assert.match(formulas, /class="lesson-paragraph"><span>x<sub>i<\/sub> \+ x<sub>mean<\/sub> \+ y<sup>2<\/sup><\/span><\/p>/u)
    assert.match(formulas, /class="lesson-paragraph"><span>x_\{unfinished<\/span><\/p>/u)
    assert.match(formulas, /Σ<sub>i=1<\/sub><sup>n<\/sup> x<sub>i<\/sub> \+ x<sup>2<\/sup> \+ 10<sup>-2<\/sup>/u)
    assert.match(formulas, /class="lesson-formula">x_\{i=1<\/p>/u)
    assert.match(formulas, /class="lesson-formula">x_\{a_\{i\}\}<\/p>/u)
    assert.doesNotMatch(formulas, /共通必須前提|方法条件付き必須|任意復習/u)

    globalThis.window = {
      location: { hash: '#/map', pathname: '/SfQC/', search: '' },
      history: { state: null },
      localStorage: { getItem: () => null },
    }
    const { default: App } = await server.ssrLoadModule('/src/App.tsx')
    const appMap = render(App)
    assert.doesNotMatch(appMap, /href="#\/lesson"/u)
    assert.doesNotMatch(appMap, /aria-label="この画面から移動"/u)

    globalThis.window.location.hash = '#/progress'
    const progressScreen = render(App)
    assert.match(progressScreen, /進捗の見方/u)
    assert.doesNotMatch(progressScreen, /学習状況や復習対象の表示は/u)
    globalThis.window.localStorage.getItem = () => '{broken'
    const invalidProgressScreen = render(App)
    assert.match(invalidProgressScreen, /進捗を集計できません/u)
    assert.doesNotMatch(invalidProgressScreen, /演習記録なし/u)
    globalThis.window.localStorage.getItem = () => null

    globalThis.window.location.hash = '#/lesson'
    const legacyLessonRoute = render(App)
    assert.match(legacyLessonRoute, /単元を選んでください/u)
    assert.doesNotMatch(legacyLessonRoute, /variance-figure/u)

    globalThis.window.location.hash = '#/course/descriptive-statistics/lesson/variance'
    const actualVarianceRoute = render(App)
    assert.match(actualVarianceRoute, /<h1[^>]*>範囲と分散<\/h1>/u)
    assert.match(actualVarianceRoute, /class="course-sections"/u)
    assert.match(actualVarianceRoute, /class="ds-practice-question course-inline-exercise"/u)
    assert.doesNotMatch(actualVarianceRoute, /<h1[^>]*>範囲と分散 \| 基本統計量/u)

    for (const hash of [
      '#/lesson/math-powers-roots',
      '#/lesson/math-powers-roots/powers-roots',
      '#/course/math-powers-roots/lesson/powers-roots',
    ]) {
      globalThis.window.location.hash = hash
      const powersRootsRoute = render(App)
      assert.match(powersRootsRoute, /この単元の独立演習は準備中です。/u, hash)
      assert.match(powersRootsRoute, /href="#\/lesson\/math-arithmetic"/u, hash)
      assert.match(powersRootsRoute, /power-roots-number-line/u, hash)
    }

    globalThis.window.location.hash = '#/practice'
    const retiredPracticeRoute = render(App)
    assert.match(retiredPracticeRoute, /画面が見つかりません/u)
    assert.doesNotMatch(retiredPracticeRoute, /基本統計量の演習/u)
    globalThis.window.location.hash = '#/course/descriptive-statistics/practice'
    const coursePractice = render(App)
    assert.match(coursePractice, /基本統計量の演習/u)
    assert.match(coursePractice, /問1：平均と偏差/u)
    for (const hash of [
      '#/practice/missing-instance', '#/feedback', '#/feedback/missing-attempt',
      '#/lesson/descriptive-statistics', '#/lesson/descriptive-statistics/variance',
    ]) {
      globalThis.window.location.hash = hash
      assert.match(render(App), /画面が見つかりません/u, hash)
    }
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    await server.close()
  }
})

test('all common prerequisite edges are listed in the target lesson detail card', async () => {
  const server = await createServer({
    configFile: 'vite.config.ts',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  try {
    const { LessonDetailCard } = await server.ssrLoadModule('/src/lesson-view.tsx')
    const manualProgress = createManualProgress()
    const emptyProgress = deriveCourseProgress(null, practiceResults(), lessonRegistry)
    const { commonPrerequisiteEdges } = deriveLessonGraph(lessonRegistry)
    assert.equal(commonPrerequisiteEdges.length, 64)

    for (const target of lessonRegistry.lessons) {
      const edges = commonPrerequisiteEdges.filter((edge) => edge.target === target.lessonId)
      if (!edges.length) continue
      const card = renderToStaticMarkup(createElement(LessonDetailCard, {
        lesson: target,
        manualProgress: manualProgress[target.lessonId],
        manualProgressConfirmed: true,
        progress: emptyProgress,
        onManualProgressAction: () => {},
        onClose: () => {},
      }))
      const commonGroup = card.match(/<section class="reference-group"><h3>共通必須前提<\/h3>[\s\S]*?<\/section>/u)?.[0]
      assert.ok(commonGroup, `${target.lessonId} has prerequisite edges but no common-prerequisite card group`)
      for (const edge of edges) {
        const source = lessonRegistry.lessons.find((lesson) => lesson.lessonId === edge.source)
        assert.ok(source && commonGroup.includes(source.title), `${edge.source} is missing from ${edge.target}'s common-prerequisite card`)
      }
    }
  } finally {
    await server.close()
  }
})

test('lesson exercise slots advance past a failed input and reset after regeneration succeeds', async () => {
  const server = await createServer({
    configFile: 'vite.config.ts',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'https://sfqc.test/SfQC/#/lesson/descriptive-statistics/variance',
    pretendToBeVisual: true,
  })
  const globalKeys = [
    'window', 'document', 'navigator', 'Element', 'HTMLElement', 'Node', 'Event', 'MouseEvent',
    'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'IS_REACT_ACT_ENVIRONMENT',
  ]
  const previousGlobals = new Map(globalKeys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    Element: dom.window.Element,
    HTMLElement: dom.window.HTMLElement,
    Node: dom.window.Node,
    Event: dom.window.Event,
    MouseEvent: dom.window.MouseEvent,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
  }

  let root
  try {
    const { LessonRouteContent } = await server.ssrLoadModule('/src/lesson-view.tsx')
    const { createRoot } = await import('react-dom/client')
    const lesson = {
      availability: 'included',
      lessonId: 'fixture-generating-lesson',
      title: '生成失敗を確認する教材',
      domain: 'math-foundations',
      learningObjectives: ['生成と再試行を確認する。'],
      declaredSectionIds: ['fixture-section'],
      commonPrerequisites: [],
      conditionalPrerequisites: [],
      optionalReviews: [],
      sourceItemIds: [],
      sourceRefs: [],
      revision: 1,
      sections: [{ sectionId: 'fixture-section', title: '生成確認', blocks: [
        { kind: 'paragraph', parts: [{ kind: 'text', text: 'ここでは問題生成の再試行を確認します。' }] },
        { kind: 'exerciseSlot', exerciseId: 'fixture-exercise' },
      ] }],
      figures: [],
    }
    const section = lesson.sections[0]
    const registry = {
      curriculumRevision: 1,
      officialSourceItemIds: ['SRC-0001'],
      sources: [],
      lessons: [lesson],
      exerciseCatalog: {
        categories: [],
        generators: [{
          generatorId: 'fixture-generator',
          types: [{ typeId: 'fixture-type', mode: 'index', minimum: 0, maximum: 2 }],
        }],
        definitions: [{
          lessonId: lesson.lessonId,
          exerciseId: 'fixture-exercise',
          revision: 1,
          placement: { kind: 'section', sectionId: 'fixture-section' },
          generation: {
            kind: 'index',
            generatorId: 'fixture-generator',
            typeId: 'fixture-type',
            minimum: 0,
            maximum: 2,
          },
        }],
      },
    }
    const attemptedInputs = []
    const exerciseGenerators = {
      'fixture-generator': (_exerciseDefinition, input) => {
        attemptedInputs.push(input)
        if (input === 1) throw new Error('permanent generation failure at 1')
        return {
          display: {
            prompt: `入力 ${input} の問題`,
            response: { type: 'numeric', fields: [{ id: 'answer', label: '答え', unit: '', roundingDigits: 2 }] },
            reviewSectionRefs: ['fixture-generating-lesson#fixture-section'],
          },
          evaluation: { type: 'numeric', answers: [{ fieldId: 'answer', expected: String(input), roundingDigits: 2 }] },
          solution: { explanation: `入力 ${input} の解説`, numericErrorHint: '確認する範囲を見直しましょう。' },
        }
      },
    }
    assert.equal(validateLessonRegistry(registry), true, JSON.stringify(getExerciseCatalogErrors(registry.exerciseCatalog, registry.lessons)))
    generateExerciseInstance(registry, lesson.lessonId, 'fixture-exercise', 0, exerciseGenerators)
    attemptedInputs.length = 0
    const host = dom.window.document.getElementById('root')
    root = createRoot(host)
    await act(async () => root.render(createElement(LessonRouteContent, {
      lesson,
      sectionId: section.sectionId,
      sectionHeadingRef: { current: null },
      registry,
      exerciseGenerators,
    })))

    const card = host.querySelector('[data-exercise-id="fixture-exercise"]')
    const regenerate = [...card.querySelectorAll('button')].find((button) => button.textContent.includes('別の問題'))
    const fillAnswer = async (value) => act(async () => {
      const input = card.querySelector('input[type="text"]')
      Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(input, value)
      input.dispatchEvent(new dom.window.InputEvent('input', { bubbles: true, inputType: 'insertText', data: value }))
      input.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
    })
    const submitAnswer = async () => act(async () => {
      card.querySelector('form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
    })
    assert.ok(card.querySelector('.ds-practice-prompt'), card.querySelector('.ds-exercise-error')?.textContent)
    assert.match(card.querySelector('.ds-practice-prompt').textContent, /入力 0/u)
    await fillAnswer('0')
    await submitAnswer()
    assert.match(card.querySelector('.ds-exercise-feedback').textContent, /正解/u)
    assert.equal(card.querySelector('details').open, true)

    await fillAnswer('1')
    await submitAnswer()
    assert.match(card.querySelector('.ds-exercise-feedback').textContent, /違います/u)
    assert.match(card.querySelector('.ds-exercise-misconception').textContent, /確認する範囲/u)
    assert.equal(card.querySelector('details').open, false, 'a later wrong answer closes a solution that grading opened automatically')

    await fillAnswer('not a number')
    await submitAnswer()
    assert.equal(card.querySelector('.ds-exercise-misconception'), null, 'invalid resubmission hides the hint')
    assert.match(card.querySelector('.ds-exercise-latest-grade').textContent, /不正解/u)
    await fillAnswer('0')
    await submitAnswer()
    assert.equal(card.querySelector('.ds-exercise-misconception'), null)
    assert.equal(card.querySelector('details').open, true)
    await fillAnswer('not a number')
    await submitAnswer()
    assert.equal(card.querySelector('.ds-exercise-feedback').textContent,
      '入力形式を確認し、未回答の欄を埋めてください。')
    assert.equal(card.querySelector('.ds-exercise-misconception'), null)
    assert.doesNotMatch(card.querySelector('.ds-exercise-feedback').textContent, /例：|0\.5|−2/u)
    assert.match(card.querySelector('.ds-exercise-latest-grade').textContent, /正解/u)
    assert.equal(card.querySelector('details').open, false, 'a format error closes a solution that grading opened automatically')

    await fillAnswer('0')
    await submitAnswer()
    const summary = card.querySelector('details summary')
    await act(async () => summary.click())
    await act(async () => summary.click())
    await fillAnswer('not a number')
    await submitAnswer()
    assert.equal(card.querySelector('details').open, true, 'a manually opened solution remains open after a format error')
    await fillAnswer('0')
    await submitAnswer()

    regenerate.focus()
    await act(async () => regenerate.click())
    assert.deepEqual(attemptedInputs, [0, 1])
    assert.equal([...card.querySelectorAll('button')].find((button) => button.textContent.includes('別の問題')), regenerate)
    assert.equal(dom.window.document.activeElement, regenerate)
    assert.match(card.querySelector('.ds-practice-prompt').textContent, /入力 0/u)
    assert.equal(card.querySelector('input[type="text"]').value, '0')
    assert.match(card.querySelector('.ds-exercise-feedback').textContent, /正解/u)
    assert.equal(card.querySelector('details').open, true)
    assert.match(card.querySelector('.ds-exercise-error').textContent, /表示できませんでした/u)

    await act(async () => regenerate.click())
    assert.deepEqual(attemptedInputs, [0, 1, 2])
    assert.equal([...card.querySelectorAll('button')].find((button) => button.textContent.includes('別の問題')), regenerate)
    assert.equal(dom.window.document.activeElement, regenerate)
    assert.match(card.querySelector('.ds-practice-prompt').textContent, /入力 2/u)
    assert.equal(card.querySelector('input[type="text"]').value, '')
    assert.equal(card.querySelector('.ds-exercise-feedback').textContent, '')
    assert.equal(card.querySelector('details').open, false)
    assert.equal(card.querySelector('.ds-exercise-error'), null)

    await act(async () => regenerate.click())
    assert.deepEqual(attemptedInputs, [0, 1, 2, 0])
    assert.match(card.querySelector('.ds-practice-prompt').textContent, /入力 0/u)
    assert.equal(card.querySelector('input[type="text"]').value, '')
    assert.equal(card.querySelector('details').open, false)
    assert.equal(dom.window.document.activeElement, regenerate)
  } finally {
    if (root) await act(async () => root.unmount())
    await server.close()
    dom.window.close()
    for (const key of globalKeys) {
      const descriptor = previousGlobals.get(key)
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  }
})

test('sigma diagram renderers calculate every reference state and reset their interactive state', async () => {
  const server = await createServer({
    configFile: 'vite.config.ts',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { pretendToBeVisual: true })
  const globalKeys = [
    'window', 'document', 'navigator', 'Element', 'HTMLElement', 'Node', 'Event', 'MouseEvent',
    'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'IS_REACT_ACT_ENVIRONMENT',
  ]
  const previousGlobals = new Map(globalKeys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    Element: dom.window.Element,
    HTMLElement: dom.window.HTMLElement,
    Node: dom.window.Node,
    Event: dom.window.Event,
    MouseEvent: dom.window.MouseEvent,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
  }

  let root
  try {
    const { SigmaExpansionStepper, SigmaSquareOrder } = await server.ssrLoadModule('/src/figures/math-algebra-sigma.tsx')
    const { createRoot } = await import('react-dom/client')
    const host = dom.window.document.getElementById('root')
    root = createRoot(host)
    await act(async () => root.render(createElement(SigmaSquareOrder, { description: '基準値の比較' })))

    const referenceButtons = [...host.querySelectorAll('.sigma-figure-controls button')]
    const results = () => [...host.querySelectorAll('.sigma-square-result')].map((item) => item.textContent)
    const expected = [[14, 36], [5, 9], [2, 0], [5, 9], [14, 36]]
    for (const [reference, [sumOfSquares, squaredSum]] of expected.entries()) {
      await act(async () => referenceButtons[reference].click())
      assert.equal(referenceButtons[reference].getAttribute('aria-pressed'), 'true')
      assert.match(results()[0], new RegExp(`= ${sumOfSquares} mm²$`, 'u'))
      assert.match(results()[1], new RegExp(`= ${squaredSum} mm²$`, 'u'))
    }
    await act(async () => referenceButtons[2].click())
    assert.equal(referenceButtons[2].getAttribute('aria-pressed'), 'true')
    assert.match(results()[0], /= 2 mm²$/u)
    assert.match(results()[1], /= 0 mm²$/u)

    await act(async () => root.render(createElement(SigmaExpansionStepper, { description: '和の展開' })))
    const stepper = host.querySelector('.sigma-figure')
    const stepButtons = [...stepper.querySelectorAll('button')]
    const result = () => stepper.querySelector('.sigma-step-result').textContent
    assert.match(result(), /まだ項を加えていません（0項）/u)
    await act(async () => stepButtons[1].click())
    assert.match(result(), /x₁ = 1 = 1 mm/u)
    await act(async () => stepButtons[1].click())
    assert.match(result(), /x₁ \+ x₂ = 1 \+ 2 = 3 mm/u)
    await act(async () => stepButtons[0].click())
    assert.match(result(), /x₁ = 1 = 1 mm/u)
    await act(async () => stepButtons[1].click())
    await act(async () => stepButtons[1].click())
    assert.match(result(), /x₁ \+ x₂ \+ x₃ = 1 \+ 2 \+ 3 = 6 mm/u)
    assert.equal(stepButtons[1].disabled, true)
    await act(async () => stepButtons[2].click())
    assert.match(result(), /まだ項を加えていません（0項）/u)
    assert.equal(stepButtons[0].disabled, true)
  } finally {
    if (root) await act(async () => root.unmount())
    await server.close()
    dom.window.close()
    for (const key of globalKeys) {
      const descriptor = previousGlobals.get(key)
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  }
})
