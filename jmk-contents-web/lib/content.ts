import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { PUBLIC_APPS_TAG, PUBLIC_CONCEPTS_TAG } from './content-cache-tags'
import type { App, Concept, Lecture } from './firebase/types'
import * as firebaseContent from './firebase/apps'
import * as localContent from './local-content'

type ConceptWithAppName = Concept & { app_name: string }
type LectureWithAppName = Lecture & { app_name: string }
type AppWithConceptCount = App & { conceptCount: number }

interface ContentSnapshotInput {
  firebaseApps: App[]
  localApps: App[]
  firebaseConcepts: ConceptWithAppName[]
  localConcepts: ConceptWithAppName[]
  firebaseLectures: LectureWithAppName[]
  localLectures: LectureWithAppName[]
}

interface ContentSnapshot {
  apps: App[]
  concepts: ConceptWithAppName[]
  lectures: LectureWithAppName[]
}

export function getHomepageExamPreview<T extends Pick<App, 'bundle_id' | 'is_featured'>>(
  exams: T[],
  limit = 3
): T[] {
  const featuredExams = exams.filter((exam) => exam.is_featured)

  if (featuredExams.length >= limit) {
    return featuredExams.slice(0, limit)
  }

  const featuredIds = new Set(featuredExams.map((exam) => exam.bundle_id))
  const remainingExams = exams.filter((exam) => !featuredIds.has(exam.bundle_id))

  return [...featuredExams, ...remainingExams].slice(0, limit)
}

function getEarlierDate(left: Date, right: Date): Date {
  return left.getTime() <= right.getTime() ? left : right
}

function getLaterDate(left: Date, right: Date): Date {
  return left.getTime() >= right.getTime() ? left : right
}

function sortApps<T extends App>(apps: T[]): T[] {
  return [...apps].sort((left, right) => {
    const featuredDelta = Number(Boolean(right.is_featured)) - Number(Boolean(left.is_featured))
    if (featuredDelta !== 0) {
      return featuredDelta
    }

    return right.updated_at.getTime() - left.updated_at.getTime()
  })
}

function sortAppConcepts<T extends Concept>(concepts: T[]): T[] {
  return [...concepts].sort((left, right) => {
    const importanceDelta = right.importance - left.importance
    if (importanceDelta !== 0) {
      return importanceDelta
    }

    return right.updated_at.getTime() - left.updated_at.getTime()
  })
}

function sortAllConcepts(concepts: ConceptWithAppName[]): ConceptWithAppName[] {
  return [...concepts].sort((left, right) => right.updated_at.getTime() - left.updated_at.getTime())
}

function sortLectures<T extends Lecture>(lectures: T[]): T[] {
  return [...lectures].sort((left, right) => right.updated_at.getTime() - left.updated_at.getTime())
}

function mergeAppRecord(existing: App, incoming: App): App {
  return {
    ...existing,
    ...incoming,
    categories: incoming.categories && incoming.categories.length > 0
      ? incoming.categories
      : existing.categories,
    lectures: incoming.lectures && incoming.lectures.length > 0
      ? incoming.lectures
      : existing.lectures,
    is_featured: Boolean(existing.is_featured || incoming.is_featured),
    created_at: getEarlierDate(existing.created_at, incoming.created_at),
    updated_at: getLaterDate(existing.updated_at, incoming.updated_at),
  }
}

function mergeApps(apps: App[]): App[] {
  const mergedApps = new Map<string, App>()

  for (const app of apps) {
    const existing = mergedApps.get(app.bundle_id)
    if (!existing) {
      mergedApps.set(app.bundle_id, app)
      continue
    }

    mergedApps.set(app.bundle_id, mergeAppRecord(existing, app))
  }

  return sortApps([...mergedApps.values()])
}

function mergeConcepts(
  concepts: ConceptWithAppName[],
  appNameMap: Map<string, string>
): ConceptWithAppName[] {
  const mergedConcepts = new Map<string, ConceptWithAppName>()

  for (const concept of concepts) {
    const key = `${concept.app_id}:${concept.id}`
    const normalized = {
      ...concept,
      app_name: appNameMap.get(concept.app_id) || concept.app_name,
    }
    const existing = mergedConcepts.get(key)

    if (!existing || normalized.updated_at.getTime() >= existing.updated_at.getTime()) {
      mergedConcepts.set(key, normalized)
    }
  }

  return sortAllConcepts([...mergedConcepts.values()])
}

function mergeLectures(
  lectures: LectureWithAppName[],
  appNameMap: Map<string, string>
): LectureWithAppName[] {
  const mergedLectures = new Map<string, LectureWithAppName>()

  for (const lecture of lectures) {
    const key = `${lecture.app_id}:${lecture.id}`
    const normalized = {
      ...lecture,
      app_name: appNameMap.get(lecture.app_id) || lecture.app_name,
    }
    const existing = mergedLectures.get(key)

    if (!existing || normalized.updated_at.getTime() >= existing.updated_at.getTime()) {
      mergedLectures.set(key, normalized)
    }
  }

  return sortLectures([...mergedLectures.values()])
}

export function buildContentSnapshot(input: ContentSnapshotInput): ContentSnapshot {
  const apps = mergeApps([
    ...input.firebaseApps,
    ...input.localApps,
  ])
  const publishedAppIds = new Set(apps.map((app) => app.bundle_id))
  const appNameMap = new Map(apps.map((app) => [app.bundle_id, app.app_name]))

  const concepts = mergeConcepts(
    [...input.firebaseConcepts, ...input.localConcepts]
      .filter((concept) => publishedAppIds.has(concept.app_id)),
    appNameMap
  )

  const lectures = mergeLectures(
    [...input.firebaseLectures, ...input.localLectures]
      .filter((lecture) => publishedAppIds.has(lecture.app_id)),
    appNameMap
  )

  return {
    apps,
    concepts,
    lectures,
  }
}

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
