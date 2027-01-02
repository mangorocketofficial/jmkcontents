export const metadata = {
  title: '개인정보처리방침 | JMK Contents',
  description: '웹사이트와 앱의 정보 수집 항목, 이용 목적, 보관 및 개인정보 관련 문의 방법을 확인하세요.',
  alternates: { canonical: '/privacy' } }

import Link from '@/components/SiteLink'

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl text-[15px]">
      <h1 className="mb-4 border-b border-foreground pb-2 text-lg font-bold">개인정보 처리방침</h1>

      <div className="prose prose-lg max-w-none space-y-8">
        <section className="not-prose rounded-lg border bg-card p-6">
          <h2 className="mb-3 text-base font-bold">App Privacy Policies</h2>
          <Link className="block mb-4 text-primary underline" href="/privacy/android-exams">
            Android 자격증 앱 6종 개인정보처리방침 (9.2.0부터 적용)
            <span className="block text-sm">화훼장식기능사 · 산업위생관리기사 · 건축기사 · 철도신호기사·산업기사·기능사 · 정보처리기사 · 위험물산업기사·기능사·기능장</span>
          </Link>
          <p className="mb-4 text-muted-foreground">
            The privacy policy for The Sori / Inner Voice app is available at the page below.
          </p>
          <Link
            href="/privacy/the-sori"
            className="font-medium text-primary underline underline-offset-4"
          >
            Open The Sori / Inner Voice Privacy Policy
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">소방시설관리사 iOS 앱(App Store ID 6754192966)의 개인정보처리방침:</p>
          <Link
            href="/privacy/sobangsiseolgwanrisa"
            className="font-medium text-primary underline underline-offset-4"
          >
            소방시설관리사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">경비지도사 1차·2차 iOS 앱(App Store ID 6753884712)의 개인정보처리방침:</p>
          <Link
            href="/privacy/gyeongbijidosa"
            className="font-medium text-primary underline underline-offset-4"
          >
            경비지도사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">위험물 기능사·산업기사·기능장 iOS 앱(App Store ID 6740760119)의 개인정보처리방침:</p>
          <Link
            href="/privacy/wiheommul"
            className="font-medium text-primary underline underline-offset-4"
          >
            위험물 자격증 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">조주기능사 iOS 앱(App Store ID 6733245418)의 개인정보처리방침:</p>
          <Link
            href="/privacy/jojugineungsa"
            className="font-medium text-primary underline underline-offset-4"
          >
            조주기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">직업상담사 2급 iOS 앱(App Store ID 6740855320)의 개인정보처리방침:</p>
          <Link
            href="/privacy/jigeopsangdamsa2geup"
            className="font-medium text-primary underline underline-offset-4"
          >
            직업상담사 2급 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">식품안전기사·식품산업기사 iOS 앱(App Store ID 6748732949)의 개인정보처리방침:</p>
          <Link
            href="/privacy/sikpum"
            className="font-medium text-primary underline underline-offset-4"
          >
            식품안전기사·식품산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">산림기사·산림산업기사·산림기능사 iOS 앱(App Store ID 6742226297)의 개인정보처리방침:</p>
          <Link
            href="/privacy/sanrim"
            className="font-medium text-primary underline underline-offset-4"
          >
            산림기사·산림산업기사·산림기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">건설안전기사·건설안전산업기사 iOS 앱(App Store ID 6740552255)의 개인정보처리방침:</p>
          <Link
            href="/privacy/gunan"
            className="font-medium text-primary underline underline-offset-4"
          >
            건설안전기사·건설안전산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">소방설비기사(기계)·소방설비산업기사(기계) iOS 앱(App Store ID 6740234058)의 개인정보처리방침:</p>
          <Link
            href="/privacy/fire-mech"
            className="font-medium text-primary underline underline-offset-4"
          >
            소방설비기사(기계)·소방설비산업기사(기계) 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">사무자동화산업기사 iOS 앱(App Store ID 6741784502)의 개인정보처리방침:</p>
          <Link
            href="/privacy/oa"
            className="font-medium text-primary underline underline-offset-4"
          >
            사무자동화산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">사회조사분석사 2급 iOS 앱(App Store ID 6743985406)의 개인정보처리방침:</p>
          <Link
            href="/privacy/survey"
            className="font-medium text-primary underline underline-offset-4"
          >
            사회조사분석사 2급 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">인간공학기사 iOS 앱(App Store ID 6742221810)의 개인정보처리방침:</p>
          <Link
            href="/privacy/ergo"
            className="font-medium text-primary underline underline-offset-4"
          >
            인간공학기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">실내건축기사·실내건축산업기사 iOS 앱(App Store ID 6742404623)의 개인정보처리방침:</p>
          <Link
            href="/privacy/interior"
            className="font-medium text-primary underline underline-offset-4"
          >
            실내건축기사·실내건축산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">미용사(메이크업) 필기·실기 Android 앱(com.jmkcontents.makeupjongmin)의 개인정보처리방침:</p>
          <Link
            href="/privacy/makeup"
            className="font-medium text-primary underline underline-offset-4"
          >
            미용사(메이크업) 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">환경기능사 iOS 앱(App Store ID 6741699724)의 개인정보처리방침:</p>
          <Link
            href="/privacy/envtech"
            className="font-medium text-primary underline underline-offset-4"
          >
            환경기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">식물보호기사·식물보호산업기사 iOS 앱(App Store ID 6742326421)의 개인정보처리방침:</p>
          <Link
            href="/privacy/plant"
            className="font-medium text-primary underline underline-offset-4"
          >
            식물보호기사·식물보호산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">자동차정비산업기사·자동차정비기사 iOS 앱(App Store ID 6747326062)의 개인정보처리방침:</p>
          <Link
            href="/privacy/carmaint"
            className="font-medium text-primary underline underline-offset-4"
          >
            자동차정비산업기사·자동차정비기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">일반기계기사 iOS 앱(App Store ID 6742698082)의 개인정보처리방침:</p>
          <Link
            href="/privacy/mecheng"
            className="font-medium text-primary underline underline-offset-4"
          >
            일반기계기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">건축설비기사·건축설비산업기사 iOS 앱(App Store ID 6741751692)의 개인정보처리방침:</p>
          <Link
            href="/privacy/bldgequip"
            className="font-medium text-primary underline underline-offset-4"
          >
            건축설비기사·건축설비산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">수질환경기사·수질환경산업기사 iOS 앱(App Store ID 6742211702)의 개인정보처리방침:</p>
          <Link
            href="/privacy/water"
            className="font-medium text-primary underline underline-offset-4"
          >
            수질환경기사·수질환경산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">도시계획기사 iOS 앱(App Store ID 6742477621)의 개인정보처리방침:</p>
          <Link
            href="/privacy/urban"
            className="font-medium text-primary underline underline-offset-4"
          >
            도시계획기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">가스산업기사·가스기능사 iOS 앱(App Store ID 6742168804)의 개인정보처리방침:</p>
          <Link
            href="/privacy/gas"
            className="font-medium text-primary underline underline-offset-4"
          >
            가스산업기사·가스기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">스포츠경영관리사 iOS 앱(App Store ID 6743736096)의 개인정보처리방침:</p>
          <Link
            href="/privacy/sports"
            className="font-medium text-primary underline underline-offset-4"
          >
            스포츠경영관리사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">축산기사 iOS 앱(App Store ID 6742531217)의 개인정보처리방침:</p>
          <Link
            href="/privacy/livestock"
            className="font-medium text-primary underline underline-offset-4"
          >
            축산기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">항공산업기사 iOS 앱(App Store ID 6742444458)의 개인정보처리방침:</p>
          <Link
            href="/privacy/aviation"
            className="font-medium text-primary underline underline-offset-4"
          >
            항공산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">천장크레인운전기능사 iOS 앱(App Store ID 6743828347)의 개인정보처리방침:</p>
          <Link
            href="/privacy/crane"
            className="font-medium text-primary underline underline-offset-4"
          >
            천장크레인운전기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">에너지관리기능장 iOS 앱(App Store ID 6742645296)의 개인정보처리방침:</p>
          <Link
            href="/privacy/energymaster"
            className="font-medium text-primary underline underline-offset-4"
          >
            에너지관리기능장 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">기계설계산업기사 iOS 앱(App Store ID 6745003376)의 개인정보처리방침:</p>
          <Link
            href="/privacy/mechdesign"
            className="font-medium text-primary underline underline-offset-4"
          >
            기계설계산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">품질경영기사 iOS 앱(App Store ID 6749672517)의 개인정보처리방침:</p>
          <Link
            href="/privacy/quality"
            className="font-medium text-primary underline underline-offset-4"
          >
            품질경영기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">측량및지형공간정보기사 iOS 앱(App Store ID 6742728014)의 개인정보처리방침:</p>
          <Link
            href="/privacy/surveygeo"
            className="font-medium text-primary underline underline-offset-4"
          >
            측량및지형공간정보기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">가스기능장 iOS 앱(App Store ID 6743187957)의 개인정보처리방침:</p>
          <Link
            href="/privacy/gasmaster"
            className="font-medium text-primary underline underline-offset-4"
          >
            가스기능장 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">설비보전산업기사·설비보전기사·설비보전기능사 iOS 앱(App Store ID 6745171096)의 개인정보처리방침:</p>
          <Link
            href="/privacy/maint"
            className="font-medium text-primary underline underline-offset-4"
          >
            설비보전산업기사·설비보전기사·설비보전기능사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">대기환경기사·대기환경산업기사 iOS 앱(App Store ID 6741466283)의 개인정보처리방침:</p>
          <Link
            href="/privacy/air"
            className="font-medium text-primary underline underline-offset-4"
          >
            대기환경기사·대기환경산업기사 앱 개인정보처리방침
          </Link>
          <p className="mt-4 mb-2 text-muted-foreground">건설재료시험기사·건설재료시험산업기사 iOS 앱(App Store ID 6742475907)의 개인정보처리방침:</p>
          <Link
            href="/privacy/conmat"
            className="font-medium text-primary underline underline-offset-4"
          >
            건설재료시험기사·건설재료시험산업기사 앱 개인정보처리방침
          </Link>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">1. 적용 범위</h2>
          <p className="mb-2 text-muted-foreground">
            본 개인정보 처리방침의 2조부터 8조까지는 JMK Contents 웹사이트에서 콘텐츠를 열람하고, 문의를 접수하고, 광고를 표시하는 과정에 적용됩니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            한국사능력검정시험 iOS 앱(App Store ID 6764552513, 2.0.0 이상)에는 10조가 적용됩니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            JLPT 모의고사, N3, N4, N5 학습 iOS 앱(App Store ID 6763704119, 9.2.0 이상)에는 <a href="#jlpt" className="underline underline-offset-4">11조</a>가 적용됩니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            방침 변경 안내(8조)와 문의처(9조)는 웹사이트와 위 두 앱에 함께 적용됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">2. 수집하는 정보</h2>
          <p className="text-muted-foreground">
            당사는 다음 정보를 수집하거나 자동으로 처리할 수 있습니다:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>브라우저 정보, 기기 종류, 운영체제, IP 주소, 리퍼러, 접속 시간 등의 로그 정보</li>
            <li>쿠키 또는 유사 기술을 통해 저장되는 광고 및 사이트 이용 관련 정보</li>
            <li>문의하기를 통해 사용자가 직접 제출한 이름, 이메일, 문의 내용</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">3. 정보 사용 목적</h2>
          <p className="text-muted-foreground">
            수집된 정보는 다음 목적으로 사용됩니다:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>콘텐츠 제공 및 웹사이트 운영</li>
            <li>문의 응대 및 고객 지원</li>
            <li>광고 노출, 광고 성과 측정, 부정 트래픽 방지</li>
            <li>서비스 품질 개선 및 보안 점검</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">4. Google AdSense 및 제3자 광고</h2>
          <p className="text-muted-foreground">
            본 사이트는 Google AdSense를 포함한 광고 서비스를 사용할 수 있습니다.
            Google 및 제3자 광고 파트너는 쿠키, 웹 비콘 또는 유사 기술을 사용하여
            사용자의 이전 방문 기록에 기반한 광고를 제공할 수 있습니다.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Google은 광고 쿠키를 사용하여 본 사이트 및 다른 사이트 방문 이력을 바탕으로 광고를 제공할 수 있습니다.</li>
            <li>사용자는 Google 광고 설정에서 개인 맞춤 광고를 관리하거나 해제할 수 있습니다.</li>
            <li>광고 클릭 후 이동하는 외부 사이트는 각 사이트의 개인정보 처리방침이 적용됩니다.</li>
          </ul>
          <div className="bg-muted p-4 rounded-lg mt-4 space-y-2 text-muted-foreground">
            <p>
              Google 광고 설정:
              {' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                https://adssettings.google.com/
              </a>
            </p>
            <p>
              Google의 데이터 사용 방식:
              {' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                https://policies.google.com/technologies/ads
              </a>
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">4-1. Google 애널리틱스</h2>
          <p className="text-muted-foreground">
            본 사이트는 방문 통계를 파악하고 서비스를 개선하기 위해 Google LLC가 제공하는
            Google 애널리틱스를 사용합니다. Google 애널리틱스는 쿠키를 사용해 방문한 페이지,
            체류 시간, 유입 경로, 기기·브라우저 종류, 대략적인 지역 같은 정보를 수집하며,
            이름이나 연락처처럼 개인을 직접 식별하는 정보는 수집하지 않습니다.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>수집된 정보는 Google의 서버(국외 포함)에 저장되며 Google의 개인정보처리방침이 적용됩니다.</li>
            <li>
              Google 애널리틱스 차단 브라우저 부가 기능으로 수집을 거부할 수 있습니다:
              {' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                https://tools.google.com/dlpage/gaoptout
              </a>
            </li>
            <li>
              Google의 데이터 처리 방식:
              {' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                https://policies.google.com/technologies/partner-sites
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">4-2. 주변 학원 찾기</h2>
          <p>현재 위치는 이용자가 위치 검색을 선택하고 브라우저에서 허용할 때 거리 계산에 사용합니다. 학원 찾기 기능은 위치 좌표를 JMK Contents 서버에 저장하지 않습니다. 지도 표시를 위해 OpenStreetMap에 해당 영역의 이미지 요청과 IP 주소 등이 전송되며, 지도 범위로 대략적인 위치를 추정할 수 있습니다. <a className="underline" href="https://osmfoundation.org/wiki/Privacy_Policy">OpenStreetMap 개인정보처리방침</a>을 참고하세요.</p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">5. 쿠키 및 동의</h2>
          <p className="text-muted-foreground">
            사용자는 브라우저 설정에서 쿠키를 차단하거나 삭제할 수 있습니다. 다만,
            일부 기능이나 광고 개인화 설정이 정상적으로 동작하지 않을 수 있습니다.
            유럽경제지역(EEA), 영국, 스위스 사용자에게는 관련 법령 및 Google 정책에
            따라 동의 메시지가 표시될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">6. 데이터 보안 및 보관</h2>
          <p className="text-muted-foreground">
            당사는 합리적인 수준의 기술적, 관리적 보호 조치를 적용하고 있습니다.
            다만 인터넷을 통한 전송이나 전자 저장 방식은 100% 안전을 보장할 수 없으며,
            문의 접수 등 사용자가 직접 제공한 정보는 목적 달성 후 필요한 범위 내에서만
            보관합니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">7. 아동의 개인정보</h2>
          <p className="text-muted-foreground">
            본 사이트는 만 13세 미만 아동을 대상으로 하지 않으며, 만 13세 미만 아동의
            개인 식별 정보를 고의로 수집하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">8. 개인정보 처리방침 변경</h2>
          <p className="text-muted-foreground">
            본 방침은 법령, 서비스 변경, 광고 정책 변경에 따라 수정될 수 있으며,
            중요한 변경이 있는 경우 이 페이지를 통해 안내합니다.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">9. 문의하기</h2>
          <p className="text-muted-foreground">
            개인정보 처리방침 또는 광고 운영 관련 문의는 아래로 연락해 주세요:
          </p>
          <div className="bg-muted p-4 rounded-lg mt-4">
            <p className="font-medium">JMK Contents</p>
            <p className="text-muted-foreground">이메일: bombezzang100@gmail.com</p>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold mb-4">10. 한국사능력검정시험 앱</h2>
          <h3 className="mt-6 mb-2 font-bold">10-1. 기기에 저장되는 정보</h3>
          <p className="mb-2 text-muted-foreground">
            이 앱은 회원가입이나 로그인을 요구하지 않습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            풀이 기록, 오답노트, 즐겨찾기, 시험 결과, 앱 설정은 기기에 저장됩니다. 합격 패스 보유 여부도 기기에 저장됩니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱을 삭제하면 기기의 앱 데이터도 삭제됩니다. 기기 백업을 사용하면 백업에 남아 있을 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            아래의 선택 통계, 문제 오류 신고, 이용 분석에 해당하는 정보는 외부로 전송됩니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-2. 선택 통계</h3>
          <p className="mb-2 text-muted-foreground">
            다른 수험생이 고른 보기의 비율을 보여 주기 위해, 기기에서 문항을 처음 풀 때 고른 보기를 Google Firebase(Cloud Firestore)로 보냅니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            문항 번호와 보기 번호별 횟수를 합산해 저장하며, 이 기록에 이름, 연락처, 계정이나 기기 식별자를 저장하지 않습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            개인별로 나누어 저장하지 않으므로 특정 사용자의 선택만 찾아 삭제할 수 없습니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-3. 문제 오류 신고</h3>
          <p className="mb-2 text-muted-foreground">
            오류를 신고하면 문항 번호, 신고 종류, 직접 입력한 내용(선택), 신고 시각, 운영체제 종류, 앱 버전을 Cloud Firestore로 보냅니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            문제를 확인하고 고치는 데 사용합니다. 입력란에 이름이나 연락처 같은 개인정보를 적지 말아 주세요.
          </p>
          <p className="mb-2 text-muted-foreground">
            오류 신고 내용은 접수한 날부터 1년 안에 삭제합니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-4. 이용 분석과 앱 설정</h3>
          <p className="mb-2 text-muted-foreground">
            앱을 개선하고 광고와 구매 화면이 잘 작동하는지 확인하기 위해 Google Analytics for Firebase를 사용합니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱이 기록하는 정보는 문제 풀이를 마쳤을 때의 풀이 종류와 푼 문항 수·정답 수, 광고의 종류와 요청·수신·실패·표시·클릭·보상 여부, 배너의 종류·위치·상품과 이동한 사이트, 합격 패스 화면 방문, 구매·복원한 상품, 리뷰 안내 표시와 리뷰 링크 선택입니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱은 이용 분석을 끈 상태로 시작하며, 동의가 필요하지 않은 지역으로 확인된 경우에만 켭니다. 유럽경제지역(EEA), 영국, 스위스처럼 동의가 필요한 지역으로 확인되거나 지역을 확인하지 못하면 사용하지 않습니다. 광고에 동의해도 마찬가지입니다. 다만 다른 지역에서 사용하던 기기를 이런 지역에서 켜면, 지역을 확인하기 전 이전 설정 때문에 아주 잠깐 켜질 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            이용 분석을 켜면 Google Analytics는 앱 실행 정보, 앱과 기기의 정보, 대략적인 지역, 앱 인스턴스 식별자도 자동으로 처리할 수 있습니다. 추적을 허용하면 광고 식별자(IDFA)도 처리될 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            광고 표시 설정 등을 받기 위해 Firebase 원격 구성(Remote Config)을 사용하며, 이 과정에서 Firebase 설치 식별자와 앱·기기 정보가 처리될 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            Google Analytics의 사용자·이벤트 데이터는 설정에 따라 2개월 또는 14개월 동안 보관됩니다. 집계 보고서와 일부 데이터에는 이 설정이 적용되지 않으며 Google의 정책에 따라 보관됩니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-5. 광고와 추적 선택</h3>
          <p className="mb-2 text-muted-foreground">
            광고를 표시하고 성과를 측정하며 부정 이용을 막기 위해 Google AdMob을 사용합니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            Google은 IP 주소와 이를 바탕으로 추정한 대략적인 위치, 기기 식별자, 앱과 광고의 이용 정보, 진단·성능 정보를 처리할 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            iOS의 추적 허용 창에서 추적을 허용하거나 거부할 수 있고, iOS 설정의 &apos;개인정보 보호 및 보안 &gt; 추적&apos;에서 선택을 바꿀 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            추적을 거부해도 앱의 기능을 사용할 수 있지만 광고는 계속 표시될 수 있습니다. 거부하면 앱은 광고 식별자(IDFA)를 사용할 수 없습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            유럽경제지역(EEA), 영국, 스위스에서는 관련 규정에 따라 광고 동의 메시지가 표시될 수 있습니다. 다시 선택할 수 있는 지역에서는 앱의 &apos;설정 &gt; 광고 개인정보 선택&apos;에서 바꿀 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱에는 AppLovin, ironSource, Unity Ads의 광고 소프트웨어가 포함되어 있습니다. 현재 이 회사들의 광고를 받도록 설정하지 않았지만, 앱에서 이 소프트웨어가 실행되어 기기와 앱 정보를 처리할 수 있습니다. 이 회사들의 광고를 사용하게 되면 먼저 이 방침을 고칩니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-6. 구매</h3>
          <p className="mb-2 text-muted-foreground">
            합격 패스 결제와 구매 복원은 Apple이 처리하며, 회사는 카드 번호 등의 결제 수단 정보를 받지 않습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱은 Apple에서 받은 상품 정보와 구매 내역으로 합격 패스를 제공합니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            1.0에서 구독했고 구독이 유효하다면 구매 복원으로 합격 패스를 받을 수 있습니다. 구독은 자동으로 해지되지 않으며, &apos;Apple 계정 &gt; 구독&apos;에서 직접 해지할 수 있습니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-7. 문제 자료와 배너</h3>
          <p className="mb-2 text-muted-foreground">
            문제 자료를 받을 때는 Cloudflare, 배너 정보를 받을 때는 GitHub에 연결합니다. 연결 과정에서 IP 주소와 요청 정보 등이 각 회사에서 처리될 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            앱에 쿠팡 파트너스 상품 배너가 표시될 수 있으며, 배너를 통해 구매가 이루어지면 회사가 수수료를 받을 수 있습니다. 배너를 눌러 이동한 앱이나 사이트에는 해당 서비스의 개인정보 처리방침이 적용됩니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-8. 외부 서비스와 국외 처리</h3>
          <p className="mb-2 text-muted-foreground">
            앱 이용 정보는 다음 회사가 처리할 수 있으며, 처리 장소에는 대한민국 밖의 국가가 포함될 수 있습니다.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>
              Google: 광고, 이용 분석, 앱 설정, 선택 통계, 오류 신고 —{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://policies.google.com/privacy
              </a>
            </li>
            <li>
              AppLovin: 광고 소프트웨어 —{' '}
              <a
                href="https://legal.applovin.com/privacy/"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://legal.applovin.com/privacy/
              </a>
            </li>
            <li>
              Unity(ironSource 포함): 광고 소프트웨어 —{' '}
              <a
                href="https://unity.com/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://unity.com/legal/privacy-policy
              </a>
            </li>
            <li>
              Apple: 구매와 복원 —{' '}
              <a
                href="https://www.apple.com/legal/privacy/"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://www.apple.com/legal/privacy/
              </a>
            </li>
            <li>
              Cloudflare: 문제 자료 제공 —{' '}
              <a
                href="https://www.cloudflare.com/privacypolicy/"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://www.cloudflare.com/privacypolicy/
              </a>
            </li>
            <li>
              GitHub: 배너 정보 제공 —{' '}
              <a
                href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-4"
              >
                https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement
              </a>
            </li>
          </ul>
          <p className="mb-2 text-muted-foreground">
            선택 통계와 오류 신고를 저장하는 Cloud Firestore의 위치는 대한민국 서울입니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            10-2부터 10-7까지 설명한 정보는 각 기능을 이용하거나 앱에 광고가 표시될 때 인터넷을 통해 해당 회사로 전송되며, 미국 등 각 회사가 서버를 운영하는 국가에서 처리될 수 있습니다. 처리 목적은 각 항목의 설명과 같습니다. 보관 기간은 이 방침에 적힌 기간을 따르고, 적히지 않은 정보는 각 회사의 방침을 따릅니다. 각 회사의 처리 국가와 연락처는 위 링크에서 확인할 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            오류 신고와 구매는 이용하지 않을 수 있고, 추적은 10-5의 방법으로 거부할 수 있습니다. 문제를 풀면 10-2의 정보가 전송되며, 이 전송만 따로 끄는 기능은 없습니다. 전송을 원하지 않으면 인터넷을 끈 상태에서 앱을 사용할 수 있지만 예전 회차 내려받기 등은 이용할 수 없고, 이후 인터넷에 연결되면 저장된 정보가 전송될 수 있습니다.
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-9. 이용자의 권리</h3>
          <p className="mb-2 text-muted-foreground">
            9조의 문의처로 개인정보의 열람, 정정, 삭제, 처리 정지나 동의 철회를 요청할 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            개인을 식별할 수 없게 저장한 정보는 본인의 것인지 확인할 수 없어 개별 처리가 어려울 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            유럽경제지역(EEA), 영국, 스위스의 이용자는 해당 지역의 법에 따라 추가 권리를 행사하거나 감독기관에 문의할 수 있습니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            개인정보 처리 담당: JMK Contents 운영자 (연락처: 9조의 이메일)
          </p>
          <h3 className="mt-6 mb-2 font-bold">10-10. 아동</h3>
          <p className="mb-2 text-muted-foreground">
            이 앱은 만 14세 미만 아동을 대상으로 하지 않습니다. 만 14세 미만 아동의 개인정보가 수집된 사실을 알게 되면 삭제하는 등 필요한 조치를 합니다.
          </p>
          <p className="mb-2 text-muted-foreground">
            시행일: 2026년 11월 30일
          </p>
        </section>

        <section id="jlpt" className="scroll-mt-8">
          <h2 className="mb-4 text-base font-bold">11. JLPT 모의고사, N3, N4, N5 학습</h2>
          <p className="mb-2 text-muted-foreground">
            이 안내는 JMK Contents가 제공하는 JLPT 모의고사, N3, N4, N5 학습 iOS 앱(App Store ID 6763704119)의 9.2.0부터 적용됩니다.
          </p>
          <h4 className="mb-2 mt-5 font-bold">기기 학습 기록과 선택 통계</h4>
          <p className="mb-2 text-muted-foreground">
            문제 풀이 기록, 정답과 오답, 즐겨찾기, 학습 설정은 기기에 저장됩니다. 선택 통계를 위해 문항 식별자와 사용자가 고른 보기의 집계값을 Google Firebase Cloud Firestore에 전송합니다. 이 기능에는 회원 계정이 필요하지 않으며 개인의 학습 기록과 즐겨찾기는 통계 서버로 전송하지 않습니다.
          </p>
          <h4 className="mb-2 mt-5 font-bold">광고와 개인정보 선택</h4>
          <p className="mb-2 text-muted-foreground">
            무료 이용 중에는 Google AdMob을 통해 광고가 제공될 수 있습니다. Google의 광고 SDK는 광고 표시, 성과 측정, 부정 사용 방지를 위해 기기 식별자, IP 주소, 광고 및 앱 사용 정보와 진단 정보를 처리할 수 있습니다. 앱은 광고를 요청하기 전에 Google UMP로 광고 요청이 가능한지 확인합니다. 해당 지역에서는 최초 동의 화면에서 동의하지 않음을 선택할 수 있으며, 앱의 설정에서 광고 개인정보 선택을 다시 열 수 있습니다. iOS의 앱 추적 투명성 선택은 별도로 적용하며, 시스템 설정에서 바꿀 수 있습니다. 외부 사이트를 여는 자사 서비스 링크에는 방문한 사이트의 개인정보처리방침이 적용됩니다.
          </p>
          <h4 className="mb-2 mt-5 font-bold">구매 및 삭제 요청</h4>
          <p className="mb-2 text-muted-foreground">
            영구 광고 제거 결제와 구매 복원은 Apple이 처리합니다. 앱에는 광고 제거 구매 여부가 저장되며 앱은 카드 번호를 받지 않습니다. 저장된 기기 기록을 삭제하려면 iOS에서 앱을 삭제할 수 있습니다. 이전 버전에서 동기화한 기록이나 개인정보에 관한 요청은 앱 설정의 문의하기를 이용해 주세요.
          </p>
          <div lang="en" className="mt-8">
          <h3 className="mb-3 font-bold">JLPT Study iOS Privacy Policy</h3>
            <p className="mb-2 text-muted-foreground">
              This section applies to version 9.2.0 and later of the JLPT N3, N4 and N5 study app offered by JMK Contents (App Store ID 6763704119).
            </p>
            <h4 className="mb-2 mt-5 font-bold">Local study records and answer statistics</h4>
            <p className="mb-2 text-muted-foreground">
              Your device stores practice history, answers, bookmarks, and study settings. The answer distribution feature sends a question identifier and the selected option as an aggregate count increment to Google Firebase Cloud Firestore. This feature works without an account and does not send your personal study history or bookmarks to the statistics database.
            </p>
            <h4 className="mb-2 mt-5 font-bold">Advertising and privacy choices</h4>
            <p className="mb-2 text-muted-foreground">
              The free app may display advertising through Google AdMob. Google’s advertising SDK may process device identifiers, IP addresses, ad and app interactions, and diagnostics to serve ads, measure performance and prevent fraud. The app checks through Google UMP whether it can request ads before doing so. Where the consent form applies, you can decline on the form and reopen the advertising privacy choices in the app’s settings. Apple’s App Tracking Transparency choice is separate and can be changed in iOS Settings. External pages opened from an in-app service link are subject to their own privacy policies.
            </p>
            <h4 className="mb-2 mt-5 font-bold">Purchases and deletion</h4>
            <p className="mb-2 text-muted-foreground">
              Apple processes permanent ad removal purchases and restores. The app stores the ad removal entitlement and does not receive your payment card number. Deleting the app in iOS removes local records. For privacy requests, including questions about records synced by an earlier app version, use the contact option in the app’s settings.
            </p>
          </div>
        </section>

        <div className="text-sm text-muted-foreground border-t pt-6 mt-8">
          <p>최종 업데이트: 2026년 12월 2일</p>
        </div>
      </div>
    </div>
  )
}
