import type { HeadConfig, PageData } from 'vitepress'

export const SITE_URL = 'https://longbridge.com'
export const OG_IMAGE =
  'https://assets.lbctrl.com/uploads/704969a1-f4c7-4518-bc33-9e6d79e4009f/longbridge-ai-brand.png'
export const LOGO_URL = 'https://assets.wbrks.com/assets/logo/logo1.png'
export const PUBLISHER_NAME = 'Longbridge'

/** 页面 hreflang 与 sitemap 共用，故意不用 locale 配置里的 lang（en-US / zh-CN / zh-HK 带地区含义） */
const HREFLANG = {
  en: 'en',
  'zh-CN': 'zh-Hans',
  'zh-HK': 'zh-Hant',
} as const

type DocsLocale = keyof typeof HREFLANG

/** 按 URL 语言前缀（如 zh-CN/ai/docs/...）取 hreflang；非文档语言目录返回 undefined */
export function hreflangOf(url: string): string | undefined {
  const locale = url.replace(/^\//, '').split('/')[0]
  return locale in HREFLANG ? HREFLANG[locale as DocsLocale] : undefined
}

export function createLocaleHead(opts: {
  locale: DocsLocale
  ogLocale: string
  title: string
  description: string
  keywords: string
}): HeadConfig[] {
  return [
    ['meta', { name: 'keywords', content: opts.keywords }],
    ['meta', { 'http-equiv': 'content-language', content: opts.locale }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: opts.title }],
    ['meta', { property: 'og:description', content: opts.description }],
    ['meta', { property: 'og:image', content: OG_IMAGE }],
    ['meta', { property: 'og:locale', content: opts.ogLocale }],
    ['meta', { property: 'og:site_name', content: opts.title }],
    ['meta', { name: 'twitter:title', content: opts.title }],
    ['meta', { name: 'twitter:description', content: opts.description }],
    ['meta', { name: 'twitter:image', content: OG_IMAGE }],
  ]
}

/** 重写后的 relativePath（如 zh-CN/ai/docs/basics/quick-start.md）转成线上绝对地址，规则与 cleanUrls 产出的路由一致 */
function toPageUrl(relativePath: string): string {
  return `${SITE_URL}/${relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
}

/**
 * 每页自身的 canonical / og:url / hreflang / JSON-LD，供 transformHead 使用。
 * 三种语言目录结构一一对应，hreflang 直接替换语言前缀。
 * frontmatter 已自带 canonical 的页面（迁移跳转占位页）跳过。
 */
export function createPageHead(ctx: { pageData: PageData; title: string; description: string }): HeadConfig[] {
  const { relativePath, frontmatter } = ctx.pageData
  const locale = relativePath.split('/')[0] as DocsLocale
  if (!(locale in HREFLANG)) return []
  const hasCanonical = (frontmatter.head ?? []).some(
    ([tag, attrs]: HeadConfig) => tag === 'link' && attrs?.rel === 'canonical'
  )
  if (hasCanonical) return []

  const url = toPageUrl(relativePath)
  const pathInLocale = relativePath.slice(locale.length)
  return [
    ['meta', { property: 'og:url', content: url }],
    ['link', { rel: 'canonical', href: url }],
    ...(Object.keys(HREFLANG) as DocsLocale[]).map(
      (l): HeadConfig => ['link', { rel: 'alternate', hreflang: HREFLANG[l], href: toPageUrl(l + pathInLocale) }]
    ),
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: ctx.title,
        description: ctx.description,
        url,
        publisher: {
          '@type': 'Organization',
          name: PUBLISHER_NAME,
          logo: { '@type': 'ImageObject', url: LOGO_URL },
        },
      }),
    ],
  ]
}
