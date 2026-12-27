import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  execFileSync(process.execPath, ['scripts/snapshot-public.mjs'], { stdio: 'inherit' })
}
await import('./shared-units.mjs')
const stage = path.resolve('.pages-build')
await rm(stage, { recursive: true, force: true })
await mkdir(stage)
const excluded = new Set(['app/admin', 'app/api', 'app/actions', 'app/contact', 'app/lectures',
  'app/exams/[bundle_id]/lectures', 'components/admin', 'lib/firebase/admin.ts', 'lib/firebase/apps.ts'])
for (const name of ['app', 'components', 'lib', 'data', 'public', 'postcss.config.mjs', 'package.json']) {
  await cp(name, path.join(stage, name), {
    recursive: true,
    filter: file => !excluded.has(file.split(path.sep).join('/')) && !file.split(path.sep).includes('__tests__'),
  })
}
const {collect} = await import('./study-stats.mjs')
await collect(stage)
const copy = (source, dest) => cp(source, path.join(stage, dest))
await mkdir(path.join(stage, 'app/contact'))
await copy('cloudflare/contact.tsx', 'app/contact/page.tsx')
await copy('app/contact/page.tsx', 'app/contact/contact-form.tsx')
await mkdir(path.join(stage, 'app/actions'))
await copy('cloudflare/contact-client.ts', 'app/actions/contact.ts')
await copy('cloudflare/_routes.json', 'public/_routes.json')
await copy('cloudflare/content.ts', 'lib/content.ts')
await copy('cloudflare/published.json', 'published.json')
await copy('cloudflare/_redirects', 'public/_redirects')
await copy('cloudflare/_headers', 'public/_headers')
const options = JSON.parse(await readFile('tsconfig.json', 'utf8'))
options.include = ['next-env.d.ts', 'app/**/*.ts', 'app/**/*.tsx', '.next/types/**/*.ts']
await writeFile(path.join(stage, 'tsconfig.json'), JSON.stringify(options, null, 2))
await writeFile(path.join(stage, 'next.config.mjs'), "export default { output: 'export', images: { unoptimized: true }, experimental: { cpus: 3 } }\n")
execFileSync(process.execPath, [path.resolve('node_modules/next/dist/bin/next'), 'build', '--webpack'], {
  cwd: stage, stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
})
// Next는 페이지마다 링크 미리 불러오기용 조각(__next.*.txt)을 7~9개 만든다. Cloudflare Pages 파일 한도(20,000개)를
// 아끼려고 지운다. 페이지 이동은 <경로>.txt를 쓰므로 그대로 된다. 링크는 components/SiteLink로 prefetch를 끈다.
const out = path.join(stage, 'out')
// Route old bookmarks using the actual export, including Firebase snapshots.
const redirects = []
for (const entry of await readdir(path.join(out, 'exams'), { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue
  const slug = entry.name.slice(0, -5)
  const children = await readdir(path.join(out, 'exams', slug)).catch(error => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  if (!children.includes('concepts.html')) {
    redirects.push('/exams/' + slug + '/concepts /exams/' + slug + ' 308')
  }
}
const rules = path.join(out, '_redirects')
await writeFile(rules, [...redirects, await readFile(rules, 'utf8')].join('\n'))
const fragments = (await readdir(out, { recursive: true })).filter(name => /^__next\..*\.txt$/.test(path.basename(name)))
for (const name of fragments) await rm(path.join(out, name))
console.log('Removed prefetch fragments: ' + fragments.length)
execFileSync(process.execPath, ['scripts/verify-pages.mjs'], { stdio: 'inherit' })
