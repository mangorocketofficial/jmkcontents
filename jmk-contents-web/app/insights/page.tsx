import {SITE_URL} from '@/lib/site'
import Link from '@/components/SiteLink'
import rows from '@/data/past-analysis.json'
export const metadata={title:'9급 기출 1,600문항 분석 | 국가직·지방직 10년 비교',description:'2017~2026년 국어·영어·행정법총론·행정학개론 기출에서 표현과 개념명이 나타난 문항 수를 비교했습니다.',alternates:{canonical:'/insights'}}
const lessons=[
 ['국어','추론','두 시험에서 모두 ‘추론’이라는 표현이 담긴 문항이 4개에서 12개로 늘었습니다. 지문에서 직접 확인한 사실과 그 사실에서 도출한 결론을 두 칸으로 나눠 적어 보세요.','korean'],
 ['영어','밑줄','지방직은 ‘밑줄’이 들어간 문항이 30개에서 45개로 늘었습니다. 밑줄은 어휘·문법·문맥 판단에 모두 쓰이므로 이 숫자를 어휘 문제 수로 간주할 수 없습니다. 오답에는 실제로 물어본 기능을 표시하세요.','english'],
 ['행정법총론','취소소송','국가직에서는 ‘취소소송’이 19개에서 11개로 줄고 지방직에서는 17개에서 22개로 늘었습니다. 두 시험을 합산하면 가려지는 차이입니다. 이번 주는 같은 연도의 두 시험에서 소송의 대상과 당사자를 나눠 비교해 보세요.','law'],
 ['행정학개론','조직','‘조직’이 들어간 국가직 문항은 두 기간 모두 22개였습니다. 지방직은 26개에서 13개로 줄었습니다. ‘조직’이라는 단어 없이도 조직론을 물을 수 있으니 학습 범위를 줄이는 근거로 쓰지 마세요.','admin']
]
export default function Page(){
 const ld={'@context':'https://schema.org','@type':'Article',headline:'9급 기출 1,600문항에서 찾은 표현의 변화',datePublished:'2026-12-16',author:{'@type':'Organization',name:'JMK Contents',url:SITE_URL},mainEntityOfPage:SITE_URL+'/insights'}
 return <article className="mx-auto max-w-[720px] space-y-5 break-keep leading-7">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
 <Link href="/guides" className="text-sm text-emerald-700">시험별 가이드 / 기출 분석</Link>
 <h1 className="text-3xl font-bold leading-tight">{ld.headline}</h1>
 <p className="text-sm">JMK Contents · 2026.12.16 · 2017~2026 국가직·지방직</p>
 <p>국어에서 ‘추론’을 명시한 문항은 두 시험에서 함께 늘었지만, 행정법총론의 ‘취소소송’은 국가직과 지방직에서 반대 방향으로 움직였습니다. 응시할 시험에 따라 어떤 문제를 나란히 놓고 복습할지 살펴봅니다.</p>
 <section className="rounded-xl bg-muted p-4 text-sm leading-6"><h2 className="font-bold">표 읽는 법</h2>각 칸은 한 과목 5개년 100문항 중 해당 표현을 포함한 문항 수입니다. 앞 기간은 2017~2021년, 뒤 기간은 2022~2026년입니다. 초록색은 본문에서 살펴본 표현입니다.</section>
 {lessons.map(([subject,term,body,id])=><section key={id} className="space-y-3 border-t pt-6">
 <h2 className="text-xl font-bold">{subject} · {term}</h2><p>{body}</p>
 <table className="w-full text-right text-sm tabular-nums"><thead><tr><th rowSpan={2} className="text-left">표현</th><th className="text-center" colSpan={2}>국가직</th><th className="text-center" colSpan={2}>지방직</th></tr><tr>{[1,2].map(n=><th key={n} colSpan={2} className="font-normal"><span className="inline-block w-1/2">17~21</span><span className="inline-block w-1/2">22~26</span></th>)}</tr></thead>
 <tbody>{rows.filter(r=>r.subject===subject).map(r=><tr key={r.term} className={'border-t '+(r.term===term?'bg-emerald-50 font-bold text-emerald-950':'')}><th className="py-2 text-left">{r.term}</th>{r.counts.map((n,i)=><td className="w-[17%]" key={i}>{n}</td>)}</tr>)}</tbody></table>
 <div className="flex flex-wrap gap-4 text-sm underline">{['national','local'].map((r,i)=><a key={r} href={'/past/'+r+'-2026-'+id+'.pdf'} download>2026 {i?'지방직':'국가직'} {subject} PDF</a>)}</div>
 </section>)}
 <h2 className="text-xl font-bold">분석 방법과 한계</h2>
 <p>국가공무원 채용시스템 공개 시험지 80개에서 앱에 옮긴 문제 본문과 지문을 사용했습니다. 선택지와 해설은 집계에서 제외했습니다. 공백과 영문 대소문자를 무시하고 문자열이 한 번이라도 포함되면 한 문항으로 셌습니다. 한 문제에 여러 표현이 함께 등장할 수 있습니다.</p>
 <p>과목별로 편집 과정에서 고른 표현 중 전체 4문항 이상에서 확인한 것만 실었습니다. 이미지로 남은 글자나 유사어는 집계되지 않을 수 있습니다. 특정 개념의 실제 출제 비중이나 다음 시험의 출제 확률을 의미하지 않습니다.</p>
 <p className="flex flex-wrap gap-4 text-sm underline"><Link href="/exams/civil-service-grade-9#past-papers">10개년 시험지와 정답</Link><a href="https://gongmuwon.gosi.kr/oprut/EvmArChcPrblmCransSbjctInqSbjctLst.do">공식 자료실</a><Link href="/editorial">편집 기준</Link></p>
 </article>
}
