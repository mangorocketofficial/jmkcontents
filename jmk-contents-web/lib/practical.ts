// 실기 페이지가 있는 종목. 탭·왼쪽 메뉴·사이트맵·실기 페이지가 함께 쓴다.
export const practicalSlugs: readonly string[] = ['jigechaunjeongineungsa', 'gulchakgiunjeongineungsa']

export const hasPractical = (slug: string) => practicalSlugs.includes(slug)
