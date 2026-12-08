import assert from 'node:assert/strict'
import test from 'node:test'
import { applyRouteNavigationEffect, resolveRouteView } from '../src/route-view.mjs'
import { createRouteHistoryState } from '../src/route-history.mjs'
import { routeToHash } from '../src/resolve-screen.mjs'

test('course routes resolve without reading stored snapshots', () => {
  const lesson = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'mean' }
  const hash = routeToHash(lesson)
  const state = createRouteHistoryState(lesson, hash)
  const view = resolveRouteView(hash, state, 'initial', 0)
  assert.equal(view.route.kind, 'course-lesson')
  assert.equal(view.resolved.status, 'lesson')
  assert.equal(Object.hasOwn(view, 'storedData'), false)
  const practiceHash = routeToHash({ kind: 'course-practice', courseId: 'descriptive-statistics' })
  assert.equal(resolveRouteView(practiceHash, null, 'initial', 1).resolved.status, 'course-practice')
})

test('a direct course deep link focuses and scrolls to its section when history state is absent', () => {
  const hash = '#/course/descriptive-statistics/lesson/variance'
  const view = resolveRouteView(hash, null, 'initial', 0)
  assert.equal(view.navigation, 'section')

  const page = { activeElement: null, scrolledTo: false }
  const sectionHeading = {
    focus(options) {
      assert.deepEqual(options, { preventScroll: true })
      page.activeElement = sectionHeading
    },
    scrollIntoView() { page.scrolledTo = true },
  }
  applyRouteNavigationEffect(view.navigation, view.historyState, {
    heading: null,
    sectionHeading,
    scrollTo() {},
  })
  assert.equal(page.activeElement, sectionHeading)
  assert.equal(page.scrolledTo, true)
})

test('data-types opens at the overview and deep links focus the requested section', () => {
  const root = resolveRouteView('#/lesson/data-types', null, 'initial', 0)
  assert.equal(root.navigation, 'initial')
  assert.ok(root.resolved.lesson.overview.length > 0)
  assert.equal(root.resolved.section, null)

  for (const sectionId of ['observation-unit', 'counting', 'types']) {
    const view = resolveRouteView(`#/lesson/data-types/${sectionId}`, null, 'initial', 0)
    assert.equal(view.navigation, 'section')
    assert.equal(view.resolved.section?.sectionId, sectionId)
  }
})

test('math-powers-roots keeps the old section routes and resolves each added section', () => {
  for (const hash of [
    '#/lesson/math-powers-roots/powers-roots',
    '#/course/math-powers-roots/lesson/powers-roots',
  ]) {
    const view = resolveRouteView(hash, null, 'initial', 0)
    assert.equal(view.resolved.status, 'lesson')
    assert.equal(view.resolved.section?.sectionId, 'powers-roots')
  }

  const overview = resolveRouteView('#/lesson/math-powers-roots', null, 'initial', 0)
  assert.equal(overview.resolved.status, 'lesson')
  assert.equal(overview.resolved.section, null)
  assert.ok(overview.resolved.lesson.overview.length > 0)

  for (const sectionId of ['square-roots', 'sign-parens', 'units']) {
    const view = resolveRouteView(`#/lesson/math-powers-roots/${sectionId}`, null, 'initial', 0)
    assert.equal(view.resolved.section?.sectionId, sectionId)
  }
})

test('a same-tab hash change without history focuses the requested data-types section', () => {
  const root = resolveRouteView('#/lesson/data-types', null, 'initial', 0)
  const hash = '#/lesson/data-types/counting'
  const view = resolveRouteView(hash, null, 'normal', root.navigationId + 1)
  assert.equal(view.resolved.section.sectionId, 'counting')
  assert.equal(view.navigation, 'section')

  const effects = []
  const targets = {
    heading: { focus() { effects.push('page heading') } },
    sectionHeading: {
      focus() { effects.push('counting heading') },
      scrollIntoView() { effects.push('counting scroll') },
    },
    scrollTo(_x, y) { effects.push(y) },
  }
  applyRouteNavigationEffect(view.navigation, view.historyState, targets)
  assert.deepEqual(effects, ['counting heading', 'counting scroll'])

  effects.length = 0
  const restored = resolveRouteView(hash, { ...view.historyState, scrollY: 240 }, 'restore', view.navigationId + 1)
  assert.equal(restored.navigation, 'restore')
  applyRouteNavigationEffect(restored.navigation, restored.historyState, targets)
  assert.deepEqual(effects, [240])
})

test('a v1 answer draft and resume frame are rejected and rebuilt from the URL as v2', () => {
  const route = { kind: 'course-lesson', courseId: 'descriptive-statistics', sectionId: 'variance' }
  const hash = routeToHash(route)
  const legacyState = {
    version: 1, routeHash: hash, route, entryId: 'old-entry', draft: 'old answer', scrollY: 700,
    resumeAttemptId: 'old-attempt', returnStack: [],
  }

  const repaired = resolveRouteView(hash, legacyState, 'restore', 4)
  assert.equal(repaired.stateNeedsRepair, true)
  assert.equal(repaired.historyWarning, true)
  assert.equal(repaired.navigation, 'normal')
  assert.equal(repaired.historyState.version, 2)
  assert.equal(repaired.historyState.routeHash, hash)
  assert.deepEqual(Object.keys(repaired.historyState).sort(), [
    'entryId', 'returnStack', 'route', 'routeHash', 'scrollY', 'version',
  ])
})

test('explicit return focuses the destination heading and restores its saved scroll position', () => {
  const page = { activeElement: null, scrollY: 0 }
  let focusOptions
  const heading = {
    focus(options) {
      focusOptions = options
      page.activeElement = heading
    },
    scrollIntoView() {},
  }
  applyRouteNavigationEffect('return', { scrollY: 640 }, {
    heading,
    sectionHeading: null,
    scrollTo(_x, y) { page.scrollY = y },
  })

  assert.equal(page.activeElement, heading)
  assert.deepEqual(focusOptions, { preventScroll: true })
  assert.equal(page.scrollY, 640)
})

test('explicit return prefers the originating exercise target and restores its saved scroll position', () => {
  const page = { activeElement: null, scrollY: 0 }
  const heading = { focus() { page.activeElement = heading } }
  const returnTarget = { focus(options) {
    assert.deepEqual(options, { preventScroll: true })
    page.activeElement = returnTarget
  } }
  applyRouteNavigationEffect('return', { scrollY: 840 }, {
    heading,
    sectionHeading: null,
    returnTarget,
    scrollTo(_x, y) { page.scrollY = y },
  })

  assert.equal(page.activeElement, returnTarget)
  assert.equal(page.scrollY, 840)
})
