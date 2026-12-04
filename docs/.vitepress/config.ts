/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineConfig } from 'vitepress'
import { brandThemeCss, darkSurface, lightSurface } from './brand'
import { docSearchOptions } from './theme/docSearchOptions'

export default defineConfig({
  lang: 'zh-CN',
  title: 'uwuAOSP',
  description: '基于 Android 的开源系统。',
  base: '/',
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'uwuAOSP',
      description: '基于 Android 的开源系统。',
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'uwuAOSP',
      description: 'An open-source operating system based on Android.',
    },
  },
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: docSearchOptions },
        _render(source, env, md) {
          if (!/^(en\/)?(project-docs|building)\//.test(env.relativePath) ||
              env.relativePath === 'project-docs/en/background.md') return ''
          const html = md.render(source, env)
          if (env.frontmatter?.search === false) return ''
          // VitePress indexes from the first heading. Our page title lives in
          // the AppBar, so give introductory paragraphs a heading in the index.
          const title = env.frontmatter?.title
          return typeof title === 'string'
            ? `<h1>${md.utils.escapeHtml(title)}<a href="#"></a></h1>\n${html}`
            : html
        },
      },
    },
  },
  markdown: {
    codeCopyButtonTitle: 'Copy',
    theme: { light: 'github-light', dark: 'github-dark-high-contrast' },
    languages: [{
      name: 'android.bp',
      scopeName: 'source.blueprint',
      patterns: [
        { name: 'comment.line.double-slash.blueprint', match: '//.*$' },
        { name: 'comment.block.blueprint', begin: '/\\*', end: '\\*/' },
        {
          name: 'string.quoted.double.blueprint',
          begin: '"',
          end: '"',
          patterns: [{ name: 'constant.character.escape.blueprint', match: '\\\\.' }],
        },
        { name: 'constant.language.boolean.blueprint', match: '\\b(?:true|false)\\b' },
        { name: 'constant.numeric.blueprint', match: '\\b(?:0[xX][\\da-fA-F]+|\\d+)\\b' },
        { name: 'entity.name.tag.blueprint', match: '\\b[A-Za-z_]\\w*(?=\\s*:)' },
        { name: 'entity.name.type.blueprint', match: '\\b[A-Za-z_]\\w*(?=\\s*\\{)' },
      ],
    }],
  },
  vite: {
    ssr: { noExternal: ['material'] },
  },
  head: [
    ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1,viewport-fit=cover' }],
    ['meta', { name: 'theme-color', content: lightSurface }],
    ['script', {}, `{
      let mode;
      try { mode = localStorage.getItem('uwu-appearance'); } catch {}
      if (mode === 'light' || mode === 'dark') {
        document.documentElement.dataset.theme = 'uwu';
        document.documentElement.dataset.themeMode = mode;
      }
      const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.querySelector('meta[name="theme-color"]').content = dark ? '${darkSurface}' : '${lightSurface}';
    }`],
    ['style', {}, brandThemeCss],
  ],
})
