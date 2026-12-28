import { readFileSync } from 'node:fs'
import { distanceKm, search, type School } from '../training/search'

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
