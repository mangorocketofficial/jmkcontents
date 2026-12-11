'use client'

import Link from 'next/link'
import { useState } from 'react'
import { appStoreUrl, googlePlayUrl, type StoreApp } from '@/lib/store-catalog'

const iosLabels = { jp: 'App Store (일본)', us: 'App Store (미국)' }
const categories = ['학습', '게임', '기타'] as const
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '')

export function AppDirectory({ apps }: { apps: StoreApp[] }) {
  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState('all')
  const [category, setCategory] = useState('all')
  const searchQuery = normalize(query)
  const visible = apps.filter(app =>
    normalize(app.name).includes(searchQuery) &&
    (category === 'all' || app.category === category) &&
    (platform === 'all' || (platform === 'ios' ? app.ios : app.android))
  )

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-[1fr_auto_auto]">
        <label className="col-span-2 sm:col-span-1">
          <span className="sr-only">앱 이름 검색</span>
          <input
            type="search"
            className="w-full rounded-md border bg-background px-3 py-2"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="앱 이름 검색"
          />
        </label>
        <select aria-label="스토어" className="rounded-md border bg-background px-2 py-2" value={platform} onChange={event => setPlatform(event.target.value)}>
          <option value="all">모든 스토어</option>
          <option value="ios">App Store</option>
          <option value="android">Google Play</option>
        </select>
        <select aria-label="앱 분류" className="rounded-md border bg-background px-2 py-2" value={category} onChange={event => setCategory(event.target.value)}>
          <option value="all">모든 분류</option>
          {categories.map(item => <option key={item}>{item}</option>)}
        </select>
      </div>
      <p className="my-3 text-xs text-muted-foreground" role="status">{visible.length}개 앱</p>
      {visible.length === 0 ? <p className="py-6 text-sm text-muted-foreground">조건에 맞는 앱이 없습니다.</p> : (
        <ul className="divide-y border-y">
          {visible.map(app => (
            <li key={app.ios ?? app.android} className="flex flex-col gap-2 px-2 py-3 sm:flex-row sm:justify-between">
              <div>
                <p className="text-sm font-medium">{app.name}</p>
                <p className="text-xs text-muted-foreground">{app.category}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                {app.exam && <Link href={`/exams/${app.exam}`} className="underline underline-offset-4">공부방</Link>}
                {app.ios && (
                  <a href={appStoreUrl(app.ios, app.iosRegion)} className="underline underline-offset-4"
                    aria-label={`${app.name} ${app.iosRegion ? iosLabels[app.iosRegion] : 'App Store'}`}>
                    {app.iosRegion ? iosLabels[app.iosRegion] : 'App Store'}
                  </a>
                )}
                {app.android && <a href={googlePlayUrl(app.android)} className="underline underline-offset-4" aria-label={`${app.name} Google Play`}>Google Play</a>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
