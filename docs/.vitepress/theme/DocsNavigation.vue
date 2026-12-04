<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { MNavigationDrawer, MNavigationDrawerItem } from 'material/vue'
import bookIcon from '@material-design-icons/svg/outlined/menu_book.svg?raw'
import appsIcon from '@material-design-icons/svg/outlined/apps.svg?raw'
import articleIcon from '@material-design-icons/svg/outlined/description.svg?raw'
import buildIcon from '@material-design-icons/svg/outlined/construction.svg?raw'
import kernelIcon from '@material-design-icons/svg/outlined/memory.svg?raw'
import { localizePath, messages, resolveLocale } from './i18n'

const { page, localeIndex } = useData()
const router = useRouter()
const emit = defineEmits<{ navigate: [] }>()
const icon = (svg: string) => svg.replace('<svg ', '<svg fill="currentColor" ')

const locale = computed(() => resolveLocale(localeIndex.value))
const t = computed(() => messages[locale.value].docsNav)

const activeValue = computed(() => {
  const raw = (page.value.relativePath ?? '').replace(/^en\//, '')
  if (raw === 'project-docs/en/background.md') return 'project-docs/tutorials/background.md'
  return raw
})

const groups = computed(() => [
  {
    id: 'features',
    title: t.value.groups.features,
    icon: icon(appsIcon),
    links: [
      { title: t.value.pages.privacy, file: 'project-docs/features/privacy.md' },
      { title: t.value.pages.appearance, file: 'project-docs/features/appearance.md' },
      { title: t.value.pages.audio, file: 'project-docs/features/audio.md' },
      { title: t.value.pages.suggestions, file: 'project-docs/features/suggestions.md' },
    ],
  },
  {
    id: 'tutorials',
    title: t.value.groups.tutorials,
    icon: icon(articleIcon),
    links: [
      { title: t.value.pages.updates, file: 'project-docs/tutorials/updates.md' },
      { title: t.value.pages.prism, file: 'project-docs/tutorials/prism.md' },
      { title: t.value.pages.background, file: 'project-docs/tutorials/background.md' },
      { title: t.value.pages.externalDesktop, file: 'project-docs/tutorials/external-desktop.md' },
    ],
  },
  {
    id: 'building',
    title: t.value.groups.building,
    icon: icon(buildIcon),
    links: [
      { title: t.value.pages.buildingIndex, file: 'building/index.md' },
      { title: t.value.pages.bringup, file: 'building/bringup.md' },
      { title: t.value.pages.otaJson, file: 'building/ota-json.md' },
      { title: t.value.pages.soongOnly, file: 'building/soong-only.md' },
    ],
  },
  {
    id: 'kernel',
    title: t.value.groups.kernel,
    icon: icon(kernelIcon),
    links: [
      { title: t.value.pages.kernelIndex, file: 'building/kernel/index.md' },
      { title: t.value.pages.kernelMigration, file: 'building/kernel/migration.md' },
      { title: t.value.pages.kernelConfig, file: 'building/kernel/configuration.md' },
      { title: t.value.pages.kernelTroubleshooting, file: 'building/kernel/troubleshooting.md' },
    ],
  },
])
const docsIcon = icon(bookIcon)

function href(file: string) {
  const clean = `/${file.replace(/\/index\.md$/, '/').replace(/\.md$/, '.html')}`
  return withBase(localizePath(clean, locale.value))
}

function followLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  // VitePress sees the drawer host rather than its link across the shadow root.
  const link = event.composedPath().find(node => node instanceof HTMLAnchorElement)
  if (!link?.href || link.hasAttribute('target') || link.hasAttribute('download')) return
  const target = new URL(link.href)
  if (target.origin !== location.origin) return
  event.preventDefault()
  emit('navigate')
  if (target.href !== location.href) void router.go(target.href)
}
</script>

<template>
  <MNavigationDrawer
    :key="`${locale}:${page.relativePath}`"
    class="docs-navigation"
    :aria-label="t.ariaLabel"
    width="100%"
    :value="activeValue"
    open
    @click="followLink"
  >
    <MNavigationDrawerItem
      value="project-docs/index.md"
      :label="t.overview"
      :href="href('project-docs/index.md')"
      :icon="docsIcon"
    />
    <MNavigationDrawerItem
      v-for="group in groups"
      :key="group.id"
      :value="group.id"
      :label="group.title"
      :icon="group.icon"
    >
      <MNavigationDrawerItem
        v-for="link in group.links"
        :key="link.file"
        :value="link.file"
        :label="link.title"
        :href="href(link.file)"
      />
    </MNavigationDrawerItem>
  </MNavigationDrawer>
</template>
