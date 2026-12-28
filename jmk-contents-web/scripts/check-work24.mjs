import test from 'node:test'
import assert from 'node:assert/strict'
import { parseApi,parseListing,related,kst,lookup } from '../cloudflare/server/work24.mjs'

const row = `<span>전체(1)</span><div class="list" data-tracseid="AIG20" data-tracsetme="3">
<a title="훈련원 훈련기관정보 새 창 열림"></a><a title="전기기능사 취득 훈련과정 정보 새 창 열림" onclick="fn_viewTracseInfo('AIG20','3','C0061','100')"></a>
<span class="clr_blue fw600">국민내일배움카드(구직자)</span>
2027-01-03 ~ 2027-01-22
<div class="site flex_box"><p>대전 서구 (000)</p></div>
<span class="t3_sb clr_red">모집중</span></div>`
const xml = '<HRDNet><scn_cnt>1</scn_cnt><srchList><scn_list><trprId>AIG20</trprId><trprDegr>3</trprDegr><traStartDate>2027-01-03</traStartDate><certificate><![CDATA[전기기능사]]></certificate></scn_list></srchList></HRDNet>'
test('reject unrelated credentials, missing recruitment labels and mismatched rounds',()=>{
  assert.equal(parseListing(row).courses.length,1)
  for (const bad of [row.replace('모집중','모집마감'),row.replace('국민내일배움카드','기타'),row.replace('tracsetme="3"','tracsetme="2"')]) assert.equal(parseListing(bad).courses.length,0)
  assert.throws(()=>parseListing('error'))
  assert.equal(related('전기기능사',{title:'전기기사'}),false)
  assert.equal(related('지게차운전기능사',{title:'3톤 미만 지게차 면허'}),false)
  assert.equal(kst(Date.parse('2026-12-31T15:00:00Z')),'2027-01-01')
})
test('XML joins by registration id, round and date, fails closed for past starts',async t=>{
  assert.equal(parseApi(xml).get('AIG20-3').certificate,'전기기능사')
  t.mock.method(globalThis,'fetch', async url=>new Response(url.includes('310L01')?xml:row))
  const res=await lookup('전기기능사','mock-key',Date.parse('2027-01-02'))
  assert.equal(res.courses[0].certificate,'전기기능사')
  assert.equal((await lookup('전기기능사',null,Date.parse('2027-01-04'))).courses.length,0)
})
