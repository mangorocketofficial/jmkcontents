import { readFileSync } from 'node:fs'
import type { App, Concept } from '@/lib/firebase/types'
import { buildContentSnapshot, sortAppConcepts } from '@/lib/content-merge'
import * as local from '@/lib/local-content'

interface Snapshot {
  apps: App[]
  concepts: Concept[]
}

function restoreDates<T extends App | Concept>(row: T): T {
  return { ...row, created_at: new Date(row.created_at), updated_at: new Date(row.updated_at) }
}

async function loadContent() {
  const remote: Snapshot = JSON.parse(readFileSync('published.json', 'utf8'))
  const [localApps, localConcepts] = await Promise.all([local.getApps(), local.getAllConcepts()])
  return buildContentSnapshot({
    firebaseApps: remote.apps.map(restoreDates),
    firebaseConcepts: remote.concepts.map(row => ({ ...restoreDates(row), app_name: row.app_id })),
    localApps, localConcepts, firebaseLectures: [], localLectures: [],
  })
}

let snapshot: ReturnType<typeof loadContent> | undefined
function content() {
  return snapshot ??= loadContent()
}

export async function getApps() { return (await content()).apps }
export async function getAllConcepts() { return (await content()).concepts }
export async function getAppByBundleId(id: string) {
  return (await getApps()).find(app => app.bundle_id === id) ?? null
}
export async function getConceptsByAppId(id: string) {
  return sortAppConcepts((await getAllConcepts()).filter(row => row.app_id === id))
}
export async function getAppsWithConceptCounts() {
  const { apps, concepts } = await content()
  const counts = new Map<string, number>()
  for (const row of concepts) counts.set(row.app_id, (counts.get(row.app_id) ?? 0) + 1)
  return apps.map(app => ({ ...app, conceptCount: counts.get(app.bundle_id) ?? 0 }))
}
