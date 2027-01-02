import type { Metadata } from 'next'
import { storeApps } from '@/lib/store-catalog'
import { AppDirectory } from './app-directory'

export const metadata: Metadata = {
  title: '앱 다운로드 - JMK Contents',
  description: 'JMK Contents가 공개한 자격증, 어학, 게임 및 기타 앱과 스토어 다운로드 링크입니다.',
  alternates: { canonical: '/apps' },
}

export default function AppsPage() {
  return (
    <div>
      <h1 className="border-b border-foreground pb-2 text-lg font-bold">앱 다운로드</h1>
      <AppDirectory apps={storeApps} />
    </div>
  )
}
