/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

const nativeControls = [
  'button',
  'a.entry-slot',
  'a.external-card',
  'a.appbar-back',
  'a.appbar-activity-link',
  'a.drawer-locale-pill',
  '.preference-links li > a',
  '.doc-search-results a',
  'a.activity-item',
  'a.release-source',
].join(', ')

export function setupSiteRipple() {
  if (typeof window === 'undefined') return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pressed = new Map<number, (cancelled: boolean) => void>()
  const listeners = new AbortController()
  const options = { passive: true, signal: listeners.signal }

  function release(pointerId: number, cancelled = false) {
    pressed.get(pointerId)?.(cancelled)
    pressed.delete(pointerId)
  }

  window.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return
    // Shadow DOM controls already owned by md3.io keep their component feedback.
    const control = event.target instanceof Element && event.target.closest<HTMLElement>(nativeControls)
    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return

    const surface = control.querySelector<HTMLElement>(':scope > .appbar-back-surface') ?? control
    release(event.pointerId, true)

    if (getComputedStyle(surface).position === 'static') {
      surface.classList.add('site-ripple-positioned')
    }
    const layer = document.createElement('span')
    layer.className = 'site-ripple-layer'
    layer.setAttribute('aria-hidden', 'true')
    if (control.matches('.entry-slot')) {
      // Use the full card link for clipping, not the padded Material card content.
      const content = control.querySelector('.entry-content')
      if (content) layer.style.color = getComputedStyle(content).color
    }
    surface.append(layer)

    function remove() {
      layer.remove()
      if (!surface.querySelector(':scope > .site-ripple-layer')) {
        surface.classList.remove('site-ripple-positioned')
      }
    }

    if (reducedMotion.matches) {
      layer.classList.add('site-ripple-layer--static')
      pressed.set(event.pointerId, remove)
      return
    }

    const bounds = layer.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    const diameter = 2 * Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y))
    const wave = document.createElement('span')
    wave.className = 'site-ripple-wave'
    Object.assign(wave.style, {
      left: `${x - diameter / 2}px`,
      top: `${y - diameter / 2}px`,
      width: `${diameter}px`,
      height: `${diameter}px`,
    })
    layer.append(wave)
    const expandDuration = 380
    const expand = wave.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
      duration: expandDuration, easing: 'cubic-bezier(0, 0, .2, 1)',
    })
    pressed.set(event.pointerId, cancelled => {
      // Let a quick tap reach the far edge without holding up navigation.
      const elapsed = typeof expand.currentTime === 'number' ? expand.currentTime : 0
      const delay = cancelled ? 0 : Math.max(0, expandDuration - elapsed - 90)
      const fade = wave.animate([{ opacity: .1 }, { opacity: 0 }], { duration: 180, delay, fill: 'forwards' })
      fade.onfinish = remove
    })
  }, options)

  window.addEventListener('pointerup', event => release(event.pointerId), options)
  window.addEventListener('pointercancel', event => release(event.pointerId, true), options)
  window.addEventListener('blur', () => pressed.forEach((_, pointerId) => release(pointerId, true)), options)
  import.meta.hot?.dispose(() => {
    listeners.abort()
    pressed.forEach((_, pointerId) => release(pointerId, true))
  })
}
