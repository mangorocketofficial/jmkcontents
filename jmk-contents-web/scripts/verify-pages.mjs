import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const out = '.pages-build/out'
const site = 'https://www.jmkcontents.com'
const read = file => readFileSync(file, 'utf8')
const html = route => read(path.join(out, route === '/' ? 'index.html' : route + '.html'))
const expected = new Set(['/', '/exams', '/apps', '/concepts', '/about', '/contact', '/privacy', '/privacy/the-sori', '/support', '/terms'])
expected.add('/training')
assert(html('/training').includes('자격증별 모집 과정'))
assert(JSON.parse(read(path.join(out,'_routes.json'))).include.includes('/api/training'))
assert(html('/training').includes('우리 동네 국비지원 학원 찾기'))
assert(html('/').includes('href="/training"'))
const schools = JSON.parse(read(path.join(out,'training-20260910.json')))
assert.equal(schools.length,11237)
assert.equal(schools.filter(s=>s.point).length,9216)
const jsonDir = dir => readdirSync(dir).filter(file => file.endsWith('.json')).map(file => JSON.parse(read(path.join(dir, file))))
const { apps, concepts } = JSON.parse(read('cloudflare/published.json'))
assert(apps.length > 0 && concepts.length > 0)
const local = jsonDir('data/exams').filter(row => row.app.status === 'published')
const published = new Map([...apps, ...local.map(row => row.app)].map(app => [app.bundle_id, app]))
const publicConcepts = [...concepts, ...local.flatMap(row => row.concepts)]
const conceptIds = new Set(publicConcepts.map(c => c.app_id + ':' + c.id))
const appsWithConcepts = new Set(publicConcepts.map(row => row.app_id))
for (const slug of published.keys()) {
  expected.add('/exams/' + slug)
  if (appsWithConcepts.has(slug)) expected.add('/exams/' + slug + '/concepts')
}
assert(html('/exams').includes('공무원 시험'))
for (const slug of ['sobanggongmuwon', 'civil-service-english', 'civil-service-grade-9']) {
  assert(html('/exams').includes('href="/exams/' + slug + '"'), slug)
  const app = published.get(slug)
  const landing = html('/exams/' + slug)
  assert(landing.includes(app.official_exam_guide.name), slug)
  if (app.app_store_url) assert(landing.includes(app.app_store_url), slug)
}
assert(html('/concepts').includes(conceptIds.size.toLocaleString('en-US')), 'Concept count mismatch')
let questions = 0
for (const cert of jsonDir('data/cert')) {
  const base = '/exams/' + cert.slug
  for (const suffix of ['', '/summary', '/info']) expected.add(base + suffix)
  for (const unit of cert.units) {
    const route = base + '/questions/' + unit.id
    expected.add(route)
    const page = html(route)
    assert(page.includes('id="practice-index"') && page.includes('id="practice-list"'), route)
    assert.equal((page.match(/ data-review="/g) ?? []).length, unit.questions.length, route)
    assert.equal((page.match(/>정답과 해설 보기<\/summary>/g) ?? []).length, unit.questions.length, route)
    assert.equal((page.match(/<li\b[^>]*\bid="/g) ?? []).length, unit.questions.length, route)
    for (const q of unit.questions) {
      assert(page.includes('id="' + q.id + '"'), route + '#' + q.id)
      questions++
    }
  }
}
const aliases = JSON.parse(read('data/shared-units.json'))
for (const [from,to] of Object.entries(aliases)) {
  assert(expected.has(to) && expected.delete(from) && !aliases[to])
  assert(html(from).includes('rel="canonical" href="' + site + to + '"'))
}
for (const route of ['/editorial','/insights','/insights/forklift-top20','/insights/nail-wrong-answers','/guides',...readdirSync(path.join(out,'guides')).filter(p=>p.endsWith('.html')).map(p=>'/guides/'+p.slice(0,-5))]) {
  expected.add(route)
  if (route.startsWith('/guides/')) {
    const graph=JSON.parse(html(route).match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert(graph['@graph'][2].mainEntity.every(q=>html(route).includes(q.name)))
  }
}
for (const [slug, text] of [['jigechaunjeongineungsa', '드럼통 위 화물 싣기'], ['gulchakgiunjeongineungsa', 'B지점 사이로 선회하기']]) {
  const route = '/exams/' + slug + '/practical'
  expected.add(route)
  const page = html(route)
  for (const part of [text, '코스와 작업 순서', '실격 기준', '년 합격률', '실격 판단 연습', '고용24에서 과정 찾기']) assert(page.includes(part), route + ': ' + part)
  assert(html('/exams/' + slug).includes('href="' + route + '"'), route + ' 탭 링크')
  assert(html('/guides/' + slug).includes('href="' + route + '"'), route + ' 가이드 링크')
}
const calendar = html('/calendar/2027')
expected.add('/calendar/2027')
for (const date of ['2.16–2.17','2.24–2.25','4.28–4.29','7.14–7.15','8.11–8.12','9.29–9.30','3.18 제외','5283125','5285125']) assert(calendar.includes(date),date)
const continuous = JSON.parse(read('data/continuous-2027.json'))
assert.equal(continuous.written.length,36)
assert.equal(continuous.practical.length,20)
const data = JSON.parse(read('data/learning-20261227.json'))
for (const slug of [...Object.keys(data),'jeongigineungsa','jogyeonggineungsa','jegwagineungsa','jeppanggineungsa']) {
  for (const route of ['/guides/'+slug,'/exams/'+slug,'/exams/'+slug+'/info'])
    assert(html(route).includes('id="schedule-2027"'),route)
  assert(html('/guides/'+slug).includes('id="practice-note"'),slug)
}
for (const name of ['beauty-review','machine-review']) {
  const route='/insights/'+name
  expected.add(route)
  assert(html('/').includes('href="'+route+'"'))
  assert(html('/guides').includes('href="'+route+'"'))
  for (const [slug,rows] of Object.entries(data)) {
    if (slug.startsWith('miyongsa') !== (name==='beauty-review')) continue
    for (const row of rows.slice(0,2)) {
      const target='/exams/'+slug+'/questions/'+row.id
      assert(expected.has(target) && html(route).includes('href="'+target+'"'),target)
    }
  }
}
const publishedStats = JSON.parse(read('.pages-build/data/study-stats.json'))
for(const [slug,report] of Object.entries(publishedStats)){
 const rendered=html('/guides/'+slug)
 assert.equal(rendered.includes('id="study-stats"'), report.rows.length > 0, slug)
 for(const row of report.rows){
  assert(row.questions>=5 && row.attempts>=30*row.questions && row.miss>=0 && row.miss<=100)
  assert(rendered.includes('/exams/'+slug+'/questions/'+row.id))
 }
}
const xml = read(path.join(out, 'sitemap.xml'))
const urls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]))
for (const route of expected) {
  const url = site + (route === '/' ? '' : route)
  assert(urls.has(url) || (route === '/' && urls.has(url + '/')), 'Missing sitemap URL ' + url)
  const page = html(route)
  assert(page.includes('rel="canonical" href="' + url + '"') ||
    (route === '/' && page.includes('rel="canonical" href="' + site + '/"')), 'Canonical mismatch ' + route)
  assert(!/<meta[^>]+content="[^"]*noindex/.test(page), 'Unexpected noindex ' + route)
}
assert.equal(urls.size, expected.size)
const redirects = new Set(read(path.join(out,'_redirects')).split(/\r?\n/))
for (const route of expected) {
  if (!/^\/exams\/[^/]+$/.test(route)) continue
  if (!expected.has(route + '/concepts')) {
    assert(!existsSync(path.join(out, route + '/concepts.html')), route)
    assert(redirects.has(route + '/concepts ' + route + ' 308'), route)
  }
  assert(!html(route).includes('필기 시험 대비 예상문제와 해설, 단원별 핵심요약을 정리했습니다.'), route)
}
for (const slug of ['miyongsa', 'jigechaunjeongineungsa']) {
  assert(html('/').includes('href="/exams/' + slug + '#lesson"'))
  assert(html('/exams/' + slug).includes('id="lesson"'))
}
assert(html('/').includes('google-adsense-account'))

const appDirectory = html('/apps')
const storeApps = JSON.parse(read('data/store-apps.json'))
for (const platform of ['ios', 'android']) {
  const ids = storeApps.flatMap(app => app[platform] ?? [])
  assert.equal(ids.length, new Set(ids).size, platform + ' duplicates')
}
for (const app of storeApps) {
  assert(app.ios || app.android, app.name)
  if (app.ios) assert(appDirectory.includes('https://apps.apple.com/' + (app.iosRegion || 'kr') + '/app/id' + app.ios), app.name)
  if (app.android) assert(appDirectory.includes('https://play.google.com/store/apps/details?id=' + app.android), app.name)
  for (const slug of [app.exam, ...(app.alsoExams || [])].filter(Boolean)) {
    const base = '/exams/' + slug
    const routes = [base, ...['/concepts', '/practical']
      .filter(suffix => existsSync(path.join(out, base + suffix + '.html')))
      .map(suffix => base + suffix)]
    const certFile = 'data/cert/' + slug + '.json'
    if (existsSync(certFile)) {
      const cert = JSON.parse(read(certFile))
      routes.push(base + '/info', base + '/summary', ...cert.units.map(unit => base + '/questions/' + unit.id))
    }
    for (const route of routes) {
      const page = html(route)
      if (app.ios) assert(page.includes('/app/id' + app.ios), route + ': ' + app.name + ' App Store link')
      if (app.android) assert(page.includes('https://play.google.com/store/apps/details?id=' + app.android), route + ': ' + app.name + ' Google Play link')
    }
  }
}
for (const [slug, id] of [['adsp', '6843931183'], ['sqld', '6844384610'], ['bigdata', '6844863851']]) {
  assert(html('/exams/' + slug).includes('https://apps.apple.com/kr/app/id' + id), slug + ' App Store link')
}
const forkliftPath = '/exams/jigechaunjeongineungsa'
const forkliftDownload = html(forkliftPath).match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert(forkliftDownload?.includes('실기 3D') && forkliftDownload.includes('합격 패스'), '지게차 통합 앱 안내')
const forkliftIos = forkliftDownload.match(/<a\b[^>]*data-store="ios"[^>]*>/)?.[0]
assert(forkliftIos?.includes('href="https://apps.apple.com/kr/app/id6657958756"'), '지게차 통합 앱 기본 링크')
assert(forkliftDownload.includes('href="https://apps.apple.com/kr/app/id6826761191"'), '지게차 별도 실기 앱 링크')
assert(html('/guides/jigechaunjeongineungsa').includes('href="' + forkliftPath + '#app-download"'), '지게차 가이드 앱 안내 링크')
const excavatorDownload = html('/exams/gulchakgiunjeongineungsa').match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert(excavatorDownload?.includes('실기 3D') && excavatorDownload.includes('합격 패스'), '굴착기 통합 앱 안내')
assert(excavatorDownload.includes('href="https://apps.apple.com/kr/app/id6677008911"'), '굴착기 통합 앱 링크')
const hansikDownload = html('/exams/hansigjorigineungsa').match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert(hansikDownload?.includes('실기 코치') && hansikDownload.includes('합격 패스'), '한식 통합 앱 안내')
assert(hansikDownload.includes('href="https://apps.apple.com/kr/app/id6578423826"'), '한식 통합 앱 링크')
const nailDownload = html('/exams/miyongsa').match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert(nailDownload?.includes('실기 코치') && nailDownload.includes('합격 패스'), '네일 통합 앱 안내')
assert(nailDownload.includes('href="https://apps.apple.com/kr/app/id6736583151"'), '네일 통합 앱 링크')
const hairDownload = html('/exams/miyongsa-ilban').match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert(hairDownload?.includes('실기 코치') && hairDownload.includes('합격 패스'), '미용사(일반) 통합 앱 안내')
assert(hairDownload.includes('href="https://apps.apple.com/kr/app/id6736617472"'), '미용사(일반) 통합 앱 링크')
for (const [slug, name, id, word] of [['jojugineungsa', '조주기능사', '6733245418', '실기 시뮬레이터'], ['jigeopsangdamsa2geup', '직업상담사 2급', '6740855320', '실기 필답형'], ['sikpumanjeongisa', '식품안전기사', '6748732949', '실기 필답형'], ['sikpumsaneobgisa', '식품산업기사', '6748732949', '실기 작업형']]) {
  const download = html('/exams/' + slug).match(/<section\b[^>]*id="app-download"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert(download?.includes(word) && download.includes('합격 패스'), name + ' 통합 앱 안내')
  assert(download.includes('href="https://apps.apple.com/kr/app/id' + id + '"'), name + ' 통합 앱 링크')
}
const practiceExams = JSON.parse(read('data/mock-exams.json'))
for (const [slug, practice] of Object.entries(practiceExams)) {
  const page = html('/exams/' + slug)
  const pdf = '/mock-exams/' + slug + '.pdf'
  if (practice.notice) {
    assert(page.includes(practice.notice) && !page.includes(pdf), slug)
  } else {
    const file = readFileSync(path.join(out, pdf))
    assert.equal(file.subarray(0, 5).toString(), '%PDF-', slug)
    assert.equal(file.length, practice.bytes, slug)
    assert.equal(createHash('sha256').update(file).digest('hex'), practice.sha256, slug)
    assert(page.includes('href="' + pdf + '"') && page.includes(practice.questions + '문항'), slug)
  }
}
const pca = html('/exams/bigdata/questions/u4')
for (const corrected of ['2, 1, 0.75, 0.25', '2.2, 1.3, 0.6, 0.5, 0.4']) assert(pca.includes(corrected))
assert(html('/contact').includes('mailto:bombezzang100@gmail.com'))
assert.equal(read(out + '/ads.txt').trim(), 'google.com, pub-2598779635969436, DIRECT, f08c47fec0942fa0')
assert.equal(read(out + '/app-ads.txt'), read('public/app-ads.txt'))
for (const name of ['404.html', '_redirects', 'robots.txt']) assert(existsSync(path.join(out, name)))
for (const name of ['admin', 'api', '_worker.js', 'published.json', '.env', 'functions']) assert(!existsSync(path.join(out, name)))
const files = readdirSync(out, { recursive: true }).map(name => path.join(out, name)).filter(name => statSync(name).isFile())
let largest = 0
for (const file of files) {
  if (file.endsWith('.html')) {
    const page = read(file)
    assert(!page.includes('adsbygoogle.js'), file)
    assert(!page.includes('등록된 핵심개념이 아직 없습니다'), file)
  }
  largest = Math.max(largest, statSync(file).size)
  if (/\.(html|js|txt|json)$/.test(file)) assert(!/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|FIREBASE_SERVICE_ACCOUNT_KEY|firebase-adminsdk-[^@ ]+@/.test(read(file)), 'Private material: ' + file)
}
assert(!files.some(file => /^__next\..*\.txt$/.test(path.basename(file))), 'Prefetch fragments must be removed (scripts/build-pages.mjs)')
// Cloudflare Pages 한도는 20,000개. 넘으면 배포 전체가 막히므로 미리 알리고 멈춘다.
if (files.length > 15000) console.warn('WARNING: ' + files.length + ' files; the Cloudflare Pages limit is 20,000')
assert(files.length <= 19000, 'Too many files for Cloudflare Pages: ' + files.length)
assert(largest <= 25 * 1024 * 1024, 'Largest file is over 25 MiB: ' + largest)
console.log({ urls: urls.size, questions, concepts: conceptIds.size, files: files.length, largestBytes: largest })

const papers = new Set()
for (const exam of ['grade-9', 'english', 'education', 'labor', 'social-welfare']) {
  const page = html('/exams/civil-service-' + exam)
  assert(page.includes('id="past-papers"'), exam)
  for (const [, file] of page.matchAll(/href="(\/past\/[^"]+\.pdf)"/g)) {
    papers.add(file)
    assert.equal(readFileSync(path.join(out, file)).subarray(0,5).toString(), '%PDF-', file)
  }
}
assert.equal(papers.size, 133)

const report=html('/insights/forklift-top20')
const ranked=JSON.parse(read('data/forklift-top20.json'))
assert.equal(new Set(ranked.map(r=>r.id)).size,20)
let previous=1
for(const [i,r] of ranked.entries()){
 const n=r.counts.reduce((a,b)=>a+b,0)
 const rate=(n-r.counts[r.answer-1])/n
 assert(n>=30 && rate<=previous && report.includes('id="q'+(i+1)+'"'))
 assert(html('/exams/jigechaunjeongineungsa/questions/'+r.unit).includes('id="'+r.id+'"'))
 previous=rate
}

const nailRoute='/insights/nail-wrong-answers'
const nailReport=html(nailRoute)
assert(html('/guides').includes('href="'+nailRoute+'"'))
assert(html('/guides/miyongsa').includes('href="'+nailRoute+'"'))
for(const phrase of ['106,120','19.3%p','43.6%','10,040회','보기별 선택 횟수','15분만']) assert(nailReport.includes(phrase),phrase)
assert.equal((nailReport.match(/<details\b[^>]*>\s*<summary\b[^>]*>정답과 보기별 선택 횟수 확인<\/summary>/g)??[]).length,3, 'Nail answer disclosures must render')
for(const [unit,id] of [['u1','E-u1-8-026'],['u3','E-u3-2-002'],['u2','E-u2-1-004']]){
 const source='/exams/miyongsa/questions/'+unit
 assert(nailReport.includes(source+'#'+id))
 assert(html(source).includes('id="'+id+'"'))
}
