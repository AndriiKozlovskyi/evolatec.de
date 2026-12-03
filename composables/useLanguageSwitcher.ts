import languageAlternates from './language-alternates.json'

const polishByGermanPath = new Map(
  Object.entries(languageAlternates).map(([pl, { de, en }]) => [de, { pl, en }]),
)

const LANG_KEY = 'preferred-language'

/** Strip trailing slash for map lookup (root `/` is kept as-is). */
function norm(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

/**
 * Maps each German route to its English counterpart and vice versa.
 * All paths are WITHOUT trailing slashes.
 * Update this map whenever a new EN page is created under pages/en/.
 */
const deToEn: Record<string, string> = {
  '/': '/en',
  '/blog': '/en/blog',
  '/blog/braucht-man-llms-txt': '/en/blog/does-llms-txt-required-in-2026',
  '/blog/geo-instead-of-seo': '/en/blog/geo-instead-of-seo',
  '/blog/landingpage-vs-website': '/en/blog/landing-page-vs-full-website',
  '/blog/llms-txt-in-2026': '/en/blog/llms-txt-in-2026',
  '/blog/nuxt-vs-wordpress-2026': '/en/blog/nuxt-vs-wordpress-2026',
  '/blog/website-erstellen-lassen-kosten-2026': '/en/blog/website-costs-2026',
  '/firmenwebsite': '/en/business-website',
  '/firmenwebsite-erstellen-lassen': '/en/business-website-design',
  '/landingpage-erstellen-lassen': '/en/landing-page-design',
  '/online-shop-erstellen-lassen': '/en/online-shop-development',
  '/webdesign': '/en/web-design',
  '/ui-ux-design': '/en/ui-ux-design',
  '/design-branding': '/en/design-branding',
  '/webseiten-texte-schreiben-lassen': '/en/website-copywriting',
  '/web-development': '/en/web-development',
  '/seo': '/en/seo',
  '/seo-optimieren-lassen': '/en/seo-optimization',
  '/seo-audit': '/en/seo-audit',
  '/local-seo': '/en/local-seo',
  '/seo-linkbuilding': '/en/seo-link-building',
  '/ai-optimierung': '/en/ai-optimization',
  '/online-marketing': '/en/online-marketing',
  '/marketing-google-ads': '/en/google-ads-management',
  '/marketing-social-media': '/en/social-media-marketing',
  '/webseite-kosten-kalkulator': '/en/website-cost-calculator',
  '/kontakt': '/en/contact',
  '/datenschutz': '/en/privacy-policy',
  '/impressum': '/en/legal-notice',
}

const enToDe: Record<string, string> = Object.entries(deToEn).reduce(
  (acc, [de, en]) => ({ ...acc, [en]: de }),
  {} as Record<string, string>
)

export function useLanguageSwitcher() {
  const route = useRoute()

  const isEnglish = computed(() => /^\/en(?:\/|$)/.test(route.path))
  const currentLang = computed(() => (isEnglish.value ? 'en' : 'de'))

  const deHref = computed(() => {
    const p = norm(route.path)
    return isEnglish.value ? (enToDe[p] ?? (p.startsWith('/en/blog/') ? '/blog' : '/')) : p
  })

  const enHref = computed(() => {
    const p = norm(route.path)
    return isEnglish.value ? p : (deToEn[p] ?? (p.startsWith('/blog/') ? '/en/blog' : '/en'))
  })

  /** The canonical URL of the current page on evolatec.de */
  const canonicalUrl = computed(() => `https://evolatec.de${norm(route.path)}`)

  /** hreflang link tags for useHead — add to every page */
  const hreflangLinks = computed(() => {
    const path = norm(route.path)
    const de = isEnglish.value ? enToDe[path] : path
    const en = isEnglish.value ? path : deToEn[path]
    if (!de || !en) return []
    const polish = polishByGermanPath.get(de)
    return [
      ...(polish?.en === en ? [{ rel: 'alternate', hreflang: 'pl', href: `https://evolatec.pl${polish.pl}` }] : []),
      { rel: 'alternate', hreflang: 'de', href: `https://evolatec.de${de}` },
      { rel: 'alternate', hreflang: 'en', href: `https://evolatec.de${en}` },
      { rel: 'alternate', hreflang: 'x-default', href: `https://evolatec.de${de}` },
    ]
  })

  /** Call on language link click to persist the user's choice */
  function savePreference(lang: 'de' | 'en') {
    if (import.meta.client) localStorage.setItem(LANG_KEY, lang)
  }

  return { currentLang, isEnglish, deHref, enHref, canonicalUrl, hreflangLinks, savePreference }
}
