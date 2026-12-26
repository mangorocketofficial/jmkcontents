import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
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
    filter: file => !excluded.has(file) && !file.split(path.sep).includes('__tests__'),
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
execFileSync(process.execPath, ['scripts/verify-pages.mjs'], { stdio: 'inherit' })
