import {ScheduleLink} from './ScheduleLink'
import {GuideDrill} from './GuideDrill'
import {hasPractical} from '@/lib/practical'
import {annualFor} from '@/lib/guide-annual'
import {StudyStats} from './StudyStats'
import {courses} from '@/lib/cert-guides'
import {getExamInfo} from '@/lib/exam-info'
import {getCertContent} from '@/lib/cert-content'
import Link from '@/components/SiteLink'
import {FAQ} from './Guides'

export const questionsFor=(c:typeof courses[number])=>[
 ...c.faq,
 ['필기 합격선은 몇 문제인가요?','60문항을 같은 배점으로 계산하면 36문항이 60점입니다. 연습할 때는 찍어서 맞힌 문항을 따로 세고, 확실하게 풀어낸 개수를 확인하세요.'],
 ['실기 연습 시간은 얼마나 잡을까요?',c.name+' 작업형은 '+c.time+'으로 안내됩니다. 연습은 준비와 정리까지 기록하고 실제 과제별 제한 시간은 응시 회차의 지시문을 따르세요.'],
 ...(c.units.length===0?[[ '시간표 예시는 실제 시험 과제인가요?', '시간과 수량을 바꿔 연습할 수 있도록 만든 자체 사례입니다. 응시 전에는 큐넷의 해당 연도 공개문제를 확인하세요.']]:[['공부방 모의고사는 실제 기출인가요?','JMK 자체 예상문제에서 구성한 한 회분입니다. 풀기 전에는 정답 부분을 가리고, 채점 후 해설의 링크로 원래 단원을 복습하세요.']])
]
export async function CertGuide({c}:{c:typeof courses[number]}) {
 const info=await getExamInfo(c.slug), cert=await getCertContent(c.slug)
 if(c.units.length && (!info || !cert)) throw Error(c.slug)
 const path='/exams/'+c.slug
 const rows=annualFor(c.code)??info!.pass_rates.filter(x=>x.year>=2021&&x.year<=2025)
 const last=rows[0], first=rows[4]
 const delta=(n:number)=>Math.abs(n).toFixed(1)+'%p '+(n>0?'상승':n<0?'하락':'변동 없음')
 const topics=['시험 방식과 준비 순서','5개년 합격률 분석','7일 집중 계획','14일 반복 계획','필기 오답 훈련','실기 연습 기록','종목 비교','자주 묻는 질문']
 const qnet='https://www.q-net.or.kr/crf005.do?id=crf00503s01&jmCd='+c.code+'&jmInfoDivCcd=R0'
 return <>
  <p className="text-lg">{c.intro}</p>
  {c.slug==='jigechaunjeongineungsa' && <Link className="block rounded-xl bg-muted p-4 font-bold" href="/insights/forklift-top20">앱 풀이 60,660건으로 본 오답률 TOP 20 풀어 보기 →</Link>}
  {c.slug==='miyongsa' && <Link className="block rounded-xl bg-muted p-4 font-bold" href="/insights/nail-wrong-answers">앱 풀이 106,120회로 본 네일 필기 오답 분석 →</Link>}
  <ScheduleLink slug={c.slug}/>
  <GuideDrill slug={c.slug}/>
  <nav className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-3 text-sm sm:grid-cols-4" aria-label="학습 순서">{topics.map((t,i)=><a key={t} href={'#part'+i} className="p-2 hover:underline">{i+1}. {t}</a>)}</nav>
  <h2 id="part0">{topics[0]}</h2>
  <p>필기는 4지선다 60문항을 60분 안에 풉니다. 실기는 작업형으로 {c.time}입니다. 필기와 실기 각각 100점 만점에 60점 이상이 합격 기준입니다.</p>
  {cert?<><p>첫날에는 아래 세 단원에서 다섯 문제씩 풀어 보세요. 한 단원에서 두 문제 이상 틀렸다면 14일 계획으로 시작하고, 이미 기본기를 갖췄다면 7일 계획으로 시간을 점검해 보세요.</p>
  <div className="flex flex-wrap gap-2">{c.units.map(id=><Link className="rounded-lg border px-3 py-2 text-sm" key={id} href={path+'/questions/'+id}>{cert.units.find(u=>u.id===id)!.name} →</Link>)}</div></>:<p>아래 세 상황을 먼저 풀고 시간 계산과 제출 조건 중 어디에서 실수했는지 기록하세요.</p>}
  {'cases' in c && c.cases && <section className="space-y-3 rounded-xl bg-muted p-4"><h2 className="font-bold">직접 풀어 보는 {c.name} 사례</h2><p className="text-sm">JMK가 만든 연습 예시입니다. 먼저 답을 적고 풀이를 펼쳐 보세요.</p>{c.cases.map(([q,a])=><details key={q} className="rounded-lg border bg-background p-3"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 border-t pt-2">{a}</p></details>)}</section>}
  <h2 id="part1">{topics[1]}</h2>
  <p>2025년 필기 합격률은 <b>{last.written!.rate}%</b>, 실기는 <b>{last.practical!.rate}%</b>입니다. 2021년 대비 필기는 {delta(last.written!.rate-first.written!.rate)}, 실기는 {delta(last.practical!.rate-first.practical!.rate)}했습니다.</p>
  <div className="overflow-x-auto"><table className="w-full text-right text-sm tabular-nums"><caption className="mb-2 text-left text-xs">큐넷 연간 검정현황 · 합격 건수 / 응시 건수</caption><thead><tr><th>연도</th><th>필기</th><th>실기</th></tr></thead><tbody>{rows.map(r=><tr key={r.year} className="border-t"><th>{r.year}</th>{[r.written!,r.practical!].map((v,i)=><td className="py-2" key={i}><b>{v.rate}%</b><br/><span className="text-xs">{v.passed.toLocaleString('ko-KR')} / {v.applicants.toLocaleString('ko-KR')}</span></td>)}</tr>)}</tbody></table></div>
  <p>{c.trend}</p><p className="text-sm text-muted-foreground">응시 건수에는 재응시가 포함될 수 있습니다. 두 시험의 응시자가 달라 두 비율을 곱해 개인의 합격 가능성을 추정할 수 없습니다. <a href={qnet}>원자료 확인</a></p>
  {cert && <StudyStats slug={c.slug}/>}
  {c.slug === 'miyongsa-pibu' && <section id="osmosis" className="space-y-3 rounded-xl border p-4">
    <h2 className="text-lg font-bold">해부생리학 연습 · 적혈구 안팎으로 물은 어느 쪽으로 이동할까?</h2>
    <p>2026년 12월 27일 UTC 기준 <Link className="underline" href="/insights/beauty-review">JMK 앱 해부생리학 집계</Link>에서 오답률은 49.4%였습니다. 공개 기준을 충족한 5문항의 응답 158회를 합친 값입니다. 삼투 문제만의 오답률은 알 수 없습니다.</p>
    <p>‘농도가 높은 곳에서 낮은 곳으로’라는 말만 기억하면 물과 용질의 방향을 바꾸기 쉽습니다. 먼저 이동하는 물질에 동그라미를 치세요. 단순 확산에서는 해당 입자의 농도를 비교하고, 삼투에서는 막을 통과하는 물을 따라갑니다.</p>
    <p>다음은 JMK가 만든 연습 문제입니다. 물만 통과시키는 막을 가정합니다. 같은 온도와 압력에서 적혈구 안의 용질 입자 농도를 100으로 놓고, 바깥 농도만 바꿔 보세요. 처음에 물이 어느 방향으로 더 많이 이동할지 화살표로 그려 보세요.</p>
    <details className="rounded-lg bg-muted p-3">
      <summary className="cursor-pointer font-semibold">① 바깥이 80이면 적혈구가 작아질까요?</summary>
      <p className="mt-2"><strong>저장액 · 바깥 → 안쪽</strong>입니다. 바깥의 용질 농도가 더 낮으므로 물은 세포 안으로 더 많이 들어와 적혈구가 팽창합니다. 100에서 80으로 화살표를 그렸다면 숫자가 용질의 농도라는 점을 다시 확인하세요.</p>
    </details>
    <details className="rounded-lg bg-muted p-3">
      <summary className="cursor-pointer font-semibold">② 바깥도 100이면 물 분자가 모두 멈출까요?</summary>
      <p className="mt-2"><strong>등장액 · 안쪽 ↔ 바깥</strong>입니다. 같은 시간에 들어오고 나가는 물의 양이 평균적으로 같아 부피가 유지됩니다. 순이동이 0이라는 말은 양쪽 이동량의 차이가 0이라는 뜻입니다.</p>
    </details>
    <details className="rounded-lg bg-muted p-3">
      <summary className="cursor-pointer font-semibold">③ 적혈구가 수축했다면 바깥 농도는 80, 100, 120 중 얼마일까요?</summary>
      <p className="mt-2"><strong>120 · 고장액 · 안쪽 → 바깥</strong>입니다. 수축했다는 결과에서 출발하세요. 물이 더 많이 빠져나갔으므로 바깥의 용질 농도가 처음 세포 안의 100보다 높아야 합니다.</p>
    </details>
    <p className="text-sm">2027.01.02 기준 참고 자료 · <a className="underline" href="https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/cells/function.html">미국 국립암연구소의 세포 기능 설명</a> · <a className="underline" href="https://www.ncbi.nlm.nih.gov/books/NBK557609/">NCBI Bookshelf 수록 자료 Physiology, Osmosis</a></p>
    <Link className="block underline" href="/exams/miyongsa-pibu/questions/u2">해부생리학 단원 문제 풀기 →</Link>
  </section>}
  <h2 id="part2">{topics[2]}</h2>{cert?<p>하루 30분씩 개념을 읽고 10문항을 푼 뒤 틀린 이유를 한 줄로 적습니다. 모의시험 날은 60분을 따로 확보하세요.</p>:<p>하루 30분씩 공개문제 한 장과 빈 시간표를 놓고 연습합니다.</p>}
  <ol>{[...c.plan,...(cert?['모의고사 60문항을 풀며 마지막까지 남긴 번호 적기','오답과 확신 없이 맞힌 문제를 섞어 재시험']:['두 과제의 시간표를 겹쳐 놓고 충돌 구간 표시하기','세 사례에서 수량과 시간을 바꾸어 다시 풀기'])].map((s,i)=><li className="border-b py-2" key={s}><b>{i+1}일</b>　{s}</li>)}</ol>
  <h2 id="part3">{topics[3]}</h2><p>1~5일에는 위 주제를 하나씩 익힙니다. 6일에는 책을 덮고 다섯 주제를 각각 1분간 설명하세요. 7일에는 가장 설명이 막힌 주제만 다시 풉니다.</p>
  <p>8~12일에는 첫 주 순서를 거꾸로 돌며 이전에 풀지 않은 문제를 고르세요. 특히 ‘{c.plan[1]}’을 다시 해 보고, 처음 쓴 답과 달라진 부분을 표시합니다. {cert?'13일에는 실전처럼 한 회를 풀고 14일에는 틀린 보기의 문장을 고쳐 씁니다.':'13일에는 모의 조리를 하고 14일에는 계획과 실제 시간을 대조합니다.'}</p>
  <h2 id="part4">{topics[4]}</h2><p>{c.drill}</p>
  {cert && <><p>단원별로 한 문제씩 적용해 보세요. 보기 번호를 고른 다음 근거를 말하고 해설을 여세요.</p>
  {c.units.map(id=>{const q=cert.units.find(u=>u.id===id)!.questions[0];return <details key={id} className="rounded-lg border p-4"><summary className="cursor-pointer">{q.stem}<span className="mt-2 block text-sm">{q.choices.map((v,i)=><span className="block" key={i}>{i+1}. {v}</span>)}</span></summary><p className="mt-3 border-t pt-3"><b>정답 {q.answer}번</b> · {q.basis}</p><Link href={path+'/questions/'+id+'#'+q.id}>단원에서 보기</Link></details>})}</>}
  <h2 id="part5">{topics[5]}</h2><p>아래는 연습용 자기 점검표입니다. 시험 당일의 과제와 준비물은 <a href={'https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd='+c.code}>큐넷 종목 안내</a>와 공개문제를 확인하세요.</p>
  {c.practical.map((s,i)=><p key={i}><b>{['준비','수행','복기'][i]}</b>　{s}</p>)}
  {hasPractical(c.slug) && <Link className="block text-sm font-semibold" href={path+'/practical'}>움직이는 약도로 실기 순서와 실격 기준 보기 →</Link>}
  {c.slug==='jigechaunjeongineungsa' && <Link className="block text-sm font-semibold" href={path+'#app-download'}>실기 3D 무료 연습 범위와 합격 패스 확인하기 →</Link>}
  <h2 id="part6">{c.name} · {c.compare} 중 무엇을 먼저 준비할까?</h2><p>{c.diff}</p><Link href={'/exams/'+c.other}>{c.compare} 문제 살펴보기 →</Link>
  <h2 id="part7">{topics[7]}</h2><FAQ items={questionsFor(c)}/>
  <p className="border-t pt-4 text-sm">통계 기준 2021~2025년 · 2026년 12월 16일 연간 자료 대조. 학습 일정은 JMK의 제안입니다. {cert && <><Link href={path+'/info'}>시험 일정과 접수 정보</Link> · <a download href={'/mock-exams/'+c.slug+'.pdf'}>무료 모의고사 PDF</a></>}</p>
 </>
}
