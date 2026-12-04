/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

import { nextTick } from 'vue'
import type { EnhanceAppContext } from 'vitepress'
import { localizePath } from './i18n'

type Motion = 'forward' | 'back' | 'fade'
type Navigation = { href: string; motion: Motion; restoreScroll?: number; scrollToHash: boolean }

const isHome = (path: string) => path === '/' || path === '/en/'
const isDoc = (path: string) => /^\/(?:en\/)?(?:project-docs|building)\//.test(path)
const isCardPage = (path: string) => isDoc(path) || /^\/(?:en\/)?changelog\.html$/.test(path)

export function setupDocTransitions({ router, siteData }: EnhanceAppContext) {
  if (typeof window === 'undefined') return

  const root = document.documentElement
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const scrollPositions = new Map<string, number>()
  let pushHref: string | undefined
  let navigation: Navigation | undefined
  let active: { transition: ViewTransition; commit: () => void } | undefined

  function pagePath(href: string) {
    const path = new URL(href, location.href).pathname
    return path.slice(siteData.value.base.length - 1).replace(/\/index\.html$/, '/')
  }

  router.onBeforeRouteChange = href => {
    pushHref = href
  }

  router.onBeforePageLoad = href => {
    active?.commit()
    active?.transition.skipTransition()
    navigation = undefined
    const isPush = pushHref === href
    pushHref = undefined

    const from = pagePath(router.route.path)
    const to = pagePath(href)
    if (!router.route.component || from === to) return
    const leavingHome = isHome(from) && isCardPage(to)
    const returningHome = isCardPage(from) && isHome(to)
    if (!leavingHome && !returningHome && !(isDoc(from) && isDoc(to))) return

    scrollPositions.set(from, window.scrollY)
    const locale = from.startsWith('/en/') ? 'en' : 'zh'
    const parent = router.route.data.frontmatter.parent
    const sameLanguage = from.startsWith('/en/') === to.startsWith('/en/')
    let motion: Motion = 'fade'
    if (sameLanguage) {
      if (returningHome) motion = scrollPositions.has(to) ? 'back' : 'fade'
      else if (leavingHome) motion = 'forward'
      else if ((typeof parent === 'string' && to === localizePath(parent, locale)) ||
               (to.endsWith('/') && from.startsWith(to))) motion = 'back'
      else if (from.endsWith('/') && to.startsWith(from)) motion = 'forward'
    }
    navigation = {
      href,
      motion,
      // VitePress already restores native Back/Forward positions. The AppBar
      // parent link is a regular navigation and needs its own saved position.
      restoreScroll: isPush && motion === 'back' ? scrollPositions.get(to) : undefined,
      scrollToHash: isPush || !history.state?.scrollPosition,
    }
  }

  router.onAfterPageLoad = href => {
    if (navigation?.href !== href || reducedMotion.matches || !document.startViewTransition) return
    document.querySelector<HTMLDialogElement>('#docs-drawer[open]')?.close()
    root.dataset.docTransition = navigation.motion

    // Wait for the old snapshot before letting VitePress replace the page.
    // Start after it has loaded the page module, not before the network request.
    return new Promise<void>(resumeRouter => {
      let commit!: () => void
      const rendered = new Promise<void>(resolve => { commit = resolve })
      const transition = document.startViewTransition(() => {
        resumeRouter()
        return rendered
      })
      active = { transition, commit }
      void transition.ready.catch(() => {})
      const cleanup = () => {
        resumeRouter()
        if (active?.transition !== transition) return
        active = undefined
        delete root.dataset.docTransition
      }
      void transition.finished.then(cleanup, cleanup)
    })
  }

  router.onAfterRouteChange = async href => {
    const next = navigation
    if (next?.href !== href) return
    const running = active
    try {
      await nextTick()
      if (navigation !== next) return
      const hash = new URL(href, location.href).hash
      if (hash) {
        // VitePress defers anchor scrolling to an animation frame, which may
        // not run until the transition releases the new snapshot.
        if (running && next.scrollToHash) {
          const target = document.getElementById(decodeURIComponent(hash.slice(1)))
          const offset = siteData.value.scrollOffset
          if (target && typeof offset === 'number') {
            const padding = parseInt(getComputedStyle(target).paddingTop, 10) || 0
            const top = window.scrollY + target.getBoundingClientRect().top - offset + padding
            window.scrollTo({ top, behavior: 'instant' })
          } else {
            target?.scrollIntoView({ behavior: 'instant' })
          }
        }
      } else if (next.restoreScroll !== undefined) {
        window.scrollTo({ top: next.restoreScroll, behavior: 'instant' })
      }
    } catch {
      // An invalid encoded anchor should not interrupt route navigation.
    } finally {
      running?.commit()
      if (navigation === next) navigation = undefined
    }
  }
}
