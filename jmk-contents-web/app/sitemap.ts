export const dynamic = 'force-static'
import type { MetadataRoute } from 'next'
import { getAppsWithConceptCounts } from '@/lib/content'
import { getCertContent, getCertSlugs } from '@/lib/cert-content'
import {focus} from '@/components/ScheduleLink'
import {guidePaths} from '@/components/Guides'
import shared from '@/data/shared-units.json'
import { practicalSlugs } from '@/lib/practical'
import { SITE_URL } from '@/lib/site'



function createStaticEntries(): MetadataRoute.Sitemap {

  return [
    {
      url: SITE_URL + '/training',
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: SITE_URL,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/exams`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/concepts`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    { url: `${SITE_URL}/apps`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/privacy/the-sori`, changeFrequency: 'monthly', priority: 0.4 },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/support`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ]
}

// 콘텐츠 DB에서 만든 예상문제·핵심요약·시험 정보 페이지.
async function createCertEntries(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getCertSlugs()
  const certs = await Promise.all(slugs.map((slug) => getCertContent(slug)))

  return certs.flatMap((cert) => {
    if (!cert) return []
    const base = `${SITE_URL}/exams/${cert.slug}`

    return [
      { url: base, changeFrequency: 'weekly' as const, priority: 0.8 },
      { url: `${base}/summary`, changeFrequency: 'monthly' as const, priority: 0.8 },
      { url: `${base}/info`, changeFrequency: 'monthly' as const, priority: 0.7 },
      ...cert.units.filter(unit => !Object.hasOwn(shared, base.replace(SITE_URL, '') + '/questions/' + unit.id)).map((unit) => ({
        url: `${base}/questions/${unit.id}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ]
  })
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = [...createStaticEntries(),
    ...['/calendar/2027','/insights/beauty-review','/insights/machine-review'].map(p=>({url:SITE_URL+p,lastModified:'2026-12-28'})),
     {url:SITE_URL+'/insights/forklift-top20',lastModified:"2026-12-17"}, {url:SITE_URL+'/insights/nail-wrong-answers',lastModified:"2026-12-24"}, ...guidePaths.map(p=>({url:SITE_URL+p,lastModified:(['/editorial','/guides'].includes(p) || focus.includes(p.split('/')[2])) ? '2026-12-28' : '2026-12-16'})), ...practicalSlugs.map(slug=>({url:`${SITE_URL}/exams/${slug}/practical`,lastModified:'2026-12-19'})), ...(await createCertEntries())]

  try {
    const apps = await getAppsWithConceptCounts()
    const examEntries = apps.flatMap((app) => {

      return [
        {
          url: `${SITE_URL}/exams/${app.bundle_id}`,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        },
        ...(app.conceptCount > 0 ? [{
          url: `${SITE_URL}/exams/${app.bundle_id}/concepts`,
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }] : []),
      ]
    })

    return [...new Map([...staticEntries, ...examEntries].map((entry) => [entry.url, entry])).values()]
  } catch (error) {
    console.error('Failed to generate sitemap with app entries:', error)
    return staticEntries
  }
}
