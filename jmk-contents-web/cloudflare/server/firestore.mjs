const project = 'exam-affiliate-ads'
const api = 'https://firestore.googleapis.com/v1/projects/' + project + '/databases/(default)/documents'
const encoder = new TextEncoder()
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
let cached

async function accessToken(secret) {
  if (cached?.secret === secret && Date.now() < cached.expires) return cached.token
  if (!secret) throw new Error('Missing database binding')
  const account = JSON.parse(secret)
  if (account.project_id !== project) throw new Error('Wrong database binding')
  const now = Math.floor(Date.now() / 1000)
  const encode = value => base64url(encoder.encode(JSON.stringify(value)))
  const endpoint = 'https://oauth2.googleapis.com/token'
  const claim = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
    iss: account.client_email, scope: 'https://www.googleapis.com/auth/datastore',
    aud: endpoint, iat: now, exp: now + 3600,
  })
  const der = account.private_key.replace(/\\n/g, '\n').replace(/-----[^-]+-----|\s/g, '')
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(der), c => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(claim))
  const response = await fetch(endpoint, { method: 'POST', body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: claim + '.' + base64url(new Uint8Array(signature)),
  }) })
  if (!response.ok) throw new Error('Database authentication failed')
  const { access_token: token, expires_in } = await response.json()
  cached = { token, secret, expires: Date.now() + (expires_in - 120) * 1000 }
  return token
}

function encode(value) {
  if (value === null) return { nullValue: null }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } }
  if (typeof value === 'boolean') return { booleanValue: value }
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value }
  return { stringValue: value }
}
function decode(field) {
  if ('arrayValue' in field) return (field.arrayValue.values || []).map(decode)
  if ('integerValue' in field) return Number(field.integerValue)
  if ('mapValue' in field) return unpack(field.mapValue.fields)
  return Object.values(field)[0]
}
const pack = data => Object.fromEntries(Object.entries(data).map(([k,v]) => [k, encode(v)]))
const unpack = fields => Object.fromEntries(Object.entries(fields || {}).map(([k,v]) => [k, decode(v)]))
const doc = raw => ({ data: unpack(raw.fields), id: raw.name.split('/').pop(), version: raw.updateTime })
export class DatabaseError extends Error {
  constructor(status) { super('Database request failed'); this.status = status }
}
export function database(env) {
  async function request(path, params, method = 'GET', body) {
    const token = await accessToken(env.FIREBASE_SERVICE_ACCOUNT_KEY)
    const url = new URL(api + (path.startsWith(':') ? '' : '/') + path)
    url.search = params.toString().replaceAll('+', '%20')
    const result = await fetch(url, { method, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: body && JSON.stringify(body) })
    if (!result.ok) throw new DatabaseError(result.status)
    return result.json()
  }
  const path = (collection, id) => collection + '/' + encodeURIComponent(id)
  return {
    async list(collection, pageToken, orderBy) {
      const params = new URLSearchParams({ pageSize: '40' })
      if (orderBy) params.set('orderBy', orderBy)
      if (pageToken) params.set('pageToken', pageToken)
      const result = await request(collection, params)
      return { docs: (result.documents || []).map(doc), next: result.nextPageToken }
    },
    async get(collection, id) { return doc(await request(path(collection, id), new URLSearchParams())) },
    async create(collection, id, data) {
      return request(collection, new URLSearchParams({ documentId: id }), 'POST', { fields: pack(data) })
    },
    async update(collection, id, version, data) {
      return request(':commit', new URLSearchParams(), 'POST', { writes: [{
        update: { name: 'projects/' + project + '/databases/(default)/documents/' + collection + '/' + id, fields: pack(data) },
        updateMask: { fieldPaths: Object.keys(data) }, currentDocument: { updateTime: version },
      }] })
    },
  }
}
