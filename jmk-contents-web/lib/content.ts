import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { PUBLIC_APPS_TAG, PUBLIC_CONCEPTS_TAG } from './content-cache-tags'
import type { App, Concept, Lecture } from './firebase/types'
import * as firebaseContent from './firebase/apps'
import * as localContent from './local-content'

import { mergeApps, mergeConcepts, mergeLectures, sortAllConcepts, sortAppConcepts } from './content-merge'
export { buildContentSnapshot, getHomepageExamPreview } from './content-merge'

type ConceptWithAppName = Concept & { app_name: string }
type LectureWithAppName = Lecture & { app_name: string }
type AppWithConceptCount = App & { conceptCount: number }

const CACHE_SECONDS = 3600

// Next's Data Cache is shared across requests. Do not cache fallback data on errors.
// Dates are restored explicitly because cache hits return JSON, not Date instances.
const cachedApps = unstable_cache(firebaseContent.readPublishedApps, ['public-apps-v1'], {
  revalidate: CACHE_SECONDS,
  tags: [PUBLIC_APPS_TAG],
})
const cachedConceptRefs = unstable_cache(firebaseContent.readConceptRefs, ['public-concept-refs-v1'], {
  revalidate: CACHE_SECONDS,
  tags: [PUBLIC_CONCEPTS_TAG],
})
const cachedConceptsForApp = unstable_cache(
  firebaseContent.readConceptsForApp,
  ['public-app-concepts-v1'],
  { revalidate: CACHE_SECONDS, tags: [PUBLIC_CONCEPTS_TAG] },
)

function restoreDates<T extends { created_at: Date; updated_at: Date }>(row: T): T {
  return {
    ...row,
    created_at: new Date(row.created_at),
    updated_at: new Date(row.updated_at),
  }
}

async function readPublic<T>(read: () => Promise<T[]>, label: string): Promise<T[]> {
  try {
    return await read()
  } catch (error) {
    console.error(`Error fetching public ${label}:`, error)
    return []
  }
}

export const getApps = cache(async (): Promise<App[]> => {
  const [remote, local] = await Promise.all([
    readPublic(cachedApps, 'apps'),
    localContent.getApps(),
  ])
  return mergeApps([...remote.map(restoreDates), ...local])
})

export async function getFeaturedApps(): Promise<App[]> {
  const apps = await getApps()
  return apps.filter((app) => app.is_featured).slice(0, 3)
}

export async function getAppByBundleId(bundleId: string): Promise<App | null> {
  const apps = await getApps()
  return apps.find((app) => app.bundle_id === bundleId) || null
}

const loadConceptsForApp = cache(async (appId: string): Promise<ConceptWithAppName[]> => {
  const app = await getAppByBundleId(appId)
  if (!app) return []

  const [remote, local] = await Promise.all([
    readPublic(() => cachedConceptsForApp(appId), 'app concepts'),
    localContent.getConceptsByAppId(appId),
  ])
  return mergeConcepts(
    [...remote.map(restoreDates), ...local].map((concept) => ({
      ...concept,
      app_name: app.app_name,
    })),
    new Map([[appId, app.app_name]])
  )
})

export async function getConceptsByAppId(appId: string): Promise<Concept[]> {
  return sortAppConcepts(await loadConceptsForApp(appId))
}

export async function getConceptsByCategory(appId: string, category: string): Promise<Concept[]> {
  const concepts = await getConceptsByAppId(appId)
  return concepts.filter((concept) => concept.category === category)
}

export async function getLecturesByAppId(appId: string): Promise<Lecture[]> {
  const app = await getAppByBundleId(appId)
  if (!app) return []
  const [remote, local] = await Promise.all([
    firebaseContent.getLecturesByAppId(appId),
    localContent.getLecturesByAppId(appId),
  ])
  return mergeLectures(
    [...remote, ...local].map((lecture) => ({ ...lecture, app_name: app.app_name })),
    new Map([[appId, app.app_name]])
  )
}

export async function getLecturesByCategory(appId: string, category: string): Promise<Lecture[]> {
  const lectures = await getLecturesByAppId(appId)
  return lectures.filter((lecture) => lecture.category === category)
}

export async function getAllConcepts(): Promise<ConceptWithAppName[]> {
  const apps = await getApps()
  // Reuse the same bounded per-app cache as the individual concept pages.
  // Never store all full-text concepts in one oversized cache entry.
  return sortAllConcepts(
    (await Promise.all(apps.map((app) => loadConceptsForApp(app.bundle_id)))).flat()
  )
}

export async function getAllLectures(): Promise<LectureWithAppName[]> {
  const [apps, remote, local] = await Promise.all([
    getApps(),
    firebaseContent.getAllLectures(),
    localContent.getAllLectures(),
  ])
  const names = new Map(apps.map((app) => [app.bundle_id, app.app_name]))
  return mergeLectures([...remote, ...local].filter((row) => names.has(row.app_id)), names)
}

export const getAppsWithConceptCounts = cache(async (): Promise<AppWithConceptCount[]> => {
  const [apps, remote, local] = await Promise.all([
    getApps(),
    readPublic(cachedConceptRefs, 'concept counts'),
    localContent.getConceptRefs(),
  ])
  const counts = new Map<string, Set<string>>()
  for (const { id, app_id } of [...remote, ...local]) {
    let ids = counts.get(app_id)
    if (!ids) counts.set(app_id, (ids = new Set()))
    ids.add(id)
  }
  return apps.map((app) => ({
    ...app,
    conceptCount: counts.get(app.bundle_id)?.size ?? 0,
  }))
})
