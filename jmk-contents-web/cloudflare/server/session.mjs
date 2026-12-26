const encoder = new TextEncoder()
const name = '__Host-jmk-admin'
const ttl = 4 * 3600
async function key(secret) {
  return crypto.subtle.importKey('raw', encoder.encode('jmk.admin.session.v1/' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}
export async function passwordMatches(input, password) {
  if (!password || !input) return false
  const signer = await key(password)
  const sig = await crypto.subtle.sign('HMAC', signer, encoder.encode('login/' + password))
  return crypto.subtle.verify('HMAC', signer, sig, encoder.encode('login/' + input))
}
export async function issueCookie(secret) {
  const payload = Math.floor(Date.now() / 1000) + ttl + '.' + crypto.randomUUID()
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', await key(secret), encoder.encode(payload)))
  const hex = Array.from(signature, n => n.toString(16).padStart(2, '0')).join('')
  return name + '=' + payload + '.' + hex + '; Path=/; Max-Age=' + ttl + '; Secure; HttpOnly; SameSite=Strict'
}
export const expireCookie = name + '=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict'
export async function hasSession(request, secret) {
  if (!secret) return false
  const cookie = (request.headers.get('Cookie') || '').split(/;\s*/).find(part => part.startsWith(name + '='))
  const match = cookie?.slice(name.length + 1).match(/^(\d{10})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/)
  const now = Math.floor(Date.now() / 1000)
  if (!match || Number(match[1]) <= now || Number(match[1]) > now + ttl) return false
  const signature = Uint8Array.from(match[3].match(/../g), hex => parseInt(hex, 16))
  return crypto.subtle.verify('HMAC', await key(secret), signature, encoder.encode(match[1] + '.' + match[2]))
}
