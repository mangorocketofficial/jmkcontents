import NextLink from 'next/link'
import type { ComponentProps } from 'react'

// 공개 페이지의 링크. 정적 배포에는 미리 불러오기 조각(__next.*.txt)이 없으므로 prefetch를 끈다
// (scripts/build-pages.mjs가 빌드 끝에 조각을 지운다). 켜면 화면마다 404 요청이 생긴다.
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />
}
