import { getAppByBundleId } from '@/lib/content'
import { getExamStoreLinks } from '@/lib/exam-store-links'
import { appStoreUrl, googlePlayUrl, iosLabels, primaryIosUrl, storeAppsForExam } from '@/lib/store-catalog'

interface CertAppBannerProps {
  slug: string
  name: string
  iosUrl: string
}

function storeKey(href: string) {
  const url = new URL(href)
  return url.hostname === 'apps.apple.com'
    ? url.pathname.match(/\/id(\d+)\/?$/)?.[1] || href
    : url.searchParams.get('id') || href
}

export async function CertAppBanner({ slug, name, iosUrl }: CertAppBannerProps) {
  const app = await getAppByBundleId(slug)
  const rows = storeAppsForExam(slug).map(entry => ({
    name: entry.name,
    links: [
      ...(entry.ios ? [{
        href: appStoreUrl(entry.ios, entry.iosRegion),
        label: entry.iosRegion ? iosLabels[entry.iosRegion] : 'App Store',
      }] : []),
      ...(entry.android ? [{ href: googlePlayUrl(entry.android), label: 'Google Play' }] : []),
    ],
  }))
  const catalogIds = new Set(rows.flatMap(row => row.links.map(link => storeKey(link.href))))
  const links = getExamStoreLinks(slug, {
    primaryIos: primaryIosUrl(slug),
    catalog: app?.app_store_url,
    ios: iosUrl,
    android: app?.google_play_url,
    toss: app?.toss_miniapp_url,
  }).filter(link => !catalogIds.has(storeKey(link.href)))
  if (links.length) rows.push({ name, links })
  if (!rows.length) return null

  return (
    <aside aria-label={name + ' 앱 다운로드'} className="my-4 rounded-md border bg-muted/30 px-3 py-2 text-sm">
      <p className="font-bold">앱 다운로드</p>
      <ul className="divide-y">
        {rows.map(row => (
          <li key={row.links[0].href} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
            <span>{row.name}</span>
            {row.links.map(link => (
              <a key={link.href} href={link.href} aria-label={row.name + ' · ' + link.label}
                className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-300">
                {link.label}
              </a>
            ))}
          </li>
        ))}
      </ul>
    </aside>
  )
}
