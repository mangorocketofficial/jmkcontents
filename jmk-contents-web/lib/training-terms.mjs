export const terms = {
  forklift:'지게차운전기능사', excavator:'굴착기운전기능사', electric:'전기기능사',
  cooking:'한식조리기능사', western:'양식조리기능사', baking:'제빵기능사', pastry:'제과기능사',
  accounting:'전산회계', computer:'컴퓨터활용능력', welding:'용접기능사', landscape:'조경기능사',
  care:'요양보호사', nursing:'간호조무사', hair:'미용사(일반)', nail:'미용사(네일)', skin:'미용사(피부)',
}
export const searchURL='https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do'
export function listing(term, page) {
  return searchURL+'?'+new URLSearchParams({keyword:term,keyword1:term,keywordType:'1',pageRow:'100',pageSize:'100',pageIndex:String(page),remoteYn:'N'})
}
