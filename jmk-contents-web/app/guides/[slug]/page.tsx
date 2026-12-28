import {focus} from '@/components/ScheduleLink'
import Link from '@/components/SiteLink'
import {notFound} from 'next/navigation'
import {SITE_URL} from '@/lib/site'
import {guides,FAQ} from '@/components/Guides'
import {CertGuide,questionsFor} from '@/components/CertGuide'
import {getMockExam} from '@/lib/mock-exam'
type Props={params:Promise<{slug:string}>}
export const dynamicParams=false
export const generateStaticParams=()=>guides.map(c=>({slug:c.slug}))
const find=(slug:string)=>guides.find(c=>c.slug===slug)??notFound()
const titleFor=(c:typeof guides[number])=>c.name+('plan' in c?' 합격률·필기 공부 계획과 실기 준비':' 과목별 학습법과 '+(c.file?'기출 활용':'모의고사 복습'))
export async function generateMetadata({params}:Props){
 const c=find((await params).slug)
 return {title:titleFor(c)+' | JMK Contents',description:'plan' in c?c.intro:c.lead,alternates:{canonical:'/guides/'+c.slug}}
}
export default async function Page({params}:Props){
 const {slug}=await params,c=find(slug),cert='plan' in c
 const url=SITE_URL+'/guides/'+slug,path='/exams/'+slug,title=titleFor(c)
 const faq=cert?questionsFor(c):c.faq
 const org={'@type':'Organization',name:'JMK Contents',url:SITE_URL}
 const graph={'@context':'https://schema.org','@graph':[
 {'@type':'Article',headline:title,mainEntityOfPage:url,author:org,publisher:org,datePublished:'2026-12-16',dateModified:focus.includes(slug)?'2026-12-28':'2026-12-16',inLanguage:'ko-KR'},
 {'@type':'BreadcrumbList',itemListElement:[['홈','/'],['시험별 가이드','/guides'],[c.name,'/guides/'+slug]].map(([name,href],i)=>({'@type':'ListItem',position:i+1,name,item:SITE_URL+href}))},
 {'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 ]}
 return <article className="mx-auto max-w-[720px] break-keep text-[16px] leading-7">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replace(/</g,'\\u003c')}}/>
 <nav className="text-sm text-muted-foreground"><Link href="/">홈</Link> › <Link href="/guides">시험별 가이드</Link> › {c.name}</nav>
 <h1 className="mt-5 text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
 <p className="mb-6 mt-3 border-b pb-4 text-xs text-muted-foreground">JMK Contents · 2026.12.16 발행 {focus.includes(slug) && '· 2026.12.28 수정'} · <Link href="/editorial" className="underline">편집 기준</Link></p>
 <div className="space-y-4 [&_h2]:pt-5 [&_h2]:text-xl [&_h2]:font-bold [&_a]:underline [&_a]:underline-offset-4">
 {cert?<CertGuide c={c}/>:<>
 <p className="text-lg">{c.lead}</p>
 <h2>{c.region} 학습 범위</h2>
 {c.file?<><p>이 공부방의 중심 과목은 {c.subject}입니다. {slug==='civil-service-english'?'9급 영어만 따로 풀어 볼 수 있습니다.':'국어·영어·행정법총론과 함께 연습할 수 있습니다.'}</p>
 <p>2027년 국가·지방직 9급 공채는 한국사를 한국사능력검정시험 3급 이상으로 대체하고 나머지 네 과목을 각 25문항으로 구성합니다. 총 100문항에 110분입니다. 과거 한 과목 20문항을 풀 때는 22분, 새 형식 25문항에는 27분 30초를 균등 배분한 뒤 과목별로 조정해 보세요.</p>
 <a href="https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&cntId=4086&mode=view&pageIdx=16">인사혁신처 개편 안내</a>
 <h2>2026년 시험지로 첫 회 풀기</h2>
 <p>첫 페이지에 적힌 책형을 메모하세요. 최종정답표에서 과목명과 책형을 모두 맞춘 뒤 채점합니다. 국가직과 지방직의 정답표는 서로 다릅니다.</p>
 <div className="flex flex-wrap gap-4 font-bold"><a href={'/past/'+c.file+'.pdf'} download>{c.file.startsWith('local')?'지방직':'국가직'} {c.subject} PDF</a>
 <a href={'/past/'+c.file.split('-')[0]+'-key2026.pdf'} download>최종정답 PDF</a>
 <Link href={path+'#past-papers'}>연도별 자료</Link></div></>:<><p>{c.subject}</p><a href="https://www.nfa.go.kr/nfa/news/notice/?cntId=729&mode=view&pageIdx=5">소방청 공고</a></>}
 {c.file && <Link className="block" href="/insights">국가직·지방직 기출 1,600문항 비교</Link>}
 <h2>세 번에 나눠 복습하는 법</h2>{c.task.map((s,i)=><p key={i}><b>{i+1}회차　</b>{s}</p>)}
 {['civil-service-labor','civil-service-social-welfare'].includes(slug)&&<a href="https://www.law.go.kr/">국가법령정보센터에서 조문 확인</a>}
 <h2>자주 묻는 질문</h2><FAQ items={faq}/>
 {getMockExam(slug)&&<a className="inline-block" href={'/mock-exams/'+slug+'.pdf'} download>자체 모의고사 PDF</a>}
 </>}
 </div>
 <div className="mt-8 flex flex-wrap gap-4 border-t py-5 font-bold"><Link href={path}>공부방으로 이동 →</Link><Link href="/contact">오류 신고</Link></div>
 </article>
}
