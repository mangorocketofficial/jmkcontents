'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Segment = { d: string; reverse?: boolean; loaded?: boolean }
type Step = { title: string; text: string; warning: string; path: Segment[] }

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

const SPEED = 0.11 // 약도 좌표 / ms
const PAUSE = 35 // 구간 끝에서 멈추는 거리 환산값

export function ForkliftCourse() {
  const [current, setCurrent] = useState(0)
  const trail = useRef<SVGGElement>(null)
  const truck = useRef<SVGGElement>(null)
  const load = useRef<SVGRectElement>(null)
  const frame = useRef(0)

  const place = useCallback((path: SVGPathElement, at: number, segment: Segment) => {
    const before = path.getPointAtLength(Math.max(0, at - 1))
    const after = path.getPointAtLength(Math.min(path.getTotalLength(), at + 1))
    const { x, y } = path.getPointAtLength(at)
    const angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI + (segment.reverse ? 180 : 0)
    truck.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
    load.current?.setAttribute('visibility', segment.loaded ? 'visible' : 'hidden')
  }, [])

  const play = useCallback((step: number) => {
    cancelAnimationFrame(frame.current)
    const segments = steps[step].path
    const paths = [...(trail.current?.querySelectorAll('path') ?? [])]
    if (paths.length !== segments.length) return
    const last = segments.length - 1
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      place(paths[last], paths[last].getTotalLength(), segments[last])
      return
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
      if (index <= last) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [place])

  useEffect(() => {
    play(current)
    return () => cancelAnimationFrame(frame.current)
  }, [current, play])

  const button = 'min-h-11 rounded-md border px-4 text-sm hover:border-emerald-700 disabled:opacity-40'

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <figure className="mx-auto w-full max-w-[420px] self-start border bg-muted/30 p-2">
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
        <figcaption className="mt-1 text-xs text-muted-foreground">
          이해를 돕기 위해 새로 그린 약도입니다. 실제 치수는 큐넷 공개문제 도면을 확인하세요.
        </figcaption>
      </figure>
      <div>
        <ol className="border-t border-foreground">
          {steps.map((step, index) => {
            const active = index === current
            return (
              <li key={step.title} className="border-b">
                <button type="button" aria-expanded={active} aria-controls={`course-step-${index + 1}`}
                  onClick={() => (active ? play(index) : setCurrent(index))}
                  className={`flex min-h-12 w-full items-center gap-3 px-2 py-2 text-left hover:bg-muted/40 ${active ? 'font-bold text-emerald-700' : ''}`}>
                  <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${active ? 'border-emerald-700 bg-emerald-700 text-white' : ''}`}>{index + 1}</span>
                  {step.title}
                </button>
                <div id={`course-step-${index + 1}`} hidden={!active} className="space-y-1.5 px-2 pb-4 text-sm leading-relaxed sm:pl-11">
                  <p>{step.text}</p>
                  <p className="text-red-700">{step.warning}</p>
                </div>
              </li>
            )
          })}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={button} disabled={current === 0} onClick={() => setCurrent(current - 1)}>이전 단계</button>
          <button type="button" className={`${button} border-emerald-700 bg-emerald-700 font-bold text-white`} disabled={current === steps.length - 1} onClick={() => setCurrent(current + 1)}>다음 단계</button>
          <button type="button" className={button} onClick={() => play(current)}>다시 보기</button>
        </div>
      </div>
    </div>
  )
}

const quiz = [
  { text: '출발 신호 뒤 50초에 앞바퀴가 출발선을 지났다.', fails: false, why: '1분 안에 지났으므로 이 이유만으로는 실격이 아닙니다.' },
  { text: '주행구간에서 포크 높이가 60cm까지 올라갔다.', fails: true, why: '주행구간에서는 50cm를 넘으면 실격입니다.' },
  { text: '화물을 내린 뒤 포크를 후진선에 걸치게 내려놓았다.', fails: false, why: '해야 하는 작업입니다. 후진선이 아닌 바닥에 내려놓으면 실격입니다.' },
  { text: '조작 실수로 시동이 한 번 꺼졌지만 바로 다시 걸었다.', fails: true, why: '조작 미숙으로 한 번만 꺼져도 실격입니다.' },
]

export function ForkliftQuiz() {
  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const finished = Object.keys(answers).length === quiz.length
  const correct = quiz.filter((question, index) => answers[index] === question.fails).length

  return (
    <>
      <ol className="border-t border-foreground">
        {quiz.map((question, index) => {
          const answer = answers[index]
          return (
            <li key={question.text} className="border-b px-1 py-3 text-sm sm:px-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p>{index + 1}. {question.text}</p>
                <div className="flex shrink-0 gap-2">
                  {[true, false].map((value) => (
                    <button key={String(value)} type="button" aria-pressed={answer === value}
                      onClick={() => setAnswers({ ...answers, [index]: value })}
                      className={`min-h-11 rounded-md border px-4 ${answer === value ? 'border-foreground bg-foreground text-background' : 'hover:border-emerald-700'}`}>
                      {value ? '실격' : '실격 아님'}
                    </button>
                  ))}
                </div>
              </div>
              {answer !== undefined && (
                <p className="mt-2 bg-muted/50 px-3 py-2">
                  <b>{answer === question.fails ? '맞았습니다.' : '다시 확인하세요.'}</b> {question.why}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <p role="status" className="mt-2 text-sm text-muted-foreground">
        {finished ? `${quiz.length}문제 중 ${correct}문제를 맞혔습니다.` : ''}
      </p>
    </>
  )
}
