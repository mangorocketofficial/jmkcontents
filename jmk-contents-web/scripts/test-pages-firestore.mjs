// Integration test against a local Firebase Firestore emulator. Never contacts Google.
import assert from 'node:assert/strict'
import { generateKeyPairSync, verify } from 'node:crypto'
import { admin } from '../cloudflare/server/admin.mjs'
import { contact } from '../cloudflare/server/contact.mjs'
import { database } from '../cloudflare/server/firestore.mjs'

const host = process.env.FIRESTORE_EMULATOR_HOST
assert.match(host || '', /^127\.0\.0\.1:\d+$/, 'Start the local Firestore emulator first')
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const env = { ADMIN_PASSWORD: crypto.randomUUID(), FIREBASE_SERVICE_ACCOUNT_KEY: JSON.stringify({
  project_id: 'exam-affiliate-ads', client_email: 'emulator@example.invalid',
  private_key: privateKey.export({ format:'pem',type:'pkcs8' }),
}) }
const network = globalThis.fetch
let tokens = 0
globalThis.fetch = async (input, init) => {
  const url = new URL(input)
  if (url.href === 'https://oauth2.googleapis.com/token') {
    const [header,payload,sig] = init.body.get('assertion').split('.')
    assert(verify('RSA-SHA256', Buffer.from(header+'.'+payload), publicKey, Buffer.from(sig,'base64url')))
    const claim = JSON.parse(Buffer.from(payload,'base64url').toString())
    assert.equal(claim.aud,url.href)
    assert.equal(claim.scope,'https://www.googleapis.com/auth/datastore')
    tokens++
    return Response.json({ access_token:'owner', expires_in:3600 })
  }
  assert.equal(url.hostname,'firestore.googleapis.com')
  assert.equal(init.headers.authorization, 'Bearer owner')
  if (init.body) init = { ...init, body:init.body.replaceAll('projects/exam-affiliate-ads/databases/', 'projects/demo-jmk-admin/databases/') }
  return network('http://' + host + url.pathname.replace('/projects/exam-affiliate-ads/', '/projects/demo-jmk-admin/') + url.search, init)
}
const origin = 'https://jmk.example'
const get = (path,cookie='') => new Request(origin+path,{ headers:{cookie} })
const post = (path,values,cookie='') => new Request(origin+path,{ method:'POST',headers:{origin,cookie},body:new URLSearchParams(values) })
const requestId = crypto.randomUUID()
const data = { requestId, name:'테스트', email:'qa@example.invalid', subject:'접수 테스트', message:'로컬 에뮬레이터에서 접수와 처리를 확인합니다.' }
const submit = values => contact(new Request(origin+'/api/contact',{ method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(values) }),env)
assert.equal((await admin(get('/admin/contacts'),env)).headers.get('Location'),'/admin/login')
assert.equal((await contact(get('/api/contact'),env)).status,405)
assert.equal((await submit({...data,email:'invalid'})).status,400)
assert.equal((await submit(data)).status,200)
assert.equal((await submit(data)).status,200)
const db = database(env)
const saved = await db.get('contact_submissions',requestId)
assert.equal(saved.data.message,data.message)
assert.equal(saved.data.status,'pending')
const login = await admin(post('/admin/login',{password:env.ADMIN_PASSWORD}),env)
assert.equal(login.status,303)
const cookie = login.headers.get('Set-Cookie').split(';')[0]
const detail = '/admin/contacts/'+requestId+'/edit'
assert.match(await (await admin(get(detail,cookie),env)).text(),/qa@example\.invalid/)
const change = await admin(post(detail,{version:saved.version,status:'resolved'},cookie),env)
assert.equal(change.status,303)
assert.equal((await db.get('contact_submissions',requestId)).data.status,'resolved')
assert.equal((await admin(post(detail,{version:saved.version,status:'pending'},cookie),env)).status,409)
const id = crypto.randomUUID()
const form = { createId:id, app_id:'qa',title:'개념 테스트',content:'에뮬레이터 본문',importance:'3' }
assert.equal((await admin(post('/admin/concepts/new',form,cookie),env)).status,303)
const created = await db.get('concepts',id)
assert.equal(created.data.importance,3)
assert.equal((await admin(post('/admin/concepts/'+id+'/edit',{...form,title:'수정됨',version:created.version},cookie),env)).status,303)
assert.equal((await db.get('concepts',id)).data.title,'수정됨')
assert.match(await (await admin(get('/admin/contacts',cookie),env)).text(),/접수 테스트/)
assert.match((await admin(post('/admin/logout',{},cookie),env)).headers.get('Set-Cookie'),/Max-Age=0/)
assert.equal(tokens,1)
console.log('Firestore emulator passed: private routes, signed session, contact validation, submission, retry, inbox, status, edit conflicts, content create/update and logout.')
