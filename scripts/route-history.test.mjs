import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ROUTE_HISTORY_VERSION, createRouteHistoryState, navigateRouteHistory, updateRouteHistoryState, validateRouteHistoryState,
} from '../src/route-history.mjs'
import { routeToHash } from '../src/resolve-screen.mjs'

test('review navigation preserves a return path and its scroll position across lesson sections', () => {
  const practice = { kind: 'course-practice', courseId: 'descriptive-statistics' }
  const mean = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'mean' }
  const variance = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'variance' }
  const state = createRouteHistoryState(practice, routeToHash(practice), { entryId: 'practice-entry', scrollY: 240 })
  const focusTarget = { exerciseId: 'source-exercise', linkIndex: 1 }
  const review = navigateRouteHistory(state, mean, routeToHash(mean), 'review', {
    entryId: 'review-entry', focusTarget,
  })
  const changedSection = navigateRouteHistory(review, variance, routeToHash(variance), 'section', { entryId: 'variance-entry' })

  assert.equal(changedSection.returnStack.length, 1)
  assert.deepEqual(changedSection.returnStack[0], {
    routeHash: routeToHash(practice), route: practice, entryId: 'practice-entry', scrollY: 240, focusTarget,
  })
  const returned = navigateRouteHistory(changedSection, practice, routeToHash(practice), 'return', { entryId: 'return-entry' })
  assert.equal(returned.returnStack.length, 0)
  assert.equal(returned.routeHash, routeToHash(practice))
  assert.equal(returned.scrollY, 240)
})

test('nested review links return in order and ordinary navigation clears the stack', () => {
  const practice = { kind: 'course-practice', courseId: 'descriptive-statistics' }
  const first = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'deviation' }
  const second = { kind: 'lesson-id', lessonId: 'math-algebra-sigma', sectionId: 'sigma' }
  let state = navigateRouteHistory(
    createRouteHistoryState(practice, routeToHash(practice), { entryId: 'practice-entry' }),
    first, routeToHash(first), 'review', {
      entryId: 'first-review', focusTarget: { exerciseId: 'exercise-a', linkIndex: 0 },
    },
  )
  state = navigateRouteHistory(state, second, routeToHash(second), 'review', {
    entryId: 'second-review', focusTarget: { exerciseId: 'exercise-b', linkIndex: 2 },
  })
  assert.equal(state.returnStack.length, 2)
  assert.deepEqual(state.returnStack.map((frame) => [frame.entryId, frame.focusTarget]), [
    ['practice-entry', { exerciseId: 'exercise-a', linkIndex: 0 }],
    ['first-review', { exerciseId: 'exercise-b', linkIndex: 2 }],
  ])
  assert.equal(new Set([state.entryId, ...state.returnStack.map((frame) => frame.entryId)]).size, 3)
  const returnToFirst = navigateRouteHistory(state, first, routeToHash(first), 'return', { entryId: 'return-first' })
  assert.equal(returnToFirst.returnStack.length, 1)
  const returnToPractice = navigateRouteHistory(returnToFirst, practice, routeToHash(practice), 'return', { entryId: 'return-practice' })
  assert.equal(returnToPractice.returnStack.length, 0)

  const backToFirst = navigateRouteHistory(state, first, routeToHash(first), 'return')
  const normal = navigateRouteHistory(backToFirst, { kind: 'progress' }, '#/progress', 'normal')
  assert.equal(normal.returnStack.length, 0)
})

test('version 2 validates a strict route, scroll position and flat return frames', () => {
  const route = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'variance' }
  const state = createRouteHistoryState(route, routeToHash(route), { entryId: 'valid' })
  assert.equal(ROUTE_HISTORY_VERSION, 2)
  assert.equal(validateRouteHistoryState(state, state.routeHash), state)
  assert.equal(validateRouteHistoryState({ ...state, version: 1 }, state.routeHash), null)
  assert.equal(validateRouteHistoryState({ ...state, routeHash: '#/map' }, state.routeHash), null)
  assert.equal(validateRouteHistoryState({ ...state, entryId: '' }, state.routeHash), null)
  assert.equal(validateRouteHistoryState({ ...state, scrollY: -1 }, state.routeHash), null)
  assert.equal(validateRouteHistoryState({ ...state, extra: true }, state.routeHash), null)
  assert.equal(validateRouteHistoryState({ ...state, draft: 'old answer', resumeAttemptId: 'old-attempt' }, state.routeHash), null)
  const legacyFrame = { routeHash: state.routeHash, route: state.route, scrollY: 35 }
  assert.ok(validateRouteHistoryState({ ...state, returnStack: [legacyFrame] }, state.routeHash),
    'existing version 2 frames remain valid without focus metadata')
  assert.equal(validateRouteHistoryState({
    ...state, returnStack: [{ ...state, returnStack: [] }],
  }, state.routeHash), null)
  const sparseStack = []
  sparseStack.length = 1
  assert.equal(validateRouteHistoryState({ ...state, returnStack: sparseStack }, state.routeHash), null)

  const updated = updateRouteHistoryState(state, { scrollY: 88 })
  assert.equal(updated.entryId, state.entryId)
  assert.equal(updated.scrollY, 88)
  assert.throws(() => updateRouteHistoryState(state, { draft: 'legacy' }), TypeError)
})

test('history frames keep focus targets tied to unique source entry IDs', () => {
  const route = { kind: 'lesson-id', lessonId: 'data-types', sectionId: 'types' }
  const hash = routeToHash(route)
  const initial = createRouteHistoryState(route, hash, { entryId: 'source-entry', scrollY: 510 })
  const firstReview = navigateRouteHistory(initial, route, hash, 'review', {
    entryId: 'review-a', focusTarget: { exerciseId: 'exercise-a', linkIndex: 0 },
  })
  const secondReview = navigateRouteHistory(firstReview, route, hash, 'review', {
    entryId: 'review-b', focusTarget: { exerciseId: 'exercise-b', linkIndex: 2 },
  })

  assert.deepEqual(secondReview.returnStack.map(({ entryId, focusTarget }) => [entryId, focusTarget]), [
    ['source-entry', { exerciseId: 'exercise-a', linkIndex: 0 }],
    ['review-a', { exerciseId: 'exercise-b', linkIndex: 2 }],
  ])
  assert.equal(new Set([initial.entryId, firstReview.entryId, secondReview.entryId]).size, 3)
  assert.equal(validateRouteHistoryState({
    ...secondReview,
    returnStack: [...secondReview.returnStack, { ...secondReview.returnStack[0] }],
  }, hash), null, 'a source entry ID cannot appear twice in one return stack')
  assert.equal(validateRouteHistoryState({
    ...firstReview,
    returnStack: [{ ...firstReview.returnStack[0], entryId: firstReview.entryId }],
  }, hash), null, 'the current history entry ID cannot duplicate a return frame ID')
  assert.equal(validateRouteHistoryState({
    ...firstReview,
    returnStack: [{ ...firstReview.returnStack[0], focusTarget: { exerciseId: '', linkIndex: 0 } }],
  }, hash), null, 'focus locators must pass strict validation')
  assert.throws(() => navigateRouteHistory(initial, route, hash, 'review', {
    entryId: 'source-entry', focusTarget: { exerciseId: 'exercise-a', linkIndex: 0 },
  }), /unique/u)
})

test('course section focus targets preserve a non-exercise review source', () => {
  const source = { kind: 'course-lesson', courseId: 'math-algebra-sigma', sectionId: 'sigma' }
  const target = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'mean' }
  const state = createRouteHistoryState(source, routeToHash(source), { entryId: 'section-source', scrollY: 1450 })
  const focusTarget = { sectionId: 'descriptive-statistics-bridge', linkIndex: 2 }
  const review = navigateRouteHistory(state, target, routeToHash(target), 'review', { focusTarget })

  assert.deepEqual(review.returnStack[0].focusTarget, focusTarget)
  assert.equal(validateRouteHistoryState(review, review.routeHash), review)
  assert.equal(validateRouteHistoryState({
    ...review,
    returnStack: [{ ...review.returnStack[0], focusTarget: { sectionId: '', linkIndex: 2 } }],
  }, review.routeHash), null)
  assert.equal(validateRouteHistoryState({
    ...review,
    returnStack: [{ ...review.returnStack[0], focusTarget: { exerciseId: 'exercise-a', sectionId: 'section-a', linkIndex: 0 } }],
  }, review.routeHash), null)
})
