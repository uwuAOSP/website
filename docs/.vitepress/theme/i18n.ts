/*
 * SPDX-FileCopyrightText: The uwuAOSP Project
 * SPDX-License-Identifier: Apache-2.0
 */

export type Locale = 'zh' | 'en'

export const localeOptions: ReadonlyArray<{ code: Locale; label: string; short: string }> = [
  { code: 'zh', label: '简体中文', short: '中文' },
  { code: 'en', label: 'English', short: 'EN' },
]

export function resolveLocale(localeIndex: string | undefined): Locale {
  return localeIndex === 'en' ? 'en' : 'zh'
}

export function localePrefix(locale: Locale): string {
  return locale === 'en' ? '/en' : ''
}

export function localizePath(path: string, locale: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (locale !== 'en') return normalized
  if (normalized === '/') return '/en/'
  if (normalized === '/en' || normalized.startsWith('/en/')) return normalized
  return `/en${normalized}`
}

export function localePathFor(relativePath: string | undefined, target: Locale): string {
  const raw = (relativePath ?? 'index.md').replace(/^\/+/, '')

  // Map legacy standalone English background doc to its mirrored tutorial path
  if (raw === 'project-docs/en/background.md') {
    return target === 'en' ? '/en/project-docs/tutorials/background.html' : '/project-docs/tutorials/background.html'
  }

  const stripped = raw.replace(/^en\//, '')
  let clean: string
  if (stripped === 'index.md') {
    clean = '/'
  } else if (stripped.endsWith('/index.md')) {
    clean = `/${stripped.slice(0, -'index.md'.length)}`
  } else {
    clean = `/${stripped.replace(/\.md$/, '.html')}`
  }

  return localizePath(clean, target)
}

export const messages = {
  zh: {
    langTag: 'zh-CN',
    skipToContent: '跳到主要内容',
    primaryNav: '主要导航',
    projectLinks: '项目链接',
    entries: {
      docs: '项目文档',
      changelog: '更新日志',
      building: '构建与移植',
    },
    legacySite: '旧版页面',
    header: {
      backToParent: '返回上一级',
      backToHome: '返回首页',
      activity: '项目动态',
      openDocsMenu: '打开文档目录',
      closeDocsMenu: '关闭文档目录',
      docsMenuTitle: '文档目录',
      switchToLight: '切换到浅色模式',
      switchToDark: '切换到深色模式',
      languageMenu: '切换语言',
    },
    changelog: {
      ariaLabel: '更新日志',
      viewSource: '查看原文',
    },
    activity: {
      searchPlaceholder: '搜索项目动态',
      searchLabel: '搜索',
      notConfigured: '项目动态尚未接入。',
      loading: '正在加载动态…',
      retry: '重试',
      errorPage: '暂时无法加载该页。',
      errorRefresh: '暂时无法刷新，仍显示上次加载的动态。',
      errorLoad: '暂时无法加载动态。',
      emptySearch: '未找到匹配的动态。',
      empty: '暂无项目动态。',
      paginationLabel: '动态分页',
      newer: '较新',
      older: '较旧',
      latest: '返回最新',
      types: {
        release: '发布版本',
        merge: '合并 PR',
        'pr-approve': '批准 PR',
        'pr-close': '关闭 PR（未合并）',
        push: '推送提交',
        'issue-open': '新建 Issue',
        'issue-close': '关闭 Issue',
      },
    },
    docsNav: {
      ariaLabel: '文档目录',
      overview: '项目文档',
      groups: {
        features: '功能说明',
        tutorials: '实用教程',
        building: '构建与移植',
        kernel: 'uwu_kernel',
      },
      pages: {
        privacy: '应用与隐私',
        appearance: '桌面与界面',
        audio: '应用音量',
        suggestions: '智能建议',
        updates: '更新系统',
        prism: '使用 Prism 提取文字和图片',
        background: '选择后台运行策略',
        externalDesktop: '使用外接屏桌面',
        buildingIndex: '源码同步与 OTA 构建',
        bringup: '设备移植',
        otaJson: '配置设备 OTA 更新源',
        soongOnly: 'Soong-only',
        kernelIndex: '概览',
        kernelMigration: '内核迁移',
        kernelConfig: '配置参考',
        kernelTroubleshooting: '故障排查',
      },
    },
    docSearch: {
      label: '搜索文档',
      loading: '正在加载搜索索引…',
      empty: '未找到匹配的文档。',
      error: '无法加载搜索，请刷新后重试。',
      results: '文档搜索结果',
    },
  },
  en: {
    langTag: 'en-US',
    skipToContent: 'Skip to main content',
    primaryNav: 'Primary navigation',
    projectLinks: 'Project links',
    entries: {
      docs: 'Documentation',
      changelog: 'Changelog',
      building: 'Building & Porting',
    },
    legacySite: 'Legacy site',
    header: {
      backToParent: 'Back',
      backToHome: 'Back to home',
      activity: 'Activity',
      openDocsMenu: 'Open documentation menu',
      closeDocsMenu: 'Close documentation menu',
      docsMenuTitle: 'Contents',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
      languageMenu: 'Change language',
    },
    changelog: {
      ariaLabel: 'Changelog',
      viewSource: 'View source',
    },
    activity: {
      searchPlaceholder: 'Search project activity',
      searchLabel: 'Search',
      notConfigured: 'Activity feed is not configured.',
      loading: 'Loading activity…',
      retry: 'Retry',
      errorPage: 'Unable to load this page right now.',
      errorRefresh: 'Unable to refresh. Showing the last loaded activity.',
      errorLoad: 'Unable to load activity right now.',
      emptySearch: 'No matching activity found.',
      empty: 'No project activity yet.',
      paginationLabel: 'Activity pagination',
      newer: 'Newer',
      older: 'Older',
      latest: 'Latest',
      types: {
        release: 'Release',
        merge: 'Merged PR',
        'pr-approve': 'Approved PR',
        'pr-close': 'Closed PR without merging',
        push: 'Push',
        'issue-open': 'Opened issue',
        'issue-close': 'Closed issue',
      },
    },
    docsNav: {
      ariaLabel: 'Documentation navigation',
      overview: 'Documentation',
      groups: {
        features: 'Features',
        tutorials: 'Guides',
        building: 'Building',
        kernel: 'uwu_kernel',
      },
      pages: {
        privacy: 'Apps & Privacy',
        appearance: 'Home & Interface',
        audio: 'Per-app Volume',
        suggestions: 'Smart Suggestions',
        updates: 'System Updates',
        prism: 'Extract Text & Images with Prism',
        background: 'Background Management',
        externalDesktop: 'External Desktop',
        buildingIndex: 'Source Sync & OTA Build',
        bringup: 'Device Bringup',
        otaJson: 'Configure a device OTA update source',
        soongOnly: 'Soong-only',
        kernelIndex: 'Overview',
        kernelMigration: 'Kernel Migration',
        kernelConfig: 'Configuration Reference',
        kernelTroubleshooting: 'Troubleshooting',
      },
    },
    docSearch: {
      label: 'Search documentation',
      loading: 'Loading search index…',
      empty: 'No matching documents.',
      error: 'Unable to load search. Reload to try again.',
      results: 'Documentation search results',
    },
  },
} as const
