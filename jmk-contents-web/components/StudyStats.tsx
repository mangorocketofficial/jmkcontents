import stats from '@/data/study-stats.json'
import Link from '@/components/SiteLink'
type Row={id:string;name:string;questions:number;attempts:number;miss:number}
export function StudyStats({slug}:{slug:string}){
 const report=(stats as Record<string,{date:string;rows:Row[]}>)[slug]
 if(!report)return <p className="text-sm text-muted-foreground">이번 업데이트에서는 앱 응답 집계를 확인하지 못해 단원별 오답률을 표시하지 않습니다.</p>
 const {date,rows}=report
 const total=rows.reduce((n,r)=>n+r.attempts,0)
 return <section className="mt-6 rounded-xl border p-4 text-sm leading-6" id="study-stats">
 <h2 className="text-lg font-bold">앱 예상문제 단원별 오답률</h2>
 {rows.length?<><p className="my-2">{date} UTC 집계 · {rows.length}개 단원 · 누적 {total.toLocaleString('ko-KR')}회 풀이</p>
 {rows.length>1?<p>먼저 <b>{rows[0].name}</b>에서 다섯 문제를 풀어 보세요. 내 오답이 집중된 단원과 앱 전체의 경향을 비교할 수 있습니다.</p>:<p>현재 공개 기준을 충족한 단원이 한 개여서 다른 단원과 비교하기 어렵습니다.</p>}
 <table className="my-3 w-full text-right tabular-nums"><thead><tr><th className="text-left">복습 단원</th><th>문항</th><th>풀이</th><th>오답률</th></tr></thead>
 <tbody>{rows.map(r=><tr key={r.id} className="border-t"><td className="py-2 text-left"><Link className="underline" href={'/exams/'+slug+'/questions/'+r.id}>{r.name}</Link></td><td>{r.questions}</td><td>{r.attempts.toLocaleString('ko-KR')}</td><td className="pl-2 font-bold">{r.miss.toFixed(1)}%</td></tr>)}</tbody></table></>:<p>집계일 {date} UTC · 공개 기준에 도달한 단원이 없습니다.</p>}
 <p className="text-xs leading-5 text-muted-foreground">공부방에 수록된 앱 예상문제 중 30회 이상 답한 문항이 5개 이상인 단원만 표시합니다. 오답률은 해당 문항의 누적 오답 수를 전체 응답 수로 나눈 값입니다. 반복 풀이가 포함될 수 있으며 고유 사용자 수, 실제 시험 난도 또는 합격률을 뜻하지 않습니다. 앱 집계에는 문제 개정 전 응답이 섞일 수 있습니다.</p>
 </section>
}
