import assert from 'node:assert/strict'
import { lesson } from '../src/content/courses/method/lesson16.ts'
import { derive, presentersOf } from '../src/lib/game-core.ts'
import { gameRule } from '../src/content/games.ts'

// Use the production engine with the lesson's actual configuration.
assert.equal(lesson.activity.game, 'rps')
assert.equal(lesson.activity.gameOptions.pick, 'firstOut')
assert.match(gameRule(lesson.activity.game, lesson.activity.gameOptions), /진 사람끼리/)
for (const size of [1, 2, 3, 4, 5, 6, 7, 8, 14, 31, 130]) {
  const roster = Array.from({ length: size }, (_, i) => `student-${i}`)
  const t0 = 1000000
  const values = {}
  const state = { kind: lesson.activity.game, stepId: 'activity', phase: 'running', round: 1, seed: `method16-${size}`, startedAt: t0, state: { roster }, result: null, updatedAt: t0 }
  const ctx = (now) => ({ state, now, groups: [], options: lesson.activity.gameOptions, inputs: Object.entries(values).map(([uid, value]) => ({ uid, stepId: 'activity', round: 1, value, joinedAt: t0, updatedAt: now })) })
  let result = derive(ctx(t0))
  let rounds = 0
  while (!result.finished) {
    assert.ok(++rounds <= size)
    for (const m of result.view.matches.filter(m => m.b && !m.winner)) {
      for (const [uid, hand] of [[m.a, 'rock'], [m.b, 'paper']]) {
        values[uid] ??= { hands: {} }
        values[uid].hands[m.key] = hand
      }
    }
    result = derive(ctx(t0 + 100))
    if (rounds === 1 && size > 4) assert.equal(result.finished, false)
  }
  const presenters = presentersOf(ctx(t0 + 100), result, {})
  assert.equal(presenters.length, Math.min(size, 2))
  const losers = result.view.matches.filter(m => m.b && m.winner).map(m => m.winner === m.a ? m.b : m.a)
  if (size > 2) assert.ok(presenters.every(uid => losers.includes(uid)), 'Only defeated players may present')
  if (size > 2) {
    const latest = Math.max(...result.view.matches.map(m => m.round))
    const lastLosers = result.view.matches.filter(m => m.round === latest && m.b).map(m => m.winner === m.a ? m.b : m.a)
    assert.deepEqual(new Set(presenters), new Set([...result.view.finalists, ...lastLosers]))
  }
  console.log(`${size} students: two defeated players selected`)
}
