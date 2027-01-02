export type Point = [number, number]
export type School = { name: string; address: string; district: string; point: Point | null; courses?: Course[]; approximate?: boolean }
export type Result = School & { distance: number | null }

export function distanceKm([a,b]: Point, [c,d]: Point) {
  const rad = Math.PI / 180
  const h = Math.sin((a-c)*rad/2)**2 + Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((b-d)*rad/2)**2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)))
}

export function search(rows: School[], region: string, query: string, center: Point | null, radius: number) {
  const words = query.trim().toLowerCase().split(/\s+/)
  const results: Result[] = []
  for (const row of rows) {
    if (region && row.district.split(' ')[0] !== region) continue
    const text = (row.name + ' ' + row.district + ' ' + row.address).toLowerCase().replace(/\s/g,'')
    if (!words.every(word => text.includes(word))) continue
    const distance = center && row.point ? distanceKm(center, row.point) : null
    if (center && (distance === null || distance > radius)) continue
    results.push({ ...row, distance })
  }
  if (center) results.sort((a,b) => Number(a.distance)-Number(b.distance))
  return results
}
export type Course = {
  id: string; round: string; kind: string; institute: string
  name: string; area: string; title: string; type: string
  start: string; end: string; certificate?: string; target?: string
}
export type Feed = { checked: number; partial: boolean; api: boolean; courses: Course[] }

function key(name: string) {
  return name.toLowerCase().replace(/주식회사|\(주\)|㈜|\s/g,'')
}
function area(value: string) {
  return value.replace(/^경기도 /,'경기 ').replace(/^(광주|전남) /,'전남광주 ').replace(/\s+/g,' ').trim()
}
export function joinCourses(rows: School[], courses: Course[]) {
  const byName = new Map<string, School[]>()
  for (const row of rows) {
    const id = key(row.name)
    if (!byName.has(id)) byName.set(id, [])
    byName.get(id)!.push(row)
  }
  const result = new Map<string, School>()
  for (const c of courses) {
    const district = area(c.area)
    const matches = (byName.get(key(c.name)) || []).filter(row => {
      const d = area(row.district)
      return d===district || d.startsWith(district+' ') || district.startsWith(d+' ')
    })
    const match = matches.length === 1 ? matches[0] : null
    const id = c.institute + '/' + district
    const group = result.get(id)
    if (group) group.courses!.push(c)
    else result.set(id, {
      name:c.name, district, address:match?.address || c.area, point:match?.point || null,
      courses:[c], approximate:!match,
    })
  }
  return Array.from(result.values())
}

export function courseURL(c: Course) {
  return 'https://www.work24.go.kr/hr/a/a/3100/selectTracseDetl.do?'+new URLSearchParams({
    crseTracseSe:c.kind, tracseId:c.id, tracseTme:c.round, trainstCstmrId:c.institute,
  })
}
