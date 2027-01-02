type StorePlatform = 'ios' | 'android' | 'toss'

export type ExamStoreLink = { platform: StorePlatform; href: string; label: string }

const PLAY_PACKAGES: Readonly<Record<string, string>> = {
  barista2geup: 'com.onepunch.barista2',
  comactiv1: 'com.onepunch.computer1',
  comactiv2: 'com.onepunch.computer2',
  gulchakgiunjeongineungsa: 'com.onepunch.gulchakgi',
  hansigjorigineungsa: 'com.onepunch.hansikjorigineungsa',
  jegwagineungsa: 'com.onepunch.jegwagineungsa',
  jeppanggineungsa: 'com.onepunch.jebbanggineungsa',
  jigechaunjeongineungsa: 'com.kanomsoft.gigechandjongmin',
  miyongsa: 'com.eggsoft.nailjongmin',
  'miyongsa-ilban': 'com.kanomsoft.hairjongmin',
  'miyongsa-pibu': 'com.onepunch.beautyskin',
  saneobanjeongisa: 'com.kanomsoft.sanupjongmin',
  saneobanjeonsaneobgisa: 'com.onepunch.indsafetyind',
}

const LABELS: Record<StorePlatform, string> = {
  ios: 'App Store에서 다운로드',
  android: 'Google Play에서 다운로드',
  toss: '토스에서 열기',
}

function platformFor(url: URL): StorePlatform | undefined {
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return
  if (url.hostname === 'apps.apple.com' && /\/id\d+\/?$/.test(url.pathname)) return 'ios'
  if (url.hostname === 'play.google.com' && url.pathname === '/store/apps/details'
    && /^[a-z][\w]*(?:\.[a-z][\w]*)+$/i.test(url.searchParams.get('id') ?? '')) return 'android'
  if (url.hostname === 'minion.toss.im' && /^\/[\w-]+\/?$/.test(url.pathname)) return 'toss'
  if (url.hostname === 'tossminiapp.com' && /^\/d\/[^/]+\/launch\/?$/.test(url.pathname)) return 'toss'
}

export function getExamStoreLinks(
  slug: string,
  urls: { primaryIos?: string; catalog?: string; ios?: string; android?: string; toss?: string },
): ExamStoreLink[] {
  const playPackage = Object.hasOwn(PLAY_PACKAGES, slug) ? PLAY_PACKAGES[slug] : undefined
  const links = new Map<StorePlatform, ExamStoreLink>()
  const candidates = [
    urls.primaryIos, urls.catalog, urls.ios, urls.android, urls.toss,
    playPackage && `https://play.google.com/store/apps/details?id=${playPackage}&hl=ko&gl=KR`,
  ]
  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      const url = new URL(candidate)
      const platform = platformFor(url)
      if (platform && !links.has(platform)) {
        links.set(platform, { platform, href: url.href, label: LABELS[platform] })
      }
    } catch {
      // Do not render broken or non-store placeholders.
    }
  }
  return (['ios', 'android', 'toss'] as const).flatMap((platform) => {
    const link = links.get(platform)
    return link ? [link] : []
  })
}
