import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
console.log('Closing test: loading application repository')
const { lesson } = await import('../src/content/courses/method/lesson18.ts')
const { buildSteps, isConceptStepId } = await import('../src/content/steps.ts')
// Vite의 import.meta.env만 비워 주고 실제 앱 저장 계층을 그대로 묶어 실행한다.
const repoBundle = resolve('tmp/closing-test-repo.mjs')
await build({entryPoints:['src/lib/repo-firestore.ts'],outfile:repoBundle,bundle:true,platform:'node',format:'esm',packages:'external',define:{'import.meta.env':'{}'}})
const { createFirestoreRepo } = await import(pathToFileURL(repoBundle).href)
const steps = buildSteps(lesson)
const reflection = steps.find(s => s.fields.length)
assert.equal(steps.filter(s => !isConceptStepId(s.id)).length, 1)
const host = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'
const env = await initializeTestEnvironment({ projectId: 'demo-closing-test', firestore: { host: host.split(':')[0], port: Number(host.split(':')[1]), rules: await readFile('firestore.rules', 'utf8') } })
console.log('Closing test: emulator connected')
const cid = 'closing-class', uid = 'closing-student'
try {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore()
    await db.doc(`classes/${cid}`).set({ status: 'active', ownerUid: 'closing-teacher', courseId: 'method' })
    await db.doc(`classes/${cid}/enrollments/${uid}`).set({ uid, status: 'active' })
    await db.doc(`classes/${cid}/lessonState/18`).set({ lessonId: '18', published: true })
    await db.doc('instructors/closing-teacher').set({ active: true })
    await db.doc(`classes/${cid}/lessons/18/steps/wrapup/responses/${uid}`).set({ uid, latestV: 1, versions: [{ v: 1, payload: { reflection: '예전 18강 기록' }, createdAt: 1 }] })
  })
  const repo = createFirestoreRepo(env.authenticatedContext(uid).firestore())
  const payload = { [reflection.fields[0].key]: '학생의 생각을 듣는 일이 중요하다는 견해가 더 분명해졌다.' }
  await repo.saveDraft(cid, lesson.id, reflection.id, uid, payload)
  assert.deepEqual((await repo.getResponse(cid, lesson.id, reflection.id, uid)).draft.payload, payload)
  await repo.submitResponse(cid, lesson.id, reflection.id, uid, payload, { confidence: null, changedReason: null })
  const teacher = createFirestoreRepo(env.authenticatedContext('closing-teacher').firestore())
  const submitted = await teacher.getResponse(cid, lesson.id, reflection.id, uid)
  assert.deepEqual(submitted.versions.at(-1).payload, payload)
  assert.equal(submitted.latestV, 1)
  assert.equal(submitted.draft, null)
  assert.equal((await repo.getResponse(cid, lesson.id, 'wrapup', uid)).versions[0].payload.reflection, '예전 18강 기록')
  await assertFails(env.authenticatedContext('another-student').firestore().doc(`classes/${cid}/lessons/18/steps/${reflection.id}/responses/${uid}`).get())
  console.log('PASS: real Firestore repository saves/reloads/submits closing reflection; teacher reads it; old response survives; other student denied.')
} finally { await env.cleanup() }
