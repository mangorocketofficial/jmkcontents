// cert-apps 콘텐츠 DB에서 사이트에 올릴 데이터를 뽑아 data/cert/<slug>.json으로 쓴다.
//
//   node scripts/export-cert-content.mjs <cert-apps 체크아웃 경로> [종목 id ...]
//
// 종목 id(forklift, hansik 등)를 주면 그 종목만 다시 만든다.
//
// 올리는 것: 자체 제작 예상문제(source = 'expected') 중 검수 상태가 ok인 문항과 그 해설.
// 올리지 않는 것: 기출 원문(source = 'past'), 법령 대조가 안 끝난 문항(law_pending),
// 정답이 의심되는 문항(suspect), 그림이 있는 문항.
// 예외: sources로 'past'를 허용한 종목(日商簿記)은 앱용으로 새로 쓴 연습문제를 source='past'
// (회차형)로 저장했을 뿐 실제 기출 원문이 아니어서 올린다. 실제 기출을 담은 종목에는 쓰지 않는다.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const QNET = { name: '한국산업인력공단 Q-Net', url: 'https://www.q-net.or.kr' }
const KORCHAM = { name: '대한상공회의소 자격평가사업단', url: 'https://license.korcham.net' }
const KCA = { name: '한국커피협회', url: 'https://www.kcoffee.or.kr' }

// slug는 사이트 주소(/exams/<slug>)다. 한 번 정하면 바꾸지 않는다.
// existing: 사이트(Firestore)에 이미 있는 종목(참고용 표시). icon: 9.2 앱의 App Store 아이콘.
// okStatuses: 올릴 예상문제의 검수 상태(기본 ok). dropUnusedUnits: 비중 0이고 예상문제가 없는 최상위 단원을 뺀다.
// passRule: 'per_subject'(과목당 40점·평균 60점) 또는 'total'(전체 60점). 없으면 과목이 둘 이상일 때 per_subject로 본다.
// 과정(級)이 여러 개인 앱(config.yaml의 tracks): 과정마다 페이지를 하나씩 만든다.
//   db: 과정의 콘텐츠 DB 파일(기본 content.db, 나머지 과정은 content_<과정 id>.db).
//   examRules: 그 과정의 앱 모의고사 규칙(tracks[].exam). config.yaml 맨 위 exam은 첫 과정 것이다.
//   sources: 올릴 문항의 source(기본 ['expected']). 위 머리 주석의 예외 참고.
//   excludeLaw: questions.is_law = 1인 문항(법령·제도 문항)을 빼고 올린다.
//   excludeListening: 듣기 문항(listening 표에 있는 문항, 음성이 있어야 풀 수 있다)을 빼고 올린다.
const JCCI = { name: '日本商工会議所 · 各地商工会議所', url: 'https://www.kentei.ne.jp/bookkeeping' }
const BOKI = {
  cert: 'boki', category: '기타전문자격증', authority: JCCI, sources: ['past'],
  keepCatalog: true, requireExplanation: true, includeReviewMaterials: true, okStatuses: ['ok', 'fixed'],
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/65/81/98/658198f5-db45-cb4b-5954-77f1856f46aa/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
}
const BOKI_FORMAT = '실제 시험은 4지선다가 아니라 서술·계산형(100점 만점)입니다. 이 공부방은 앱의 4지선다 연습문제로 같은 범위를 풀어 봅니다.'
const BOKI_WEIGHTS_NOTE = '단원별 문항 수는 앱 모의고사(4지선다 25문항)의 배분이며 실제 시험의 배점과 다릅니다.'

// 일본 새 앱 3개(2026-12-24 준비, 9.2.0): 손보대학과정·드론·소방설비사 4류. 문항은 앱용으로 새로 쓴 예상문제이고
// 회차형이라 source='past'로 저장돼 있다(日商簿記와 같은 예외). 출시 뒤 storePending을 지우고 스토어 링크와 아이콘을 넣는다.
const JP_NEW = {
  category: '기타전문자격증', sources: ['past'], storePending: true, requireExplanation: true, includeReviewMaterials: true,
}
const SONPO = { ...JP_NEW, cert: 'sonpo', passRule: 'total', authority: { name: '一般社団法人 日本損害保険協会', url: 'https://www.sonpo.or.jp/' } }
const DRONE = { ...JP_NEW, cert: 'drone', passRule: 'total', authority: { name: '国土交通省 無人航空機操縦者技能証明', url: 'https://www.mlit.go.jp/koku/license.html' } }
const SHOUBOU4 = { ...JP_NEW, cert: 'shoubou4', passRule: 'per_subject', authority: { name: '一般財団法人 消防試験研究センター', url: 'https://www.shoubo-shiken.or.jp/' } }
const JP_WEIGHTS_NOTE = '단원별 문항 수는 앱 모의고사의 배분이며 시험의 공식 출제 비율이 아닙니다.'
// 일본 새 앱 2개(2026-12-27 심사 제출, 9.2.0). 위 JP_NEW와 같은 예외. 둘 다 주최자와 관계없는 비공식 앱이다.
const SEKAISAN = { ...JP_NEW, cert: 'sekaisan', passRule: 'total', authority: { name: 'NPO法人 世界遺産アカデミー 世界遺産検定事務局', url: 'https://www.sekaken.jp/' } }
const NIKKEI = { ...JP_NEW, cert: 'nikkeitest', passRule: 'total', authority: { name: '日本経済新聞社 日経TEST', url: 'https://nikkeitest.nikkei.com/' } }
const sekaisanInfo = (count, minutes, score) => ({
  exam_label: '',
  question_count_text: `${count}문항, 4지선다형입니다. 공식 요강과 대조하기 전의 값이므로 접수 전에 주최 단체의 안내를 확인하세요. 문제와 해설은 일본어입니다. 주최 단체와 관계없는 비공식 공부방입니다.`,
  time_text: `${minutes}분 (공식 요강과 대조 전)`,
  pass_text: `앱 모의고사는 100점 만점에 ${score}점 이상을 합격선으로 잡습니다. 공개된 2차 자료를 바탕으로 한 값이라 실제 기준은 주최 단체의 안내를 확인하세요.`,
  outline_weights_note: JP_WEIGHTS_NOTE,
})

const HAZMAT = {
  cert: 'hazmat', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/ba/95/9f/ba959f92-22f3-6a2a-60a3-e6f337002b8b/AppIcon-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.jpg',
}

const CONCRETE = {
  cert: 'concrete', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/0c/78/d0/0c78d042-4424-8f42-81a2-de418e32ed4d/AppIcon-0-0-1x_U007emarketing-0-8-0-P3-85-220.png/512x512bb.jpg',
}

const RAILSIG = {
  cert: 'railsig', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/e2/d3/08/e2d308dc-2c8c-3a35-173e-1d68f88b2910/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
}

const HVAC = {
  cert: 'hvac', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/1b/da/c3/1bdac3ef-ab56-0473-ecee-a38c3506a1b8/AppIcon-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.jpg',
}

const SANRIM = {
  cert: 'sanrim', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/d7/ff/a0/d7ffa060-6256-d2df-3a98-061e68053d35/AppIcon-0-0-1x_U007emarketing-0-8-0-0-85-220.png/512x512bb.jpg',
}

const GUNAN = {
  cert: 'gunan', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/ad/26/84/ad26846d-b3cb-dbbf-017c-5a34aeadb89e/AppIcon-0-0-1x_U007emarketing-0-8-0-0-85-220.png/512x512bb.jpg',
}

const FIRE_MECH = {
  cert: 'fire_mech', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/6a/45/83/6a45835a-5234-5eb6-7a80-ea574d63b616/AppIcon-0-0-1x_U007emarketing-0-11-0-0-85-220.png/512x512bb.jpg',
}

const INTERIOR = {
  cert: 'interior', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/61/54/72/6154729e-0f16-411c-1836-86eef2fda763/AppIcon-0-0-1x_U007emarketing-0-10-0-85-220.png/512x512bb.jpg',
}

const PLANT = {
  cert: 'plant', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/b9/40/6c/b9406ce7-c8e0-c3eb-1883-12f32c0779d1/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
}

const CARMAINT = {
  cert: 'carmaint', authority: QNET,
  icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/21/b2/54/21b2545b-b784-b763-60bf-40943e09f37f/AppIcon-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.jpg',
}

const CIVIL_SERVICE = {
  name: '인사혁신처',
  url: 'https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&cntId=4086&mode=view&pageIdx=3',
}

const CERTS = [
  // 필기와 실기 3D를 함께 안내하는 data/exams의 앱 소개를 유지한다.
  { cert: 'forklift', slug: 'jigechaunjeongineungsa', name: '지게차운전기능사', category: '기능사', authority: QNET, existing: true, keepCatalog: true },
  { cert: 'excavator', slug: 'gulchakgiunjeongineungsa', name: '굴착기운전기능사', category: '기능사', authority: QNET, keepCatalog: true },
  // 필기와 실기 코치를 함께 안내하는 data/exams의 앱 소개를 유지한다 (9.3).
  { cert: 'hair', slug: 'miyongsa-ilban', name: '미용사(일반)', category: '기능사', authority: QNET, keepCatalog: true },
  // 사이트의 기존 '미용사' 종목(miyongsa)은 네일 콘텐츠다(핵심개념이 네일 개론·네일미용 기술).
  // 필기와 실기 코치를 함께 안내하는 data/exams의 앱 소개를 유지한다 (9.3).
  { cert: 'nail', slug: 'miyongsa', name: '미용사(네일)', category: '기능사', authority: QNET, existing: true, keepCatalog: true },
  { cert: 'skin', slug: 'miyongsa-pibu', name: '미용사(피부)', category: '기능사', authority: QNET,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/2a/31/25/2a312543-5937-90d3-bc3a-f4994e99e7c0/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'makeup', slug: 'miyongsa-makeup', name: '미용사(메이크업)', category: '기능사', authority: QNET,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/8c/d7/13/8cd7134d-7630-a194-b9c9-97625bb95a6c/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'safety_eng', slug: 'saneobanjeongisa', name: '산업안전기사', category: '기사', authority: QNET,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/c4/92/8b/c4928b96-b50b-e924-500c-4a4d5a453e61/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'safety_ind', slug: 'saneobanjeonsaneobgisa', name: '산업안전산업기사', category: '산업기사', authority: QNET, existing: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/39/2c/ff/392cff1b-4cd8-e973-1223-984a39476a9e/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 필기와 실기 코치를 함께 안내하는 data/exams의 앱 소개를 유지한다 (9.3).
  { cert: 'hansik', slug: 'hansigjorigineungsa', name: '한식조리기능사', category: '기능사', authority: QNET, existing: true, keepCatalog: true },
  { cert: 'yangsik', slug: 'yangsigjorigineungsa', name: '양식조리기능사', category: '기능사', includeReviewMaterials: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/d8/00/8f/d8008f3d-7b2b-5d3a-dcf3-b26ddc5de5ca/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=7911' } },
  { cert: 'comp1', slug: 'comactiv1', name: '컴퓨터활용능력 1급', category: '컴퓨터자격증', authority: KORCHAM, existing: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/b3/63/69/b36369da-8292-9762-1805-088edf3081e5/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'comp2', slug: 'comactiv2', name: '컴퓨터활용능력 2급', category: '컴퓨터자격증', authority: KORCHAM, existing: true, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/7c/d9/53/7cd953e8-41f5-bcfd-8e12-32745520d625/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'elec', slug: 'jeongigineungsa', name: '전기기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/0c/a2/3e/0ca23edb-53f2-bef6-026c-424bad8449ed/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 사회복지사 1급: 1·2·3교시 통합 앱(1교시 앱을 이어 쓴다). 보기가 5개다.
  { cert: 'sabok', slug: 'sahoebogjisa1geup', name: '사회복지사 1급', category: '기타전문자격증', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/b5/5b/9b/b55b9bb5-b348-c1d7-4676-2ae6e3416d74/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'barista', slug: 'barista2geup', name: '바리스타 2급', category: '기타전문자격증', authority: KCA, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/d1/33/0d/d1330d7d-eb54-dc7c-21c2-5b011d2b6d52/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'bakery', slug: 'jegwagineungsa', name: '제과기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/a7/8a/77/a78a77a7-1363-31d2-b6b9-05a81ceea3c8/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'bread', slug: 'jeppanggineungsa', name: '제빵기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/a6/4f/1c/a64f1c63-2901-bcd7-31cf-8455af7f7021/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'elec_eng', slug: 'jeongigisa', name: '전기기사', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/1c/b5/ba/1cb5ba7a-1125-d2b2-f5d8-48fc6a0ccb89/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'word', slug: 'wodeupeuroseseo', name: '워드프로세서', category: '컴퓨터자격증', authority: KORCHAM, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/d1/56/59/d1565971-0c40-23d7-95fb-1cb1dd68d65b/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'jogyeong', slug: 'jogyeonggineungsa', name: '조경기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/7c/04/19/7c041976-898d-758c-cd78-e8858042c75d/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 건축기사·전산응용건축제도기능사: 구 앱 기출용 과목(비중 0, 예상문제 없음)은 출제기준 표에서 뺀다.
  { cert: 'architecture', slug: 'geonchuggisa', name: '건축기사', category: '기사', authority: QNET, passRule: 'per_subject', dropUnusedUnits: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/ef/69/d0/ef69d045-3604-ae8c-ec09-7ad34ca39e5d/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'architectural_drafting', slug: 'jeonsaneungyonggeonchugjedogineungsa', name: '전산응용건축제도기능사', category: '기능사', authority: QNET, passRule: 'total', dropUnusedUnits: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/ce/ab/8d/ceab8da6-4583-096b-0dca-e88a9412b362/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'infoproc', slug: 'jeongbocheorigisa', name: '정보처리기사', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/e6/bd/d9/e6bdd98c-af90-33d9-26ee-a6c9b7167294/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'fire_elec', slug: 'sobangseolbigisa-jeongi', name: '소방설비기사(전기)', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/d9/01/bd/d901bdf1-52d1-7aff-1762-330e9ccbac3b/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 임상심리사 2급: 예상문제 검수 상태를 'verified'로 적는다(독립 교차 풀이 통과).
  { cert: 'clinical_psychology', slug: 'imsangsimrisa2geup', name: '임상심리사 2급', category: '기타전문자격증', authority: QNET, passRule: 'per_subject', okStatuses: ['ok', 'verified'],
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/e8/ea/da/e8eada10-19f8-7b6e-6c06-bbcbd7110ddc/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'fire_elec_ind', slug: 'sobangseolbisaneobgisa-jeongi', name: '소방설비산업기사(전기)', category: '산업기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/da/37/ea/da37eaf8-f914-c7ed-9c17-7d01a2f6be74/AppIcon-0-0-1x_U007emarketing-0-10-0-85-220.png/512x512bb.jpg' },
  { cert: 'fire_mgr', slug: 'sobangsiseolgwanrisa', name: '소방시설관리사', category: '기타전문자격증',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=9658' }, passRule: 'per_subject',
    info: { outline_weights_note: '2027년(제27회)부터 바뀌는 1차 4과목 기준입니다. 과목별 문항 수는 아직 공고되지 않아 과목당 25문항으로 잡은 연습용 기준입니다.' },
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/e4/55/9b/e4559bad-612c-98b0-c409-75954f838fc2/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  { cert: 'hwahe', slug: 'hwahwejangsikgineungsa', name: '화훼장식기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/fd/38/98/fd389859-1b17-4a04-b240-dead4b4b1664/AppIcon-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.jpg' },
  // ADsP: 새 앱이 심사 중이라 스토어 링크와 종목 기록(data/exams)은 출시 뒤에 storePending을 지우고 다시 만든다.
  { cert: 'tomok', slug: 'tomokgisa', name: '토목기사', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/3d/48/fb/3d48fb05-b041-1fbb-2c50-c463f2fe228b/AppIcon-0-0-1x_U007emarketing-0-8-0-0-85-220.png/512x512bb.jpg' },
  { cert: 'jogyeong_eng', slug: 'jogyeonggisa', name: '조경기사', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/dd/ea/a8/ddeaa8b1-9e80-ff87-3b5e-218049ae67ef/AppIcon-0-0-1x_U007emarketing-0-11-0-85-220.png/512x512bb.jpg' },
  // 용접기능사: 큐넷 종목명은 '피복아크용접기능사'(jmCd 6223). 2026-12-08 9.2.0 심사 제출.
  { cert: 'welding', slug: 'yongjeopgineungsa', name: '용접기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/8f/1c/0d/8f1c0d26-e690-a93f-1b24-8ef15542cd6d/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 경비지도사: 9.2.0에서 1차 앱(6753884712)에 2차를 과정(tracks)으로 합쳤다(2026-12-14 심사 제출).
  // 2차(content_2.db) 예상문제는 아직 모두 law_pending이라 페이지를 만들지 않는다. 법령 대조가 끝나면 2차 항목을 더한다.
  { cert: 'gyeongbi', slug: 'gyeongbijidosa', name: '경비지도사 1차', category: '기타전문자격증', db: 'content.db',
    authority: QNET, passRule: 'per_subject',
    mock: { counts: { 법학개론: 40, 민간경비론: 40 } },
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/f7/03/ba/f703bafb-c12f-e572-b69a-6eb1ea6b486b/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg' },
  // 위험물: 9.2.0에서 위험물산업기사 앱(6740760119)에 기능사·기능장을 과정(tracks)으로 합쳤다(2026-12-14).
  // 과정마다 페이지 하나: 산업기사 content.db, 기능사 content_craft.db, 기능장 content_master.db. 예상문제만 올린다.
  // 기능장은 사이트 분류에 따로 없어 기타전문자격증에 둔다. 구 기능사(6740766549)·기능장(6745768021) 앱은 당분간 판매 중.
  // 아이콘은 구 앱(8.1.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...HAZMAT, slug: 'wiheommulsaneobgisa', name: '위험물산업기사', category: '산업기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 60, time_limit_min: 90, pass_count: 36 } },
  { ...HAZMAT, slug: 'wiheommulgineungsa', name: '위험물기능사', category: '기능사', db: 'content_craft.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  { ...HAZMAT, slug: 'wiheommulgineungjang', name: '위험물기능장', category: '기타전문자격증', db: 'content_master.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 콘크리트: 9.2.0에서 콘크리트기사 앱(6742433416)에 산업기사·기능사를 과정(tracks)으로 합쳤다(2026-12-16 심사 제출).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db, 기능사 content_3.db. 예상문제만 올린다.
  // 아이콘은 구 앱(8.9.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...CONCRETE, slug: 'konkeuriteugisa', name: '콘크리트기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...CONCRETE, slug: 'konkeuriteusaneobgisa', name: '콘크리트산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...CONCRETE, slug: 'konkeuriteugineungsa', name: '콘크리트기능사', category: '기능사', db: 'content_3.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 철도신호: 9.2.0에서 철도신호기사 앱(6748018438)에 산업기사·철도전기신호기능사를 과정(tracks)으로 합쳤다(2026-12-19 심사 제출).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db, 기능사 content_3.db. 예상문제만 올린다.
  // 철도신호기능사는 2010년 철도전기신호기능사로 통합됐다. 아이콘은 구 앱(8.9.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...RAILSIG, slug: 'cheoldosinhogisa', name: '철도신호기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...RAILSIG, slug: 'cheoldosinhosaneobgisa', name: '철도신호산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...RAILSIG, slug: 'cheoldojeongisinhogineungsa', name: '철도전기신호기능사', category: '기능사', db: 'content_3.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 공조냉동: 9.2.0에서 공조냉동기계기사 앱(6745732899)에 산업기사·기능사를 과정(tracks)으로 합쳤다(2026-12-19 심사 제출).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db, 기능사 content_3.db. 검수 상태가 ok인 예상문제만 올린다.
  // 아이콘은 구 기사 앱(5.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...HVAC, slug: 'gongjonaengdonggigyegisa', name: '공조냉동기계기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...HVAC, slug: 'gongjonaengdonggigyesaneobgisa', name: '공조냉동기계산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 60, time_limit_min: 90, pass_count: 36 } },
  { ...HVAC, slug: 'gongjonaengdonggigyegineungsa', name: '공조냉동기계기능사', category: '기능사', db: 'content_3.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 필기와 실기를 함께 안내하는 data/exams의 앱 소개를 유지한다 (9.3, 2026-12-22 제출).
  { cert: 'joju', slug: 'jojugineungsa', name: '조주기능사', category: '기능사', authority: QNET, passRule: 'total', keepCatalog: true },
  { cert: 'jigeop', slug: 'jigeopsangdamsa2geup', name: '직업상담사 2급', category: '기타전문자격증', authority: QNET, passRule: 'per_subject', keepCatalog: true },
  // 식품: 9.3.0에서 식품안전기사 앱(6748732949)에 산업기사·가공기능사를 과정(tracks)으로 합쳤다. 예상문제만 올린다.
  // 앱 소개(data/exams)에 실기 안내가 있어 유지한다. 아이콘은 구 앱(8.4.0) 것이다. 9.3.0이 출시되면 다시 받는다.
  { cert: 'food', slug: 'sikpumanjeongisa', name: '식품안전기사', category: '기사', authority: QNET, db: 'content.db', passRule: 'per_subject', keepCatalog: true,
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { cert: 'food', slug: 'sikpumsaneobgisa', name: '식품산업기사', category: '산업기사', authority: QNET, db: 'content_ind.db', passRule: 'per_subject', keepCatalog: true,
    examRules: { question_count: 60, time_limit_min: 90, pass_count: 36 } },
  { cert: 'food', slug: 'sikpumgagonggineungsa', name: '식품가공기능사', category: '기능사', authority: QNET, db: 'content_craft.db', passRule: 'total', keepCatalog: true,
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 산림: 9.2.0에서 산림기사 앱(6742226297)에 산업기사·기능사를 과정(tracks)으로 합쳤다(2026-12-23).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db, 기능사 content_3.db. 예상문제만 올린다.
  // 아이콘은 구 기사 앱(8.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...SANRIM, slug: 'sanrimgisa', name: '산림기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 100, time_limit_min: 150, pass_count: 60 } },
  { ...SANRIM, slug: 'sanrimsaneobgisa', name: '산림산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...SANRIM, slug: 'sanrimgineungsa', name: '산림기능사', category: '기능사', db: 'content_3.db', passRule: 'total',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 건설안전: 9.2.0에서 건설안전기사 앱(6740552255)에 산업기사를 과정(tracks)으로 합쳤다(2026-12-24).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db. 예상문제만 올린다.
  // 아이콘은 구 기사 앱(8.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...GUNAN, slug: 'geonseolanjeongisa', name: '건설안전기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 100, time_limit_min: 150, pass_count: 60 } },
  { ...GUNAN, slug: 'geonseolanjeonsaneobgisa', name: '건설안전산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  // 소방설비(기계): 9.2.0에서 소방설비기사(기계) 앱(6740234058)에 산업기사를 과정(tracks)으로 합쳤다(2026-12-24).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db. 예상문제만 올린다.
  // 아이콘은 구 기사 앱(8.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...FIRE_MECH, slug: 'sobangseolbigisa-gigye', name: '소방설비기사(기계)', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...FIRE_MECH, slug: 'sobangseolbisaneobgisa-gigye', name: '소방설비산업기사(기계)', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  // 사무자동화산업기사: 구 앱(6741784502)의 9.2.0 업데이트(2026-12-25 심사 제출). 예상문제만 올린다.
  // 아이콘은 구 앱 것이다. 9.2.0이 출시되면 다시 받는다.
  { cert: 'oa', slug: 'samujadonghwasaneobgisa', name: '사무자동화산업기사', category: '산업기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/2b/63/a8/2b63a8d7-9b0b-e528-13a9-6e3e96139ae3/AppIcon-0-0-1x_U007emarketing-0-8-0-0-85-220.png/512x512bb.jpg',
    examRules: { question_count: 60, time_limit_min: 90, pass_count: 36 } },
  // 사회조사분석사 2급: 구 앱(6743985406)의 9.2.0 업데이트(2026-12-25 심사 제출). 예상문제만 올린다.
  // 아이콘은 구 앱 것이다. 9.2.0이 출시되면 다시 받는다.
  { cert: 'survey', slug: 'sahoejosabunseogsa2geup', name: '사회조사분석사 2급', category: '기타전문자격증', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/9d/82/31/9d82311b-a2b6-578e-2d06-5cd32b07be30/AppIcon-0-0-1x_U007emarketing-0-10-0-85-220.png/512x512bb.jpg',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  // 인간공학기사: 구 앱(6742221810)의 9.2.0 업데이트(2026-12-26 제출 준비). 예상문제만 올린다.
  // 아이콘은 구 앱 것이다. 9.2.0이 출시되면 다시 받는다.
  { cert: 'ergo', slug: 'ingangonghaggisa', name: '인간공학기사', category: '기사', authority: QNET, passRule: 'per_subject',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/83/01/e4/8301e4a9-c3c3-4244-10d6-490cd598a460/AppIcon-0-0-1x_U007emarketing-0-8-0-0-85-220.png/512x512bb.jpg',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  // 실내건축: 9.2.0에서 실내건축기사 앱(6742404623)에 산업기사를 과정(tracks)으로 합쳤다(2026-12-26).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db. 예상문제만 올린다.
  // 아이콘은 구 기사 앱(1.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...INTERIOR, slug: 'silnaegeonchuggisa', name: '실내건축기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...INTERIOR, slug: 'silnaegeonchugsaneobgisa', name: '실내건축산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 60, time_limit_min: 90, pass_count: 36 } },
  // 환경기능사: 구 앱(6741699724)의 9.2.0 업데이트(2026-12-26 제출 준비). 예상문제만 올린다.
  // 아이콘은 구 앱 것이다. 9.2.0이 출시되면 다시 받는다.
  { cert: 'envtech', slug: 'hwangyeonggineungsa', name: '환경기능사', category: '기능사', authority: QNET, passRule: 'total',
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/13/c4/ca/13c4cab8-c920-4cc2-541f-148b2e067ed5/AppIcon-0-0-1x_U007emarketing-0-10-0-85-220.png/512x512bb.jpg',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 } },
  // 식물보호: 9.2.0에서 식물보호기사 앱(6742326421)에 산업기사를 과정(tracks)으로 합쳤다(2026-12-26).
  // 과정마다 페이지 하나: 기사 content.db, 산업기사 content_2.db. 예상문제만 올린다.
  // 아이콘은 구 기사 앱(8.8.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...PLANT, slug: 'sigmulbohogisa', name: '식물보호기사', category: '기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 100, time_limit_min: 150, pass_count: 60 } },
  { ...PLANT, slug: 'sigmulbohosaneobgisa', name: '식물보호산업기사', category: '산업기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  // 자동차정비: 9.2.0에서 자동차정비산업기사 앱(6747326062)에 기사를 과정(tracks)으로 합쳤다(2026-12-26 심사 제출).
  // 과정마다 페이지 하나: 산업기사 content.db, 기사 content_2.db. 예상문제만 올린다.
  // 아이콘은 구 산업기사 앱(8.0.0) 것이다. 9.2.0이 출시되면 다시 받는다.
  { ...CARMAINT, slug: 'jadongchajeongbisaneobgisa', name: '자동차정비산업기사', category: '산업기사', db: 'content.db', passRule: 'per_subject',
    examRules: { question_count: 80, time_limit_min: 120, pass_count: 48 } },
  { ...CARMAINT, slug: 'jadongchajeongbigisa', name: '자동차정비기사', category: '기사', db: 'content_2.db', passRule: 'per_subject',
    examRules: { question_count: 100, time_limit_min: 150, pass_count: 60 } },
  { cert: 'adsp', slug: 'adsp', name: 'ADsP 데이터분석 준전문가', category: '컴퓨터자격증', passRule: 'per_subject', storePending: true,
    authority: { name: '한국데이터산업진흥원 데이터자격검정', url: 'https://www.dataq.or.kr' } },
  // SQLD: 새 앱이 심사 중(2026-12-08 제출). 출시 뒤 storePending을 지우고 아이콘을 넣어 다시 만든다.
  { cert: 'sqld', slug: 'sqld', name: 'SQLD SQL 개발자', category: '컴퓨터자격증', passRule: 'per_subject', storePending: true,
    authority: { name: '한국데이터산업진흥원 데이터자격검정', url: 'https://www.dataq.or.kr' } },
  // 빅데이터분석기사 필기: 새 앱이 심사 중(2026-12-09 제출). 출시 뒤 storePending을 지우고 아이콘을 넣어 다시 만든다.
  { cert: 'bigdata', slug: 'bigdata', name: '빅데이터분석기사 필기', category: '컴퓨터자격증', passRule: 'per_subject', storePending: true,
    authority: { name: '한국데이터산업진흥원 데이터자격검정', url: 'https://www.dataq.or.kr' } },
  // 요양보호사: 새 앱이 심사 중(2026-12-14 제출). 출시 뒤 storePending을 지우고 아이콘을 넣어 다시 만든다.
  // 표준교재(공공누리 제4유형) 문장은 앱·사이트에 옮기지 않았다. 법령 대조 중(law_pending) 문항은 빠진다.
  { cert: 'yoyang', slug: 'yoyangbohosa', name: '요양보호사', category: '기타전문자격증', storePending: true,
    authority: { name: '한국보건의료인국가시험원', url: 'https://www.kuksiwon.or.kr' }, passRule: 'per_subject',
    mock: { counts: { '요양보호론(필기)': 35, 실기: 45 }, minutes: 110, choiceCount: 5 },
    info: {
      exam_label: '필기·실기',
      outline_weights_note: '단원별 문항 수는 국시원 시험 과목 배분(필기 35·실기 45)을 앱 문제은행 단원에 나눈 연습용 기준입니다.',
      question_count_text: '필기(요양보호론) 35문항과 실기 45문항, 모두 80문항입니다. 5지선다형이고 CBT로 봅니다.',
      time_text: '필기와 실기를 합쳐 110분',
      pass_text: '필기와 실기 각각 60% 이상(필기 21문항, 실기 27문항 이상)을 맞히면 합격입니다.',
    },
  },
  // 간호조무사: 새 앱이 심사 중(2026-12-14 제출). 출시 뒤 storePending을 지우고 아이콘을 넣어 다시 만든다.
  // 법령 문항(law_pending)은 앱에서 현행 조문 대조를 마쳤지만, 다른 종목처럼 사이트에는 올리지 않는다.
  { cert: 'ganjo', slug: 'ganhojomusa', name: '간호조무사', category: '기타전문자격증', passRule: 'per_subject', storePending: true,
    authority: { name: '한국보건의료인국가시험원', url: 'https://www.kuksiwon.or.kr' },
    info: {
      exam_label: '',
      question_count_text: '4과목 105문항, 5지선다형입니다. 기초간호학 개요 35, 보건간호학 개요 15, 공중보건학개론 20, 실기 35문항입니다.',
      time_text: '105분 (1교시)',
      pass_text: '과목마다 40% 이상이면서 전 과목 총점 60% 이상(63문항 이상)입니다.',
    },
  },
  { cert: 'graphics', slug: 'computer-graphics', name: '컴퓨터그래픽기능사', category: '기능사',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=7796' },
    keepCatalog: true, requireExplanation: true, passRule: 'total',
    info: { outline_weights_note: '단원별 배분은 9.2 앱 문제은행의 연습용 기준입니다.' },
  },
  { cert: 'barber', slug: 'iyongsa', name: '이용사', category: '기능사',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=7908' },
    keepCatalog: true, requireExplanation: true, passRule: 'total',
    info: { outline_weights_note: '단원별 배분은 9.2 앱 문제은행의 연습용 기준입니다.' },
  },
  { cert: 'energy', slug: 'eneojigwanrigineungsa', name: '에너지관리기능사', category: '기능사',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=7761' },
    keepCatalog: true, requireExplanation: true, passRule: 'total',
    info: { outline_weights_note: '단원별 배분은 9.2 앱 문제은행의 연습용 기준입니다.' },
  },
  { cert: 'hygiene', slug: 'saneobwisaenggwanrigisa', name: '산업위생관리기사', category: '기사',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=1472' },
    keepCatalog: true, requireExplanation: true, passRule: 'per_subject',
    subjectNames: { 작업위생측정및평가: '작업위생측정 및 평가', 물리적유해인자관리: '물리적 유해인자 관리' },
    info: { outline_weights_note: '과목당 20문항입니다. 과목 안 단원별 배분은 9.2 앱 문제은행의 연습용 기준입니다.' },
  },
  { cert: 'realtor', slug: 'gonginjunggaesa', name: '공인중개사', category: '기타전문자격증',
    authority: { ...QNET, url: 'https://www.q-net.or.kr/crf005.do?gId=36&id=crf00503s02&jmCd=9630&jmInfoDivCcd=B0' },
    keepCatalog: true, requireExplanation: true, passRule: 'per_subject', okStatuses: ['verified'],
    mock: {
      counts: { 부동산학개론: 40, '민법 및 민사특별법': 40, '공인중개사법령 및 중개실무': 40, 부동산공법: 40, '부동산공시법 및 부동산세법': 40 },
      scope: '1차 80문항 · 2차 120문항. 과목별로 40문항씩, 세부 주제는 앱 문제은행 범위에서 구성했습니다.',
      minutes: 250,
      choiceCount: 5,
      sessions: [
        { heading: '1차', minutes: 100, subjects: ['부동산학개론', '민법 및 민사특별법'] },
        { heading: '2차 1교시', minutes: 100, subjects: ['공인중개사법령 및 중개실무', '부동산공법'] },
        { heading: '2차 2교시', minutes: 50, subjects: ['부동산공시법 및 부동산세법'] },
      ],
      // 배포본의 E<과목>-<주제>-<번호>에서 감정평가론과 세법의 출제 비중을 반영한다.
      topicCounts: { 부동산학개론: { 'E0-5-': 6 }, '부동산공시법 및 부동산세법': { 'E4-4-': 8, 'E4-5-': 8 } },
    },
    info: {
      exam_label: '',
      question_count_text: '1차 2과목 80문항, 2차 3과목 120문항입니다. 모두 5지선다형으로 과목당 40문항입니다.',
      time_text: '1차 100분, 2차 1교시 100분, 2차 2교시 50분',
      pass_text: '1차와 2차 각각 과목당 40점 이상이면서 전 과목 평균 60점 이상입니다.',
    },
  },
  { cert: 'civil_admin', slug: 'civil-service-grade-9', name: '9급 공무원 일반행정', category: '공무원 시험',
    authority: CIVIL_SERVICE, keepCatalog: true, requireExplanation: true,
    mock: { counts: { 국어: 25, 영어: 25, 행정법총론: 25, 행정학개론: 25 },
      scope: '2027년 일반행정 필기 과목 기준 · 과목당 25문항' },
    info: {
      question_count_text: '2027년부터 국어·영어·행정법총론·행정학개론 각 25문항, 총 100문항. 한국사는 한국사능력검정시험 3급 이상으로 대체됩니다.',
      pass_text: '필기 합격선은 모집 구분과 선발 인원에 따라 달라집니다. 해당 연도 시험 공고를 확인하세요.',
    },
  },
  // 9급 사회복지직: 새 앱이 심사 중(2026-12-16 준비). 출시 뒤 storePending을 지우고 아이콘을 넣어 다시 만든다.
  { cert: 'civil_welfare', slug: 'civil-service-social-welfare', name: '9급 공무원 사회복지직', category: '공무원 시험',
    // 사회복지학개론 예상문제는 GPT가 만든 DB라 review_status가 unreviewed로 남아 있다. 2026-12-16 Claude 검수(전 문항)를 마쳤다.
    // 법령·제도 문항(is_law)은 다른 종목처럼 사이트에 올리지 않는다.
    authority: CIVIL_SERVICE, storePending: true, requireExplanation: true, okStatuses: ['ok', 'unreviewed'], excludeLaw: true,
    mock: { counts: { 국어: 25, 영어: 25, 행정법총론: 25, 사회복지학개론: 25 },
      scope: '2027년 사회복지직 필기 과목 기준 · 과목당 25문항' },
    info: {
      question_count_text: '2027년부터 국어·영어·행정법총론·사회복지학개론 각 25문항, 총 100문항. 한국사는 한국사능력검정시험 3급 이상으로 대체됩니다.',
      pass_text: '필기 합격선은 지방자치단체와 모집 구분, 선발 인원에 따라 달라집니다. 해당 연도 시험 공고를 확인하세요.',
    },
  },
  // 9급 고용노동직: GPT가 만든 앱, 2026-12-16 Claude 검수 후 9.2.1 심사 제출. 출시 뒤 storePending을 지우고 다시 만든다.
  // 노동법개론 예상문제 75개는 모두 법령 문항(is_law)이고 review_status가 unreviewed다. 12/16 검수에서 현행 법령과
  // 대조해 오류가 없었고, 과목 전체가 법령이라 빼면 노동법개론이 비므로 사회복지직과 달리 올린다.
  { cert: 'civil_labor', slug: 'civil-service-labor', name: '9급 공무원 고용노동직', category: '공무원 시험',
    authority: CIVIL_SERVICE, keepCatalog: true, storePending: true, requireExplanation: true, okStatuses: ['ok', 'unreviewed'],
    mock: { counts: { 국어: 25, 영어: 25, 행정법총론: 25, 노동법개론: 25 },
      scope: '2027년 고용노동직 필기 과목 기준 · 과목당 25문항' },
    info: {
      question_count_text: '2027년부터 국어·영어·행정법총론·노동법개론 각 25문항, 총 100문항. 한국사는 한국사능력검정시험 3급 이상으로 대체됩니다.',
      pass_text: '필기 합격선은 모집 구분과 선발 인원에 따라 달라집니다. 해당 연도 시험 공고를 확인하세요.',
    },
  },
  { cert: 'civil_english', slug: 'civil-service-english', name: '9급 공무원 영어', category: '공무원 시험',
    authority: CIVIL_SERVICE, keepCatalog: true, requireExplanation: true,
    mock: { counts: { 영어: 25 }, scope: '2027년 기준 영어 과목 25문항', practiceTime: true },
    info: {
      question_count_text: '영어는 2027년부터 25문항입니다. 이 공부방은 영어 과목 예상문제를 제공합니다.',
      time_text: '9급 공채 필기 전체 110분. 영어 모의고사의 권장 풀이 시간은 28분입니다.',
      pass_text: '영어는 공통과목입니다. 필기 합격은 전체 시험 기준을 따릅니다.',
    },
  },
  { cert: 'fire_intro', slug: 'sobanggongmuwon', name: '소방공무원', category: '공무원 시험',
    authority: { name: '소방청', url: 'https://www.nfa.go.kr/nfa/news/notice/?cntId=729&mode=view&pageIdx=5' },
    keepCatalog: true, requireExplanation: true,
    mock: { counts: { 소방학개론: 25, 소방관계법규: 25, 행정법총론: 25 }, scope: '소방학개론·소방관계법규·행정법총론 각 25문항', practiceTime: true, minutes: 75 },
    info: {
      question_count_text: '공개경쟁채용 필기는 소방학개론·소방관계법규·행정법총론 3과목, 과목당 25문항입니다. 이 공부방의 모의고사도 세 과목 각 25문항으로 구성했습니다.',
      time_text: '세 과목 75문항을 75분에 풉니다. 응시하는 시험의 소방청 채용 공고를 함께 확인하세요.',
      pass_text: '과목마다 40% 이상, 전 과목 총점 60% 이상인 사람 중 고득점 순으로 정합니다. 자세한 기준은 소방청 공고를 확인하세요.',
    },
  },

  { ...BOKI, slug: 'nissho-boki-3kyu', name: '日商簿記 3級', db: 'content.db', passRule: 'total',
    examRules: { question_count: 25, time_limit_min: 40, pass_count: 18 },
    info: {
      exam_label: '',
      question_count_text: BOKI_FORMAT,
      time_text: '60분 (ネット試験·統一試験)',
      pass_text: '100점 만점에 70점 이상',
      outline_weights_note: BOKI_WEIGHTS_NOTE,
    },
  },
  { ...BOKI, slug: 'nissho-boki-2kyu', name: '日商簿記 2級', db: 'content_2.db', passRule: 'total',
    examRules: { question_count: 25, time_limit_min: 50, pass_count: 18 },
    info: {
      exam_label: '',
      question_count_text: `상업부기와 공업부기를 함께 봅니다. ${BOKI_FORMAT}`,
      time_text: '90분 (ネット試験·統一試験)',
      pass_text: '100점 만점에 70점 이상',
      outline_weights_note: BOKI_WEIGHTS_NOTE,
    },
  },
  { ...BOKI, slug: 'nissho-boki-1kyu', name: '日商簿記 1級', db: 'content_1.db', passRule: 'per_subject',
    examRules: { question_count: 25, time_limit_min: 60, pass_count: 18 },
    info: {
      exam_label: '',
      question_count_text: `商業簿記·会計学·工業簿記·原価計算 4과목(각 25점)입니다. 종이 시험(統一試験)으로만 시행합니다. ${BOKI_FORMAT}`,
      time_text: '180분',
      pass_text: '100점 만점에 70점 이상, 그리고 4과목 각각 40% 이상',
      outline_weights_note: BOKI_WEIGHTS_NOTE,
    },
  },
  // 危険物取扱者 乙種第4類(일본, 앱 6760637063): 9.2.0 (6) 심사 제출 2026-12-16. 문항은 앱용으로 새로 쓴
  // 예상문제지만 회차형이라 source='past'로 저장돼 있다(日商簿記와 같은 예외). e-Gov 법령 대조를 마쳤다.
  // 아이콘은 구 앱(1.0.2) 것이다. 9.2.0이 출시되면 새 아이콘(B)으로 다시 받는다.
  { cert: 'kiken', slug: 'kikenbutsu-otsu4', name: '危険物取扱者 乙種第4類', category: '기타전문자격증', db: 'content.db',
    authority: { name: '一般財団法人 消防試験研究センター', url: 'https://www.shoubo-shiken.or.jp/kikenbutsu/' },
    sources: ['past'], keepCatalog: true, requireExplanation: true, includeReviewMaterials: true, okStatuses: ['ok', 'fixed'],
    passRule: 'per_subject',
    examRules: { question_count: 35, time_limit_min: 120, pass_count: 21 },
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/26/e1/20/26e1203a-08dc-974c-0ad9-b1a04e3965f0/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
    info: {
      exam_label: '',
      question_count_text: '3과목 35문항, 5지선다형입니다. 危険物に関する法令 15, 基礎的な物理学及び基礎的な化学 10, 危険物の性質並びにその火災予防及び消火の方法 10문항입니다. 문제와 해설은 일본어입니다.',
      time_text: '120분',
      pass_text: '과목마다 60% 이상(법령 9문항, 물리·화학 6문항, 성질·소화 6문항 이상)을 맞히면 합격입니다.',
      outline_weights_note: '단원별 문항 수는 앱 모의고사(35문항)의 배분이며 시험의 공식 출제 비율이 아닙니다.',
    },
  },
  // 일본 새 앱 3개: 과정마다 한 쪽. 위 JP_NEW 주석 참고.
  { ...SONPO, slug: 'sonpo-daigaku-houritsu', name: '損害保険大学課程 専門コース 法律', db: 'content.db',
    examRules: { question_count: 30, time_limit_min: 80, pass_count: 21 },
    info: {
      exam_label: '',
      question_count_text: '30문항입니다. 채점 대상 문항 기준입니다(실제 시험에는 채점하지 않는 문항이 더 나옵니다). 4지선다 형식과 과목별 문항 수는 앱이 정한 것입니다. 문제와 해설은 일본어입니다.',
      time_text: '80분',
      pass_text: '정답률 70%(30문항 중 21문항) 이상이면 합격입니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...SONPO, slug: 'sonpo-daigaku-zeimu', name: '損害保険大学課程 専門コース 税務', db: 'content_zeimu.db',
    examRules: { question_count: 20, time_limit_min: 60, pass_count: 14 },
    info: {
      exam_label: '',
      question_count_text: '20문항입니다. 채점 대상 문항 기준입니다(실제 시험에는 채점하지 않는 문항이 더 나옵니다). 4지선다 형식과 과목별 문항 수는 앱이 정한 것입니다. 문제와 해설은 일본어입니다.',
      time_text: '60분',
      pass_text: '정답률 70%(20문항 중 14문항) 이상이면 합격입니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...SONPO, slug: 'sonpo-daigaku-consulting', name: '損害保険大学課程 コンサルティングコース', db: 'content_consul.db',
    examRules: { question_count: 40, time_limit_min: 80, pass_count: 28 },
    info: {
      exam_label: '',
      question_count_text: '40문항입니다. 채점 대상 문항 기준입니다(실제 시험에는 채점하지 않는 문항이 더 나옵니다). 4지선다 형식과 과목별 문항 수는 앱이 정한 것입니다. 문제와 해설은 일본어입니다.',
      time_text: '80분',
      pass_text: '정답률 70%(40문항 중 28문항) 이상이면 합격입니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...DRONE, slug: 'drone-2tou', name: '無人航空機操縦士 二等 学科試験', db: 'content.db',
    examRules: { question_count: 50, time_limit_min: 30, pass_count: 40 },
    info: {
      exam_label: '',
      question_count_text: '50문항, 3지선다형입니다. 과목별 문항 수는 공표되지 않아 앱이 정했습니다. 문제와 해설은 일본어입니다.',
      time_text: '30분',
      pass_text: '공식 안내의 합격선은 정답률 80% 정도입니다. 앱 모의고사는 50문항 중 40문항을 합격선으로 씁니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...DRONE, slug: 'drone-1tou', name: '無人航空機操縦士 一等 学科試験', db: 'content_1.db',
    examRules: { question_count: 70, time_limit_min: 75, pass_count: 63 },
    info: {
      exam_label: '',
      question_count_text: '70문항, 3지선다형입니다. 과목별 문항 수는 공표되지 않아 앱이 정했습니다. 문제와 해설은 일본어입니다.',
      time_text: '75분',
      pass_text: '공식 안내의 합격선은 정답률 90% 정도입니다. 앱 모의고사는 70문항 중 63문항을 합격선으로 씁니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...SHOUBOU4, slug: 'shoubou-setsubishi-4-kou', name: '消防設備士 甲種第4類 筆記', db: 'content.db',
    examRules: { question_count: 45, time_limit_min: 120, pass_count: 27 },
    info: {
      exam_label: '',
      question_count_text: '필기 3과목 45문항, 4지선다형입니다. 法令 15, 基礎知識 10, 構造・機能・工事・整備 20문항입니다. 문제와 해설은 일본어입니다.',
      time_text: '앱 모의고사 120분. 실제 시험 시간(3시간 15분)은 실기를 합친 시간이고 필기만의 시간은 공표되지 않습니다.',
      pass_text: '필기는 과목마다 40% 이상, 전체 60% 이상이 기준입니다. 최종 합격에는 실기 60% 이상도 필요합니다. 이 공부방은 필기만 다룹니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  { ...SHOUBOU4, slug: 'shoubou-setsubishi-4-otsu', name: '消防設備士 乙種第4類 筆記', db: 'content_otsu.db',
    examRules: { question_count: 30, time_limit_min: 75, pass_count: 18 },
    info: {
      exam_label: '',
      question_count_text: '필기 3과목 30문항, 4지선다형입니다. 法令 10, 基礎知識 5, 構造・機能・整備 15문항입니다. 문제와 해설은 일본어입니다.',
      time_text: '앱 모의고사 75분. 실제 시험 시간(1시간 45분)은 실기를 합친 시간이고 필기만의 시간은 공표되지 않습니다.',
      pass_text: '필기는 과목마다 40% 이상, 전체 60% 이상이 기준입니다. 최종 합격에는 실기 60% 이상도 필요합니다. 이 공부방은 필기만 다룹니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  // 세계유산검정(급수마다 한 쪽)과 日経TEST. 위 SEKAISAN·NIKKEI 주석 참고.
  { ...SEKAISAN, slug: 'sekai-isan-kentei-4kyu', name: '世界遺産検定 4級', db: 'content_4.db',
    examRules: { question_count: 50, time_limit_min: 50, pass_count: 30 }, info: sekaisanInfo(50, 50, 60) },
  { ...SEKAISAN, slug: 'sekai-isan-kentei-3kyu', name: '世界遺産検定 3級', db: 'content_3.db',
    examRules: { question_count: 60, time_limit_min: 50, pass_count: 36 }, info: sekaisanInfo(60, 50, 60) },
  { ...SEKAISAN, slug: 'sekai-isan-kentei-2kyu', name: '世界遺産検定 2級', db: 'content.db',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 }, info: sekaisanInfo(60, 60, 60) },
  { ...SEKAISAN, slug: 'sekai-isan-kentei-jun1kyu', name: '世界遺産検定 準1級', db: 'content_j1.db',
    examRules: { question_count: 60, time_limit_min: 60, pass_count: 36 }, info: sekaisanInfo(60, 60, 60) },
  { ...SEKAISAN, slug: 'sekai-isan-kentei-1kyu', name: '世界遺産検定 1級', db: 'content_1.db',
    examRules: { question_count: 90, time_limit_min: 90, pass_count: 63 }, info: sekaisanInfo(90, 90, 70) },
  { ...NIKKEI, slug: 'nikkei-test', name: '日経TEST', db: 'content.db',
    examRules: { question_count: 100, time_limit_min: 80, pass_count: 0 },
    info: {
      exam_label: '',
      question_count_text: '100문항, 4지선다형입니다. 장르별 문항 수는 공표되지 않아 앱이 정했습니다. 문제와 해설은 일본어입니다. 일본경제신문사와 관계없는 비공식 공부방입니다.',
      time_text: '80분',
      pass_text: '합격·불합격이 없는 시험입니다. 문항반응이론으로 계산한 점수로 결과를 알려 주며, 정답률과 실제 점수는 다릅니다.',
      outline_weights_note: JP_WEIGHTS_NOTE,
    },
  },
  // EPS-TOPIK(고용허가제 한국어능력시험, 앱 6502868639): 9.2.0 (18) 심사 제출 2026-12-19. 공단 공개문제은행
  // 1,880문항은 기출(source='past')이라 올리지 않는다. 예상문제 740개 중 듣기 300개(음성 필요)는 빼고
  // 읽기형 440개만 올린다. 예상문제는 review_status가 unreviewed로 남아 있지만 2026-12-19 Claude 검수(전 문항)를 마쳤다.
  // 2026-12-21: 앱 이름 EPS TOPIK : SELA KOREAN(9.3.0, 한글 기초 과정), 물개 아이콘. 9.3.0 출시 전이라 App Store 아이콘이 아직 옛것이어서
  // 아이콘은 사이트에 둔 public/app-icons/eps-topik.png를 쓴다.
  { cert: 'eps_topik', slug: 'eps-topik', name: 'EPS-TOPIK 고용허가제 한국어능력시험', category: '어학시험',
    authority: { name: '한국산업인력공단 EPS', url: 'https://www.eps.go.kr' },
    keepCatalog: true, requireExplanation: true, includeReviewMaterials: true, okStatuses: ['ok', 'unreviewed'],
    excludeListening: true, passRule: 'total',
    examRules: { question_count: 40, time_limit_min: 50, pass_count: 24 },
    icon: 'https://jmkcontents.com/app-icons/eps-topik.png',
    info: {
      exam_label: '',
      question_count_text: '읽기 20문항과 듣기 20문항, 모두 40문항 4지선다형입니다. 사이트에는 글로 풀 수 있는 읽기 예상문제만 올렸고, 듣기 문제는 앱에서 음성으로 풉니다. 해설은 영어입니다.',
      time_text: '읽기 25분, 듣기 25분 (모두 50분)',
      pass_text: '읽기 50점, 듣기 50점, 모두 100점입니다(문항당 2.5점). 업종별 최저 점수 이상인 사람 가운데 선발 인원만큼 성적순으로 합격합니다. 앱 모의고사는 40문항 중 24문항(60%) 이상을 연습용 합격선으로 잡습니다.',
      outline_weights_note: '단원별 배분은 앱 문제은행의 연습용 기준이며 시험의 공식 출제 비율이 아닙니다.',
    },
  },
]

const certAppsDir = process.argv[2]
if (!certAppsDir || !existsSync(path.join(certAppsDir, 'apps'))) {
  console.error('사용법: node scripts/export-cert-content.mjs <cert-apps 체크아웃 경로> [종목 id ...]')
  process.exit(1)
}

function query(dbPath, sql) {
  const out = execFileSync('sqlite3', ['-json', dbPath, sql], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  })
  return out.trim() ? JSON.parse(out) : []
}

function configValue(config, key) {
  const match = config.match(new RegExp(`^\\s*${key}:\\s*"?([^"#\\n]+?)"?\\s*(#.*)?$`, 'm'))
  return match ? match[1].trim() : ''
}

const only = process.argv.slice(3)
const unknown = only.filter((id) => !CERTS.some((entry) => entry.cert === id))
if (unknown.length > 0) {
  console.error(`모르는 종목 id: ${unknown.join(', ')}`)
  process.exit(1)
}

const outDir = path.join(process.cwd(), 'data', 'cert')
const examsDir = path.join(process.cwd(), 'data', 'exams')
mkdirSync(outDir, { recursive: true })

for (const entry of CERTS) {
  if (only.length > 0 && !only.includes(entry.cert)) continue
  const appDir = path.join(certAppsDir, 'apps', entry.cert)
  const dbPath = path.join(appDir, entry.db || 'content.db')
  const config = readFileSync(path.join(appDir, 'config.yaml'), 'utf8')
  const examFile = path.join(examsDir, `${entry.slug}.json`)
  const existing = existsSync(examFile) ? JSON.parse(readFileSync(examFile, 'utf8')) : null
  const appStoreId = entry.storePending ? '' : configValue(config, 'app_store_id').replace(/^'|'$/g, '')
  const iosUrl = entry.keepCatalog ? existing?.app?.app_store_url || ''
    : appStoreId ? `https://apps.apple.com/kr/app/id${appStoreId}` : ''
  if (entry.keepCatalog && !existing) throw new Error(`누락된 공개 종목 설정: ${examFile}`)

  const okList = (entry.okStatuses || ['ok']).map((status) => `'${status}'`).join(', ')
  const sourceList = (entry.sources || ['expected']).map((source) => `'${source}'`).join(', ')
  const units = query(dbPath, 'SELECT id, parent_id, subject, name, weight FROM units ORDER BY sort_order, id')
  const questions = query(dbPath, `
    SELECT q.id, q.unit_id, q.difficulty, q.stem,
           e.answer_basis, e.wrong_reasons, e.memory_point
    FROM questions q
    LEFT JOIN explanations e ON e.question_id = q.id
    WHERE q.source IN (${sourceList}) AND q.review_status IN (${okList}) AND q.unit_id IS NOT NULL
      ${entry.excludeLaw ? 'AND q.is_law = 0' : ''}
      ${entry.excludeListening ? 'AND NOT EXISTS (SELECT 1 FROM listening l WHERE l.question_id = q.id)' : ''}
      ${entry.requireExplanation ? "AND length(trim(e.answer_basis)) > 0" : ''}
      AND NOT EXISTS (SELECT 1 FROM media m WHERE m.question_id = q.id)
      AND NOT EXISTS (SELECT 1 FROM choices c WHERE c.question_id = q.id
                      AND (c.image_path IS NOT NULL OR c.body IS NULL))
    ORDER BY q.unit_id, q.id`)
  const choices = query(dbPath, `
    SELECT c.question_id, c.number, c.body, c.is_correct
    FROM choices c JOIN questions q ON q.id = c.question_id
    WHERE q.source IN (${sourceList}) AND q.review_status IN (${okList})
    ORDER BY c.question_id, c.number`)

  const choicesByQuestion = new Map()
  for (const choice of choices) {
    if (!choicesByQuestion.has(choice.question_id)) choicesByQuestion.set(choice.question_id, [])
    choicesByQuestion.get(choice.question_id).push(choice)
  }

  const unitById = new Map(units.map((unit) => [unit.id, unit]))
  const expectedUnitIds = new Set(questions.map((question) => question.unit_id))
  const topUnits = units.filter((unit) => !unit.parent_id).filter((unit) => !entry.dropUnusedUnits || unit.weight > 0
    || expectedUnitIds.has(unit.id) || units.some((sub) => sub.parent_id === unit.id && expectedUnitIds.has(sub.id)))
  // 모의고사 과목 순서(mock.counts)가 있으면 단원도 그 과목 순서로 놓는다.
  const subjectOrder = Object.keys(entry.mock?.counts || {})
  if (subjectOrder.length) {
    const rank = (unit) => { const i = subjectOrder.indexOf(entry.subjectNames?.[unit.subject] || unit.subject); return i < 0 ? subjectOrder.length : i }
    topUnits.sort((a, b) => rank(a) - rank(b))
  }
  const exported = topUnits.map((unit) => ({
    id: unit.id,
    name: entry.keepCatalog ? unit.name.replace(/ 기출$/, '') : unit.name,
    subject: entry.subjectNames?.[unit.subject] || unit.subject || '',
    weight: unit.weight || 0,
    subunits: units.filter((sub) => sub.parent_id === unit.id).map((sub) => ({ id: sub.id, name: sub.name })),
    questions: [],
  }))
  const exportedById = new Map(exported.map((unit) => [unit.id, unit]))

  let skipped = 0
  for (const question of questions) {
    const unit = unitById.get(question.unit_id)
    const top = unit && exportedById.get(unit.parent_id || unit.id)
    const list = choicesByQuestion.get(question.id) || []
    const correct = list.filter((choice) => choice.is_correct)
    if (!top || list.length < 2 || correct.length !== 1) {
      skipped += 1
      continue
    }
    top.questions.push({
      id: question.id,
      unit_id: question.unit_id,
      difficulty: question.difficulty || 0,
      stem: question.stem,
      choices: list.map((choice) => choice.body),
      answer: correct[0].number,
      basis: question.answer_basis || '',
      wrong: question.wrong_reasons ? JSON.parse(question.wrong_reasons) : {},
      point: question.memory_point || '',
    })
  }

  const withQuestions = exported.filter((unit) => unit.questions.length > 0)
  const questionCount = entry.mock ? Object.values(entry.mock.counts).reduce((sum, count) => sum + count, 0)
    : entry.examRules?.question_count || Number(configValue(config, 'question_count')) || 0
  const weightSum = topUnits.reduce((sum, unit) => sum + (unit.weight || 0), 0)

  const data = {
    slug: entry.slug,
    cert: entry.cert,
    name: entry.name,
    category: entry.category,
    authority: entry.authority,
    exam: {
      question_count: questionCount,
      time_limit_min: entry.mock?.minutes || entry.examRules?.time_limit_min || Number(configValue(config, 'time_limit_min')) || 0,
      pass_count: entry.examRules?.pass_count || Number(configValue(config, 'pass_count')) || 0,
    },
    // 단원 비중의 합이 문항 수와 같을 때만 "단원별 출제 문항 수"로 보여 준다.
    pass_rule: entry.passRule || (topUnits.some((unit) => unit.subject) && new Set(topUnits.map((unit) => unit.subject)).size > 1 ? 'per_subject' : 'total'),
    weights_are_question_counts: questionCount > 0 && weightSum === questionCount,
    ios_url: iosUrl,
    subjects: [...new Set(exported.map((unit) => unit.subject).filter(Boolean))],
    outline: exported.map((unit) => ({
      id: unit.id,
      name: unit.name,
      subject: unit.subject || '',
      weight: unit.weight || 0,
    })),
    units: withQuestions,
    ...(entry.mock && { mock_exam: entry.mock }),
    ...entry.info,
  }
  if (entry.includeReviewMaterials) {
    data.ox = query(dbPath, 'SELECT id, statement, answer, explanation FROM ox ORDER BY id')
    data.terms = query(dbPath, 'SELECT term, definition FROM terms ORDER BY term')
  }
  writeFileSync(path.join(outDir, `${entry.slug}.json`), `${JSON.stringify(data, null, 1)}\n`)

  const total = withQuestions.reduce((sum, unit) => sum + unit.questions.length, 0)
  console.log(`${entry.slug}: 단원 ${withQuestions.length}개, 문항 ${total}개${skipped ? `, 제외 ${skipped}개` : ''}`)

  // 공개 앱이 없는 동안 종목 목록과 공부방은 필기 콘텐츠 파일만 사용한다.
  if (entry.storePending || entry.keepCatalog) continue

  // 종목 기록(data/exams/<slug>.json)의 앱 정보를 9.2 앱 것으로 맞춘다.
  // 이 파일의 값은 Firestore의 같은 종목 기록보다 우선한다(lib/content.ts의 mergeApps).
  // 파일이 이미 있으면 핵심개념 등 나머지는 그대로 두고 앱 정보만 덮어쓴다.
  const stamp = '2026-11-25T00:00:00.000Z'
  const stored = existing ?? {
        app: {
          bundle_id: entry.slug,
          app_category: entry.category,
          status: 'published',
          is_featured: false,
          rating: 0,
          review_count: 0,
          download_count: 0,
          categories: data.subjects.length > 1 ? data.subjects : [],
          marketing_url: `https://jmkcontents.com/exams/${entry.slug}`,
          created_at: stamp,
        },
        concepts: [],
      }
  Object.assign(stored.app, {
    app_name: entry.name,
    app_name_full: `${entry.name} 필기`,
    description: `${entry.name} 필기 시험 대비 예상문제와 해설, 단원별 핵심요약을 정리했습니다.`,
    description_full: [
      `${entry.name} 필기 시험을 예상문제와 해설, 단원별 핵심요약으로 준비할 수 있습니다. 기출 회차별 풀이와 모의고사, 오답노트는 앱에서 쓸 수 있습니다.`,
      '',
      'Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
      'Privacy Policy: https://jmkcontents.com/privacy',
    ].join('\n'),
    icon_url: entry.icon,
    app_store_url: data.ios_url,
    updated_at: stamp,
  })
  writeFileSync(examFile, `${JSON.stringify(stored, null, 2)}\n`)
}
