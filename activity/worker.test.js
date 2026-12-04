/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { commitActivity, insertCommit } from './commits.js'
import worker from './worker.js'

const first = 'a'.repeat(40)
const second = 'b'.repeat(40)
const head = 'c'.repeat(40)
const historicalDate = '2026-11-27T00:00:00.000Z'
const secret = 'local-test-secret'
const org = { login: 'uwuAOSP' }

async function fixture(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(readFileSync(new URL('migrations/0001_activity.sql', import.meta.url), 'utf8'))
  db.exec("INSERT INTO repositories (id, name) VALUES (1, 'website')")
  const DB = {
    prepare: sql => ({ bind: (...params) => ({ sql, params }) }),
    async batch(queries) {
      return queries.map(({ sql, params }) => db.prepare(sql).run(...params))
    },
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const repo = { id: 1, name: 'website', full_name: 'uwuAOSP/website', private: false, default_branch: 'main' }
  async function send(overrides = {}, event = 'push') {
    const payload = { repository: repo, organization: org, ref: 'refs/heads/main', after: head, ...overrides }
    const body = JSON.stringify(payload)
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))
    const response = await worker.fetch(new Request('https://activity.example/webhooks/github', {
      method: 'POST', body, headers: {
        'x-hub-signature-256': `sha256=${Buffer.from(sig).toString('hex')}`,
        'x-github-event': event,
        'x-github-delivery': crypto.randomUUID(),
      },
    }), { DB, GITHUB_WEBHOOK_SECRET: secret })
    assert.equal(response.status, 204)
  }
  const rows = () => db.prepare('SELECT kind, revision, title, occurred_at FROM activity ORDER BY revision').all()
  return { db, send, rows }
}

test('records an entire push and deduplicates retries, legacy rows and backfill', async t => {
  const { db, send, rows } = await fixture(t)
  db.prepare('INSERT INTO activity VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    '1:push:legacy-delivery', 1, 'push', 'Existing head', `/commit/${head}`, historicalDate, head)
  const payload = {
    commits: [{ id: first, message: 'First\nbody' }, { id: second, message: 'Second' }, { id: head, message: 'Head' }],
  }
  await send(payload)
  await send(payload)
  // cf d1 query --batch supplies string values, even for integer columns.
  db.prepare(insertCommit).run(...commitActivity('1', first, 'Backfilled first', historicalDate))
  assert.deepEqual(rows().map(row => [row.revision, row.title]), [
    [first, 'First'], [second, 'Second'], [head, 'Existing head'],
  ])
  assert.equal(rows()[2].occurred_at, historicalDate)
})

test('keeps head fallback and ignores deleted, secondary-branch and bot pushes', async t => {
  const { send, rows } = await fixture(t)
  const payload = { commits: [{ id: 'invalid', message: 'Invalid' }], head_commit: { id: head, message: 'Head' } }
  await send({ ...payload, ref: 'refs/heads/dev' })
  await send({ ...payload, deleted: true })
  await send({ ...payload, sender: { type: 'Bot' } })
  assert.equal(rows().length, 0)
  await send(payload)
  assert.deepEqual(rows().map(row => row.revision), [head])
})

test('continues recording merged PRs separately from their commits', async t => {
  const { send, rows } = await fixture(t)
  await send({ action: 'closed', pull_request: {
    merged: true, number: 42, title: 'Merged PR', merged_at: historicalDate, merge_commit_sha: head,
  } }, 'pull_request')
  await send({ commits: [{ id: first, message: 'First' }, { id: head, message: 'Merge commit' }] })
  assert.equal(rows().length, 3)
  assert.equal(rows().filter(row => row.kind === 'merge').length, 1)
})

test('records only submitted approvals and links to the review', async t => {
  const { db, send, rows } = await fixture(t)
  const payload = {
    action: 'submitted', pull_request: { number: 42, title: 'PR title' },
    review: { id: 99, state: 'approved', submitted_at: historicalDate },
  }
  for (const state of ['commented', 'changes_requested']) {
    await send({ ...payload, review: { ...payload.review, state } }, 'pull_request_review')
  }
  await send({ ...payload, action: 'edited' }, 'pull_request_review')
  assert.equal(rows().length, 0)
  await send(payload, 'pull_request_review')
  await send(payload, 'pull_request_review')
  assert.deepEqual(rows().map(row => [row.kind, row.title]), [['pr-approve', 'PR title']])
  assert.equal(db.prepare('SELECT path FROM activity').get().path, '/pull/42#pullrequestreview-99')
})

test('records each unmerged closure once and does not label a merge as a closure', async t => {
  const { send, rows } = await fixture(t)
  const pr = { number: 42, title: 'PR title', merged: false, closed_at: historicalDate }
  await send({ action: 'reopened', pull_request: pr }, 'pull_request')
  assert.equal(rows().length, 0)
  await send({ action: 'closed', pull_request: pr }, 'pull_request')
  await send({ action: 'closed', pull_request: pr }, 'pull_request')
  await send({ action: 'closed', pull_request: { ...pr, closed_at: '2026-11-28T00:00:00Z' } }, 'pull_request')
  await send({ action: 'closed', pull_request: {
    ...pr, merged: true, merged_at: '2026-11-29T00:00:00Z', merge_commit_sha: head,
  } }, 'pull_request')
  assert.deepEqual(rows().map(row => row.kind), ['pr-close', 'pr-close', 'merge'])
})
