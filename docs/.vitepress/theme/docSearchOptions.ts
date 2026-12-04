/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

export function tokenizeDocText(text: string): string[] {
  // Index Han characters separately so partial Chinese phrases are searchable.
  return text.replace(/(\p{Script=Han})/gu, ' $1 ').match(/[\p{L}\p{N}]+/gu) ?? []
}

export const docSearchOptions = {
  fields: ['title', 'titles', 'text'],
  storeFields: ['title', 'titles', 'text'],
  tokenize: tokenizeDocText,
}
