'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { PracticalSteps, type StepInfo } from '@/components/PracticalParts'
import { drive, pose, reducedMotion, type Segment } from '@/lib/drive-path'

// 굴착작업 자세: 선회 각도(A=180, B=90, C=0), 버킷까지 거리, 버킷 흙, C지점에 쌓인 흙(0~1)
type Pose = { angle: number; reach: number; soil: number; fill: number }
type Step = StepInfo & { path?: Segment[]; poses?: Pose[] }

const HALF = 'A78.8 78.8 0 0'

// 공개문제의 작업 순서를 여덟 단계로 줄인 것. 경로 좌표는 아래 약도(viewBox 기준)의 값이다.
const steps: Step[] = [
  {
    group: '코스운전 · 2분',
    title: '출발 준비하고 출발선 지나기',
    text: '상부회전체가 고정됐는지 확인하고 안전벨트를 맵니다. 주차브레이크를 푼 뒤 출발합니다. 시간은 앞바퀴가 출발선을 지날 때부터 잽니다.',
    warning: '주차브레이크를 풀지 않고 출발선을 지나면 실격입니다.',
    path: [{ d: 'M71.2 114V150' }],
  },
  {
    title: '정지선에서 한 번 멈추기',
    text: '코스 가운데에 선 두 줄이 있습니다. 운전석 쪽인 왼쪽 앞바퀴가 두 줄 사이에 들어오면 완전히 멈춥니다.',
    warning: '멈추지 않고 지나가면 실격입니다. 바퀴가 정지선에 물린 상태로 멈추는 것은 괜찮습니다.',
    path: [{ d: `M71.2 150${HALF} 0 189 218.4` }],
  },
  {
    title: '뒷바퀴까지 도착선 넘기',
    text: '다시 출발해 반대쪽으로 굽은 길을 지납니다. 뒷바퀴까지 도착선을 넘긴 다음 멈춥니다.',
    warning: '앞바퀴만 넘기고 후진하면 실격입니다.',
    path: [{ d: `M189 218.4${HALF} 0 205.7 205.7${HALF} 1 340.3 261.5V292` }],
  },
  {
    title: '후진으로 돌아와 주차하기',
    text: '왔던 길을 후진으로 돌아갑니다. 앞바퀴를 주차구역 안에 두고 멈추면 코스운전이 끝납니다.',
    warning: '후진할 때도 코스 선을 밟으면 실격입니다.',
    path: [{ d: `M340.3 292V261.5${HALF} 0 205.7 205.7${HALF} 1 71.2 150V114`, reverse: true }],
  },
  {
    group: '굴착작업 · 4분',
    title: 'A지점에서 흙 파기',
    text: '준비가 끝났다고 알리고 호각 신호에 맞춰 시작합니다. 버킷에 흙을 평평하게 찰 만큼 이상 담습니다.',
    warning: '버킷이 굴착구역선이나 안쪽의 가상굴착제한선을 넘으면 실격입니다.',
    poses: [{ angle: 180, reach: 138, soil: 0, fill: 0 }, { angle: 180, reach: 100, soil: 1, fill: 0 }],
  },
  {
    title: 'B지점 사이로 선회하기',
    text: '버킷을 줄보다 높이 들고 돌립니다. 두 폴 사이, 줄 위쪽이 버킷이 지나갈 자리입니다.',
    warning: '폴이나 줄을 건드리거나 두 폴의 바깥으로 지나가면 실격입니다.',
    poses: [{ angle: 180, reach: 104, soil: 1, fill: 0 }, { angle: 0, reach: 104, soil: 1, fill: 0 }],
  },
  {
    title: 'C지점에 붓고 4회 이상 반복하기',
    text: 'C지점 구덩이에 흙을 붓고 다시 A지점으로 돌아갑니다. 파기, 선회, 붓기를 끊지 않고 이어서 4회 이상 합니다.',
    warning: '4회를 채우지 못하면 실격입니다. 돌아올 때도 B지점의 폴과 줄을 조심하세요.',
    poses: [
      { angle: 0, reach: 104, soil: 1, fill: 0.2 }, { angle: 0, reach: 120, soil: 0, fill: 0.5 },
      { angle: 0, reach: 104, soil: 0, fill: 0.5 }, { angle: 180, reach: 104, soil: 0, fill: 0.5 },
      { angle: 180, reach: 138, soil: 0, fill: 0.5 }, { angle: 180, reach: 100, soil: 1, fill: 0.5 },
      { angle: 180, reach: 104, soil: 1, fill: 0.5 }, { angle: 0, reach: 104, soil: 1, fill: 0.5 },
      { angle: 0, reach: 120, soil: 0, fill: 1 },
    ],
  },
  {
    title: '평탄작업하고 버킷 내려놓기',
    text: 'C지점의 흙을 고르게 폅니다. 버킷을 완전히 펼쳐 지면에 내려놓으면 작업이 끝납니다.',
    warning: '평탄작업을 빼고 끝내면 실격입니다.',
    poses: [
      { angle: 0, reach: 138, soil: 0, fill: 1 }, { angle: 0, reach: 100, soil: 0, fill: 1 },
      { angle: 0, reach: 138, soil: 0, fill: 1 }, { angle: 0, reach: 100, soil: 0, fill: 1 },
      { angle: 0, reach: 130, soil: 0, fill: 1 },
    ],
  },
]

const duration = (a: Pose, b: Pose) => Math.max(500, Math.abs(a.angle - b.angle) * 12, Math.abs(a.reach - b.reach) * 24)

export function ExcavatorCourse() {
  const [current, setCurrent] = useState(0)
  const trail = useRef<SVGGElement>(null)
  const vehicle = useRef<SVGGElement>(null)
  const upper = useRef<SVGGElement>(null)
  const boom = useRef<SVGLineElement>(null)
  const bucket = useRef<SVGGElement>(null)
  const soil = useRef<SVGRectElement>(null)
  const fill = useRef<SVGRectElement>(null)
  const stop = useRef(() => {})

  const place = useCallback((p: Pose) => {
    upper.current?.setAttribute('transform', `translate(200 90) rotate(${p.angle})`)
    boom.current?.setAttribute('x2', String(p.reach))
    bucket.current?.setAttribute('transform', `translate(${p.reach} 0)`)
    soil.current?.setAttribute('opacity', String(p.soil))
    fill.current?.setAttribute('opacity', String(p.fill))
  }, [])

  const dig = useCallback((poses: Pose[]) => {
    if (reducedMotion()) {
      place(poses[poses.length - 1])
      return () => {}
    }
    let index = 0
    let start = performance.now()
    place(poses[0])
    const tick = (now: number) => {
      const from = poses[index]
      const to = poses[index + 1]
      const t = Math.min(1, Math.max(0, (now - start) / duration(from, to)))
      const ease = t * t * (3 - 2 * t)
      const mix = (key: keyof Pose) => from[key] + (to[key] - from[key]) * ease
      place({ angle: mix('angle'), reach: mix('reach'), soil: mix('soil'), fill: mix('fill') })
      if (t === 1) {
        index += 1
        start = now
      }
      if (index < poses.length - 1) frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [place])

  const play = useCallback((index: number) => {
    stop.current()
    const { path, poses } = steps[index]
    if (poses) {
      stop.current = dig(poses)
    } else if (path) {
      const paths = [...(trail.current?.querySelectorAll('path') ?? [])]
      stop.current = drive(paths, path, (line, at, segment) => {
        vehicle.current?.setAttribute('transform', pose(line, at, segment.reverse))
      })
    }
  }, [dig])

  useEffect(() => {
    play(current)
    return () => stop.current()
  }, [current, play])

  const { path } = steps[current]

  return (
    <PracticalSteps steps={steps} current={current} onSelect={setCurrent} onReplay={() => play(current)}>
      {path ? (
        <svg viewBox="10 42 390 290" role="img" className="block h-auto w-full text-[12px]"
          aria-label="굴착기 코스운전 약도. 왼쪽 위 주차구역에서 출발해 S자 길 가운데의 정지선을 지나 오른쪽 아래 도착선으로 이어집니다.">
          <path d="M36.6 66H105.8V150A44.2 44.2 0 0 0 181.3 181.3A113.4 113.4 0 0 1 374.9 261.5H305.8A44.2 44.2 0 0 0 230.3 230.3A113.4 113.4 0 0 1 36.6 150Z" fill="#fff" stroke="#555" strokeWidth="2" />
          <path d="M36.6 120H105.8M36.6 150H105.8" stroke="#555" strokeWidth="2" />
          <path d="M173.5 189.1L222.5 238.1M189.1 173.5L238.1 222.5" stroke="#b42318" strokeWidth="2" />
          <g ref={trail} fill="none" stroke="#007a55" strokeWidth="3">
            {path.map((segment) => (
              <path key={segment.d} d={segment.d} strokeDasharray={segment.reverse ? '5 5' : undefined} />
            ))}
          </g>
          <g fill="#444">
            <text x="112" y="139">주차구역</text>
            <text x="112" y="155">출발·종료선</text>
            <text x="234" y="254" fill="#b42318">정지선</text>
            <text x="298" y="279" textAnchor="end">도착선</text>
          </g>
          <g ref={vehicle} transform="translate(71.2 114) rotate(90)">
            <path d="M-26 -16H-15M-26 16H-15M15 -16H26M15 16H26" stroke="#222" strokeWidth="6" />
            <rect x="-28" y="-13" width="50" height="26" rx="4" fill="#f2a900" stroke="#333" />
            <rect x="-4" y="-10" width="16" height="10" rx="2" fill="#333" />
            <path d="M8 5H38" stroke="#b97f00" strokeWidth="6" />
            <rect x="36" y="-2" width="8" height="14" fill="#666" stroke="#333" />
          </g>
        </svg>
      ) : (
        <svg viewBox="30 46 340 262" role="img" className="block h-auto w-full text-[12px]"
          aria-label="굴착작업 약도. 굴착기 왼쪽에 A지점, 오른쪽에 C지점, 아래쪽에 두 폴과 줄이 있는 B지점이 있습니다. 버킷은 두 폴 사이의 줄 위로 지나갑니다.">
          <g fill="none" stroke="#555" strokeWidth="1.5">
            <path d="M118 68H49V112H118M282 68H351V112H282" />
            <path d="M118 68V112M282 68V112" strokeDasharray="4 3" />
            <path d="M49 60H118M282 60H351" stroke="#b42318" />
            <path d="M200 166V223" stroke="#b42318" strokeWidth="2" />
          </g>
          <g fill="#333"><circle cx="200" cy="166" r="3.5" /><circle cx="200" cy="223" r="3.5" /></g>
          <rect x="57" y="80" width="49" height="20" fill="#c9a77c" stroke="#8a6427" />
          <rect x="294" y="80" width="49" height="20" fill="#fff" stroke="#8a6427" />
          <rect ref={fill} x="294" y="80" width="49" height="20" fill="#c9a77c" opacity="0" />
          <g fill="#444">
            <text x="82" y="128" textAnchor="middle">A지점 (파기)</text>
            <text x="318" y="128" textAnchor="middle">C지점 (붓기)</text>
            <text x="190" y="199" textAnchor="end">B지점</text>
            <text x="126" y="64" fill="#b42318">오버스윙제한선</text>
          </g>
          <g>
            <text x="300" y="300" textAnchor="middle" fill="#444">B지점을 앞에서 본 모습</text>
            <rect x="262" y="196" width="76" height="30" fill="#d9f2e6" />
            <text x="300" y="215" textAnchor="middle" fill="#007a55">버킷 통과</text>
            <path d="M262 200V280M338 200V280" stroke="#333" strokeWidth="2.5" />
            <path d="M254 227H346" stroke="#b42318" strokeWidth="2" />
            <path d="M246 281H354" stroke="#8a6427" strokeWidth="4" />
          </g>
          <path d="M176 75H224M176 105H224" stroke="#222" strokeWidth="9" strokeDasharray="14 20" />
          <g ref={upper} transform="translate(200 90) rotate(180)">
            <rect x="-22" y="-13" width="38" height="26" rx="4" fill="#f2a900" stroke="#333" />
            <rect x="0" y="-11" width="13" height="10" rx="2" fill="#333" />
            <line ref={boom} x1="8" y1="4" x2="138" y2="0" stroke="#b97f00" strokeWidth="6" />
            <g ref={bucket} transform="translate(138 0)">
              <rect x="-7" y="-9" width="14" height="18" fill="#666" stroke="#333" />
              <rect ref={soil} x="-5" y="-7" width="10" height="14" fill="#c9a77c" opacity="0" />
            </g>
          </g>
        </svg>
      )}
    </PracticalSteps>
  )
}
