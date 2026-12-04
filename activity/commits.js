/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

export const commitSha = /^[a-f0-9]{40}$/

// Match old delivery-ID rows as well as new SHA-keyed rows. Keep the original
// activity timestamp when a webhook is retried or a commit is backfilled.
export const insertCommit = `INSERT INTO activity (id, repository_id, kind, title, path, occurred_at, revision)
  SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE NOT EXISTS (
    SELECT 1 FROM activity WHERE repository_id = ?2 AND revision = ?7 AND kind = 'push'
  ) ON CONFLICT(id) DO NOTHING`

export function commitActivity(repoId, sha, message, timestamp) {
  if (typeof sha !== 'string' || !commitSha.test(sha) || typeof message !== 'string') return
  const title = message.split('\n', 1)[0].trim().slice(0, 300)
  if (!title) return
  return [`${repoId}:push:${sha}`, repoId, 'push', title, `/commit/${sha}`, timestamp, sha]
}
