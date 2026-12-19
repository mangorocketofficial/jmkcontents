import entries from '@/data/store-apps.json'

export type StoreApp = {
  name: string
  category: '학습' | '게임' | '기타'
  ios?: string
  iosRegion?: 'jp' | 'us'
  android?: string
  exam?: string
}

export const storeApps: StoreApp[] = entries as StoreApp[]

export function appStoreUrl(id: string, region: 'kr' | NonNullable<StoreApp['iosRegion']> = 'kr') {
  return `https://apps.apple.com/${region}/app/id${id}`
}

export function googlePlayUrl(packageName: string) {
  return `https://play.google.com/store/apps/details?id=${packageName}&hl=ko&gl=KR`
}
