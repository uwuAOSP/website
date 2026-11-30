<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import ActivityPage from './ActivityPage.vue'
import ChangelogPage from './ChangelogPage.vue'
import HomePage from './HomePage.vue'
import DocPage from './DocPage.vue'
import DocsNavigation from './DocsNavigation.vue'
import SiteHeader from './SiteHeader.vue'
import { localizePath, messages, resolveLocale } from './i18n'

const { page, frontmatter, localeIndex } = useData()
const locale = computed(() => resolveLocale(localeIndex.value))
const t = computed(() => messages[locale.value])
const canonicalPath = computed(() => (page.value.relativePath ?? '').replace(/^en\//, ''))
const isHome = computed(() => canonicalPath.value === 'index.md')
const isActivity = computed(() => canonicalPath.value === 'activity.md')
const isChangelog = computed(() => canonicalPath.value === 'changelog.md')
const docs = computed(() => /^(building|project-docs)\//.test(canonicalPath.value))
const backHref = computed(() =>
  frontmatter.value.parent
    ? localizePath(frontmatter.value.parent, locale.value)
    : localizePath('/', locale.value),
)
</script>

<template>
  <HomePage v-if="isHome" />
  <template v-else>
    <a class="skip-link" href="#main">{{ t.skipToContent }}</a>
    <SiteHeader
      :page-title="frontmatter.appBarTitle ?? page.title"
      :back-href="backHref"
      :has-parent="Boolean(frontmatter.parent)"
      :docs="docs"
      back
    />
    <ActivityPage v-if="isActivity" />
    <ChangelogPage v-else-if="isChangelog" />
    <div v-else-if="docs" class="docs-layout">
      <aside class="docs-sidebar"><DocsNavigation /></aside>
      <DocPage />
    </div>
    <DocPage v-else />
  </template>
</template>

<style scoped>
.docs-sidebar { display: none; }
@media (width > 900px) {
  .docs-layout {
    display: grid;
    grid-template-columns: minmax(190px, 232px) minmax(0, 768px);
    justify-content: center;
    gap: clamp(28px, 4vw, 64px);
    max-width: 1296px;
    margin-inline: auto;
    padding-inline: 40px;
  }
  .docs-sidebar {
    display: block;
    position: sticky;
    top: 104px;
    align-self: start;
    max-height: calc(100dvh - 120px);
    margin-top: 20px;
    border-radius: 20px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .docs-layout > .doc-content { width: 100%; min-width: 0; }
}
</style>
