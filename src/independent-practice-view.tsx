import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { ExerciseQuestionCard, type ExerciseAttemptSnapshot } from './lesson-view'
import {
  getExerciseQuestionDisplay,
  type ExerciseCategoryDefinition,
  type ExerciseDefinition,
  type ExerciseGenerator,
  type ExerciseInstance,
  type LessonRegistry,
} from './lesson-contract.mjs'
import { lessonRegistry } from './lesson-registry.mjs'
import { generateLessonExercise, lessonExerciseGenerators } from './lesson-exercise-adapters.mjs'

type ExplorationState = {
  nextInputs: Record<string, number>
  triedInputs: Record<string, number[]>
  exhaustedExerciseIds: string[]
}

type FirstJudgement = { firstGrade: boolean | null; judgementId: string | null }

type PracticeQuestionSnapshot = {
  exerciseId: string
  input: number | null
  instance: ExerciseInstance | null
  error: string | null
  attempt: ExerciseAttemptSnapshot | null
  presentation: FirstJudgement
  exploration: ExplorationState
}

export type PracticeScreenSnapshot = { questions: PracticeQuestionSnapshot[] }

type Random = () => number

function randomInteger(minimum: number, maximum: number, random: Random) {
  return minimum + Math.floor(random() * (maximum - minimum + 1))
}

function definitionFor(registry: LessonRegistry, lessonId: string, exerciseId: string) {
  return registry.exerciseCatalog?.definitions.find((definition) =>
    definition.lessonId === lessonId && definition.exerciseId === exerciseId)
}

function nextInputFor(definition: ExerciseDefinition, input: number | null, random: Random) {
  if (definition.generation.kind === 'fixed') return null
  if (input === null) return randomInteger(definition.generation.minimum, definition.generation.maximum, random)
  return input >= definition.generation.maximum ? definition.generation.minimum : input + 1
}

function initialExploration(category: ExerciseCategoryDefinition, registry: LessonRegistry, currentExerciseId: string,
  currentInput: number | null, random: Random): ExplorationState {
  const nextInputs: Record<string, number> = {}
  for (const exerciseId of category.exerciseIds) {
    const definition = definitionFor(registry, category.lessonId, exerciseId)
    if (!definition || definition.generation.kind === 'fixed') continue
    const nextInput = exerciseId === currentExerciseId
      ? nextInputFor(definition, currentInput, random)
      : randomInteger(definition.generation.minimum, definition.generation.maximum, random)
    if (nextInput !== null) nextInputs[exerciseId] = nextInput
  }
  return {
    nextInputs,
    triedInputs: currentInput === null ? {} : { [currentExerciseId]: [currentInput] },
    exhaustedExerciseIds: [],
  }
}

function createPracticeQuestion(category: ExerciseCategoryDefinition, registry: LessonRegistry,
  exerciseGenerators: Readonly<Record<string, ExerciseGenerator>>, random: Random): PracticeQuestionSnapshot {
  const index = randomInteger(0, category.exerciseIds.length - 1, random)
  const exerciseId = category.exerciseIds[index]
  const definition = definitionFor(registry, category.lessonId, exerciseId)
  const input = definition?.generation.kind === 'fixed' ? null
    : definition ? randomInteger(definition.generation.minimum, definition.generation.maximum, random) : null
  const exploration = initialExploration(category, registry, exerciseId, input, random)
  const question: PracticeQuestionSnapshot = {
    exerciseId,
    input,
    instance: null,
    error: null,
    attempt: null,
    presentation: { firstGrade: null, judgementId: null },
    exploration,
  }
  try {
    question.instance = generateLessonExercise(category.lessonId, exerciseId, input ?? undefined, registry, exerciseGenerators)
  } catch {
    question.error = 'この問題を表示できません。'
  }
  return question
}

function questionSignature(instance: ExerciseInstance | null) {
  if (!instance) return null
  try { return JSON.stringify(getExerciseQuestionDisplay(instance)) } catch { return null }
}

function restartQuestionExploration(category: ExerciseCategoryDefinition, registry: LessonRegistry,
  question: PracticeQuestionSnapshot, random: Random): ExplorationState {
  const nextInputs: Record<string, number> = {}
  for (const exerciseId of category.exerciseIds) {
    const definition = definitionFor(registry, category.lessonId, exerciseId)
    if (!definition || definition.generation.kind === 'fixed') continue
    nextInputs[exerciseId] = question.exploration.nextInputs[exerciseId]
      ?? randomInteger(definition.generation.minimum, definition.generation.maximum, random)
  }
  const currentDefinition = definitionFor(registry, category.lessonId, question.exerciseId)
  return {
    nextInputs,
    triedInputs: currentDefinition?.generation.kind === 'fixed'
      ? { [question.exerciseId]: [-1] }
      : question.input === null ? {} : { [question.exerciseId]: [question.input] },
    exhaustedExerciseIds: [],
  }
}

function nextQuestion(category: ExerciseCategoryDefinition, current: PracticeQuestionSnapshot,
  registry: LessonRegistry, exerciseGenerators: Readonly<Record<string, ExerciseGenerator>>, random: Random) {
  const typeCount = category.exerciseIds.length
  const currentIndex = category.exerciseIds.indexOf(current.exerciseId)
  const nextInputs = { ...current.exploration.nextInputs }
  const triedInputs = Object.fromEntries(Object.entries(current.exploration.triedInputs)
    .map(([exerciseId, inputs]) => [exerciseId, [...inputs]]))
  const exhausted = new Set(current.exploration.exhaustedExerciseIds)
  const currentSignature = questionSignature(current.instance)
  let searchLimitReached = false

  for (let offset = 1; offset <= typeCount; offset += 1) {
    const exerciseId = category.exerciseIds[(currentIndex + offset) % typeCount]
    if (exhausted.has(exerciseId)) continue
    const definition = definitionFor(registry, category.lessonId, exerciseId)
    if (!definition) return { question: { ...current, error: 'この問題を表示できません。' }, regenerated: false }
    const tried = triedInputs[exerciseId] ?? []
    triedInputs[exerciseId] = tried

    if (definition.generation.kind === 'fixed') {
      if (tried.length > 0) {
        exhausted.add(exerciseId)
        continue
      }
      try {
        const instance = generateLessonExercise(category.lessonId, exerciseId, undefined, registry, exerciseGenerators)
        tried.push(-1)
        if (currentSignature === null || questionSignature(instance) !== currentSignature) {
          return {
            question: {
              exerciseId, input: null, instance, error: null, attempt: null,
              presentation: { firstGrade: null, judgementId: null },
              exploration: restartQuestionExploration(category, registry, { ...current, exerciseId, input: null, exploration: {
                nextInputs, triedInputs: { ...triedInputs, [exerciseId]: [-1] }, exhaustedExerciseIds: [],
              } }, random),
            },
            regenerated: true,
          }
        }
        exhausted.add(exerciseId)
      } catch {
        return { question: { ...current, error: '別の問題を表示できませんでした。表示中の問題を保っています。' }, regenerated: false }
      }
      continue
    }

    const minimum = definition.generation.minimum
    const maximum = definition.generation.maximum
    const inputCount = maximum - minimum + 1
    let input = nextInputs[exerciseId] ?? randomInteger(minimum, maximum, random)
    let generatedCount = 0
    let examinedCount = 0
    try {
      while (generatedCount < 8 && examinedCount < inputCount) {
        if (!tried.includes(input)) {
          tried.push(input)
          generatedCount += 1
          nextInputs[exerciseId] = input >= maximum ? minimum : input + 1
          const instance = generateLessonExercise(category.lessonId, exerciseId, input, registry, exerciseGenerators)
          if (currentSignature === null || questionSignature(instance) !== currentSignature) {
            const exploration = restartQuestionExploration(category, registry, {
              ...current,
              exerciseId,
              input,
              exploration: { nextInputs, triedInputs, exhaustedExerciseIds: [] },
            }, random)
            return {
              question: {
                exerciseId, input, instance, error: null, attempt: null,
                presentation: { firstGrade: null, judgementId: null }, exploration,
              },
              regenerated: true,
            }
          }
        }
        input = input >= maximum ? minimum : input + 1
        examinedCount += 1
      }
    } catch {
      return { question: { ...current, error: '別の問題を表示できませんでした。表示中の問題を保っています。' }, regenerated: false }
    }
    if (tried.length >= inputCount) exhausted.add(exerciseId)
    else searchLimitReached = true
  }

  const message = exhausted.size === typeCount
    ? 'このカテゴリで別の問題を作れません。表示中の問題を保っています。'
    : searchLimitReached
      ? '別の問題を探しています。次の操作で探索を続けます。'
      : '別の問題を表示できませんでした。表示中の問題を保っています。'
  return {
    question: {
      ...current,
      error: message,
      exploration: { nextInputs, triedInputs, exhaustedExerciseIds: [...exhausted] },
    },
    regenerated: false,
  }
}

function createJudgementId() {
  if (typeof globalThis.crypto?.randomUUID !== 'function') throw new Error('UUID generation is unavailable')
  return globalThis.crypto.randomUUID()
}

export function IndependentPracticeView({ lessonId, currentLessonHref, onFirstGrade, initialSnapshot, snapshotRef,
  registry = lessonRegistry, exerciseGenerators = lessonExerciseGenerators, random = Math.random }: {
  lessonId: string
  currentLessonHref: string
  onFirstGrade?: (lessonId: string, categoryId: string, isCorrect: boolean, judgementId: string) => void
  initialSnapshot?: PracticeScreenSnapshot
  snapshotRef?: Ref<() => PracticeScreenSnapshot>
  registry?: LessonRegistry
  exerciseGenerators?: Readonly<Record<string, ExerciseGenerator>>
  random?: Random
}) {
  const lesson = registry.lessons.find((item) => item.lessonId === lessonId)
  const categories = registry.exerciseCatalog?.categories.filter((category) => category.lessonId === lessonId) ?? []
  const [questions, setQuestions] = useState(() => initialSnapshot?.questions
    ?? categories.map((category) => createPracticeQuestion(category, registry, exerciseGenerators, random)))
  const [grades, setGrades] = useState(() => questions.map((question) => question.presentation.firstGrade))
  const questionListRef = useRef<HTMLDivElement>(null)
  const attemptRefs = useRef<((() => ExerciseAttemptSnapshot) | null)[]>([])

  useImperativeHandle(snapshotRef, () => () => ({
    questions: questions.map((question, index) => ({
      ...question, attempt: attemptRefs.current[index]?.() ?? null,
    })),
  }), [questions])

  const regenerateOne = (categoryIndex: number) => {
    const result = nextQuestion(categories[categoryIndex], questions[categoryIndex], registry, exerciseGenerators, random)
    setQuestions((current) => current.map((question, index) => index === categoryIndex ? result.question : question))
    if (result.regenerated) setGrades((current) => current.map((grade, index) => index === categoryIndex ? null : grade))
  }

  const regenerateAll = () => {
    const results = questions.map((question, index) => nextQuestion(categories[index], question, registry, exerciseGenerators, random))
    setQuestions(results.map((result) => result.question))
    setGrades((current) => current.map((grade, index) => results[index].regenerated ? null : grade))
    questionListRef.current?.scrollIntoView?.({ block: 'start' })
  }
  const answered = grades.filter((grade) => grade !== null).length
  const correct = grades.filter(Boolean).length

  if (!lesson || categories.length === 0) return <section className="lesson-panel course-practice">
    <h2>独立演習はありません</h2>
    <p>この単元には、現在、独立演習が登録されていません。</p>
    <p><a href={currentLessonHref} data-nav-intent="normal">{lesson?.title ?? '単元'}に戻る</a></p>
  </section>

  return <section className="lesson-panel course-practice" aria-label={`${lesson.title}の独立演習`}>
    <div className="course-practice-content">
      <header className="ds-practice-header">
        <p>単元全体の理解を確かめる演習です。各カテゴリから1問ずつ出題します。</p>
        <div className="ds-practice-toolbar">
          <button className="ds-button ds-button-primary" type="button" onClick={regenerateAll}>別の問題にする（すべて）</button>
          <p role="status" aria-live="polite">{answered === 0 ? '' : `正解 ${correct} / ${questions.length} 問（答え合わせ済み ${answered} 問）${correct === questions.length ? '　全問正解です。' : ''}`}</p>
        </div>
      </header>
      <div className="ds-practice-list" ref={questionListRef}>
        {questions.map((question, categoryIndex) => {
          const category = categories[categoryIndex]
          const presentation = question.presentation
          return <ExerciseQuestionCard
            key={category.categoryId}
            instance={question.instance}
            exerciseId={question.exerciseId}
            title={`問${categoryIndex + 1}：${category.title}`}
            headingLevel={2}
            error={question.error}
            onFirstGrade={(isCorrect) => {
              if (presentation.firstGrade !== null) return
              let judgementId = presentation.judgementId
              try { judgementId ??= createJudgementId() } catch {
                return
              }
              presentation.judgementId = judgementId
              presentation.firstGrade = isCorrect
              setGrades((current) => current.map((grade, index) => index === categoryIndex ? isCorrect : grade))
              onFirstGrade?.(lessonId, category.categoryId, isCorrect, judgementId)
            }}
            onRegenerate={() => regenerateOne(categoryIndex)}
            initialAttempt={question.attempt}
            attemptRef={(getAttempt) => { attemptRefs.current[categoryIndex] = getAttempt }}
            dataPracticeCategory={categoryIndex}
            dataPracticeCategoryId={category.categoryId}
            dataPracticeType={category.exerciseIds.indexOf(question.exerciseId)}
            dataPracticeSeed={question.instance?.mode === 'seed' ? question.input ?? undefined : undefined}
          />
        })}
      </div>
      <div className="ds-practice-footer">
        <button className="ds-button ds-button-primary" type="button" onClick={regenerateAll}>別の問題にする（すべて）</button>
        <p><a href={currentLessonHref} data-nav-intent="normal">{lesson.title}の解説に戻る</a></p>
      </div>
    </div>
  </section>
}
