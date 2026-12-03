import { access, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sitemapImages from './sitemap-images.json'

const origin = 'https://evolatec.de'
const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>'
const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function tags(html: string, name: 'link' | 'meta') {
  return Array.from(html.matchAll(new RegExp(`<${name}\\s[^>]*>`, 'gi')), ([tag]) =>
    Object.fromEntries(Array.from(tag.matchAll(/([\w:-]+)="([^"]*)"/g), ([, key, value]) => [key, value])),
  )
}

export async function writeSitemaps(
  publicDir: string,
  sourcePublicDir: string,
  routes: { route: string; fileName?: string }[],
) {
  const pages = new Map<string, {
    group: string
    lastmod?: string
    alternates: Record<string, string>[]
    images: string[]
  }>()
  const imagesByPath: Record<string, string[]> = sitemapImages

  for (const { route, fileName } of routes) {
    if (!fileName?.endsWith('.html') || (route !== '/' && route.endsWith('/'))) continue
    const html = await readFile(join(publicDir, fileName), 'utf8')
    const head = html.split('</head>', 1)[0]
    const links = tags(head, 'link')
    const url = origin + route
    if (!links.some(link => link.rel === 'canonical' && link.href === url)) continue
    const meta = tags(head, 'meta')
    if (meta.some(tag => /^(robots|googlebot)$/i.test(tag.name ?? '') && /\b(noindex|none)\b/i.test(tag.content ?? ''))) continue

    const isArticle = /^\/(en\/)?blog\//.test(route)
    const group = isArticle ? 'blog-sitemap.xml' : route === '/en' || route.startsWith('/en/')
      ? 'sitemap-en.xml' : 'sitemap-de.xml'
    const modified = meta.find(tag => tag.property === 'article:modified_time')?.content
    const lastmod = modified?.match(/^\d{4}-\d{2}-\d{2}(?=T|$)/)?.[0]
    const alternates = links.filter(link => link.rel === 'alternate' && link.hreflang && link.href)
    const images = await Promise.all((imagesByPath[route] ?? []).map(async (image) => {
      try {
        await access(join(sourcePublicDir, image))
        return origin + image
      } catch {
        return undefined
      }
    }))
    const articleImage = isArticle ? meta.find(tag => tag.property === 'og:image')?.content : undefined
    if (articleImage?.startsWith('https://') && articleImage !== origin + '/logo.webp') images.push(articleImage)
    pages.set(url, { group, lastmod, alternates, images: images.filter(image => image !== undefined) })
  }

  const groups = new Map<string, string[]>([
    ['sitemap-de.xml', []], ['sitemap-en.xml', []], ['blog-sitemap.xml', []],
  ])
  for (const url of [...pages.keys()].sort()) {
    const page = pages.get(url)!
    const alternates = page.alternates
      .filter(({ href }) => pages.get(href)?.alternates.some(link => link.href === url && link.hreflang !== 'x-default'))
      .map(({ href, hreflang }) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}"/>`)
    groups.get(page.group)!.push([
      '  <url>',
      `    <loc>${escapeXml(url)}</loc>`,
      ...(page.lastmod ? [`    <lastmod>${page.lastmod}</lastmod>`] : []),
      ...alternates,
      ...page.images.map(image => `    <image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`),
      '  </url>',
    ].join('\n'))
  }

  await Promise.all([...groups].map(([file, urls]) => writeFile(join(publicDir, file),
    `${xmlHeader}\n<urlset xmlns="${sitemapNamespace}" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
  )))
}
