import storeApps from '@/data/store-apps.json'
import Link from '@/components/SiteLink'
export const metadata = {
  description: 'JMK Contents가 자격증 앱의 문제 풀이 통계를 학습 자료와 복습 가이드에 활용하는 방법을 소개합니다.',
  title: 'JMK Contents 소개 | 시험 학습센터', alternates: { canonical: '/about' } }

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function AboutPage() {
  return (
    <div className="max-w-3xl text-[15px]">
      <div className="mb-6">
        <h1 className="mb-4 border-b border-foreground pb-2 text-lg font-bold">JMK Contents 소개</h1>
        <p className="text-sm text-muted-foreground">
          자격증과 공무원 시험을 준비하는 분을 위한 민간 학습 서비스
        </p>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-base font-bold mb-4">공부방을 운영하는 이유</h2>
          <p className="text-lg text-muted-foreground">
            JMK Contents는 자격증 학습 앱에서 수험생이 자주 고른 오답을 살펴보고, 헷갈리는 개념을 문제와 해설로 풀어냅니다.
            웹에서 문제를 풀고 정답과 해설을 확인하는 데 앱 설치나 회원가입은 필요하지 않습니다.
            공공기관과 별도로 운영하며, 자체 예상문제와 시행처가 공개한 시험지를 구분해 제공합니다.
            <Link href="/editorial" className="block mt-3 text-emerald-700 underline">제작 방법·AI 활용·통계 출처와 오류 정정 절차</Link>
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-6">제공 서비스</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>📱 모바일 앱</CardTitle>
                <CardDescription>
                  전체 앱 목록 {storeApps.length}개 · 학습, 게임 및 기타 분야 포함
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  산업안전, 전기, 소방, 건축 등 다양한 분야의 자격증 시험을
                  준비할 수 있는 전문 앱을 제공합니다.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>📝 기출문제</CardTitle>
                <CardDescription>
                  9급 국가직·지방직 원본 시험지
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  연도별 시험지와 최종정답을 함께 제공하여
                  효과적인 학습이 가능합니다.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🎧 음성 듣기</CardTitle>
                <CardDescription>
                  이동 중에도 학습 가능한 음성 기능
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  출퇴근 시간, 운동 중에도 문제와 해설을 음성으로
                  들으며 학습할 수 있습니다.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>📊 학습 통계</CardTitle>
                <CardDescription>
                  체계적인 학습 관리와 진도 추적
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  학습 진도와 성취도를 한눈에 확인하고
                  취약한 부분을 집중 학습할 수 있습니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">지원 분야</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              '산업안전',
              '전기',
              '소방',
              '건축',
              '기계',
              '환경',
              '화공',
              '토목',
            ].map((field) => (
              <div
                key={field}
                className="bg-muted rounded-lg p-4 text-center font-medium"
              >
                {field}
              </div>
            ))}
          </div>
        </section>

        <section className="bg-muted rounded-lg p-8">
          <h2 className="text-base font-bold mb-4">연락하기</h2>
          <div className="space-y-2 text-muted-foreground">
            <p>📧 이메일: bombezzang100@gmail.com</p>
            <p>🌐 웹사이트: jmkcontents.com</p>
            <p>운영·편집 · JMK Contents</p>
          </div>
        </section>
      </div>
    </div>
  )
}
