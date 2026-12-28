export type Point = [number, number]
export type School = { name: string; address: string; district: string; point: Point | null }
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
