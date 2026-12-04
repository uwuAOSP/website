<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { MAppBar, MButton, MIconButton, MMenu, MMenuItem } from 'material/vue'
import lightIcon from '@material-design-icons/svg/outlined/light_mode.svg?raw'
import darkIcon from '@material-design-icons/svg/outlined/dark_mode.svg?raw'
import activityIcon from '@material-design-icons/svg/outlined/timeline.svg?raw'
import translateIcon from '@material-design-icons/svg/outlined/translate.svg?raw'
import expandMoreIcon from '@material-design-icons/svg/outlined/expand_more.svg?raw'
import checkIcon from '@material-design-icons/svg/outlined/check.svg?raw'
import menuIcon from '@material-design-icons/svg/outlined/menu.svg?raw'
import closeIcon from '@material-design-icons/svg/outlined/close.svg?raw'
import backIcon from './icons/expressive-back.svg?raw'
import DocsNavigation from './DocsNavigation.vue'
import { localeOptions, localePathFor, localizePath, messages, resolveLocale, type Locale } from './i18n'

const props = defineProps<{
  home?: boolean
  pageTitle?: string
  back?: boolean
  backHref?: string
  hasParent?: boolean
  docs?: boolean
}>()

const { page, localeIndex } = useData()
const router = useRouter()
const locale = computed(() => resolveLocale(localeIndex.value))
const t = computed(() => messages[locale.value])
const homeHref = computed(() => withBase(localizePath('/', locale.value)))
const resolvedBackHref = computed(() => withBase(props.backHref ?? localizePath('/', locale.value)))
const activityHref = computed(() => withBase(localizePath('/activity.html', locale.value)))

const dark = ref(false)
const drawer = ref<HTMLDialogElement | null>(null)
const drawerOpen = ref(false)
const localeMenu = ref<{ element?: HTMLElement & { hide?: () => void } } | null>(null)

const lightModeIcon = lightIcon.replace('<svg ', '<svg fill="currentColor" ')
const darkModeIcon = darkIcon.replace('<svg ', '<svg fill="currentColor" ')
const closeButtonIcon = closeIcon.replace('<svg ', '<svg fill="currentColor" ')
const checkMenuIcon = checkIcon.replace('<svg ', '<svg fill="currentColor" ')
const emptyMenuIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"></svg>'

let systemTheme: MediaQueryList | undefined
let desktop: MediaQueryList | undefined

function showDrawer() {
  const dialog = drawer.value
  if (!dialog || dialog.open) return
  dialog.showModal()
  drawerOpen.value = true
}

function closeDrawer() {
  drawer.value?.close()
  drawerOpen.value = false
}

function closeOnDesktop(event: MediaQueryListEvent) {
  if (event.matches) closeDrawer()
}

function switchToLocale(target: Locale) {
  try { localStorage.setItem('uwu-locale', target) } catch {}
  if (target === locale.value) return
  const dest = withBase(localePathFor(page.value.relativePath, target))
  closeDrawer()
  void router.go(dest)
}

function onSelectLocale(event: Event) {
  const value = (event as CustomEvent<{ value?: string }>).detail?.value
  if (value && localeOptions.some(option => option.code === value)) {
    switchToLocale(value as Locale)
  }
}

function syncLocaleMenuSelection() {
  // md3.io's declarative menu items do not expose the selected state.
  const rows = localeMenu.value?.element?.shadowRoot?.querySelectorAll('[part~="item"][data-id]')
  for (const row of rows ?? []) {
    const selected = row.getAttribute('data-id') === locale.value
    row.setAttribute('role', 'menuitemradio')
    row.setAttribute('aria-checked', String(selected))
    row.part.toggle('current-locale', selected)
  }
}

watch(() => page.value.relativePath, () => {
  closeDrawer()
  localeMenu.value?.element?.hide?.()
})

function updateThemeColor() {
  const color = getComputedStyle(document.documentElement)
    .getPropertyValue('--mtrl-sys-color-surface').trim()
  if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

function followSystem(event: MediaQueryListEvent) {
  if (!document.documentElement.dataset.themeMode) {
    dark.value = event.matches
    updateThemeColor()
  }
}

function toggleAppearance() {
  dark.value = !dark.value
  const mode = dark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = 'uwu'
  document.documentElement.dataset.themeMode = mode
  try { localStorage.setItem('uwu-appearance', mode) } catch {}
  updateThemeColor()
}

onMounted(() => {
  systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
  const mode = document.documentElement.dataset.themeMode
  dark.value = mode ? mode === 'dark' : systemTheme.matches
  systemTheme.addEventListener('change', followSystem)
  desktop = window.matchMedia('(width > 900px)')
  desktop.addEventListener('change', closeOnDesktop)
  updateThemeColor()
})

onUnmounted(() => {
  systemTheme?.removeEventListener('change', followSystem)
  desktop?.removeEventListener('change', closeOnDesktop)
})
</script>

<template>
  <header class="site-header" :class="{ 'site-header--with-back': back, 'site-header--docs': docs }">
    <MAppBar no-scroll>
      <template v-if="back" #leading>
        <a
          class="appbar-back"
          :href="resolvedBackHref"
          :aria-label="hasParent ? t.header.backToParent : t.header.backToHome"
          :title="hasParent ? t.header.backToParent : t.header.backToHome"
        >
          <span class="appbar-back-surface" aria-hidden="true" v-html="backIcon" />
        </a>
      </template>
      <h1 v-if="home" class="appbar-title"><span class="brand-wordmark">uwuAOSP</span></h1>
      <div v-else class="appbar-page" :class="{ 'appbar-page--with-back': back }">
        <span v-if="back" class="brand-wordmark">uwuAOSP</span>
        <a v-else class="brand-wordmark appbar-home" :href="homeHref">uwuAOSP</a>
        <span class="appbar-page-title">{{ pageTitle }}</span>
      </div>
      <template #trailing>
        <div class="appbar-actions">
          <a
            v-if="home"
            class="appbar-activity appbar-activity-link"
            :href="activityHref"
          >
            <span aria-hidden="true" v-html="activityIcon" />
            {{ t.header.activity }}
          </a>
          <button
            id="locale-menu-trigger"
            type="button"
            class="appbar-activity appbar-activity-link appbar-locale-trigger"
            :class="{ 'docs-desktop-theme': docs }"
            :aria-label="t.header.languageMenu"
            :title="t.header.languageMenu"
            aria-haspopup="menu"
          >
            <span aria-hidden="true" v-html="translateIcon" />
            <span class="appbar-locale-caret" aria-hidden="true" v-html="expandMoreIcon" />
          </button>
          <MMenu
            ref="localeMenu"
            class="locale-menu"
            anchor="locale-menu-trigger"
            position="bottom-end"
            :offset="8"
            :aria-label="t.header.languageMenu"
            @open="syncLocaleMenuSelection"
            @select="onSelectLocale"
          >
            <MMenuItem
              v-for="item in localeOptions"
              :key="item.code"
              :value="item.code"
              :label="item.label"
              :icon="item.code === locale ? checkMenuIcon : emptyMenuIcon"
            />
          </MMenu>
          <button
            v-if="docs"
            type="button"
            class="appbar-activity docs-menu-button"
            :aria-label="t.header.openDocsMenu"
            aria-haspopup="dialog"
            aria-controls="docs-drawer"
            :aria-expanded="drawerOpen"
            @click="showDrawer"
          ><span aria-hidden="true" v-html="menuIcon" /></button>
          <MIconButton
            :class="{ 'docs-desktop-theme': docs }"
            variant="outlined"
            :icon="dark ? lightModeIcon : darkModeIcon"
            :aria-label="dark ? t.header.switchToLight : t.header.switchToDark"
            @click="toggleAppearance"
          />
        </div>
      </template>
    </MAppBar>
  </header>
  <dialog
    v-if="docs"
    id="docs-drawer"
    ref="drawer"
    class="docs-drawer"
    aria-labelledby="docs-drawer-title"
    @click.self="closeDrawer"
    @close="drawerOpen = false"
  >
    <div class="docs-drawer-panel">
      <div class="docs-drawer-head">
        <h2 id="docs-drawer-title">{{ t.header.docsMenuTitle }}</h2>
        <MIconButton :icon="closeButtonIcon" :aria-label="t.header.closeDocsMenu" autofocus @click="closeDrawer" />
      </div>
      <div class="docs-drawer-scroll">
        <DocsNavigation @navigate="closeDrawer" />
      </div>
      <div class="docs-drawer-actions">
        <div class="docs-drawer-locales" role="group" :aria-label="t.header.languageMenu">
          <a
            v-for="item in localeOptions"
            :key="item.code"
            class="drawer-locale-pill"
            :class="{ 'drawer-locale-pill--active': item.code === locale }"
            :href="withBase(localePathFor(page.relativePath, item.code))"
            :aria-current="item.code === locale ? 'true' : undefined"
            @click.prevent="switchToLocale(item.code)"
          >{{ item.label }}</a>
        </div>
        <MButton
          variant="outlined"
          :icon="dark ? lightModeIcon : darkModeIcon"
          @click="toggleAppearance"
        >{{ dark ? t.header.switchToLight : t.header.switchToDark }}</MButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.appbar-locale-trigger {
  /* Keep the ripple anchored after the pressed state ends and the menu opens. */
  position: relative;
  margin: 0;
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  padding-inline: 8px 4px;
  gap: 0;
}
.appbar-locale-caret {
  display: inline-flex;
  align-items: center;
}
.appbar-locale-caret :deep(svg) {
  width: 16px;
  height: 16px;
}
.docs-menu-button {
  display: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.docs-drawer {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--mtrl-sys-color-surface-container);
  color: var(--mtrl-sys-color-on-surface);
  overflow: hidden;
}
.docs-drawer::backdrop { background: color-mix(in srgb, var(--mtrl-sys-color-scrim) 32%, transparent); }
.docs-drawer-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-inline: env(safe-area-inset-left, 0px) env(safe-area-inset-right, 0px);
}
.docs-drawer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: max(8px, env(safe-area-inset-top, 0px)) 8px 8px 20px;
}
.docs-drawer-head h2 { margin: 0; font-size: 20px; font-weight: 600; }
.docs-drawer-scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.docs-drawer-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 12px 12px calc(12px + var(--site-safe-bottom));
  border-top: 1px solid var(--mtrl-sys-color-outline-variant);
}
.docs-drawer-locales {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.drawer-locale-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--mtrl-sys-color-outline-variant);
  font-size: 13px;
  font-weight: 500;
  color: var(--mtrl-sys-color-on-surface-variant);
  text-decoration: none;
}
.drawer-locale-pill--active {
  border-color: transparent;
  background: var(--mtrl-sys-color-secondary-container);
  color: var(--mtrl-sys-color-on-secondary-container);
}
.locale-menu::part(current-locale) {
  background-color: var(--mtrl-sys-color-secondary-container);
  color: var(--mtrl-sys-color-on-secondary-container);
  border-radius: 12px;
}
:global(html:has(.docs-drawer[open])) { overflow: hidden; }
@media (width <= 900px) {
  .site-header--docs { padding-inline-end: 0; }
  .docs-menu-button { display: inline-flex; }
  .docs-desktop-theme { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .docs-drawer[open] { animation: docs-slide-in 220ms cubic-bezier(.2, 0, 0, 1); }
  @keyframes docs-slide-in {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
}
</style>
