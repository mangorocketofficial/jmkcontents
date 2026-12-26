import { getExamStoreLinks } from '../exam-store-links'

describe('exam store links', () => {
  it('uses the explicitly verified App Store link ahead of legacy catalog URLs', () => {
    const primaryIos = 'https://apps.apple.com/kr/app/id6742642156'
    const catalog = 'https://apps.apple.com/kr/app/id6742404623'
    expect(getExamStoreLinks('silnaegeonchugsaneobgisa', { primaryIos, catalog })[0]?.href).toBe(primaryIos)
  })

  it('uses direct links in platform order and never duplicates a store', () => {
    const ios = 'https://apps.apple.com/kr/app/id6657958756'
    const toss = 'https://minion.toss.im/TestShare'
    expect(getExamStoreLinks('jigechaunjeongineungsa', { catalog: ios, ios, toss })).toEqual([
      { platform: 'ios', href: ios, label: 'App Store에서 다운로드' },
      { platform: 'android', href: 'https://play.google.com/store/apps/details?id=com.kanomsoft.gigechandjongmin&hl=ko&gl=KR', label: 'Google Play에서 다운로드' },
      { platform: 'toss', href: toss, label: '토스에서 열기' },
    ])
  })

  it('prefers the catalog link when it is already a verified Play listing', () => {
    const catalog = 'https://play.google.com/store/apps/details?id=com.onepunch.beautyskin'
    expect(getExamStoreLinks('miyongsa-pibu', { catalog })[0]?.href).toBe(catalog)
  })

  it('omits search links, admin pages, unofficial addresses and placeholders', () => {
    expect(getExamStoreLinks('unknown', {
      catalog: 'https://apps.apple.com/search?term=example',
      ios: 'https://apps.apple.com.example.com/kr/app/id6657958756',
      android: 'https://play.google.com/store/apps/details',
      toss: 'https://apps-in-toss.toss.im/workspace/20447',
    })).toEqual([])
    expect(getExamStoreLinks('constructor', {})).toEqual([])
  })

  it('does not invent external links for a subject without a verified listing', () => {
    expect(getExamStoreLinks('miyongsa-makeup', {
      ios: 'https://apps.apple.com/kr/app/id6743363480',
    }).map(({ platform }) => platform)).toEqual(['ios'])
  })
})
