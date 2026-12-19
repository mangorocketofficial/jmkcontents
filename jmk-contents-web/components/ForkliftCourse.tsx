'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { PracticalSteps, type StepInfo } from '@/components/PracticalParts'
import { drive, pose, type Segment } from '@/lib/drive-path'

type Step = StepInfo & { path: Segment[] }

// 공개문제의 작업 순서를 여섯 단계로 줄인 것. 경로 좌표는 아래 약도(viewBox 기준)의 값이다.
const steps: Step[] = [
  {
    title: '출발하기',
    text: '포크를 수평으로 20~30cm 올린 뒤 출발선을 지납니다. 시간은 앞바퀴가 출발선을 지날 때부터 잽니다.',
    warning: '출발 신호 뒤 1분 안에 앞바퀴가 출발선을 지나야 합니다.',
    path: [{ d: 'M100 381H185' }],
  },
  {
    title: '드럼통 위 화물 싣기',
    text: '포크를 파렛트에 끝까지 넣고 들어 올립니다. 뒤로 물러나 멈춘 다음 포크를 20~30cm 높이로 내립니다.',
    warning: '포크가 드럼통에 닿기만 해도 실격입니다.',
    path: [{ d: 'M185 381H234' }, { d: 'M234 381H190', reverse: true, loaded: true }],
  },
  {
    title: '전진으로 코스 지나기',
    text: '가운데 길로 올라가 십자로에서 오른쪽으로 돌고, 바깥 원을 따라 위쪽 작업구역으로 갑니다.',
    warning: '코스 선을 밟거나 포크가 50cm를 넘으면 실격입니다.',
    path: [{ d: 'M190 381Q210 381 210 355V240Q210 215 235 215H318Q340 215 340 200A130 130 0 0 0 232 87Q210 84 210 58', loaded: true }],
  },
  {
    title: '내려놓고, 후진선 찍고, 다시 싣기',
    text: '표준 파렛트 위에 이동 파렛트를 맞춰 내립니다. 뒤로 물러나 포크를 후진선에 걸치게 내려놓은 뒤, 다시 앞으로 가서 파렛트를 싣습니다.',
    warning: '파렛트가 20cm 넘게 어긋나거나 포크를 후진선이 아닌 바닥에 내려놓으면 실격입니다.',
    path: [{ d: 'M210 58V128', reverse: true }, { d: 'M210 128V58' }],
  },
  {
    title: '후진으로 돌아오기',
    text: '가운데 길로 물러나 십자로에서 방향을 틀고, 올 때와 반대쪽 바깥 원을 따라 내려옵니다.',
    warning: '화물만 보지 말고 진행 방향과 양쪽 선을 번갈아 확인하세요.',
    path: [{ d: 'M210 58V190Q210 215 185 215H102Q80 215 80 230A130 130 0 0 0 188 343Q210 346 210 360Q210 381 180 381', reverse: true, loaded: true }],
  },
  {
    title: '화물 내리고 주차하기',
    text: '드럼통 위에 파렛트를 다시 올려놓습니다. 포크 높이를 조절해 출발 위치까지 후진하고, 주차보조선에 포크를 내려놓으면 끝납니다.',
    warning: '마지막 하차에서도 드럼통 접촉과 화물 낙하는 실격입니다.',
    path: [{ d: 'M180 381H234', loaded: true }, { d: 'M234 381H100', reverse: true }],
  },
]

export function ForkliftCourse() {
  const [current, setCurrent] = useState(0)
  const trail = useRef<SVGGElement>(null)
  const truck = useRef<SVGGElement>(null)
  const load = useRef<SVGRectElement>(null)
  const stop = useRef(() => {})

  const play = useCallback((step: number) => {
    stop.current()
    const paths = [...(trail.current?.querySelectorAll('path') ?? [])]
    stop.current = drive(paths, steps[step].path, (path, at, segment) => {
      truck.current?.setAttribute('transform', pose(path, at, segment.reverse))
      load.current?.setAttribute('visibility', segment.loaded ? 'visible' : 'hidden')
    })
  }, [])

  useEffect(() => {
    play(current)
    return () => stop.current()
  }, [current, play])

  return (
    <PracticalSteps steps={steps} current={current} onSelect={setCurrent} onReplay={() => play(current)}>
      <svg viewBox="30 -26 360 456" role="img" className="block h-auto w-full text-[12px]"
        aria-label="지게차 실기 코스 약도. 아래쪽에 주차구역과 드럼통이 있고, 십자로가 있는 원형 코스를 지나 위쪽 파렛트로 이어집니다.">
        <g fill="none" stroke="#555" strokeWidth="37"><circle cx="210" cy="215" r="130" /><path d="M80 215H340M210 34V363M68 381H258" /></g>
        <g fill="none" stroke="#fff" strokeWidth="33"><circle cx="210" cy="215" r="130" /><path d="M80 215H340M210 36V366M70 381H256" /></g>
        <path d="M131 364V398M163 364V398" stroke="#555" strokeWidth="2" />
        <path d="M196 102H224" stroke="#b42318" strokeWidth="2" />
        <path d="M102 101H192" stroke="#b42318" strokeDasharray="2 3" />
        <rect x="197" y="6" width="26" height="20" fill="#e8c48a" stroke="#8a6427" />
        <circle cx="273" cy="381" r="12" fill="#9db7c9" stroke="#3f5b6d" />
        <g ref={trail} fill="none" stroke="#007a55" strokeWidth="3">
          {steps[current].path.map((segment) => (
            <path key={segment.d} d={segment.d} strokeDasharray={segment.reverse ? '5 5' : undefined} />
          ))}
        </g>
        <g fill="#444">
          <text x="230" y="20">파렛트 (작업구역 ②)</text>
          <text x="291" y="379">드럼통</text>
          <text x="291" y="395">(작업구역 ①)</text>
          <text x="80" y="418" textAnchor="middle">주차</text>
          <text x="157" y="418" textAnchor="middle">출발·도착선</text>
          <text x="98" y="105" textAnchor="end">후진선</text>
        </g>
        <g ref={truck} transform="translate(100 381)">
          <rect x="-10" y="-8" width="19" height="16" rx="3" fill="#f2a900" stroke="#333" />
          <rect x="-6" y="-5" width="9" height="10" rx="2" fill="#333" />
          <path d="M9 -5H21M9 5H21" stroke="#333" strokeWidth="2.5" />
          <rect ref={load} x="10" y="-8" width="12" height="16" fill="#e8c48a" stroke="#8a6427" visibility="hidden" />
        </g>
      </svg>
    </PracticalSteps>
  )
}
