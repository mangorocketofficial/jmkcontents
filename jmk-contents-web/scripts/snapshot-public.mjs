import { applicationDefault, cert, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { writeFile, rename, readdir, readFile } from 'node:fs/promises'

// Only public fields consumed by the website are allowed into the Pages build.
const projectId = 'exam-affiliate-ads'
const account = process.env.FIREBASE_SERVICE_ACCOUNT_KEY && JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
if (account && account.project_id !== projectId) throw new Error('Incorrect Firestore project')
const db = getFirestore(initializeApp({ projectId, credential: account ? cert(account) : applicationDefault() }))
const appFields = ['app_name', 'app_name_full', 'description', 'description_full', 'app_category', 'status',
  'icon_url', 'app_store_url', 'google_play_url', 'toss_miniapp_url', 'rating', 'review_count',
  'is_featured', 'created_at', 'updated_at']
const conceptFields = ['app_id', 'title', 'category', 'content', 'importance', 'keywords', 'study_note',
  'created_at', 'updated_at']
function project(doc) {
  return Object.fromEntries(Object.entries(doc.data()).map(([key, value]) =>
    [key, typeof value?.toDate === 'function' ? value.toDate().toISOString() : value]))
}
const appsQuery = await db.collection('apps').where('status', '==', 'published').orderBy('created_at', 'desc').select(...appFields).get()
if (appsQuery.empty) throw new Error('No published apps returned')
const apps = appsQuery.docs.map(doc => ({ ...project(doc), bundle_id: doc.id }))
const slugs = new Set(apps.map(app => app.bundle_id))
for (const filename of await readdir('data/exams')) {
  if (!filename.endsWith('.json')) continue
  const { app } = JSON.parse(await readFile('data/exams/' + filename))
  if (app.status === 'published') slugs.add(app.bundle_id)
}
const concepts = []
let reads = Math.max(1, apps.length)
for (const slug of [...slugs].sort()) {
  const result = await db.collection('concepts').where('app_id', '==', slug).select(...conceptFields).get()
  reads += Math.max(1, result.size)
  for (const doc of result.docs) {
    if (doc.get('created_at') != null) concepts.push({ ...project(doc), id: doc.id })
  }
}
if (!concepts.length) throw new Error('No public concepts returned')
const filename = 'cloudflare/published.json'
await writeFile(filename + '.tmp', JSON.stringify({ apps, concepts }) + '\n')
await rename(filename + '.tmp', filename)
console.log({ publishedApps: apps.length, publicConcepts: concepts.length, estimatedDocumentReads: reads })
await db.terminate()
