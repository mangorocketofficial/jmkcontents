import entries from '@/data/store-apps.json'

export type StoreApp = {
  name: string
  category: '학습' | '게임' | '기타'
  ios?: string
  iosRegion?: 'jp' | 'us' | 'tw'
  primaryIos?: boolean
  android?: string
  exam?: string
  /** 같은 앱을 함께 보여 줄 다른 시험 페이지 */
  alsoExams?: string[]
}

export const storeApps: StoreApp[] = entries as StoreApp[]

export function appStoreUrl(id: string, region: 'kr' | NonNullable<StoreApp['iosRegion']> = 'kr') {
  return `https://apps.apple.com/${region}/app/id${id}`
}

export function googlePlayUrl(packageName: string) {
  return `https://play.google.com/store/apps/details?id=${packageName}`
}

export function storeAppsForExam(slug: string): StoreApp[] {
  return storeApps.filter(app => app.exam === slug || app.alsoExams?.includes(slug))
}

export const iosLabels = { jp: 'App Store (일본)', us: 'App Store (미국)', tw: 'App Store (대만)' }

export function primaryIosUrl(slug: string): string | undefined {
  const entry = storeAppsForExam(slug).find(app => app.primaryIos && app.ios)
  return entry?.ios ? appStoreUrl(entry.ios, entry.iosRegion) : undefined
}
