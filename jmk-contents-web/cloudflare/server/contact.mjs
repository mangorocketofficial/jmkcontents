import { database, DatabaseError } from './firestore.mjs'
import { InputError, readText, sameOrigin, textField } from './http.mjs'
const reply = (success, message, status) => Response.json({ success, message }, { status, headers: { 'Cache-Control': 'no-store' } })
export async function contact(request, env, connect = database) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  if (!sameOrigin(request)) return reply(false, '문의 페이지에서 다시 접수해 주세요.', 403)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(false, '잘못된 형식입니다.', 415)
  try {
    const data = JSON.parse(await readText(request, 32768))
    if (!data || typeof data !== 'object') throw new InputError()
    const email = textField(data.email, 3, 254)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError()
    const id = textField(data.requestId, 36, 36)
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) throw new InputError()
    const now = new Date().toISOString()
    await connect(env).create('contact_submissions', id, {
      email, name: textField(data.name ?? '', 0, 100) || '익명', subject: textField(data.subject ?? '', 0, 250) || '(제목 없음)',
      message: textField(data.message, 10, 5000), status: 'pending', created_at: now, updated_at: now,
    })
  } catch (error) {
    if (error instanceof InputError || error instanceof SyntaxError) return reply(false, '이메일과 문의 내용(10~5,000자)을 확인해 주세요.', 400)
    if (!(error instanceof DatabaseError && error.status === 409)) return reply(false, '접수하지 못했습니다. 다시 시도하거나 아래 이메일을 이용해 주세요.', 503)
  }
  return reply(true, '문의가 접수되었습니다.', 200)
}
