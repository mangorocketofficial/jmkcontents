import { database, DatabaseError } from './firestore.mjs'
import { InputError, readText, sameOrigin, textField } from './http.mjs'
import { sections, readFields } from './fields.mjs'
import { hasSession, passwordMatches, issueCookie, expireCookie } from './session.mjs'

const escape = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c])
const headers = { 'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow',
  'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'", 'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff' }
function page(title, body, status = 200) {
  return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escape(title) + ' · JMK Contents</title><style>body{font:16px/1.6 system-ui;color:#192d28;background:#f6f8f7;max-width:54rem;margin:2rem auto;padding:0 1rem}main{background:white;border:1px solid #cad7d0;border-radius:.7rem;padding:1.5rem}a{color:#15664e}nav{display:flex;flex-wrap:wrap;gap:1rem;align-items:center}nav form{margin-left:auto}label{display:block;margin:1rem 0}input:not([type=checkbox]),textarea,select{display:block;width:100%;max-width:46rem;box-sizing:border-box;padding:.55rem;font:inherit}button{padding:.55rem 1rem;font:inherit;cursor:pointer}li{padding:.45rem 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}small{color:#51685d}</style><main><h1>' + escape(title) + '</h1>' + body + '</main></html>',
    { status, headers: { ...headers, 'Content-Type':'text/html;charset=utf-8' } })
}
const redirect = (location, cookie) => new Response(null, { status:303, headers:{ ...headers, Location:location, ...(cookie ? {'Set-Cookie':cookie} : {}) } })
const link = (url, label) => '<a href="' + escape(url) + '">' + escape(label) + '</a>'
const nav = '<nav>' + Object.entries(sections).map(([slug,s]) => link('/admin/' + slug, s.label)).join(' ') +
  '<form method="post" action="/admin/logout"><button>로그아웃</button></form></nav>'
const labels = { pending:'대기', in_progress:'처리 중', resolved:'완료', draft:'초안', published:'공개', archived:'보관' }
function input(name, [label,type,required,min,max], value) {
  const attrs = ' name="' + name + '"' + (required ? ' required' : '')
  let control
  if (Array.isArray(type)) control = '<select' + attrs + '>' + type.map(v => '<option value="' + escape(v) + '"' + (v === value ? ' selected' : '') + '>' + escape(labels[v] ?? v) + '</option>').join('') + '</select>'
  else if (type === 'textarea') control = '<textarea rows="6"' + attrs + '>' + escape(value) + '</textarea>'
  else if (type === 'checkbox') control = '<input type="checkbox"' + attrs + (value ? ' checked' : '') + '>'
  else control = '<input type="' + (['number','url'].includes(type) ? type : 'text') + '"' + attrs + (min != null ? ' min="' + min + '" max="' + max + '"' : '') + ' value="' + escape(value) + '">'
  return '<label>' + escape(label) + control + '</label>'
}
const docURL = (slug, id) => '/admin/' + slug + '/' + encodeURIComponent(id) + '/edit'
const hidden = (name,value) => '<input type="hidden" name="' + name + '" value="' + escape(value) + '">'
const login = '<form method="post"><label>관리자 비밀번호<input type="password" name="password" autocomplete="current-password" required></label><button>로그인</button></form>'
export async function admin(request, env, connect = database) {
  const url = new URL(request.url)
  const [, base, slug, rawId, action, ...extra] = url.pathname.replace(/\/$/, '').split('/')
  const post = request.method === 'POST'
  if (base !== 'admin' || extra.length) return page('페이지를 찾을 수 없습니다', '', 404)
  if (!post && request.method !== 'GET') return new Response(null,{status:405,headers:{...headers,Allow:'GET, POST'}})
  if (post && !sameOrigin(request)) return page('요청을 확인해 주세요', '',403)
  if (post && request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return page('지원하지 않는 양식입니다','',415)
  try {
    const sessionKey = env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD
    if (slug === 'login' && !rawId) {
      if (!post) return page('관리자 로그인',login)
      if (!env.ADMIN_PASSWORD) return page('관리자 연결을 준비 중입니다','',503)
      const form = new URLSearchParams(await readText(request,4096))
      if (!await passwordMatches(form.get('password'),env.ADMIN_PASSWORD)) return page('관리자 로그인','<p>비밀번호를 확인해 주세요.</p>'+login,401)
      return redirect('/admin',await issueCookie(sessionKey))
    }
    if (!await hasSession(request,sessionKey)) return redirect('/admin/login')
    if (slug === 'logout' && !rawId && post) return redirect('/admin/login',expireCookie)
    if (!slug && !post) return page('JMK Contents 관리자',nav)
    const section = Object.hasOwn(sections,slug) && sections[slug]
    if (!section) return page('페이지를 찾을 수 없습니다',nav,404)
    const db = connect(env)
    const contacts = slug === 'contacts'
    if (!rawId && !post) {
      const result = await db.list(section.collection,url.searchParams.get('page'),contacts ? 'created_at desc' : undefined)
      const rows = result.docs.map(({id,data}) => '<li>' + link(docURL(slug,id),data[section.title] || id) + (contacts ? ' <small>' + escape(labels[data.status]) + ' · ' + escape(data.created_at) + '</small>' : '') + '</li>')
      return page(section.label,nav + (contacts ? '' : '<p>' + link('/admin/'+slug+'/new','새 항목 추가') + '</p>') + (rows.length ? '<ul>'+rows.join('')+'</ul>' : '<p>등록된 항목이 없습니다.</p>') + (result.next ? link('?page='+encodeURIComponent(result.next),'다음 페이지') : ''))
    }
    const fresh = rawId === 'new' && !action && !contacts
    if (!fresh && (!rawId || action !== 'edit')) return page('페이지를 찾을 수 없습니다',nav,404)
    const id = decodeURIComponent(rawId)
    if (!id || id.includes('/') || id === '.' || id === '..' || id.length > 500) throw new InputError()
    if (!post) {
      const record = fresh ? { data:{} } : await db.get(section.collection,id)
      const body = contacts ? '<p>'+escape(record.data.name)+' · '+escape(record.data.email)+'</p><h2>'+escape(record.data.subject)+'</h2><pre>'+escape(record.data.message)+'</pre>' : ''
      const form = (fresh && slug === 'apps' ? input('id',['앱 ID','text',true],'') : '') + Object.entries(section.fields).map(([k,spec]) => input(k,spec,record.data[k])).join('')
      return page(section.label + (fresh ? ' 등록' : ' 상세'),nav + (url.searchParams.has('saved') ? '<p role="status">Firestore에 저장되었습니다.</p>' : '') + (url.searchParams.has('publishError') ? '<p>공개 사이트 빌드를 시작하지 못했습니다.</p>' : '') + body + '<form method="post">' + hidden('version',record.version || '') + (fresh ? hidden('createId',crypto.randomUUID()) : '') + form + '<button>저장</button></form>')
    }
    const form = new URLSearchParams(await readText(request,512000))
    const data = readFields(section.fields,form)
    const now = new Date().toISOString()
    data.updated_at = now
    let savedId = id
    if (fresh) {
      savedId = textField(form.get(slug === 'apps' ? 'id' : 'createId'),1,180)
      if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(savedId)) throw new InputError()
      data.created_at = now
      if (slug === 'affiliate-ads') Object.assign(data,{ impressions:0, clicks:0 })
      if (slug === 'apps') data.marketing_url = 'https://www.jmkcontents.com/exams/'+savedId
      await db.create(section.collection,savedId,data)
    } else await db.update(section.collection,id,textField(form.get('version'),1,80),data)
    let suffix = '?saved=1'
    if (slug === 'apps' || slug === 'concepts') {
      let errorCode = 'unconfigured'
      if (env.PAGES_DEPLOY_HOOK) {
        try {
          const response = await fetch(env.PAGES_DEPLOY_HOOK, {
            method: 'POST', redirect: 'manual', body: '',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'JMK-Contents-Admin' },
          })
          const result = await response.json().catch(() => null)
          errorCode = response.ok && result?.success ? '' : String(response.status)
        } catch { errorCode = 'connection' }
      }
      if (errorCode) suffix += '&publishError=' + errorCode
    }
    return redirect(docURL(slug,savedId) + suffix)
  } catch (error) {
    if (error instanceof URIError || error instanceof InputError) return page('입력 값을 확인해 주세요',nav,400)
    if (error instanceof DatabaseError && error.status === 404) return page('항목을 찾을 수 없습니다',nav,404)
    if (error instanceof DatabaseError && [400,409,412].includes(error.status)) return page('저장되지 않았습니다','<p>목록에서 최신 내용을 열어 다시 시도해 주세요.</p>'+nav,409)
    return page('저장소에 연결하지 못했습니다','<p>잠시 후 다시 시도해 주세요.</p>'+nav,503)
  }
}
