import { readFileSync } from 'node:fs'
import { joinCourses, courseURL, distanceKm, search, type School } from '../training/search'

const rows: School[] = JSON.parse(readFileSync('public/training-20260910.json','utf8'))

test('KEIS geocoded schools are in Korea and sorted by distance', () => {
  expect(rows.filter(s => s.point && (s.point[0] < 33 || s.point[0] > 39 || s.point[1] < 124 || s.point[1] > 132))).toHaveLength(0)
  expect(distanceKm([37,127],[38,127])).toBeCloseTo(111.195,2)
  const near = search(rows, '', '', [37.5665,126.978],3)
  expect(near.length).toBeGreaterThan(10)
  expect(near.every((s,i) => s.distance !== null && s.distance <= 3 && (!i || near[i-1].distance! <= s.distance))).toBe(true)
})

test('text and regional search include institutions without coordinates', () => {
  const row = rows.find(s => !s.point)!
  expect(search([row], '', row.name, null,5)).toHaveLength(1)
  expect(search([row], '', '', [37,127],50)).toHaveLength(0)
  expect(search(rows,'서울','강남구 미용',null,5).length).toBeGreaterThan(0)
  for (const q of ['서울 미용','부산 요리','인천 컴퓨터','대전 간호']) {
    expect(search(rows,'',q,null,5).some(s=>s.point)).toBe(true)
  }
})

test('courses require unambiguous school and district matches and keep each round', () => {
  const local = {name:'대전학원', district:'대전 서구', address:'대전 서구 길 1',point:[36,127] as [number,number]}
  const c = {name:'대전학원',area:'대전 서구',id:'AIG202600',round:'1',institute:'123',kind:'C0061',
    title:'전기기능사',start:'2027-01-02',end:'2027-03-02',type:'국민내일배움카드'}
  expect(joinCourses([local],[c,{...c,round:'2'}])[0].courses).toHaveLength(2)
  expect(joinCourses([local],[c])[0].point).toEqual(local.point)
  expect(joinCourses([local],[{...c,area:'부산 서구'}])[0].point).toBeNull()
  expect(joinCourses([local,{...local,address:'대전 서구 길 2'}],[c])[0].point).toBeNull()
  expect(courseURL(c)).toContain('tracseTme=1')
})
