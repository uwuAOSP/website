<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { MSearch } from 'material/vue'
import type MiniSearch from 'minisearch'
import { docSearchOptions, tokenizeDocText } from './docSearchOptions'
import { messages, resolveLocale } from './i18n'

const { localeIndex } = useData()
const t = computed(() => messages[resolveLocale(localeIndex.value)].docSearch)
const searchText = ref('')
const loading = ref(false)
const failed = ref(false)
const results = ref<{ href: string; title: string; section: string; excerpt: string }[]>([])
const indexes = new Map<string, Promise<MiniSearch>>()

function getIndex(locale: string) {
  const cached = indexes.get(locale)
  if (cached) return cached
  const pending = Promise.all([import('@localSearchIndex'), import('minisearch')])
    .then(async ([{ default: sources }, { default: MiniSearch }]) =>
      MiniSearch.loadJSON(await sources[locale]().then(module => module.default), docSearchOptions))
    .catch(error => {
      indexes.delete(locale)
      throw error
    })
  indexes.set(locale, pending)
  return pending
}

function plainText(value: string) {
  const decoder = document.createElement('textarea')
  decoder.innerHTML = value
  return decoder.value.replace(/\s+/g, ' ').trim()
}

function excerpt(text: string, query: string) {
  const plain = plainText(text)
  const lower = plain.toLowerCase()
  const phraseStart = lower.indexOf(query.toLowerCase())
  const matches = tokenizeDocText(query).map(term => lower.indexOf(term.toLowerCase())).filter(position => position >= 0)
  const hit = phraseStart >= 0 ? phraseStart : matches.length ? Math.min(...matches) : 0
  const start = Math.max(0, hit - 36)
  const end = Math.min(plain.length, start + 150)
  return `${start ? '…' : ''}${plain.slice(start, end).trim()}${end < plain.length ? '…' : ''}`
}

watch([searchText, localeIndex], async ([value, locale], _, onCleanup) => {
  let current = true
  onCleanup(() => { current = false })
  const query = value.trim()
  results.value = []
  failed.value = false
  loading.value = Boolean(tokenizeDocText(query).length)
  if (!loading.value) return
  try {
    const index = await getIndex(locale === 'en' ? 'en' : 'root')
    if (!current) return
    results.value = index.search(query, {
      combineWith: 'AND',
      prefix: term => /^[a-z0-9]+$/i.test(term),
      boost: { title: 3, titles: 2 },
    }).slice(0, 8).map(hit => ({
      href: String(hit.id),
      title: plainText(hit.titles?.[0] ?? hit.title),
      section: hit.titles?.length ? plainText(hit.title) : '',
      excerpt: excerpt(hit.text ?? '', query),
    }))
  } catch {
    if (current) failed.value = true
  } finally {
    if (current) loading.value = false
  }
})
</script>

<template>
  <div class="doc-search" role="search" :aria-label="t.label">
    <MSearch
      :value="searchText"
      full-width
      no-expand-on-focus
      :placeholder="t.label"
      :aria-label="t.label"
      @input="searchText = $event.detail.value"
    />
    <p v-if="loading || failed || (tokenizeDocText(searchText).length && !results.length)" role="status">
      {{ loading ? t.loading : failed ? t.error : t.empty }}
    </p>
    <ul v-if="results.length" class="doc-search-results" :aria-label="t.results">
      <li v-for="result in results" :key="result.href">
        <a :href="result.href">
          <strong>{{ result.title }}</strong>
          <span v-if="result.section" class="doc-search-section">{{ result.section }}</span>
          <span v-if="result.excerpt" class="doc-search-excerpt">{{ result.excerpt }}</span>
        </a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.doc-search { margin-bottom: 16px; }
.doc-search .doc-search-results {
  display: grid;
  gap: 2px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.doc-search-results li { margin: 0; }
.doc-search .doc-search-results a {
  display: grid;
  gap: 2px;
  padding: 12px 16px;
  border-radius: 4px;
  background: var(--mtrl-sys-color-surface-container);
  color: var(--mtrl-sys-color-on-surface);
  text-decoration: none;
}
.doc-search-results li:first-child a { border-start-start-radius: 16px; border-start-end-radius: 16px; }
.doc-search-results li:last-child a { border-end-start-radius: 16px; border-end-end-radius: 16px; }
.doc-search .doc-search-results a:hover { background: var(--mtrl-sys-color-surface-container-high); }
.doc-search-results a:focus-visible { outline: 2px solid var(--mtrl-sys-color-primary); outline-offset: -2px; }
.doc-search-section { font-size: .875rem; color: var(--mtrl-sys-color-primary); }
.doc-search-excerpt, .doc-search p { font-size: .875rem; color: var(--mtrl-sys-color-on-surface-variant); }
.doc-search p { padding-inline: 8px; }
@media (width <= 900px) {
  .doc-search { margin-inline: -8px; }
}
</style>
