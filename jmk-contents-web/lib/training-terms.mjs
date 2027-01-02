export const terms = {
  forklift:'지게차운전기능사', excavator:'굴착기운전기능사', electric:'전기기능사',
  cooking:'한식조리기능사', western:'양식조리기능사', baking:'제빵기능사', pastry:'제과기능사',
  accounting:'전산회계', computer:'컴퓨터활용능력', welding:'용접기능사', landscape:'조경기능사',
  care:'요양보호사', nursing:'간호조무사', hair:'미용사(일반)', nail:'미용사(네일)', skin:'미용사(피부)',
}
export const searchURL='https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do'
export const regions = {
  서울:'11',전남광주:'12',부산:'26',대구:'27',인천:'28',대전:'30',울산:'31',세종:'36',
  경기:'41',충북:'43',충남:'44',경북:'47',경남:'48',제주:'50',강원:'51',전북:'52',
}
export function listing(term, page, region='') {
  return searchURL+'?'+new URLSearchParams({keyword:term,keyword1:term,keywordType:'1',pageRow:'100',pageSize:'100',pageIndex:String(page),remoteYn:'N',...(region ? {area:region}:{})})
}
