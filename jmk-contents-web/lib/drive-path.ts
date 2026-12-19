export type Segment = { d: string; reverse?: boolean; loaded?: boolean }

const SPEED = 0.11 // 약도 좌표 / ms
const PAUSE = 35 // 구간 끝에서 멈추는 거리 환산값

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 경로 위 한 지점의 위치와 진행 방향을 SVG transform으로 바꾼다. */
export function pose(path: SVGPathElement, at: number, reverse = false) {
  const before = path.getPointAtLength(Math.max(0, at - 1))
  const after = path.getPointAtLength(Math.min(path.getTotalLength(), at + 1))
  const { x, y } = path.getPointAtLength(at)
  const angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI + (reverse ? 180 : 0)
  return `translate(${x} ${y}) rotate(${angle})`
}

/** 구간을 차례로 달리며 place를 부른다. 돌려준 함수를 부르면 멈춘다. */
export function drive(paths: SVGPathElement[], segments: Segment[], place: (path: SVGPathElement, at: number, segment: Segment) => void) {
  const last = segments.length - 1
  if (last < 0 || paths.length !== segments.length) return () => {}
  if (reducedMotion()) {
    place(paths[last], paths[last].getTotalLength(), segments[last])
    return () => {}
  }
  let index = 0
  let start = performance.now()
  place(paths[0], 0, segments[0])
  const tick = (now: number) => {
    const distance = Math.max(0, (now - start) * SPEED)
    const length = paths[index].getTotalLength()
    place(paths[index], Math.min(distance, length), segments[index])
    if (distance >= length + PAUSE) {
      index += 1
      start = now
    }
    if (index <= last) frame = requestAnimationFrame(tick)
  }
  let frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}
