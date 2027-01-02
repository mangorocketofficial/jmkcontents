export const metadata = {
  title: 'Android 자격증 앱 개인정보처리방침 | JMK Contents',
  alternates: { canonical: '/privacy/android-exams' },
}

export default function AndroidExamPrivacy() {
  return (
    <article lang="ko" className="prose max-w-3xl break-words leading-7 [&_h2]:mt-7 [&_h2]:font-bold [&_p]:mt-3">
      <h1 className="text-xl font-bold">Android 자격증 앱 개인정보처리방침</h1>
      <p>JMK Contents (Jongmin Kim)가 Google Play에서 제공하는 다음 무료 앱의 9.2.0 버전부터 적용합니다. 시행일은 2026년 12월 29일입니다.</p>
      <ul className="list-disc pl-5">
        <li>화훼장식기능사 (com.jmkcontents.hwahejangsikjongmin)</li>
        <li>산업위생관리기사 (com.jmkcontents.sanupwiseangjongmin)</li>
        <li>건축기사 (com.jmkcontents.gunchukjongmin)</li>
        <li>철도신호기사·산업기사·기능사 (com.jmkcontents.cheoldosinhogisa)</li>
        <li>정보처리기사 (com.jmkcontents.jungjungjongmin)</li>
        <li>위험물산업기사·기능사·기능장 (com.jmkcontents.dangergisajongmin)</li>
      </ul>
      <h2>학습 기록과 선택 통계</h2>
      <p>회원가입과 결제가 없습니다. 풀이 기록, 이어풀기 정보, 오답노트, 즐겨찾기와 설정은 기기에 저장됩니다. 앱 데이터를 지우면 삭제되며 기기 백업에는 남을 수 있습니다.</p>
      <p>보기별 선택 비율을 보여 주기 위해 처음 고른 보기의 횟수를 문항별로 합산해 Google Firebase Cloud Firestore로 전송합니다. 서버에는 문항 및 보기 번호, 횟수와 갱신 시간이 저장됩니다. 서비스 제공 기간 동안 사용하는 합계에는 사용자 식별자가 없어 개인별로 분리해 삭제할 수 없습니다. 통계만 끄는 기능은 없으며 오프라인에서 쌓인 정보는 재연결 후 전송될 수 있습니다.</p>
      <h2>문제 오류 신고</h2>
      <p>신고하기를 누르면 문항 번호, 신고 종류, 선택 입력한 메모(최대 500자), 신고 시각, 운영체제와 앱 버전을 기기에 저장하고 Cloud Firestore로 보냅니다. 전송하지 못하면 다음 실행 때 다시 시도합니다. 메모에는 이름, 연락처 등 개인정보를 적지 마세요. 신고는 선택 사항이며 다른 이용자에게 공개되지 않습니다. 문항 확인과 수정에만 사용하고 서버의 신고 내용은 접수 후 1년 이내에 삭제합니다.</p>
      <h2>이용 분석과 광고</h2>
      <p>광고 표시 규칙을 불러오기 위해 Google Firebase Remote Config를 사용합니다. 설정을 요청할 때 앱 설치 식별자, 앱 버전, 운영체제와 언어 등 환경 정보가 Google로 전송될 수 있습니다. 선택 통계와 오류 신고는 대한민국 서울 리전의 Cloud Firestore에 저장됩니다.</p>
      <p>앱은 Google의 동의 관리 도구로 별도 동의가 필요 없는 지역임을 확인했을 때 Google Analytics for Firebase 이용 분석을 켭니다. 서비스 개선을 위해 풀이 유형과 문항 수, 정답 수, 앱 실행과 이용 내역, 광고 표시 및 오류, 기기·앱 정보, 앱 인스턴스 식별자와 대략적인 지역 등을 처리할 수 있습니다.</p>
      <p>광고 표시와 성과 측정, 부정 이용 방지를 위해 Google AdMob과 광고 중개 파트너인 Unity(ironSource 포함), AppLovin이 광고 ID 등 기기 식별자, IP 주소 및 이를 통해 추정한 지역, 앱·광고 상호작용, 비정상 종료 기록과 성능 등 진단 정보를 수집하고 공유할 수 있습니다. 해당 지역에서는 앱 설정의 광고 개인정보 선택을 통해 동의를 변경할 수 있고 Android 설정에서 광고 ID를 삭제하거나 재설정할 수 있습니다.</p>
      <h2>외부 서비스와 보관</h2>
      <p>앱 실행, 풀이, 신고 및 광고 이용 시 위 정보가 암호화된 연결을 통해 해당 서비스로 전송됩니다. 미국 등 서비스 제공자의 서버가 있는 국가에서 처리될 수 있습니다. 별도 기간을 명시하지 않은 분석 및 광고 정보의 보관과 삭제 기준은 각 제공자의 정책을 따릅니다.</p>
      <p><a href="https://policies.google.com/privacy">Google</a> · <a href="https://unity.com/legal/privacy-policy">Unity</a> · <a href="https://legal.applovin.com/privacy/">AppLovin</a></p>
      <h2>대상 연령과 권리 행사</h2>
      <p>이 앱은 만 16세 이상을 대상으로 합니다. 본인 또는 법정대리인은 개인정보 열람·정정·삭제·처리 정지 및 동의 철회를 요청할 수 있습니다. 신고 삭제를 요청할 때는 앱 이름과 문항, 신고 일시를 알려 주세요. 개인을 확인할 수 없는 집계 자료는 개별 처리가 어렵습니다.</p>
      <p>개인정보 담당자 JMK Contents (Jongmin Kim) · <a href="mailto:developer@jmkcontents.com">developer@jmkcontents.com</a></p>
      <p>변경 사항과 새 시행일은 이 페이지에 게시합니다.</p>
    </article>
  )
}
