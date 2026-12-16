import {GuideShelf} from '@/components/Guides'
export const metadata={title:'자격증과 공무원 시험 준비 가이드 | JMK Contents',alternates:{canonical:'/guides'}}
export default function Page(){return <><h1 className="text-2xl font-bold">시험별 학습 가이드</h1><p className="mt-3">자격증은 5개년 합격 현황과 실습 계획을, 공무원은 과목별 오답 정리법과 기출 활용법을 살펴보세요.</p><GuideShelf/></>}
