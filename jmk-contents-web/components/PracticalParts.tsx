'use client'

import { useState, type ReactNode } from 'react'

export type StepInfo = { title: string; text: string; warning: string; group?: string }

/** 왼쪽 약도 + 오른쪽 단계 목록. 열린 단계를 다시 누르면 onReplay가 불린다. */
export function PracticalSteps({ steps, current, onSelect, onReplay, children }: {
  steps: StepInfo[]
  current: number
  onSelect: (step: number) => void
  onReplay: () => void
  children: ReactNode
}) {
  const button = 'min-h-11 rounded-md border px-4 text-sm hover:border-emerald-700 disabled:opacity-40'

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <figure className="mx-auto w-full max-w-[420px] self-start border bg-muted/30 p-2">
        {children}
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
                {step.group && <p className="border-b bg-muted/50 px-2 py-1.5 text-xs font-bold">{step.group}</p>}
                <button type="button" aria-expanded={active} aria-controls={`course-step-${index + 1}`}
                  onClick={() => (active ? onReplay() : onSelect(index))}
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
          <button type="button" className={button} disabled={current === 0} onClick={() => onSelect(current - 1)}>이전 단계</button>
          <button type="button" className={`${button} border-emerald-700 bg-emerald-700 font-bold text-white`} disabled={current === steps.length - 1} onClick={() => onSelect(current + 1)}>다음 단계</button>
          <button type="button" className={button} onClick={onReplay}>다시 보기</button>
        </div>
      </div>
    </div>
  )
}

export type PracticalQuestion = { text: string; fails: boolean; why: string }

export function PracticalQuiz({ quiz }: { quiz: PracticalQuestion[] }) {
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
                      onClick={() => setAnswers((previous) => ({ ...previous, [index]: value }))}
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
