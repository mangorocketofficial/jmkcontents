import { getAllConcepts, getApps, getAppsWithConceptCounts, getConceptsByAppId } from '../content'
import * as db from '../firebase/apps'
import * as local from '../local-content'
import type { App, Concept } from '../firebase/types'

jest.mock('next/cache', () => ({
  unstable_cache: (read: (...args: never[]) => Promise<unknown>) =>
    async (...args: never[]) => JSON.parse(JSON.stringify(await read(...args))),
}))
jest.mock('../firebase/apps')
jest.mock('../local-content')

const date = new Date('2026-11-01T00:00:00Z')
const app = (id: string): App => ({
  bundle_id: id, app_name: id, status: 'published', created_at: date, updated_at: date,
})
const concept = (appId: string, id: string, title = id): Concept => ({
  app_id: appId, id, title, category: '기본', content: '설명', importance: 3,
  keywords: '', study_note: '', created_at: date, updated_at: date,
})

beforeEach(() => {
  jest.resetAllMocks()
  jest.mocked(db.readPublishedApps).mockResolvedValue([app('skin')])
  jest.mocked(local.getApps).mockResolvedValue([app('hair')])
  jest.mocked(db.readConceptsForApp).mockResolvedValue([])
  jest.mocked(local.getConceptsByAppId).mockResolvedValue([])
  jest.mocked(db.readConceptRefs).mockResolvedValue([])
  jest.mocked(local.getConceptRefs).mockResolvedValue([])
})

it('loads public apps without reading concept or lecture collections', async () => {
  expect((await getApps()).map(a => a.bundle_id)).toEqual(['skin', 'hair'])
  expect(db.readConceptsForApp).not.toHaveBeenCalled()
  expect(db.readConceptRefs).not.toHaveBeenCalled()
  expect(db.getAllConcepts).not.toHaveBeenCalled()
  expect(db.getAllLectures).not.toHaveBeenCalled()
})

it('keeps menu counts deduplicated without loading document bodies or lectures', async () => {
  jest.mocked(db.readConceptRefs).mockResolvedValue([concept('skin', '1'), concept('skin', '2')])
  jest.mocked(local.getConceptRefs).mockResolvedValue([concept('skin', '1'), concept('hair', '1')])
  expect((await getAppsWithConceptCounts()).map(a => a.conceptCount)).toEqual([2, 1])
  expect(db.readConceptsForApp).not.toHaveBeenCalled()
  expect(db.getAllConcepts).not.toHaveBeenCalled()
  expect(db.getAllLectures).not.toHaveBeenCalled()
})

it('scopes concept lookups, restores dates, and prefers local duplicates on ties', async () => {
  jest.mocked(db.readConceptsForApp).mockResolvedValue([concept('skin', '1', 'remote')])
  jest.mocked(local.getConceptsByAppId).mockResolvedValue([concept('skin', '1', 'local')])
  expect(await getConceptsByAppId('skin')).toEqual([expect.objectContaining({
    app_id: 'skin', title: 'local', updated_at: date,
  })])
  expect(await getConceptsByAppId('unlisted')).toEqual([])
  expect(jest.mocked(db.readConceptsForApp).mock.calls).toEqual([['skin']])
})

it('assembles the global page from scoped caches for listed apps only', async () => {
  jest.mocked(db.readConceptsForApp).mockImplementation(async id => [concept(id, 'cached')])
  expect(await getAllConcepts()).toEqual([
    expect.objectContaining({ app_id: 'skin', app_name: 'skin', updated_at: date }),
    expect.objectContaining({ app_id: 'hair', app_name: 'hair', updated_at: date }),
  ])
  expect(jest.mocked(db.readConceptsForApp).mock.calls).toEqual([['skin'], ['hair']])
  expect(db.getAllConcepts).not.toHaveBeenCalled()
})
